import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { reasonOptions } from '../../data/siteData';
import { fetchBookedTimeSlots, submitAppointment } from '../../lib/appointmentService';
import {
  formatTimeSlot,
  generateTimeSlots,
  getMaxBookingDateInputValue,
  getTodayInputValue,
} from '../../lib/dateTime';
import type { AppointmentFormValues, AppointmentSubmission } from '../../types';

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

interface AppointmentFormProps {
  onDone?: () => void;
  successActionLabel?: string;
}

export function AppointmentForm({
  onDone,
  successActionLabel = 'Done',
}: AppointmentFormProps) {
  const [values, setValues] = useState<AppointmentFormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [availabilityError, setAvailabilityError] = useState('');
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const today = useMemo(() => getTodayInputValue(), []);
  const maxDate = useMemo(() => getMaxBookingDateInputValue(), []);
  const timeSlots = useMemo(() => generateTimeSlots(), []);
  const availableTimeSlots = useMemo(
    () => timeSlots.filter((slot) => !bookedSlots.has(slot)),
    [bookedSlots, timeSlots],
  );

  useEffect(() => {
    if (!values.appointmentDate || values.appointmentDate < today || values.appointmentDate > maxDate) {
      setBookedSlots(new Set());
      setAvailabilityError('');
      return;
    }

    let active = true;
    setIsLoadingSlots(true);
    setAvailabilityError('');

    fetchBookedTimeSlots(values.appointmentDate)
      .then((slots) => {
        if (!active) return;
        setBookedSlots(slots);
        setValues((current) =>
          current.appointmentTime && slots.has(current.appointmentTime)
            ? { ...current, appointmentTime: '' }
            : current,
        );
      })
      .catch((error: unknown) => {
        if (!active) return;
        setBookedSlots(new Set());
        setAvailabilityError(
          error instanceof Error
            ? error.message
            : 'Unable to load available appointment times.',
        );
      })
      .finally(() => {
        if (active) setIsLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [maxDate, today, values.appointmentDate]);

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
    } else if (bookedSlots.has(values.appointmentTime)) {
      nextErrors.appointmentTime = 'This time slot is already booked.';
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

  if (isSuccess) {
    return (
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
        {onDone ? (
          <button type="button" className="primary-button mt-5" onClick={onDone}>
            {successActionLabel}
          </button>
        ) : null}
      </motion.div>
    );
  }

  return (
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
            onChange={(event) => {
              updateField('appointmentDate', event.target.value);
              updateField('appointmentTime', '');
            }}
            className="form-input"
          />
        </Field>
        <Field label="Appointment Time" error={errors.appointmentTime}>
          <select
            name="appointmentTime"
            value={values.appointmentTime}
            onChange={(event) => updateField('appointmentTime', event.target.value)}
            className="form-input"
            disabled={
              !values.appointmentDate ||
              isLoadingSlots ||
              Boolean(availabilityError) ||
              availableTimeSlots.length === 0
            }
          >
            <option value="">
              {!values.appointmentDate
                ? 'Select date first'
                : isLoadingSlots
                  ? 'Loading slots...'
                  : availableTimeSlots.length === 0
                    ? 'No slots available'
                    : 'Select time'}
            </option>
            {availableTimeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {formatTimeSlot(slot)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {values.appointmentDate && !isLoadingSlots && bookedSlots.size > 0 ? (
        <p className="text-sm font-bold leading-6 text-ink/55">
          {bookedSlots.size} booked slot{bookedSlots.size === 1 ? '' : 's'} hidden for this date.
        </p>
      ) : null}

      {availabilityError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold leading-6 text-red-700">
          {availabilityError}
        </div>
      ) : null}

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
  );
}

export function Field({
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
