import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { services } from '../../data/siteData';
import { SectionHeading } from '../ui/SectionHeading';

interface ServicesProps {
  onBook: () => void;
}

export function Services({ onBook }: ServicesProps) {
  return (
    <section id="services" className="py-16 sm:py-24">
      <div className="section-shell">
        <SectionHeading
          eyebrow="Complete Care"
          title="Everything your smile needs, under one serene roof."
          description="From urgent pain relief to long-term cosmetic planning, each service is built around comfort, clarity, and clinical precision."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: index * 0.04 }}
                whileHover={{ y: -8, scale: 1.01 }}
                className="group rounded-[1.6rem] border border-white/80 bg-white/78 p-6 shadow-soft backdrop-blur transition"
              >
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-cloud text-teal transition group-hover:bg-teal group-hover:text-white">
                  <Icon size={24} />
                </div>
                <h3 className="mt-6 text-xl font-extrabold text-ink">{service.title}</h3>
                <p className="mt-3 min-h-24 text-sm leading-7 text-ink/62">{service.description}</p>
                <button
                  type="button"
                  onClick={onBook}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-teal"
                >
                  Book visit
                  <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
