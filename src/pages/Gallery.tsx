import { Layout } from "@/components/layout/Layout";
import { ImageGallery } from "@/components/gallery/ImageGallery";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";

const GalleryPage = () => {
  return (
    <>
      <Helmet>
        <title>Gallery - PixelForge AI</title>
        <meta
          name="description"
          content="Browse the gallery of AI-generated images created with PixelForge. Get inspired by amazing artwork."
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
                Community <span className="gradient-text">Gallery</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Explore amazing creations from our community. Get inspired and start creating!
              </p>
            </motion.div>

            <ImageGallery />
          </div>
        </section>
      </Layout>
    </>
  );
};

export default GalleryPage;
