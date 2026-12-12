import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HeroSection from '../components/home/HeroSection';
import JobCategoriesSection from '../components/home/JobCategoriesSection';
import FeaturedCompaniesSection from '../components/home/FeaturedCompaniesSection';
import LatestJobsSection from '../components/home/LatestJobsSection';
import HowItWorksSection from '../components/home/HowItWorksSection';
import AiFeaturesSection from '../components/home/AiFeaturesSection';
import WhyChooseSection from '../components/home/WhyChooseSection';
import CareerStatsSection from '../components/home/CareerStatsSection';
import TestimonialsSection from '../components/home/TestimonialsSection';

export default function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const sectionId = location.state?.scrollTo;
    if (!sectionId) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      navigate('.', { replace: true, state: null });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.state, navigate]);

  return (
    <>
      <HeroSection />
      <JobCategoriesSection />
      <FeaturedCompaniesSection />
      <LatestJobsSection />
      <HowItWorksSection />
      <AiFeaturesSection />
      <WhyChooseSection />
      <CareerStatsSection />
      <TestimonialsSection />
    </>
  );
}
