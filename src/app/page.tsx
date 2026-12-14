import { HOME_FAQS } from "@/data/medivanta";
import { HeroSection } from "@/components/home/HeroSection";
import { StatsSection } from "@/components/home/StatsSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { ColdChainSection } from "@/components/home/ColdChainSection";
import { LocationsSection } from "@/components/home/LocationsSection";
import { PrescriptionStepsSection } from "@/components/home/PrescriptionStepsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { CtaBannerSection } from "@/components/home/CtaBannerSection";
import { FaqSection } from "@/components/FaqSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <CategoriesSection />
      <WhyChooseUsSection />
      <ColdChainSection />
      <LocationsSection />
      <PrescriptionStepsSection />
      <TestimonialsSection />
      <CtaBannerSection />
      <FaqSection items={HOME_FAQS} />
    </>
  );
}
