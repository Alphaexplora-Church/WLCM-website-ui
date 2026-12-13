import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from '@studio-freight/lenis';
import { useInView } from 'framer-motion';

// IMPORTS
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import Manifesto from '../features/About/Manifesto';
import LeadershipSection from '../features/About/LeadershipSection';
import DaughterChurchesSection from '../features/About/DaughterChurchesSection'; // <-- NEW

export default function AboutUs() {
  const location = useLocation();
  const beliefsRef = useRef(null);

  const isDarkSectionVisible = useInView(beliefsRef, { margin: "-10% 0px -90% 0px" });

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    const handleHashScroll = () => {
      const hash = window.location.hash;
      if (hash) {
        const target = document.querySelector(hash);
        if (target) {
          lenis.scrollTo(target as HTMLElement, { offset: -80 });
        }
      }
    };

    handleHashScroll();

    return () => {
      lenis.destroy();
    };
  }, [location.hash]);

  return (
    <div className="bg-soft-linen min-h-screen w-full selection:bg-midnight-teal selection:text-soft-linen overflow-x-hidden">

      <Navigation lightMode={!isDarkSectionVisible} />

      <main className="flex flex-col">
        <div id="manifesto">
          <Manifesto />
        </div>

        <div id="history">
          {/* <HistorySection /> */}
        </div>

        <div id="leaders">
          <LeadershipSection />
        </div>

        <div id="churches">
          <DaughterChurchesSection />
        </div>

        <div id="beliefs" ref={beliefsRef} className="bg-deep-teal">
          {/* <BeliefsSection /> */}
        </div>

        {/* ── FOOTER ───────────────────────────────────────────────── */}
        <Footer id="contact" />
      </main>

    </div>
  );
}