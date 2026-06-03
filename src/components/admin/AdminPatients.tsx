import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  createPatient,
  deletePatient,
  fetchAppointments,
  fetchPatients,
  updatePatient,
} from '../../lib/adminData';
import type { AppointmentRecord, PatientRecord } from '../../types';
import { AdminCard, AdminToolbar, EmptyState, ErrorState, LoadingState, Notice } from './AdminUi';

type PatientListItem = PatientRecord & {
  source: 'patient' | 'appointment';
  appointmentStatus?: AppointmentRecord['status'];
};

export function AdminPatients({ onDataChange }: { onDataChange: () => void }) {
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<PatientRecord | 'new' | null>(null);
  const [viewing, setViewing] = useState<PatientRecord | null>(null);

  const loadPatients = () => {
    setLoading(true);
    setError('');
    Promise.all([fetchPatients(), fetchAppointments()])
      .then(([patientRecords, appointmentRecords]) => {
        const completedOrCancelledPatients = appointmentRecords
          .filter(
            (appointment) =>
              appointment.status === 'completed' || appointment.status === 'cancelled',
          )
          .map(mapAppointmentToPatient);

        setPatients([
          ...patientRecords.map((patient) => ({ ...patient, source: 'patient' as const })),
          ...completedOrCancelledPatients,
        ]);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load patients.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadPatients, []);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return patients;
    return patients.filter((patient) =>
      [patient.name, patient.phone, patient.treatment_history, patient.notes]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [patients, search]);

  const runAction = async (message: string, action: () => Promise<void>) => {
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(message);
      loadPatients();
      onDataChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  if (loading) return <LoadingState label="Loading patients" />;

  return (
    <div>
      <AdminToolbar
        title="Patients"
        description="Maintain treated patient records, treatment history, and internal notes."
        action={
          <button type="button" className="primary-button" onClick={() => setEditing('new')}>
            <Plus size={18} />
            Add Patient
          </button>
        }
      />
      <Notice message={notice} />
      {error ? <ErrorState message={error} onRetry={loadPatients} /> : null}

      <AdminCard>
        <label className="relative mb-5 block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" size={18} />
          <input
            className="form-input pl-11"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patients"
          />
        </label>

        {filteredPatients.length === 0 ? (
          <EmptyState title="No patients found" description="Create a patient record to begin." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[880px] w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
                <tr>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Phone Number</th>
                  <th className="py-3 pr-4">Treatment History</th>
                  <th className="py-3 pr-4">Notes</th>
                  <th className="py-3 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/10">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td className="py-4 pr-4 font-extrabold">
                      <div className="flex flex-col gap-1">
                        {patient.name}
                        {patient.source === 'appointment' ? (
                          <span className="w-fit rounded-full bg-cloud px-2.5 py-1 text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-teal">
                            {patient.appointmentStatus} appointment
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-4 pr-4 text-ink/65">{patient.phone}</td>
                    <td className="max-w-xs truncate py-4 pr-4 text-ink/65">
                      {patient.treatment_history || 'No treatment history'}
                    </td>
                    <td className="max-w-xs truncate py-4 pr-4 text-ink/65">
                      {patient.notes || 'No notes'}
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex gap-2">
                        <TableIcon label="View" onClick={() => setViewing(patient)}>
                          <Eye size={16} />
                        </TableIcon>
                        {patient.source === 'patient' ? (
                          <>
                            <TableIcon label="Edit" onClick={() => setEditing(patient)}>
                              <Pencil size={16} />
                            </TableIcon>
                            <TableIcon
                              label="Delete"
                              danger
                              onClick={() => {
                                if (window.confirm('Delete this patient?')) {
                                  runAction('Patient deleted.', () => deletePatient(patient.id));
                                }
                              }}
                            >
                              <Trash2 size={16} />
                            </TableIcon>
                          </>
                        ) : null}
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
        <PatientEditor
          patient={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(values) =>
            runAction(editing === 'new' ? 'Patient created.' : 'Patient updated.', async () => {
              if (editing === 'new') {
                await createPatient(values);
              } else {
                await updatePatient(editing.id, values);
              }
              setEditing(null);
            })
          }
        />
      ) : null}

      {viewing ? <PatientRecordView patient={viewing} onClose={() => setViewing(null)} /> : null}
    </div>
  );
}

function mapAppointmentToPatient(appointment: AppointmentRecord): PatientListItem {
  const visitReason =
    appointment.reason === 'Other' && appointment.custom_reason
      ? appointment.custom_reason
      : appointment.reason;

  return {
    id: `appointment-${appointment.id}`,
    name: appointment.name,
    phone: appointment.phone,
    treatment_history: `${appointment.status === 'completed' ? 'Completed' : 'Cancelled'} appointment: ${visitReason} on ${appointment.appointment_date} at ${appointment.appointment_time.slice(0, 5)}.`,
    notes: appointment.address ? `Address: ${appointment.address}` : null,
    created_at: appointment.created_at,
    updated_at: appointment.updated_at,
    source: 'appointment',
    appointmentStatus: appointment.status,
  };
}

function PatientEditor({
  patient,
  onClose,
  onSave,
}: {
  patient: PatientRecord | null;
  onClose: () => void;
  onSave: (values: Pick<PatientRecord, 'name' | 'phone' | 'treatment_history' | 'notes'>) => void;
}) {
  const [name, setName] = useState(patient?.name ?? '');
  const [phone, setPhone] = useState(patient?.phone ?? '');
  const [history, setHistory] = useState(patient?.treatment_history ?? '');
  const [notes, setNotes] = useState(patient?.notes ?? '');

  return (
    <ModalShell title={patient ? 'Edit Patient' : 'Add Patient'} onClose={onClose}>
      <div className="grid gap-4">
        <label>
          <span className="mb-2 block text-sm font-bold">Name</span>
          <input className="form-input" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold">Phone Number</span>
          <input className="form-input" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold">Treatment History</span>
          <textarea className="form-input min-h-28 resize-none" value={history} onChange={(event) => setHistory(event.target.value)} />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold">Notes</span>
          <textarea className="form-input min-h-28 resize-none" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          className="primary-button flex-1"
          onClick={() =>
            onSave({
              name: name.trim(),
              phone: phone.trim(),
              treatment_history: history.trim() || null,
              notes: notes.trim() || null,
            })
          }
        >
          Save Patient
        </button>
        <button type="button" className="secondary-button flex-1" onClick={onClose}>
          Cancel
        </button>
      </div>
    </ModalShell>
  );
}

function PatientRecordView({ patient, onClose }: { patient: PatientRecord; onClose: () => void }) {
  return (
    <ModalShell title={patient.name} onClose={onClose}>
      <div className="space-y-5">
        <RecordBlock label="Phone Number" value={patient.phone} />
        <RecordBlock label="Treatment History" value={patient.treatment_history || 'No treatment history recorded.'} />
        <RecordBlock label="Notes" value={patient.notes || 'No notes recorded.'} />
      </div>
    </ModalShell>
  );
}

function RecordBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-cloud/70 p-4">
      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-teal">{label}</p>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-ink/72">{value}</p>
    </div>
  );
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Close modal" />
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-white p-6 shadow-luxury sm:rounded-[2rem]">
        <h3 className="mb-5 text-2xl font-extrabold">{title}</h3>
        {children}
      </div>
    </div>
  );
}

function TableIcon({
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
      className={`grid h-9 w-9 place-items-center rounded-full ${
        danger ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-cloud text-ink/70 hover:bg-mint hover:text-teal'
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
