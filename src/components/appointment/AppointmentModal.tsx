import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, X } from 'lucide-react';
import { useEffect } from 'react';
import { AppointmentForm } from './AppointmentForm';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AppointmentModal({ isOpen, onClose }: AppointmentModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-end bg-ink/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="appointment-title"
        >
          <button
            className="absolute inset-0 h-full w-full cursor-default"
            type="button"
            aria-label="Close appointment form"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] border border-white/80 bg-white p-5 shadow-luxury sm:max-w-2xl sm:rounded-[2rem] sm:p-7"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-teal">
                  <CalendarDays size={24} />
                </div>
                <p className="eyebrow">Appointment</p>
                <h2 id="appointment-title" className="mt-2 font-display text-3xl font-bold">
                  Book your visit
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink/62">
                  Choose a convenient slot between 09:00 AM and 07:00 PM.
                </p>
              </div>
              <button
                type="button"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cloud text-ink transition hover:bg-mint"
                aria-label="Close modal"
                onClick={onClose}
              >
                <X size={21} />
              </button>
            </div>
            <AppointmentForm onDone={onClose} />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
