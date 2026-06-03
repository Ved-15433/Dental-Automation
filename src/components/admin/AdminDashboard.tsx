import { CalendarCheck, CalendarClock, CheckCircle2, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { fetchAppointments, fetchPatients } from '../../lib/adminData';
import type { AppointmentRecord, PatientRecord } from '../../types';
import { AdminCard, AdminToolbar, ErrorState, LoadingState, StatusBadge } from './AdminUi';

export function AdminDashboard({ refreshToken }: { refreshToken: number }) {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([fetchAppointments(), fetchPatients()])
      .then(([appointmentData, patientData]) => {
        if (!active) return;
        setAppointments(appointmentData);
        setPatients(patientData);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [refreshToken]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) => !dateFilter || appointment.appointment_date === dateFilter,
    );
  }, [appointments, dateFilter]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return [
      {
        label: 'Total Appointments',
        value: filteredAppointments.length,
        icon: CalendarCheck,
      },
      {
        label: 'Upcoming Appointments',
        value: filteredAppointments.filter(
          (appointment) =>
            appointment.appointment_date >= today && appointment.status !== 'cancelled',
        ).length,
        icon: CalendarClock,
      },
      {
        label: 'Completed Appointments',
        value: filteredAppointments.filter((appointment) => appointment.status === 'completed').length,
        icon: CheckCircle2,
      },
      {
        label: 'Total Patients',
        value: patients.length,
        icon: Users,
      },
    ];
  }, [filteredAppointments, patients]);

  if (loading) return <LoadingState label="Loading dashboard" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div>
      <AdminToolbar
        title="Clinic Overview"
        description={
          dateFilter
            ? `Showing appointment metrics for ${dateFilter}.`
            : "A quick operational snapshot for today's clinic management."
        }
        action={
          <div className="flex gap-2">
            <input
              type="date"
              className="form-input min-w-56"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter dashboard by appointment date"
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
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <AdminCard key={stat.label}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-ink/55">{stat.label}</p>
                  <p className="mt-3 text-4xl font-extrabold text-ink">{stat.value}</p>
                </div>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-teal">
                  <Icon size={23} />
                </span>
              </div>
            </AdminCard>
          );
        })}
      </div>

      <AdminCard className="mt-6">
        <h3 className="text-lg font-extrabold text-ink">Recent Appointments</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
              <tr>
                <th className="py-3 pr-4">Patient</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Time</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal/10">
              {filteredAppointments.slice(0, 6).map((appointment) => (
                <tr key={appointment.id}>
                  <td className="py-3 pr-4 font-bold">{appointment.name}</td>
                  <td className="py-3 pr-4 text-ink/65">{appointment.appointment_date}</td>
                  <td className="py-3 pr-4 text-ink/65">{appointment.appointment_time}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={appointment.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAppointments.length === 0 ? (
            <p className="py-8 text-center text-sm font-bold text-ink/50">No appointments yet.</p>
          ) : null}
        </div>
      </AdminCard>
    </div>
  );
}
