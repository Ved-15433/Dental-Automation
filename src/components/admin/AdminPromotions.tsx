import { Pencil, Plus, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  createPromotion,
  deletePromotion,
  fetchPromotions,
  togglePromotion,
  updatePromotion,
  uploadPromotionImage,
} from '../../lib/adminData';
import type { PromotionRecord } from '../../types';
import { AdminCard, AdminToolbar, EmptyState, ErrorState, LoadingState, Notice, StatusBadge } from './AdminUi';

export function AdminPromotions() {
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<PromotionRecord | 'new' | null>(null);

  const loadPromotions = () => {
    setLoading(true);
    setError('');
    fetchPromotions()
      .then(setPromotions)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load promotions.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadPromotions, []);

  const runAction = async (message: string, action: () => Promise<void>) => {
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(message);
      loadPromotions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  if (loading) return <LoadingState label="Loading promotions" />;

  return (
    <div>
      <AdminToolbar
        title="Promotions"
        description="Create and manage offers shown in the public carousel once Supabase-driven promotions are enabled."
        action={
          <button type="button" className="primary-button" onClick={() => setEditing('new')}>
            <Plus size={18} />
            Create Promotion
          </button>
        }
      />
      <Notice message={notice} />
      {error ? <ErrorState message={error} onRetry={loadPromotions} /> : null}

      {promotions.length === 0 ? (
        <EmptyState title="No promotions yet" description="Create an offer and upload a promo image." />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {promotions.map((promotion) => (
            <AdminCard key={promotion.id}>
              <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
                <div className="h-40 overflow-hidden rounded-2xl bg-cloud">
                  {promotion.image_url ? (
                    <img
                      src={promotion.image_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-sm font-bold text-ink/40">
                      No image
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-extrabold">{promotion.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink/62">
                        {promotion.description || 'No description'}
                      </p>
                    </div>
                    <StatusBadge status={promotion.active ? 'active' : 'inactive'} />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <PromoButton label="Edit" onClick={() => setEditing(promotion)}>
                      <Pencil size={16} />
                    </PromoButton>
                    <PromoButton
                      label={promotion.active ? 'Deactivate' : 'Activate'}
                      onClick={() =>
                        runAction('Promotion status updated.', () =>
                          togglePromotion(promotion.id, !promotion.active),
                        )
                      }
                    >
                      {promotion.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    </PromoButton>
                    <PromoButton
                      label="Delete"
                      danger
                      onClick={() => {
                        if (window.confirm('Delete this promotion?')) {
                          runAction('Promotion deleted.', () => deletePromotion(promotion.id));
                        }
                      }}
                    >
                      <Trash2 size={16} />
                    </PromoButton>
                  </div>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {editing ? (
        <PromotionEditor
          promotion={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(values) =>
            runAction(editing === 'new' ? 'Promotion created.' : 'Promotion updated.', async () => {
              if (editing === 'new') {
                await createPromotion(values);
              } else {
                await updatePromotion(editing.id, values);
              }
              setEditing(null);
            })
          }
        />
      ) : null}
    </div>
  );
}

function PromotionEditor({
  promotion,
  onClose,
  onSave,
}: {
  promotion: PromotionRecord | null;
  onClose: () => void;
  onSave: (values: Pick<PromotionRecord, 'title' | 'description' | 'image_url' | 'active'>) => void;
}) {
  const [title, setTitle] = useState(promotion?.title ?? '');
  const [description, setDescription] = useState(promotion?.description ?? '');
  const [imageUrl, setImageUrl] = useState(promotion?.image_url ?? '');
  const [active, setActive] = useState(promotion?.active ?? true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const publicUrl = await uploadPromotionImage(file);
      setImageUrl(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Close promotion editor" />
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-white p-6 shadow-luxury sm:rounded-[2rem]">
        <h3 className="text-2xl font-extrabold">{promotion ? 'Edit Promotion' : 'Create Promotion'}</h3>
        <div className="mt-5 grid gap-4">
          <label>
            <span className="mb-2 block text-sm font-bold">Title</span>
            <input className="form-input" value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Description</span>
            <textarea className="form-input min-h-24 resize-none" value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold">Promotion Image</span>
            <input
              className="form-input"
              type="file"
              accept="image/*"
              onChange={(event) => handleUpload(event.target.files?.[0])}
            />
          </label>
          {imageUrl ? (
            <img src={imageUrl} alt="" className="h-44 w-full rounded-2xl object-cover" />
          ) : null}
          {uploading ? <p className="text-sm font-bold text-teal">Uploading image...</p> : null}
          {error ? <p className="text-sm font-bold text-red-700">{error}</p> : null}
          <label className="flex items-center gap-3 rounded-2xl bg-cloud/60 px-4 py-3 text-sm font-extrabold">
            <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
            Active promotion
          </label>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="primary-button flex-1"
            disabled={uploading}
            onClick={() =>
              onSave({
                title: title.trim(),
                description: description.trim() || null,
                image_url: imageUrl || null,
                active,
              })
            }
          >
            Save Promotion
          </button>
          <button type="button" className="secondary-button flex-1" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function PromoButton({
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
      className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-extrabold ${
        danger ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-cloud text-ink/70 hover:bg-mint hover:text-teal'
      }`}
      onClick={onClick}
    >
      {children}
      {label}
    </button>
  );
}
