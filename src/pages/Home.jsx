import { useEffect, useState } from 'react';
import Lenis from '@studio-freight/lenis';
import Navbar from '../components/landing/Navbar';
import TopAnnouncementBar from '../components/landing/TopAnnouncementBar';
import SnowfallOverlay from '../components/landing/SnowfallOverlay';
import { fetchVisitBannerConfig, loadLocalBannerConfig } from '../lib/clinicStore';
import Hero from '../components/landing/Hero';
import TreatmentsBento from '../components/landing/TreatmentsBento';
import StickyTreatments from '../components/landing/StickyTreatments';
import FacialMap from '../components/landing/FacialMap';
import PreDiagnosticoIA from '../components/landing/PreDiagnosticoIA';
import Pricing from '../components/landing/Pricing';
import Testimonials from '../components/landing/Testimonials';
import Footer from '../components/landing/Footer';

export default function Home() {
  const [mapTarget, setMapTarget] = useState({ zoneId: null, tick: 0 });
  const [bannerConfig, setBannerConfig] = useState(() => loadLocalBannerConfig());

  useEffect(() => {
    let active = true;
    fetchVisitBannerConfig().then((cfg) => {
      if (active) setBannerConfig(cfg);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  const handleJumpToZone = (zoneId) => {
    setMapTarget((prev) => ({ zoneId, tick: prev.tick + 1 }));
    const el = document.getElementById('mapa-facial');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="font-sans antialiased" style={{ background: '#050d1f', color: '#fff' }}>
      <SnowfallOverlay />
      <TopAnnouncementBar config={bannerConfig} />
      <Navbar hasTopBar={bannerConfig.enabled} />
      <Hero />
      <TreatmentsBento />
      <StickyTreatments />
      <FacialMap externalZone={mapTarget.zoneId} externalTrigger={mapTarget.tick} />
      <PreDiagnosticoIA onSelectZoneOnMap={handleJumpToZone} />
      <Pricing />
      <Testimonials />
      <Footer />
    </div>
  );
}
