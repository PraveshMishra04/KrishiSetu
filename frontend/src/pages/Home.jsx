import React, { Suspense, lazy } from 'react';
import Hero from '../components/Hero';
import Features from '../components/Features';

// 🔥 PRO-LEVEL: Lazy loading below-the-fold components
// Ye components tabhi load honge jab inki zaroorat hogi, jisse page ekdum fast khulega
const Categories = lazy(() => import('../components/Categories'));
const HowItWorks = lazy(() => import('../components/HowItWorks'));
const CTA = lazy(() => import('../components/CTA'));
const Contact = lazy(() => import('../components/Contact'));

function Home() {
  return (
    // 🔥 Semantic <main> tag for better SEO instead of a generic <div>
    <main className="w-full flex flex-col min-h-screen overflow-hidden">

      {/* Ye dono above-the-fold hain, isliye direct load honge */}
      <Hero />
      <Features />

      {/* Suspense is required for lazy-loaded components. 
          Jab tak components load honge, fallback UI dikhega */}
      <Suspense
        fallback={
          <div className="h-40 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-600"></div>
          </div>
        }
      >
        <Categories />
        <HowItWorks />
        <CTA />
        <Contact />
      </Suspense>

    </main>
  );
}

export default Home;