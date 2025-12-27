import { Layout } from "@/components/layout/Layout";
import { ImageGenerator } from "@/components/generate/ImageGenerator";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";

const GeneratePage = () => {
  return (
    <>
      <Helmet>
        <title>Generate Image - PixelForge AI</title>
        <meta
          name="description"
          content="Create stunning AI-generated images from text descriptions. Choose from multiple styles, aspect ratios, and quality settings."
        />
      </Helmet>
      <Layout>
        <section className="relative min-h-screen py-12">
          {/* Background Effects */}
          <div className="absolute inset-0 animated-gradient opacity-30" />
          <div className="absolute inset-0 grid-pattern" />

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h1 className="text-3xl md:text-5xl font-display font-bold mb-4">
                Create Your <span className="gradient-text">Masterpiece</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Describe what you want to see, choose your style, and let AI bring your vision to life.
              </p>
            </motion.div>

            <ImageGenerator />
          </div>
        </section>
      </Layout>
    </>
  );
};

export default GeneratePage;
