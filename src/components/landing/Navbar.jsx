import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const SHOPIFY_URL = "https://www.farmaciaampuerto.com/";
const AM_LOGO = "https://media.base44.com/images/public/6a10e0993cdb4673be19b55c/9c9dc8aed_image.png";

export default function Navbar({ hasTopBar = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navStyle = scrolled
    ? { background: 'rgba(5,13,31,0.82)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(184,134,11,0.15)' }
    : { background: 'transparent', backdropFilter: 'none' };

  const links = [
    { label: 'Tratamientos', href: '#teatro' },
    { label: 'Mapa 3D', href: '#mapa-facial' },
    { label: 'Pre-diagnóstico IA', href: '#pre-diagnostico' },
    { label: 'Armonizaciones', href: '#precios' },
    { label: 'Reseñas', href: '#testimonios' },
    { label: 'Contacto', href: '#contacto' },
  ];

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-700 ${hasTopBar ? 'top-9' : 'top-0'}`}
      style={navStyle}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center relative">
        {/* AM Monogram logo */}
        <a href="#top" className="flex items-center max-md:absolute max-md:left-1/2 max-md:-translate-x-1/2">
          <img src={AM_LOGO} alt="AM · La Casa del Bótox" className="h-11 w-auto" style={{ mixBlendMode: 'screen' }} />
        </a>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-10 text-[11px] uppercase tracking-[0.2em] font-medium text-white/70 font-serif">
          {links.map(l => (
            <a key={l.label} href={l.href} className="hover:text-white transition-colors duration-300">{l.label}</a>
          ))}
        </div>

        {/* Animated hamburger */}
        <button className="md:hidden relative w-8 h-8 flex flex-col items-center justify-center gap-1.5 z-50" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menú">
          <motion.span
            animate={menuOpen ? { rotate: 45, y: 9 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="block w-6 h-0.5 bg-white rounded-full"
          />
          <motion.span
            animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.2 }}
            className="block w-6 h-0.5 bg-white rounded-full"
          />
          <motion.span
            animate={menuOpen ? { rotate: -45, y: -9 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="block w-6 h-0.5 bg-white rounded-full"
          />
        </button>
      </div>

      {/* Mobile menu - animated */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden"
            style={{ background: 'rgba(5,13,31,0.97)', backdropFilter: 'blur(14px)' }}>
            <div className="px-6 py-6 flex flex-col gap-5 text-sm uppercase tracking-[0.2em] font-serif text-white/80">
              {links.map((l, i) => (
                <motion.a
                  key={l.label}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.05 + i * 0.05 }}
                  className="hover:text-white transition-colors">
                  {l.label}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}