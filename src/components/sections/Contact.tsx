import { motion } from 'framer-motion';
import { contactCards } from '../../data/siteData';
import { SectionHeading } from '../ui/SectionHeading';

export function Contact() {
  return (
    <section id="contact" className="py-16 sm:py-24">
      <div className="section-shell">
        <SectionHeading
          eyebrow="Contact"
          title="Plan your next visit with ease."
          description="Reach us for appointments, urgent care guidance, or simple treatment questions."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {contactCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="rounded-[1.5rem] bg-white/82 p-5 shadow-sm"
                >
                  <div className="flex gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-mint text-teal">
                      <Icon size={21} />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-teal">{card.label}</p>
                      <p className="mt-1 text-base font-semibold leading-7 text-ink/75">
                        {card.value}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative min-h-[24rem] overflow-hidden rounded-[2rem] border border-white/80 bg-cloud shadow-luxury"
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(43,122,120,0.12)_1px,transparent_1px),linear-gradient(rgba(43,122,120,0.12)_1px,transparent_1px)] bg-[size:42px_42px]" />
            <div className="absolute inset-6 rounded-[1.5rem] border border-teal/20 bg-white/60 backdrop-blur" />
            <div className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal/15 p-3">
              <div className="h-full w-full rounded-full bg-teal shadow-soft" />
            </div>
            <div className="absolute bottom-6 left-6 right-6 rounded-3xl bg-white/85 p-5 shadow-soft backdrop-blur">
              <p className="text-sm font-bold text-teal">Google Maps Placeholder</p>
              <p className="mt-1 text-base font-semibold text-ink/72">
                Interactive map embed will be connected with the final clinic location.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
