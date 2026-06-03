import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { deleteLead, fetchLeads } from '../../lib/adminData';
import type { LeadRecord } from '../../types';
import { AdminCard, AdminToolbar, EmptyState, ErrorState, LoadingState, Notice, StatusBadge } from './AdminUi';

export function AdminLeads() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<LeadRecord | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const loadLeads = () => {
    setLoading(true);
    setError('');
    fetchLeads()
      .then(setLeads)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load leads.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadLeads, []);

  const confirmDeleteLead = async () => {
    if (!deleteTarget) return;

    setError('');
    setNotice('');
    setDeleteSubmitting(true);

    try {
      await deleteLead(deleteTarget.id);
      setNotice('Lead deleted permanently.');
      setDeleteTarget(null);
      loadLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete lead.');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return leads;
    return leads.filter((lead) =>
      [lead.name, lead.contact, lead.reason, lead.custom_reason]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [leads, search]);

  if (loading) return <LoadingState label="Loading leads" />;

  return (
    <div>
      <AdminToolbar
        title="Leads"
        description="View all lead generation form submissions captured from the public website."
      />
      <Notice message={notice} />
      {error ? <ErrorState message={error} onRetry={loadLeads} /> : null}

      <AdminCard>
        <label className="relative mb-5 block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" size={18} />
          <input
            className="form-input pl-11"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search leads"
          />
        </label>

        {filteredLeads.length === 0 ? (
          <EmptyState title="No leads found" description="Lead form submissions will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[980px] w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
                <tr>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Contact</th>
                  <th className="py-3 pr-4">Reason</th>
                  <th className="py-3 pr-4">Appointment Booked</th>
                  <th className="py-3 pr-4">Logged</th>
                  <th className="py-3 pr-4">Created</th>
                  <th className="py-3 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/10">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="py-4 pr-4 font-extrabold">{lead.name}</td>
                    <td className="py-4 pr-4 text-ink/65">{lead.contact}</td>
                    <td className="py-4 pr-4 text-ink/65">
                      {lead.reason === 'Other' && lead.custom_reason
                        ? lead.custom_reason
                        : lead.reason}
                    </td>
                    <td className="py-4 pr-4">
                      <StatusBadge status={lead.appointment_booked ? 'yes' : 'no'} />
                    </td>
                    <td className="py-4 pr-4">
                      <StatusBadge status={lead.logged ? 'yes' : 'no'} />
                    </td>
                    <td className="py-4 pr-4 text-ink/65">
                      {new Date(lead.created_at).toLocaleString()}
                    </td>
                    <td className="py-4 pr-4">
                      <button
                        type="button"
                        title="Delete"
                        aria-label={`Delete lead for ${lead.name}`}
                        className="grid h-9 w-9 place-items-center rounded-full bg-red-50 text-red-700 transition hover:bg-red-100"
                        onClick={() => setDeleteTarget(lead)}
                      >
                        <Trash2 size={16} />
                      </button>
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
          <DeleteLeadModal
            lead={deleteTarget}
            isDeleting={deleteSubmitting}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={confirmDeleteLead}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function DeleteLeadModal({
  lead,
  isDeleting,
  onCancel,
  onConfirm,
}: {
  lead: LeadRecord;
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
        aria-labelledby="delete-lead-title"
        aria-describedby="delete-lead-description"
        className="w-full max-w-md rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-luxury"
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-teal shadow-soft">
          <AlertTriangle size={26} strokeWidth={2.4} />
        </div>

        <h2 id="delete-lead-title" className="font-display text-3xl font-extrabold text-ink">
          Delete Lead?
        </h2>
        <p id="delete-lead-description" className="mt-3 text-sm leading-6 text-ink/65">
          This will permanently remove {lead.name}'s lead record from the database. This action
          cannot be undone.
        </p>

        <div className="mt-5 rounded-2xl border border-teal/10 bg-cloud/70 p-4 text-sm text-ink/70">
          <div className="font-extrabold text-ink">{lead.name}</div>
          <div className="mt-1">{lead.contact}</div>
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
