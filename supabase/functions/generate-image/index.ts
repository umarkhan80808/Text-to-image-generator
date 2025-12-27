import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, style, aspectRatio, quality } = await req.json();

    if (!prompt) {
      return new Response(
        JSON.stringify({ error: "Prompt is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Style-specific prompt enhancements
    const stylePrompts: Record<string, string> = {
      realistic: "Ultra realistic photograph, photorealistic, 8k quality, professional photography, natural lighting",
      anime: "Anime style, Japanese animation, vibrant colors, detailed anime art, studio quality",
      digital: "Digital art, concept art, highly detailed, artstation trending, digital illustration",
      oil: "Oil painting style, classical art, rich textures, masterpiece, museum quality painting",
      "3d": "3D render, octane render, unreal engine 5, photorealistic 3D, cinema quality",
      cyberpunk: "Cyberpunk style, neon lights, futuristic, dystopian, blade runner inspired, glowing elements",
      watercolor: "Watercolor painting, soft colors, artistic, delicate brushstrokes, traditional art"
    };

    // Aspect ratio dimensions
    const aspectDimensions: Record<string, { width: number; height: number }> = {
      "1:1": { width: 1024, height: 1024 },
      "16:9": { width: 1920, height: 1080 },
      "9:16": { width: 1080, height: 1920 }
    };

    const dimensions = aspectDimensions[aspectRatio] || aspectDimensions["1:1"];
    const styleEnhancement = stylePrompts[style] || stylePrompts.realistic;
    
    // Build enhanced prompt
    const enhancedPrompt = `${prompt}. ${styleEnhancement}. ${quality === "hd" ? "Ultra high resolution, maximum detail, 8K quality." : "High quality."}`;

    console.log("Generating image with prompt:", enhancedPrompt);
    console.log("Dimensions:", dimensions);

    // Call Lovable AI Gateway for image generation
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-pro-image-preview",
        messages: [
          {
            role: "user",
            content: enhancedPrompt
          }
        ],
        modalities: ["image", "text"]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add more credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Failed to generate image" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    console.log("AI response received");

    // Extract image from response
    const imageData = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!imageData) {
      console.error("No image in response:", JSON.stringify(data));
      return new Response(
        JSON.stringify({ error: "No image generated. Please try a different prompt." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Store the generated image in the database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: insertedImage, error: dbError } = await supabase
      .from("generated_images")
      .insert({
        prompt,
        enhanced_prompt: enhancedPrompt,
        style,
        aspect_ratio: aspectRatio,
        quality,
        image_url: imageData
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        imageUrl: imageData,
        enhancedPrompt,
        id: insertedImage?.id
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in generate-image function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "An unexpected error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
