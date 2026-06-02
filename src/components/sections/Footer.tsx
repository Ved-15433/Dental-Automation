import { Facebook, Instagram, Linkedin, Sparkles } from 'lucide-react';
import { contactInfo, navItems } from '../../data/siteData';

export function Footer() {
  return (
    <footer className="border-t border-teal/10 bg-ink text-white">
      <div className="section-shell py-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-mint">
                <Sparkles size={22} />
              </span>
              <div>
                <p className="font-display text-xl font-bold">Lumina Dental Studio</p>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint">
                  Premium dental care
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/65">
              Modern dentistry, thoughtful service, and comfort-first treatment for every smile.
            </p>
          </div>

          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-mint">Links</p>
            <div className="mt-4 grid gap-3">
              {navItems.map((item) => (
                <a key={item.href} className="text-sm text-white/70 hover:text-white" href={item.href}>
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-mint">Contact</p>
            <div className="mt-4 space-y-3 text-sm leading-6 text-white/70">
              <p>{contactInfo.address}</p>
              <p>{contactInfo.phone}</p>
              <p>{contactInfo.email}</p>
            </div>
            <div className="mt-5 flex gap-3">
              {[Instagram, Facebook, Linkedin].map((Icon, index) => (
                <a
                  key={index}
                  href="#home"
                  aria-label="Social link"
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-sm text-white/50">
          © 2026 Lumina Dental Studio. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
