import { Instagram, Phone, MapPin, Mail } from 'lucide-react';
import { SHOPIFY_URL } from './Navbar';

const MAPS_DIRECTIONS_URL = "https://www.google.com/maps/dir/19.1544793,-96.1128886/Doctor+Antonio+Morfin+M%C3%A9dico+Est%C3%A9tico,+Av+de+las+Palmeras+638,+Jardines+del+Virginia,+94294+Veracruz,+Ver./@19.154397,-96.1154042,17z/data=!3m1!4b1!4m9!4m8!1m1!4e1!1m5!1m1!1s0x85c341f5a69e69a3:0x52efab80b4cd0344!2m2!1d-96.1127385!2d19.1543428?entry=ttu&g_ep=EgoyMDI2MDcyOC4wIKXMDSoASAFQAw%3D%3D";

export default function Footer() {
  return (
    <footer id="contacto" className="text-white pt-20 pb-10"
      style={{ background: 'linear-gradient(180deg, #050d1f 0%, #020810 100%)', borderTop: '1px solid rgba(184,134,11,0.15)' }}>
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <div className="mb-2">
            <span className="text-[10px] uppercase tracking-[0.3em] font-semibold" style={{ color: '#B8860B' }}>Dr. Morfín</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight mb-6 text-white">La Casa del Bótox</div>
          <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Redefiniendo los estándares de la medicina estética en Veracruz a través de la innovación constante y el respeto por la anatomía individual.
          </p>
          <div className="flex gap-4 mt-7">
            <a href="https://instagram.com/doctor.morfin" target="_blank" rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:bg-white/10 group"
              style={{ border: '1px solid rgba(184,134,11,0.25)' }}>
              <Instagram size={15} style={{ color: '#B8860B' }} />
            </a>
            <a href="mailto:contacto@lacasadelbotox.mx"
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:bg-white/10"
              style={{ border: '1px solid rgba(184,134,11,0.25)' }}>
              <Mail size={15} style={{ color: '#B8860B' }} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold uppercase text-[10px] tracking-[0.25em] mb-6" style={{ color: '#B8860B' }}>Contacto</h4>
          <div className="space-y-4 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
            <p className="flex items-start gap-3">
              <Phone size={14} className="mt-0.5 flex-shrink-0" style={{ color: '#B8860B' }} />
              <a href="tel:2291284486" className="hover:text-white transition-colors">229 128 4486</a>
            </p>
            <p className="flex items-start gap-3">
              <Instagram size={14} className="mt-0.5 flex-shrink-0" style={{ color: '#B8860B' }} />
              <a href="https://instagram.com/doctor.morfin" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">@doctor.morfin</a>
            </p>
            <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-white transition-colors">
              <MapPin size={14} className="mt-0.5 flex-shrink-0" style={{ color: '#B8860B' }} />
              <span>Av. de las Palmeras 638, Jardines del Virginia, 94294 Veracruz, Ver.</span>
            </a>
            <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="block mt-4 rounded-xl overflow-hidden transition-opacity hover:opacity-80" style={{ border: '1px solid rgba(184,134,11,0.15)' }}>
              <iframe
                title="Ubicación del consultorio"
                src="https://www.google.com/maps?q=Av+de+las+Palmeras+638,+Jardines+del+Virginia,+94294+Veracruz,+Ver.&z=16&output=embed"
                width="100%"
                height="130"
                loading="lazy"
                style={{ border: 'none', filter: 'grayscale(0.4) brightness(0.85)' }}
              />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold uppercase text-[10px] tracking-[0.25em] mb-6" style={{ color: '#B8860B' }}>Farmacia Online</h4>
          <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Adquiere los cosméticos y productos tope de gama desde el botón de abajo.
          </p>
          <p className="shimmer-text font-serif italic text-xl mb-4">Próximamente...</p>
          <a href={SHOPIFY_URL} target="_blank" rel="noopener noreferrer"
            className="inline-block text-sm font-bold uppercase tracking-[0.12em] px-6 py-3 rounded-full transition-all duration-300 hover:scale-[1.03]"
            style={{ background: 'linear-gradient(135deg,#B8860B,#D4AF37)', color: '#050d1f' }}>
            Ir a Farmacia AM del Puerto →
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-16 pt-6 text-center text-[10px] uppercase tracking-[0.2em]"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.2)' }}>
        © 2026 La Casa del Bótox · Dr. Morfín · Veracruz. Todos los derechos reservados.
      </div>
    </footer>
  );
}