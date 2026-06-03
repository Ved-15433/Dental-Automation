import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function AdminCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[1.5rem] border border-white/80 bg-white/78 p-5 shadow-soft backdrop-blur-xl ${className}`}>
      {children}
    </div>
  );
}

export function AdminToolbar({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-2xl font-extrabold text-ink">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-6 text-ink/60">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function LoadingState({ label = 'Loading data' }: { label?: string }) {
  return (
    <AdminCard className="grid min-h-48 place-items-center text-center">
      <div>
        <Loader2 className="mx-auto animate-spin text-teal" size={34} />
        <p className="mt-4 text-sm font-extrabold text-ink/65">{label}</p>
      </div>
    </AdminCard>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <AdminCard className="grid min-h-44 place-items-center text-center">
      <div>
        <p className="text-lg font-extrabold text-ink">{title}</p>
        <p className="mt-2 text-sm leading-6 text-ink/58">{description}</p>
      </div>
    </AdminCard>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <AdminCard className="border-red-100 bg-red-50/80">
      <p className="text-sm font-extrabold text-red-700">Error</p>
      <p className="mt-2 text-sm leading-6 text-red-700/80">{message}</p>
      {onRetry ? (
        <button type="button" className="secondary-button mt-4" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </AdminCard>
  );
}

export function Notice({
  message,
  type = 'success',
}: {
  message: string;
  type?: 'success' | 'error';
}) {
  if (!message) return null;

  return (
    <div
      className={`mb-5 rounded-2xl border px-4 py-3 text-sm font-bold ${
        type === 'success'
          ? 'border-teal/15 bg-mint/60 text-teal'
          : 'border-red-200 bg-red-50 text-red-700'
      }`}
    >
      {message}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const className =
    normalized === 'completed'
      ? 'bg-emerald-50 text-emerald-700'
      : normalized === 'treated'
        ? 'bg-emerald-50 text-emerald-700'
      : normalized === 'cancelled'
        ? 'bg-red-50 text-red-700'
        : normalized === 'confirmed'
          ? 'bg-blue-50 text-blue-700'
          : 'bg-amber-50 text-amber-700';

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold capitalize ${className}`}>
      {status}
    </span>
  );
}
