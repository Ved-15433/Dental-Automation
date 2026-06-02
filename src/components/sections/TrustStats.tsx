import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { trustStats } from '../../data/siteData';

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => `${Math.round(latest).toLocaleString()}${suffix}`);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(count, value, { duration: 1.9, ease: 'easeOut' });
    return controls.stop;
  }, [count, isInView, value]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
}

export function TrustStats() {
  return (
    <section className="py-12 sm:py-16">
      <div className="section-shell">
        <div className="grid gap-4 rounded-[2rem] border border-white/75 bg-white/65 p-4 shadow-soft backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">
          {trustStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                whileHover={{ y: -4 }}
                className="rounded-3xl bg-white/80 p-6 shadow-sm"
              >
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-teal">
                  <Icon size={22} />
                </div>
                <p className="text-3xl font-extrabold text-ink">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-sm font-semibold text-ink/58">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
