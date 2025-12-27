import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/home/HeroSection";
import { PricingSection } from "@/components/home/PricingSection";
import { Helmet } from "react-helmet-async";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>PixelForge - AI Text to Image Generator | Create Stunning Art</title>
        <meta
          name="description"
          content="Transform your imagination into stunning visuals with PixelForge AI. Generate beautiful images from text prompts in seconds. Try it free!"
        />
        <meta
          name="keywords"
          content="AI image generator, text to image, AI art, image generation, artificial intelligence art"
        />
      </Helmet>
      <Layout>
        <HeroSection />
        <PricingSection />
      </Layout>
    </>
  );
};

export default Index;
