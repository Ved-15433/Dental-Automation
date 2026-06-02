import { ArrowRight, Phone, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { contactInfo } from '../../data/siteData';
import { PromoCarousel } from './PromoCarousel';

interface HeroProps {
  onBook: () => void;
}

export function Hero({ onBook }: HeroProps) {
  return (
    <section id="home" className="relative overflow-hidden pt-28 sm:pt-32">
      <motion.div
        className="absolute left-[-8rem] top-24 h-72 w-72 rounded-full bg-mint/70 blur-3xl"
        animate={{ x: [0, 28, 0], y: [0, 18, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-[-10rem] top-10 h-96 w-96 rounded-full bg-champagne/70 blur-3xl"
        animate={{ x: [0, -22, 0], y: [0, 24, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="section-shell relative grid min-h-[calc(100vh-7rem)] items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-teal/15 bg-white/70 px-4 py-2 text-sm font-bold text-teal shadow-sm backdrop-blur">
            <ShieldCheck size={17} />
            Advanced dental care with a calm touch
          </div>
          <h1 className="mt-7 max-w-4xl font-display text-5xl font-bold leading-[1.04] text-ink sm:text-6xl lg:text-7xl">
            Premium smile care for a healthier, brighter you.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/68 sm:text-xl">
            Experience modern dentistry with precision treatments, gentle care,
            and a boutique clinic environment designed around your comfort.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="primary-button" onClick={onBook}>
              Book Appointment
              <ArrowRight size={18} />
            </button>
            <a className="secondary-button" href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}>
              <Phone size={18} />
              Call Now
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
          className="relative"
        >
          <div className="glass-panel rounded-[2rem] p-3 sm:p-4">
            <div className="relative overflow-hidden rounded-[1.5rem] bg-cloud">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1400&q=80"
                alt="Premium dental treatment room"
                className="h-[24rem] w-full object-cover sm:h-[34rem]"
              />
              <div className="absolute inset-x-4 bottom-4">
                <PromoCarousel />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
