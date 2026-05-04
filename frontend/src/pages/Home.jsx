// src/pages/Home.jsx
import React from 'react';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Categories from '../components/Categories';
import HowItWorks from '../components/HowItWorks';
import Contact from '../components/Contact';
import CTA from '../components/CTA';

function Home() {
  return (
    <div>
      <Hero />
      <Features />
      <Categories />
      <HowItWorks />
      <CTA />
      <Contact/>
    </div>
  );
}

export default Home;