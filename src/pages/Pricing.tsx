import { Layout } from "@/components/layout/Layout";
import { PricingSection } from "@/components/home/PricingSection";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";

const PricingPage = () => {
  return (
    <>
      <Helmet>
        <title>Pricing - PixelForge AI</title>
        <meta
          name="description"
          content="Simple, transparent pricing for PixelForge AI image generation. Start free, upgrade when you need more power."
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
                Choose Your <span className="gradient-text">Plan</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Start creating for free. Upgrade when you're ready for more power.
              </p>
            </motion.div>
          </div>

          <PricingSection />
        </section>
      </Layout>
    </>
  );
};

export default PricingPage;
