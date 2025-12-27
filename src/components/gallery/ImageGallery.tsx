import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, ExternalLink, Calendar, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface GeneratedImage {
  id: string;
  prompt: string;
  enhanced_prompt: string | null;
  style: string;
  aspect_ratio: string;
  quality: string;
  image_url: string;
  created_at: string;
}

export function ImageGallery() {
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      const { data, error } = await supabase
        .from("generated_images")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;

      setImages(data || []);
    } catch (error) {
      console.error("Error fetching images:", error);
      toast.error("Failed to load gallery");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (image: GeneratedImage) => {
    try {
      const response = await fetch(image.image_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `pixelforge-${image.id}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Image downloaded!");
    } catch (error) {
      toast.error("Failed to download image");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const styleLabels: Record<string, string> = {
    realistic: "Realistic",
    anime: "Anime",
    digital: "Digital Art",
    oil: "Oil Painting",
    "3d": "3D Render",
    cyberpunk: "Cyberpunk",
    watercolor: "Watercolor",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
          <p className="text-muted-foreground">Loading gallery...</p>
        </div>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Sparkles className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mb-2">No images yet</h3>
          <p className="text-muted-foreground mb-4">
            Start creating to fill your gallery!
          </p>
          <Button variant="glow" asChild>
            <a href="/generate">Create Your First Image</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {images.map((image, index) => (
          <motion.div
            key={image.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="glass-card overflow-hidden group cursor-pointer"
            onClick={() => setSelectedImage(image)}
          >
            <div className="aspect-square relative overflow-hidden">
              <img
                src={image.image_url}
                alt={image.prompt}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="glass"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(image);
                    }}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="glass"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImage(image);
                    }}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="p-4">
              <p className="text-sm line-clamp-2 mb-2">{image.prompt}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="px-2 py-0.5 rounded-full bg-muted">
                  {styleLabels[image.style] || image.style}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(image.created_at)}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/90 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card max-w-4xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
              <div className="aspect-square rounded-lg overflow-hidden bg-background/50">
                <img
                  src={selectedImage.image_url}
                  alt={selectedImage.prompt}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <h3 className="font-display text-xl font-semibold mb-4">
                  Image Details
                </h3>
                
                <div className="space-y-4 flex-1">
                  <div>
                    <label className="text-sm text-muted-foreground">Prompt</label>
                    <p className="mt-1">{selectedImage.prompt}</p>
                  </div>
                  
                  {selectedImage.enhanced_prompt && (
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Enhanced Prompt
                      </label>
                      <p className="mt-1 text-sm">{selectedImage.enhanced_prompt}</p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm text-muted-foreground">Style</label>
                      <p className="mt-1 font-medium">
                        {styleLabels[selectedImage.style] || selectedImage.style}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Ratio</label>
                      <p className="mt-1 font-medium">{selectedImage.aspect_ratio}</p>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Quality</label>
                      <p className="mt-1 font-medium capitalize">
                        {selectedImage.quality}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm text-muted-foreground">Created</label>
                    <p className="mt-1">{formatDate(selectedImage.created_at)}</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <Button
                    variant="glow"
                    className="flex-1 gap-2"
                    onClick={() => handleDownload(selectedImage)}
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setSelectedImage(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
