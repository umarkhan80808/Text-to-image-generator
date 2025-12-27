import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Sparkles, Wand2, Download, Copy, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const styles = [
  { id: "realistic", label: "Realistic", icon: "📷" },
  { id: "anime", label: "Anime", icon: "🎌" },
  { id: "digital", label: "Digital Art", icon: "🎨" },
  { id: "oil", label: "Oil Painting", icon: "🖼️" },
  { id: "3d", label: "3D Render", icon: "💎" },
  { id: "cyberpunk", label: "Cyberpunk", icon: "🌃" },
  { id: "watercolor", label: "Watercolor", icon: "💧" },
];

const aspectRatios = [
  { id: "1:1", label: "1:1", description: "Square" },
  { id: "16:9", label: "16:9", description: "Landscape" },
  { id: "9:16", label: "9:16", description: "Portrait" },
];

const qualities = [
  { id: "standard", label: "Standard" },
  { id: "hd", label: "HD" },
];

export function ImageGenerator() {
  const [searchParams] = useSearchParams();
  const [prompt, setPrompt] = useState(searchParams.get("prompt") || "");
  const [style, setStyle] = useState("realistic");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [quality, setQuality] = useState("standard");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);

  useEffect(() => {
    const urlPrompt = searchParams.get("prompt");
    if (urlPrompt) {
      setPrompt(urlPrompt);
    }
  }, [searchParams]);

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt first");
      return;
    }

    setIsEnhancing(true);
    try {
      const { data, error } = await supabase.functions.invoke("enhance-prompt", {
        body: { prompt },
      });

      if (error) throw error;

      if (data.enhancedPrompt) {
        setPrompt(data.enhancedPrompt);
        setEnhancedPrompt(data.enhancedPrompt);
        toast.success("Prompt enhanced!");
      }
    } catch (error) {
      console.error("Error enhancing prompt:", error);
      toast.error("Failed to enhance prompt. Please try again.");
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: {
          prompt,
          style,
          aspectRatio,
          quality,
        },
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        if (data.enhancedPrompt) {
          setEnhancedPrompt(data.enhancedPrompt);
        }
        toast.success("Image generated successfully!");
      }
    } catch (error) {
      console.error("Error generating image:", error);
      const message = error instanceof Error ? error.message : "Failed to generate image";
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;

    try {
      const response = await fetch(generatedImage);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `pixelforge-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Image downloaded!");
    } catch (error) {
      toast.error("Failed to download image");
    }
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(enhancedPrompt || prompt);
    toast.success("Prompt copied to clipboard!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Controls Panel */}
      <div className="space-y-6">
        {/* Prompt Input */}
        <div className="glass-card p-6">
          <Label className="text-base font-semibold mb-4 block">
            Describe your image
          </Label>
          <Textarea
            placeholder="A majestic dragon soaring through aurora-lit skies, with crystalline scales reflecting rainbow colors..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-[120px] bg-background/50 border-border/50 focus:border-primary resize-none"
          />
          <div className="flex gap-2 mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnhancePrompt}
              disabled={isEnhancing || !prompt.trim()}
              className="gap-2"
            >
              {isEnhancing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              Enhance Prompt
            </Button>
          </div>
        </div>

        {/* Style Selection */}
        <div className="glass-card p-6">
          <Label className="text-base font-semibold mb-4 block">Style</Label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {styles.map((s) => (
              <button
                key={s.id}
                onClick={() => setStyle(s.id)}
                className={`p-3 rounded-lg border text-center transition-all ${
                  style === s.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border/50 hover:border-border"
                }`}
              >
                <span className="text-xl block mb-1">{s.icon}</span>
                <span className="text-xs font-medium">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Aspect Ratio & Quality */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="glass-card p-6">
            <Label className="text-base font-semibold mb-4 block">
              Aspect Ratio
            </Label>
            <div className="flex gap-2">
              {aspectRatios.map((ar) => (
                <button
                  key={ar.id}
                  onClick={() => setAspectRatio(ar.id)}
                  className={`flex-1 p-3 rounded-lg border text-center transition-all ${
                    aspectRatio === ar.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/50 hover:border-border"
                  }`}
                >
                  <span className="text-sm font-medium block">{ar.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {ar.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <Label className="text-base font-semibold mb-4 block">Quality</Label>
            <div className="flex gap-2">
              {qualities.map((q) => (
                <button
                  key={q.id}
                  onClick={() => setQuality(q.id)}
                  className={`flex-1 p-3 rounded-lg border text-center transition-all ${
                    quality === q.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/50 hover:border-border"
                  }`}
                >
                  <span className="text-sm font-medium">{q.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <Button
          variant="glow"
          size="xl"
          className="w-full gap-2"
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              Generate Image
            </>
          )}
        </Button>
      </div>

      {/* Preview Panel */}
      <div className="glass-card p-6 flex flex-col">
        <Label className="text-base font-semibold mb-4 block">Preview</Label>
        
        <div className="flex-1 rounded-lg overflow-hidden bg-background/50 border border-border/50 min-h-[400px] flex items-center justify-center">
          {isGenerating ? (
            <div className="text-center">
              <div className="relative w-24 h-24 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <Sparkles className="absolute inset-0 m-auto h-8 w-8 text-primary animate-pulse" />
              </div>
              <p className="text-muted-foreground">Creating your masterpiece...</p>
            </div>
          ) : generatedImage ? (
            <motion.img
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              src={generatedImage}
              alt="Generated image"
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <div className="text-center text-muted-foreground">
              <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Your generated image will appear here</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {generatedImage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-2 mt-4"
          >
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={handleCopyPrompt}
            >
              <Copy className="h-4 w-4" />
              Copy Prompt
            </Button>
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
