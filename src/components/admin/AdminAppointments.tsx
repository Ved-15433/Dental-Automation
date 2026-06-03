import { CheckCircle2, Clock3, Pencil, Search, Trash2, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  deleteAppointment,
  fetchAppointments,
  updateAppointment,
  updateAppointmentStatus,
} from '../../lib/adminData';
import { formatTimeSlot, generateTimeSlots } from '../../lib/dateTime';
import type { AppointmentRecord, AppointmentStatus, ReasonForVisit } from '../../types';
import { reasonOptions } from '../../data/siteData';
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
];

export function AdminAppointments({ onDataChange }: AdminAppointmentsProps) {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [editing, setEditing] = useState<AppointmentRecord | null>(null);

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
                        <IconButton label="Edit" onClick={() => setEditing(appointment)}>
                          <Pencil size={16} />
                        </IconButton>
                        <IconButton
                          label="Pending"
                          onClick={() =>
                            runAction('Appointment marked pending.', () =>
                              updateAppointmentStatus(appointment.id, 'pending'),
                            )
                          }
                        >
                          <Clock3 size={16} />
                        </IconButton>
                        <IconButton
                          label="Complete"
                          onClick={() =>
                            runAction('Appointment marked completed.', () =>
                              updateAppointmentStatus(appointment.id, 'completed'),
                            )
                          }
                        >
                          <CheckCircle2 size={16} />
                        </IconButton>
                        <IconButton
                          label="Cancel"
                          onClick={() =>
                            runAction('Appointment marked cancelled.', () =>
                              updateAppointmentStatus(appointment.id, 'cancelled'),
                            )
                          }
                        >
                          <XCircle size={16} />
                        </IconButton>
                        <IconButton
                          label="Delete"
                          danger
                          onClick={() => {
                            if (window.confirm('Delete this appointment?')) {
                              runAction('Appointment deleted.', () => deleteAppointment(appointment.id));
                            }
                          }}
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

      {editing ? (
        <AppointmentEditor
          appointment={editing}
          onClose={() => setEditing(null)}
          onSave={(values) =>
            runAction('Appointment updated.', async () => {
              await updateAppointment(editing.id, values);
              setEditing(null);
            })
          }
        />
      ) : null}
    </div>
  );
}

function AppointmentEditor({
  appointment,
  onClose,
  onSave,
}: {
  appointment: AppointmentRecord;
  onClose: () => void;
  onSave: (
    values: Pick<AppointmentRecord, 'name' | 'phone' | 'reason' | 'appointment_date' | 'appointment_time' | 'status'>,
  ) => void;
}) {
  const [name, setName] = useState(appointment.name);
  const [phone, setPhone] = useState(appointment.phone);
  const [reason, setReason] = useState<ReasonForVisit>(appointment.reason);
  const [date, setDate] = useState(appointment.appointment_date);
  const [time, setTime] = useState(appointment.appointment_time.slice(0, 5));
  const [status, setStatus] = useState<AppointmentStatus>(appointment.status);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Close editor" />
      <div className="relative w-full max-w-xl rounded-t-[2rem] bg-white p-6 shadow-luxury sm:rounded-[2rem]">
        <h3 className="text-2xl font-extrabold">Edit Appointment</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-bold">Patient Name</span>
            <input className="form-input" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Phone</span>
            <input className="form-input" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Reason</span>
            <select className="form-input" value={reason} onChange={(event) => setReason(event.target.value as ReasonForVisit)}>
              {reasonOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Status</span>
            <select className="form-input" value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus)}>
              {statusOptions.filter((value) => value !== 'all').map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Date</span>
            <input type="date" className="form-input" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Time</span>
            <select className="form-input" value={time} onChange={(event) => setTime(event.target.value)}>
              {generateTimeSlots().map((slot) => (
                <option key={slot} value={slot}>{formatTimeSlot(slot)}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" className="primary-button flex-1" onClick={() => onSave({ name, phone, reason, appointment_date: date, appointment_time: time, status })}>
            Save Changes
          </button>
          <button type="button" className="secondary-button flex-1" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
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
