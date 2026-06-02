import { Save } from 'lucide-react';
import { useState } from 'react';
import type { ClinicSettings } from '../../types';
import { AdminCard, AdminToolbar, Notice } from './AdminUi';

export function AdminSettings({
  settings,
  onSave,
}: {
  settings: ClinicSettings;
  onSave: (settings: ClinicSettings) => void;
}) {
  const [clinicName, setClinicName] = useState(settings.clinicName);
  const [contactNumber, setContactNumber] = useState(settings.contactNumber);
  const [workingHours, setWorkingHours] = useState(settings.workingHours);
  const [notice, setNotice] = useState('');

  return (
    <div>
      <AdminToolbar
        title="Settings"
        description="Basic clinic information. This local structure is ready for future database integration."
      />
      <Notice message={notice} />
      <AdminCard className="max-w-3xl">
        <div className="grid gap-4">
          <label>
            <span className="mb-2 block text-sm font-extrabold text-ink/75">Clinic Name</span>
            <input className="form-input" value={clinicName} onChange={(event) => setClinicName(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-extrabold text-ink/75">Contact Number</span>
            <input className="form-input" value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-extrabold text-ink/75">Working Hours</span>
            <input className="form-input" value={workingHours} onChange={(event) => setWorkingHours(event.target.value)} />
          </label>
        </div>
        <button
          type="button"
          className="primary-button mt-6"
          onClick={() => {
            onSave({ clinicName, contactNumber, workingHours });
            setNotice('Settings saved locally.');
          }}
        >
          <Save size={18} />
          Save Settings
        </button>
      </AdminCard>
    </div>
  );
}
