import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { fetchLeads } from '../../lib/adminData';
import type { LeadRecord } from '../../types';
import { AdminCard, AdminToolbar, EmptyState, ErrorState, LoadingState, StatusBadge } from './AdminUi';

export function AdminLeads() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
