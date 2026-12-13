import { useEffect, useState } from 'react';

import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import PlanVisitModal from '../components/PlanVisitModal';

// --- MODULAR FEATURES ---
import Contact from '../features/Engage/Contact/index';

const Engage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="bg-midnight-teal min-h-screen flex flex-col selection:bg-soft-linen selection:text-midnight-teal relative overflow-x-hidden">
      <Navigation lightMode={false} />


      {/* --- NEW HERE? / FIRST TIME GUEST SECTION --- */}

      <main id="contact" className="flex-1 relative z-10 pt-4 md:pt-0">
        <Contact />
      </main>


      {/* --- WATERMARK --- */}
      <div className="fixed bottom-[5%] right-[5%] z-0 pointer-events-none select-none opacity-[0.02]">
        <h1 className="text-[25vw] font-serif leading-none tracking-tighter" style={{ fontFamily: 'Vogun, serif' }}>
          WLCM
        </h1>
      </div>

      {/* --- PLAN A VISIT MODAL --- */}
      <PlanVisitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <Footer />
    </div>
  );
};

export default Engage;