import { CheckCircle2, Pencil, Search, Trash2, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  confirmAppointmentRequest,
  fetchPendingAppointmentRequests,
  moveAppointmentRequestToLeads,
  updateAppointmentRequest,
} from '../../lib/adminData';
import { formatTimeSlot, generateTimeSlots } from '../../lib/dateTime';
import type {
  AppointmentRequestRecord,
  AppointmentRequestStatus,
  AppointmentStatus,
  ReasonForVisit,
} from '../../types';
import { reasonOptions } from '../../data/siteData';
import { AdminCard, AdminToolbar, EmptyState, ErrorState, LoadingState, Notice } from './AdminUi';

export function AdminAppointmentRequests({ onDataChange }: { onDataChange: () => void }) {
  const [requests, setRequests] = useState<AppointmentRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [editing, setEditing] = useState<AppointmentRequestRecord | null>(null);

  const loadRequests = () => {
    setLoading(true);
    setError('');
    fetchPendingAppointmentRequests()
      .then(setRequests)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load appointment requests.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadRequests, []);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesSearch =
        !query ||
        [request.name, request.phone, request.reason, request.custom_reason]
          .join(' ')
          .toLowerCase()
          .includes(query);
      const matchesDate = !dateFilter || request.appointment_date === dateFilter;
      return matchesSearch && matchesDate;
    });
  }, [dateFilter, requests, search]);

  const confirmRequest = async (request: AppointmentRequestRecord) => {
    setError('');
    setNotice('');
    try {
      await confirmAppointmentRequest(request);
      setNotice('Appointment request confirmed and moved to Appointments.');
      loadRequests();
      onDataChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm request.');
    }
  };

  const cancelRequest = async (request: AppointmentRequestRecord) => {
    setError('');
    setNotice('');
    try {
      await moveAppointmentRequestToLeads(request, { sendCancellationWebhook: true });
      setNotice('Appointment request cancelled and moved to Leads.');
      loadRequests();
      onDataChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel request.');
    }
  };

  const deleteRequest = async (request: AppointmentRequestRecord) => {
    setError('');
    setNotice('');
    try {
      await moveAppointmentRequestToLeads(request);
      setNotice('Appointment request moved to Leads.');
      loadRequests();
      onDataChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to move request to leads.');
    }
  };

  const saveRequest = async (
    request: AppointmentRequestRecord,
    values: Pick<
      AppointmentRequestRecord,
      | 'name'
      | 'address'
      | 'phone'
      | 'reason'
      | 'custom_reason'
      | 'appointment_date'
      | 'appointment_time'
      | 'status'
      | 'appointment_status'
    >,
  ) => {
    setError('');
    setNotice('');
    try {
      await updateAppointmentRequest(request.id, values);
      setNotice('Appointment request updated.');
      setEditing(null);
      loadRequests();
      onDataChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update request.');
    }
  };

  if (loading) return <LoadingState label="Loading appointment requests" />;

  return (
    <div>
      <AdminToolbar
        title="Appointment Requests"
        description="Review pending booking requests and confirm them into the appointment calendar."
      />
      <Notice message={notice} />
      {error ? <ErrorState message={error} onRetry={loadRequests} /> : null}

      <AdminCard>
        <div className="mb-5 grid gap-3 md:grid-cols-[1fr_14rem]">
          <label className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" size={18} />
            <input
              className="form-input pl-11"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search requests"
            />
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              className="form-input"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter appointment requests by date"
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

        {filteredRequests.length === 0 ? (
          <EmptyState
            title="No pending requests"
            description="New booking form submissions will appear here first."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[920px] w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
                <tr>
                  <th className="py-3 pr-4">Patient Name</th>
                  <th className="py-3 pr-4">Phone Number</th>
                  <th className="py-3 pr-4">Reason</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Time</th>
                  <th className="py-3 pr-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/10">
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td className="py-4 pr-4 font-extrabold">{request.name}</td>
                    <td className="py-4 pr-4 text-ink/65">{request.phone}</td>
                    <td className="py-4 pr-4 text-ink/65">
                      {request.reason === 'Other' && request.custom_reason
                        ? request.custom_reason
                        : request.reason}
                    </td>
                    <td className="py-4 pr-4 text-ink/65">{request.appointment_date}</td>
                    <td className="py-4 pr-4 text-ink/65">{request.appointment_time}</td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-cloud px-4 text-sm font-extrabold text-ink/70 transition hover:bg-mint hover:text-teal"
                          onClick={() => setEditing(request)}
                        >
                          <Pencil size={17} />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-mint px-4 text-sm font-extrabold text-teal transition hover:bg-teal hover:text-white"
                          onClick={() => confirmRequest(request)}
                        >
                          <CheckCircle2 size={17} />
                          Confirm
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-red-50 px-4 text-sm font-extrabold text-red-700 transition hover:bg-red-100"
                          onClick={() => cancelRequest(request)}
                        >
                          <XCircle size={17} />
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-red-50 px-4 text-sm font-extrabold text-red-700 transition hover:bg-red-100"
                          onClick={() => deleteRequest(request)}
                        >
                          <Trash2 size={17} />
                          Delete
                        </button>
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
        <AppointmentRequestEditor
          request={editing}
          onClose={() => setEditing(null)}
          onSave={(values) => saveRequest(editing, values)}
        />
      ) : null}
    </div>
  );
}

function AppointmentRequestEditor({
  request,
  onClose,
  onSave,
}: {
  request: AppointmentRequestRecord;
  onClose: () => void;
  onSave: (
    values: Pick<
      AppointmentRequestRecord,
      | 'name'
      | 'address'
      | 'phone'
      | 'reason'
      | 'custom_reason'
      | 'appointment_date'
      | 'appointment_time'
      | 'status'
      | 'appointment_status'
    >,
  ) => void;
}) {
  const [name, setName] = useState(request.name);
  const [phone, setPhone] = useState(request.phone);
  const [address, setAddress] = useState(request.address);
  const [reason, setReason] = useState<ReasonForVisit>(request.reason);
  const [customReason, setCustomReason] = useState(request.custom_reason ?? '');
  const [date, setDate] = useState(request.appointment_date);
  const [time, setTime] = useState(request.appointment_time.slice(0, 5));
  const [appointmentStatus, setAppointmentStatus] = useState<AppointmentStatus>(request.status);
  const [requestStatus, setRequestStatus] = useState<AppointmentRequestStatus>(request.appointment_status);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Close request editor" />
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-white p-6 shadow-luxury sm:rounded-[2rem]">
        <h3 className="text-2xl font-extrabold">Edit Appointment Request</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-bold">Patient Name</span>
            <input className="form-input" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Phone Number</span>
            <input className="form-input" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-2 block text-sm font-bold">Address</span>
            <textarea className="form-input min-h-24 resize-none" value={address} onChange={(event) => setAddress(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Reason</span>
            <select
              className="form-input"
              value={reason}
              onChange={(event) => {
                const nextReason = event.target.value as ReasonForVisit;
                setReason(nextReason);
                if (nextReason !== 'Other') setCustomReason('');
              }}
            >
              {reasonOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Appointment Status</span>
            <select
              className="form-input"
              value={appointmentStatus}
              onChange={(event) => setAppointmentStatus(event.target.value as AppointmentStatus)}
            >
              <option value="pending">pending</option>
              <option value="confirmed">confirmed</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Request Status</span>
            <select
              className="form-input"
              value={requestStatus}
              onChange={(event) => setRequestStatus(event.target.value as AppointmentRequestStatus)}
            >
              <option value="pending">pending</option>
              <option value="confirmed">confirmed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </label>
          {reason === 'Other' ? (
            <label className="sm:col-span-2">
              <span className="mb-2 block text-sm font-bold">Custom Reason</span>
              <input className="form-input" value={customReason} onChange={(event) => setCustomReason(event.target.value)} />
            </label>
          ) : null}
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
          <button
            type="button"
            className="primary-button flex-1"
            onClick={() =>
              onSave({
                name: name.trim(),
                address: address.trim(),
                phone: phone.trim(),
                reason,
                custom_reason: reason === 'Other' ? customReason.trim() : null,
                appointment_date: date,
                appointment_time: time,
                status: appointmentStatus,
                appointment_status: requestStatus,
              })
            }
          >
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
