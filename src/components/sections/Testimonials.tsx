import { motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';
import { testimonials } from '../../data/siteData';
import { SectionHeading } from '../ui/SectionHeading';

export function Testimonials() {
  return (
    <section id="testimonials" className="py-16 sm:py-24">
      <div className="section-shell">
        <SectionHeading
          eyebrow="Patient Stories"
          title="Care that patients remember for the right reasons."
          description="A calm experience, clear communication, and clinical excellence show up in every visit."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.article
              key={testimonial.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-70px' }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -6 }}
              className="rounded-[1.7rem] border border-white/80 bg-white/78 p-7 shadow-soft backdrop-blur"
            >
              <Quote className="text-teal/65" size={32} />
              <div className="mt-5 flex gap-1 text-champagne">
                {Array.from({ length: testimonial.rating }).map((_, starIndex) => (
                  <Star key={starIndex} size={18} fill="currentColor" />
                ))}
              </div>
              <p className="mt-5 min-h-28 text-base leading-8 text-ink/70">
                “{testimonial.quote}”
              </p>
              <div className="mt-6 border-t border-ink/8 pt-5">
                <p className="font-extrabold text-ink">{testimonial.name}</p>
                <p className="mt-1 text-sm font-semibold text-teal">{testimonial.treatment}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
