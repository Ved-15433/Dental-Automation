import { motion } from 'framer-motion';
import { Award, GraduationCap, ShieldCheck } from 'lucide-react';
import { SectionHeading } from '../ui/SectionHeading';

export function AboutDoctor() {
  return (
    <section id="about" className="py-16 sm:py-24">
      <div className="section-shell">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55 }}
            className="glass-panel rounded-[2rem] p-4"
          >
            <img
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&q=80"
              alt="Doctor portrait"
              className="h-[30rem] w-full rounded-[1.5rem] object-cover object-top"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55 }}
          >
            <SectionHeading
              align="left"
              eyebrow="Meet The Doctor"
              title="Led by Dr. Anaya Rao, BDS, MDS."
              description="Dr. Rao combines advanced restorative dentistry with a calm, transparent chairside experience. Her care philosophy is simple: excellent outcomes should feel thoughtful, comfortable, and deeply personal."
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: GraduationCap, label: 'MDS Prosthodontics' },
                { icon: Award, label: '14+ Years Experience' },
                { icon: ShieldCheck, label: 'Comfort-First Care' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-3xl bg-white/78 p-5 shadow-sm">
                    <Icon className="text-teal" size={24} />
                    <p className="mt-4 text-sm font-extrabold leading-6 text-ink">{item.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-[1.5rem] border border-teal/10 bg-mint/45 p-6">
              <p className="text-base leading-8 text-ink/72">
                Every treatment plan is explained in plain language, with digital
                diagnostics and preventive guidance woven into each visit. The result is
                care that feels precise, reassuring, and easy to return to.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
