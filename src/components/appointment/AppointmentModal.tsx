import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, CheckCircle2, Loader2, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { reasonOptions } from '../../data/siteData';
import { submitAppointment } from '../../lib/appointmentService';
import {
  formatTimeSlot,
  generateTimeSlots,
  getMaxBookingDateInputValue,
  getTodayInputValue,
} from '../../lib/dateTime';
import type { AppointmentFormValues, AppointmentSubmission } from '../../types';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FormErrors = Partial<Record<keyof AppointmentFormValues, string>>;

const initialValues: AppointmentFormValues = {
  fullName: '',
  address: '',
  contactNumber: '',
  reason: '',
  customReason: '',
  appointmentDate: '',
  appointmentTime: '',
};

export function AppointmentModal({ isOpen, onClose }: AppointmentModalProps) {
  const [values, setValues] = useState<AppointmentFormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const today = useMemo(() => getTodayInputValue(), []);
  const maxDate = useMemo(() => getMaxBookingDateInputValue(), []);
  const timeSlots = useMemo(() => generateTimeSlots(), []);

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

  const updateField = (field: keyof AppointmentFormValues, value: string) => {
    setValues((current) => ({
      ...current,
      [field]: value,
      ...(field === 'reason' && value !== 'Other' ? { customReason: '' } : {}),
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError('');
    setIsSuccess(false);
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const phonePattern = /^[+]?[\d\s()-]{8,16}$/;

    if (!values.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!values.address.trim()) nextErrors.address = 'Address is required.';
    if (!values.contactNumber.trim()) {
      nextErrors.contactNumber = 'Contact number is required.';
    } else if (!phonePattern.test(values.contactNumber.trim())) {
      nextErrors.contactNumber = 'Enter a valid phone number.';
    }

    if (!values.reason) nextErrors.reason = 'Select a reason for visit.';
    if (values.reason === 'Other' && !values.customReason.trim()) {
      nextErrors.customReason = 'Please specify the reason.';
    }

    if (!values.appointmentDate) {
      nextErrors.appointmentDate = 'Select an appointment date.';
    } else if (values.appointmentDate < today) {
      nextErrors.appointmentDate = 'Past dates are not available.';
    } else if (values.appointmentDate > maxDate) {
      nextErrors.appointmentDate = 'Choose a date within the next 10 days.';
    }

    if (!values.appointmentTime) {
      nextErrors.appointmentTime = 'Select an appointment time.';
    } else if (!timeSlots.includes(values.appointmentTime)) {
      nextErrors.appointmentTime = 'Choose a valid clinic time slot.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !values.reason) return;

    const payload: AppointmentSubmission = {
      fullName: values.fullName.trim(),
      address: values.address.trim(),
      contactNumber: values.contactNumber.trim(),
      reason: values.reason,
      customReason: values.reason === 'Other' ? values.customReason.trim() : undefined,
      appointmentDate: values.appointmentDate,
      appointmentTime: values.appointmentTime,
    };

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await submitAppointment(payload);
      setValues(initialValues);
      setIsSuccess(true);
      setErrors({});
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to save the appointment. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeAndResetSuccess = () => {
    onClose();
    window.setTimeout(() => setIsSuccess(false), 250);
  };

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
            onClick={closeAndResetSuccess}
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
                onClick={closeAndResetSuccess}
              >
                <X size={21} />
              </button>
            </div>

            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-[1.5rem] border border-teal/15 bg-mint/60 p-6 text-center"
              >
                <CheckCircle2 className="mx-auto text-teal" size={44} />
                <h3 className="mt-4 text-xl font-extrabold text-ink">Appointment request sent</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  Your request has been saved. Our clinic team will contact you shortly.
                </p>
                <button type="button" className="primary-button mt-5" onClick={closeAndResetSuccess}>
                  Done
                </button>
              </motion.div>
            ) : (
              <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full Name" error={errors.fullName}>
                    <input
                      name="fullName"
                      value={values.fullName}
                      onChange={(event) => updateField('fullName', event.target.value)}
                      className="form-input"
                      placeholder="Enter your name"
                    />
                  </Field>
                  <Field label="Contact Number" error={errors.contactNumber}>
                    <input
                      name="contactNumber"
                      value={values.contactNumber}
                      onChange={(event) => updateField('contactNumber', event.target.value)}
                      className="form-input"
                      placeholder="+91 98765 43210"
                      inputMode="tel"
                    />
                  </Field>
                </div>

                <Field label="Address" error={errors.address}>
                  <textarea
                    name="address"
                    value={values.address}
                    onChange={(event) => updateField('address', event.target.value)}
                    className="form-input min-h-24 resize-none"
                    placeholder="Enter your address"
                  />
                </Field>

                <Field label="Reason For Visit" error={errors.reason}>
                  <select
                    name="reason"
                    value={values.reason}
                    onChange={(event) => updateField('reason', event.target.value)}
                    className="form-input"
                  >
                    <option value="">Select reason</option>
                    {reasonOptions.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                </Field>

                <AnimatePresence>
                  {values.reason === 'Other' ? (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <Field label="Please specify" error={errors.customReason}>
                        <input
                          name="customReason"
                          value={values.customReason}
                          onChange={(event) => updateField('customReason', event.target.value)}
                          className="form-input"
                          placeholder="Tell us the reason"
                        />
                      </Field>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Appointment Date" error={errors.appointmentDate}>
                    <input
                      type="date"
                      name="appointmentDate"
                      min={today}
                      max={maxDate}
                      value={values.appointmentDate}
                      onChange={(event) => updateField('appointmentDate', event.target.value)}
                      className="form-input"
                    />
                  </Field>
                  <Field label="Appointment Time" error={errors.appointmentTime}>
                    <select
                      name="appointmentTime"
                      value={values.appointmentTime}
                      onChange={(event) => updateField('appointmentTime', event.target.value)}
                      className="form-input"
                    >
                      <option value="">Select time</option>
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {formatTimeSlot(slot)}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                {submitError ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold leading-6 text-red-700">
                    {submitError}
                  </div>
                ) : null}

                <button type="submit" className="primary-button mt-2 w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Sending request
                    </>
                  ) : (
                    'Confirm Appointment'
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-extrabold text-ink/76">{label}</span>
      {children}
      {error ? <span className="mt-2 block text-sm font-bold text-red-600">{error}</span> : null}
    </label>
  );
}
