import { motion } from 'framer-motion';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const details = [
  { title: 'Ácido Hialurónico', how: 'Se inyecta en áreas específicas del rostro para restaurar volumen, hidratar y mejorar los contornos faciales de forma natural.', duration: '30 – 45 minutos', recovery: 'Mínima. Posible enrojecimiento leve por 24-48 horas.' },
  { title: 'Bótox / Neuromoduladores', how: 'Micro-inyecciones que relajan temporalmente los músculos faciales responsables de las arrugas dinámicas.', duration: '15 – 20 minutos', recovery: 'Inmediata. Se recomienda no recostarse por 4 horas.' },
  { title: 'Peeling Químico', how: 'Aplicación de soluciones exfoliantes controladas que renuevan las capas superficiales de la piel.', duration: '20 – 40 minutos', recovery: 'Descamación ligera durante 3-5 días.' },
  { title: 'Bioestimulación con Colágeno', how: 'Inyección de inductores biológicos que estimulan la producción natural de colágeno y elastina.', duration: '30 minutos', recovery: 'Mínima. Pequeños hematomas posibles por 2-3 días.' },
];

const fade = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } };

export default function TreatmentDetails() {
  return (
    <section className="py-24 lg:py-32 bg-white">
      <div className="max-w-3xl mx-auto px-6">
        <motion.h2 {...fade} className="font-serif text-4xl lg:text-5xl text-center mb-4" style={{ color: '#0A142F' }}>
          Detalles del <span className="italic" style={{ color: '#B8860B' }}>Procedimiento</span>
        </motion.h2>
        <motion.p {...fade} className="text-center text-sm mb-16 max-w-md mx-auto" style={{ color: '#94a3b8' }}>
          Toda la información que necesitas antes de tu visita.
        </motion.p>
        <motion.div {...fade}>
          <Accordion type="single" collapsible className="space-y-3">
            {details.map((d, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border rounded-2xl px-6 overflow-hidden" style={{ borderColor: '#e2e8f0' }}>
                <AccordionTrigger className="text-base font-serif text-lg py-5 hover:no-underline" style={{ color: '#0A142F' }}>
                  {d.title}
                </AccordionTrigger>
                <AccordionContent className="pb-5 space-y-3 text-sm leading-relaxed" style={{ color: '#64748b' }}>
                  <div><strong style={{ color: '#B8860B' }}>¿Cómo funciona?</strong> {d.how}</div>
                  <div><strong style={{ color: '#B8860B' }}>Duración:</strong> {d.duration}</div>
                  <div><strong style={{ color: '#B8860B' }}>Recuperación:</strong> {d.recovery}</div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}