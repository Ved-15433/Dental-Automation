import { CalendarDays, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { AppointmentForm } from '../appointment/AppointmentForm';

export function AppointmentBookingSection() {
  return (
    <section id="book-appointment" className="py-16 sm:py-24">
      <div className="section-shell">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
          >
            <p className="eyebrow">Book Appointment</p>
            <h2 className="mt-3 font-display text-4xl font-bold text-ink sm:text-5xl">
              Choose your visit slot directly.
            </h2>
            <p className="mt-5 text-base leading-8 text-ink/65">
              Pick a date within the next 10 days and a clinic-hour time slot.
              Your request will be saved instantly for the clinic team.
            </p>
            <div className="mt-6 grid gap-3 rounded-[1.5rem] bg-mint/45 p-5">
              <div className="flex gap-3">
                <CalendarDays className="mt-0.5 shrink-0 text-teal" size={20} />
                <p className="text-sm font-bold leading-6 text-ink/72">
                  Available between 09:00 AM and 07:00 PM.
                </p>
              </div>
              <div className="flex gap-3">
                <ShieldCheck className="mt-0.5 shrink-0 text-teal" size={20} />
                <p className="text-sm font-bold leading-6 text-ink/72">
                  All submissions are stored securely in Supabase.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55 }}
            className="rounded-[2rem] border border-white/80 bg-white/78 p-5 shadow-luxury backdrop-blur-xl sm:p-7"
          >
            <AppointmentForm />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
