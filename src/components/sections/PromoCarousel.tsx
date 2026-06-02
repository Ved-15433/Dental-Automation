import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { promos } from '../../data/siteData';

export function PromoCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activePromo = promos[activeIndex];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % promos.length);
    }, 3600);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/75 bg-white/82 p-3 shadow-luxury backdrop-blur-xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={activePromo.id}
          initial={{ opacity: 0, x: 36 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -36 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="grid grid-cols-[5.5rem_1fr] items-center gap-3 sm:grid-cols-[7rem_1fr]"
        >
          <img
            src={activePromo.imageUrl}
            alt=""
            className="h-24 w-full rounded-2xl object-cover sm:h-28"
          />
          <div className="min-w-0">
            <span className="rounded-full bg-mint px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-teal">
              {activePromo.tag}
            </span>
            <h3 className="mt-2 truncate text-lg font-extrabold text-ink sm:text-2xl">
              {activePromo.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm leading-6 text-ink/65">
              {activePromo.description}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex gap-1.5">
          {promos.map((promo, index) => (
            <button
              key={promo.id}
              type="button"
              aria-label={`Show ${promo.title}`}
              className={`h-1.5 rounded-full transition-all ${
                index === activeIndex ? 'w-8 bg-teal' : 'w-2 bg-teal/25'
              }`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-teal">
          View offer <ArrowRight size={14} />
        </span>
      </div>
    </div>
  );
}
