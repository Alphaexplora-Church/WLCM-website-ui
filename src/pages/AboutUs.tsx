import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from '@studio-freight/lenis';
import { useInView } from 'framer-motion';

// IMPORTS
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import Manifesto from '../features/About/Manifesto';
import LeadershipSection from '../features/About/LeadershipSection';
import DaughterChurchesSection from '../features/About/DaughterChurchesSection';
import ServiceSchedule from '../features/Experience/ServiceSchedule';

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
      const routeTargetMap: Record<string, string> = {
        '/beliefs': '#beliefs',
        '/leaders': '#leaders',
        '/churches': '#churches',
        '/schedule': '#schedule',
      };
      const selector = window.location.hash || routeTargetMap[location.pathname];
      if (selector) {
        const target = document.querySelector(selector);
        if (target) {
          lenis.scrollTo(target as HTMLElement, { offset: -80 });
        }
      }
    };

    handleHashScroll();

    return () => {
      lenis.destroy();
    };
  }, [location.hash, location.pathname]);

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
          <div id="schedule">
            <ServiceSchedule />
          </div>
        </div>

        <div id="beliefs" ref={beliefsRef} className="bg-deep-teal">
          {/* <BeliefsSection /> */}
        </div>

        {/* ── FOOTER ───────────────────────────────────────────────── */}
        <Footer />
      </main>

    </div>
  );
}