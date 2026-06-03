import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, MessageCircleHeart, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { reasonOptions } from '../../data/siteData';
import { submitLead } from '../../lib/leadService';
import { DuplicateLeadError, type LeadFormValues, type LeadSubmission } from '../../types';
import { Field } from '../appointment/AppointmentForm';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type LeadErrors = Partial<Record<keyof LeadFormValues, string>>;

const initialLeadValues: LeadFormValues = {
  name: '',
  contact: '',
  reason: '',
  customReason: '',
};

export function LeadModal({ isOpen, onClose }: LeadModalProps) {
  const [values, setValues] = useState<LeadFormValues>(initialLeadValues);
  const [errors, setErrors] = useState<LeadErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [duplicateMessage, setDuplicateMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  const updateField = (field: keyof LeadFormValues, value: string) => {
    setValues((current) => ({
      ...current,
      [field]: value,
      ...(field === 'reason' && value !== 'Other' ? { customReason: '' } : {}),
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError('');
    setDuplicateMessage('');
    setIsSuccess(false);
  };

  const validate = () => {
    const nextErrors: LeadErrors = {};
    const phonePattern = /^[+]?[\d\s()-]{8,16}$/;

    if (!values.name.trim()) nextErrors.name = 'Name is required.';
    if (!values.contact.trim()) {
      nextErrors.contact = 'Contact number is required.';
    } else if (!phonePattern.test(values.contact.trim())) {
      nextErrors.contact = 'Enter a valid contact number.';
    }
    if (!values.reason) nextErrors.reason = 'Select a reason.';
    if (values.reason === 'Other' && !values.customReason.trim()) {
      nextErrors.customReason = 'Please specify the reason.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !values.reason) return;

    const payload: LeadSubmission = {
      name: values.name.trim(),
      contact: values.contact.trim(),
      reason: values.reason,
      customReason: values.reason === 'Other' ? values.customReason.trim() : undefined,
    };

    setIsSubmitting(true);
    setSubmitError('');
    setDuplicateMessage('');
    try {
      await submitLead(payload);
      setValues(initialLeadValues);
      setErrors({});
      setIsSuccess(true);
    } catch (error) {
      if (error instanceof DuplicateLeadError) {
        setDuplicateMessage(error.message);
      } else {
        setSubmitError(error instanceof Error ? error.message : 'Unable to save your details.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeAndReset = () => {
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
          aria-labelledby="lead-title"
        >
          <button
            className="absolute inset-0 h-full w-full cursor-default"
            type="button"
            aria-label="Close lead form"
            onClick={closeAndReset}
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] border border-white/80 bg-white p-5 shadow-luxury sm:max-w-xl sm:rounded-[2rem] sm:p-7"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-teal">
                  <MessageCircleHeart size={24} />
                </div>
                <p className="eyebrow">Quick Help</p>
                <h2 id="lead-title" className="mt-2 font-display text-3xl font-bold">
                  Tell us what you need
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink/62">
                  Share your details and our clinic team will guide you shortly.
                </p>
              </div>
              <button
                type="button"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cloud text-ink transition hover:bg-mint"
                aria-label="Close modal"
                onClick={closeAndReset}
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
                <h3 className="mt-4 text-xl font-extrabold text-ink">Thanks, we received it</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  Our clinic team will contact you soon.
                </p>
                <button type="button" className="primary-button mt-5" onClick={closeAndReset}>
                  Done
                </button>
              </motion.div>
            ) : (
              <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
                <Field label="Full Name" error={errors.name}>
                  <input
                    className="form-input"
                    value={values.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Enter your name"
                  />
                </Field>
                <Field label="Contact Number" error={errors.contact}>
                  <input
                    className="form-input"
                    value={values.contact}
                    onChange={(event) => updateField('contact', event.target.value)}
                    placeholder="+91 98765 43210"
                    inputMode="tel"
                  />
                </Field>
                <Field label="Reason" error={errors.reason}>
                  <select
                    className="form-input"
                    value={values.reason}
                    onChange={(event) => updateField('reason', event.target.value)}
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
                          className="form-input"
                          value={values.customReason}
                          onChange={(event) => updateField('customReason', event.target.value)}
                          placeholder="Tell us the reason"
                        />
                      </Field>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                {submitError ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold leading-6 text-red-700">
                    {submitError}
                  </div>
                ) : null}

                {duplicateMessage ? (
                  <div className="rounded-2xl border border-teal/15 bg-mint/60 px-4 py-3 text-sm font-bold leading-6 text-teal">
                    {duplicateMessage}
                  </div>
                ) : null}

                <button type="submit" className="primary-button w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Saving details
                    </>
                  ) : (
                    'Submit Details'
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
