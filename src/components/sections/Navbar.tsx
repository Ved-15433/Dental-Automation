import { Menu, Phone, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { contactInfo, navItems } from '../../data/siteData';

interface NavbarProps {
  onBook: () => void;
}

export function Navbar({ onBook }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition ${
        isScrolled ? 'bg-white/75 shadow-sm backdrop-blur-xl' : 'bg-white/25 backdrop-blur-md'
      }`}
    >
      <nav className="section-shell flex h-20 items-center justify-between">
        <a href="#home" className="flex items-center gap-3" aria-label="Lumina Dental home">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal text-white shadow-soft">
            <Sparkles size={22} />
          </span>
          <span>
            <span className="block font-display text-xl font-bold leading-5">Lumina</span>
            <span className="block text-xs font-bold uppercase tracking-[0.18em] text-teal">
              Dental Studio
            </span>
          </span>
        </a>

        <div className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-ink/70 transition hover:text-teal"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <button className="secondary-button" type="button" onClick={onBook}>
            Book Appointment
          </button>
          <a className="primary-button" href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}>
            <Phone size={18} />
            Call Now
          </a>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full bg-white/80 shadow-sm lg:hidden"
          aria-label="Toggle navigation"
          onClick={() => setIsMenuOpen((value) => !value)}
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {isMenuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="section-shell pb-5 lg:hidden"
          >
            <div className="rounded-[1.5rem] border border-white/80 bg-white/90 p-3 shadow-soft backdrop-blur-xl">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-sm font-bold text-ink/75 hover:bg-cloud"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button type="button" className="secondary-button w-full" onClick={onBook}>
                  Book Appointment
                </button>
                <a className="primary-button w-full" href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}>
                  <Phone size={18} />
                  Call Now
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
