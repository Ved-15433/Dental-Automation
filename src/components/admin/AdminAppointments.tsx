import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Clock3, RotateCcw, Search, Trash2, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  fetchAppointments,
  markAppointmentPending,
  moveAppointmentToLeads,
  moveAppointmentToPatients,
  sendAppointmentToReview,
} from '../../lib/adminData';
import type { AppointmentRecord, AppointmentStatus } from '../../types';
import { AdminCard, AdminToolbar, EmptyState, ErrorState, LoadingState, Notice, StatusBadge } from './AdminUi';

interface AdminAppointmentsProps {
  onDataChange: () => void;
}

const statusOptions: Array<AppointmentStatus | 'all'> = [
  'all',
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'treated',
];

type AppointmentActionKind = 'pending' | 'treated' | 'cancel' | 'review';

interface AppointmentActionConfirmation {
  kind: AppointmentActionKind;
  appointment: AppointmentRecord;
}

export function AdminAppointments({ onDataChange }: AdminAppointmentsProps) {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AppointmentRecord | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [followUpTarget, setFollowUpTarget] = useState<AppointmentRecord | null>(null);
  const [followUpSubmitting, setFollowUpSubmitting] = useState(false);
  const [actionConfirmation, setActionConfirmation] =
    useState<AppointmentActionConfirmation | null>(null);
  const [actionSubmitting, setActionSubmitting] = useState(false);

  const loadAppointments = () => {
    setLoading(true);
    setError('');
    fetchAppointments()
      .then(setAppointments)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load appointments.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadAppointments, []);

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return appointments
      .filter((appointment) => {
        const matchesSearch =
          !query ||
          [appointment.name, appointment.phone, appointment.reason, appointment.status]
            .join(' ')
            .toLowerCase()
            .includes(query);
        const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter;
        const matchesDate = !dateFilter || appointment.appointment_date === dateFilter;
        return matchesSearch && matchesStatus && matchesDate;
      })
      .sort((a, b) => {
        const firstDateTime = `${a.appointment_date}T${a.appointment_time}`;
        const secondDateTime = `${b.appointment_date}T${b.appointment_time}`;
        return firstDateTime.localeCompare(secondDateTime);
      });
  }, [appointments, dateFilter, search, statusFilter]);

  const runAction = async (label: string, action: () => Promise<void>) => {
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(label);
      loadAppointments();
      onDataChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const confirmDeleteAppointment = async () => {
    if (!deleteTarget) return;

    setDeleteSubmitting(true);
    await runAction('Appointment moved to Leads.', () => moveAppointmentToLeads(deleteTarget));
    setDeleteSubmitting(false);
    setDeleteTarget(null);
  };

  const confirmMoveToPatients = async (followUpDate: string) => {
    if (!followUpTarget) return;

    setFollowUpSubmitting(true);
    await runAction('Appointment marked treated and copied to Patients.', () =>
      moveAppointmentToPatients(followUpTarget, followUpDate),
    );
    setFollowUpSubmitting(false);
    setFollowUpTarget(null);
  };

  const confirmAppointmentAction = async () => {
    if (!actionConfirmation) return;

    const { appointment, kind } = actionConfirmation;

    if (kind === 'treated') {
      setActionConfirmation(null);
      setFollowUpTarget(appointment);
      return;
    }

    setActionSubmitting(true);

    if (kind === 'pending') {
      await runAction('Appointment marked pending.', () => markAppointmentPending(appointment));
    } else if (kind === 'cancel') {
      await runAction('Appointment cancelled and moved to Leads.', () =>
        moveAppointmentToLeads(appointment, { sendCancellationWebhook: true }),
      );
    } else {
      await runAction('Appointment moved back to requests for review.', () =>
        sendAppointmentToReview(appointment),
      );
    }

    setActionSubmitting(false);
    setActionConfirmation(null);
  };

  if (loading) return <LoadingState label="Loading appointments" />;

  return (
    <div>
      <AdminToolbar
        title="Appointments"
        description="Search, update, and manage all patient appointment requests."
      />
      <Notice message={notice} />
      {error ? <ErrorState message={error} onRetry={loadAppointments} /> : null}

      <AdminCard>
        <div className="mb-5 grid gap-3 md:grid-cols-[1fr_14rem_14rem]">
          <label className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" size={18} />
            <input
              className="form-input pl-11"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search appointments"
            />
          </label>
          <select
            className="form-input"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as AppointmentStatus | 'all')}
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === 'all' ? 'All statuses' : status}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="date"
              className="form-input"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter appointments by date"
            />
            {dateFilter ? (
              <button
                type="button"
                className="secondary-button min-h-0 shrink-0 px-4 py-2"
                onClick={() => setDateFilter('')}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>

        {filteredAppointments.length === 0 ? (
          <EmptyState title="No appointments found" description="Try another search or filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[980px] w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
                <tr>
                  <th className="py-3 pr-4">Patient Name</th>
                  <th className="py-3 pr-4">Phone Number</th>
                  <th className="py-3 pr-4">Reason</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Time</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/10">
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="py-4 pr-4 font-extrabold">{appointment.name}</td>
                    <td className="py-4 pr-4 text-ink/65">{appointment.phone}</td>
                    <td className="py-4 pr-4 text-ink/65">
                      {appointment.reason === 'Other' && appointment.custom_reason
                        ? appointment.custom_reason
                        : appointment.reason}
                    </td>
                    <td className="py-4 pr-4 text-ink/65">{appointment.appointment_date}</td>
                    <td className="py-4 pr-4 text-ink/65">{appointment.appointment_time}</td>
                    <td className="py-4 pr-4">
                      <StatusBadge status={appointment.status} />
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap gap-2">
                        <IconButton
                          label="Pending"
                          onClick={() =>
                            setActionConfirmation({ kind: 'pending', appointment })
                          }
                        >
                          <Clock3 size={16} />
                        </IconButton>
                        <IconButton
                          label="Treated"
                          onClick={() =>
                            setActionConfirmation({ kind: 'treated', appointment })
                          }
                        >
                          <CheckCircle2 size={16} />
                        </IconButton>
                        <IconButton
                          label="Cancel"
                          onClick={() =>
                            setActionConfirmation({ kind: 'cancel', appointment })
                          }
                        >
                          <XCircle size={16} />
                        </IconButton>
                        <IconButton
                          label="Review"
                          onClick={() =>
                            setActionConfirmation({ kind: 'review', appointment })
                          }
                        >
                          <RotateCcw size={16} />
                        </IconButton>
                        <IconButton
                          label="Delete"
                          danger
                          onClick={() => setDeleteTarget(appointment)}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <AnimatePresence>
        {deleteTarget ? (
          <DeleteAppointmentModal
            appointment={deleteTarget}
            isDeleting={deleteSubmitting}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={confirmDeleteAppointment}
          />
        ) : null}
        {followUpTarget ? (
          <FollowUpDateModal
            appointment={followUpTarget}
            isSubmitting={followUpSubmitting}
            onCancel={() => setFollowUpTarget(null)}
            onConfirm={confirmMoveToPatients}
          />
        ) : null}
        {actionConfirmation ? (
          <AppointmentActionConfirmationModal
            confirmation={actionConfirmation}
            isSubmitting={actionSubmitting}
            onCancel={() => setActionConfirmation(null)}
            onConfirm={confirmAppointmentAction}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function getAppointmentActionCopy(kind: AppointmentActionKind) {
  if (kind === 'pending') {
    return {
      title: 'Mark Pending?',
      description: 'This will mark the appointment as pending and remove any matching patient copy.',
      confirmLabel: 'Mark Pending',
    };
  }

  if (kind === 'treated') {
    return {
      title: 'Mark Treated?',
      description: 'This will ask for a follow up date before copying the appointment to Patients.',
      confirmLabel: 'Continue',
    };
  }

  if (kind === 'cancel') {
    return {
      title: 'Cancel Appointment?',
      description: 'This will remove the appointment from the schedule, move the contact to Leads, and send the cancellation webhook.',
      confirmLabel: 'Cancel Appointment',
    };
  }

  return {
    title: 'Send For Review?',
    description: 'This will move the appointment back to Appointment Requests for review.',
    confirmLabel: 'Send For Review',
  };
}

function AppointmentActionConfirmationModal({
  confirmation,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  confirmation: AppointmentActionConfirmation;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { appointment, kind } = confirmation;
  const copy = getAppointmentActionCopy(kind);
  const isDanger = kind === 'cancel';

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onCancel]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/45 px-4 py-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-action-confirmation-title"
        className="w-full max-w-md rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-luxury"
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <div
          className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl shadow-soft ${
            isDanger ? 'bg-red-50 text-red-700' : 'bg-mint text-teal'
          }`}
        >
          <AlertTriangle size={26} strokeWidth={2.4} />
        </div>

        <h2 id="appointment-action-confirmation-title" className="font-display text-3xl font-extrabold text-ink">
          {copy.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-ink/65">{copy.description}</p>

        <div className="mt-5 rounded-2xl border border-teal/10 bg-cloud/70 p-4 text-sm text-ink/70">
          <div className="font-extrabold text-ink">{appointment.name}</div>
          <div className="mt-1">
            {appointment.appointment_date} at {appointment.appointment_time}
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="secondary-button justify-center px-6"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Go Back
          </button>
          <button
            type="button"
            className={`justify-center rounded-full px-6 py-3 font-extrabold shadow-soft transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isDanger
                ? 'bg-red-700 text-white hover:bg-red-800'
                : 'bg-teal text-white hover:-translate-y-0.5 hover:bg-ink'
            }`}
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Working...' : copy.confirmLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function getDefaultFollowUpDate(appointmentDate: string) {
  const date = new Date(`${appointmentDate}T00:00:00`);
  date.setMonth(date.getMonth() + 3);
  return date.toISOString().slice(0, 10);
}

function FollowUpDateModal({
  appointment,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  appointment: AppointmentRecord;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (followUpDate: string) => void;
}) {
  const [followUpDate, setFollowUpDate] = useState(() =>
    getDefaultFollowUpDate(appointment.appointment_date),
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onCancel]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/45 px-4 py-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="follow-up-date-title"
        className="w-full max-w-md rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-luxury"
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-teal shadow-soft">
          <CheckCircle2 size={26} strokeWidth={2.4} />
        </div>

        <h2 id="follow-up-date-title" className="font-display text-3xl font-extrabold text-ink">
          Follow Up Date
        </h2>
        <p className="mt-3 text-sm leading-6 text-ink/65">
          Choose the follow up date before moving {appointment.name} to Patients.
        </p>

        <div className="mt-5 rounded-2xl border border-teal/10 bg-cloud/70 p-4 text-sm text-ink/70">
          <div className="font-extrabold text-ink">{appointment.name}</div>
          <div className="mt-1">
            {appointment.appointment_date} at {appointment.appointment_time}
          </div>
        </div>

        <label className="mt-5 block">
          <span className="mb-2 block text-sm font-extrabold text-ink/75">Follow Up Date</span>
          <input
            type="date"
            className="form-input"
            value={followUpDate}
            onChange={(event) => setFollowUpDate(event.target.value)}
          />
        </label>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="secondary-button justify-center px-6"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="primary-button justify-center px-6"
            onClick={() => onConfirm(followUpDate)}
            disabled={isSubmitting || !followUpDate}
          >
            {isSubmitting ? 'Saving...' : 'Move to Patients'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function DeleteAppointmentModal({
  appointment,
  isDeleting,
  onCancel,
  onConfirm,
}: {
  appointment: AppointmentRecord;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDeleting, onCancel]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/45 px-4 py-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-appointment-title"
        aria-describedby="delete-appointment-description"
        className="w-full max-w-md rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-luxury"
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-teal shadow-soft">
          <AlertTriangle size={26} strokeWidth={2.4} />
        </div>

        <h2 id="delete-appointment-title" className="font-display text-3xl font-extrabold text-ink">
          Delete Appointment?
        </h2>
        <p id="delete-appointment-description" className="mt-3 text-sm leading-6 text-ink/65">
          This will remove {appointment.name}'s appointment from the schedule and move the patient
          record to Leads. This action cannot be undone from this screen.
        </p>

        <div className="mt-5 rounded-2xl border border-teal/10 bg-cloud/70 p-4 text-sm text-ink/70">
          <div className="font-extrabold text-ink">{appointment.name}</div>
          <div className="mt-1">
            {appointment.appointment_date} at {appointment.appointment_time}
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="secondary-button justify-center px-6"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-full bg-red-700 px-6 py-3 font-extrabold text-white shadow-soft transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function IconButton({
  label,
  children,
  onClick,
  danger = false,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`grid h-9 w-9 place-items-center rounded-full transition ${
        danger ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-cloud text-ink/70 hover:bg-mint hover:text-teal'
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
