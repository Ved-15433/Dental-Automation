import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Contact,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { loginAdmin, logoutAdmin, isAdminAuthenticated } from '../../lib/adminAuth';
import type { ClinicSettings } from '../../types';
import { AdminAppointmentRequests } from './AdminAppointmentRequests';
import { AdminAppointments } from './AdminAppointments';
import { AdminDashboard } from './AdminDashboard';
import { AdminLeads } from './AdminLeads';
import { AdminPatients } from './AdminPatients';
import { AdminPromotions } from './AdminPromotions';
import { AdminSettings } from './AdminSettings';

export type AdminView =
  | 'dashboard'
  | 'appointmentRequests'
  | 'appointments'
  | 'leads'
  | 'patients'
  | 'promotions'
  | 'settings';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'appointmentRequests', label: 'Appointment Requests', icon: ClipboardList },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'leads', label: 'Leads', icon: Contact },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'promotions', label: 'Promotions', icon: Tag },
  { id: 'settings', label: 'Settings', icon: Settings },
] satisfies Array<{ id: AdminView; label: string; icon: typeof BarChart3 }>;

const defaultSettings: ClinicSettings = {
  clinicName: 'Lumina Dental Studio',
  contactNumber: '+91 98765 43210',
  workingHours: 'Mon - Sat, 09:00 AM - 07:00 PM',
};

export function AdminPortal() {
  const [authenticated, setAuthenticated] = useState(() => isAdminAuthenticated());
  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [settings, setSettings] = useState<ClinicSettings>(defaultSettings);

  useEffect(() => {
    if (window.location.pathname !== '/admin') {
      window.history.replaceState(null, '', '/admin');
    }
  }, []);

  const notifyRefresh = () => setRefreshToken((value) => value + 1);

  const handleLogout = () => {
    logoutAdmin();
    setAuthenticated(false);
    setActiveView('dashboard');
  };

  if (!authenticated) {
    return <AdminLogin onLogin={() => setAuthenticated(true)} />;
  }

  const title = navItems.find((item) => item.id === activeView)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <div className="lg:flex">
        <AdminSidebar
          activeView={activeView}
          isOpen={isSidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNavigate={(view) => {
            setActiveView(view);
            setSidebarOpen(false);
          }}
          onLogout={handleLogout}
        />

        <main className="min-h-screen flex-1 lg:pl-72">
          <header className="sticky top-0 z-20 border-b border-teal/10 bg-white/78 backdrop-blur-xl">
            <div className="flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
              <div>
                <p className="eyebrow">Admin Portal</p>
                <h1 className="mt-1 text-2xl font-extrabold text-ink">{title}</h1>
              </div>
              <button
                type="button"
                className="grid h-11 w-11 place-items-center rounded-full bg-cloud text-ink lg:hidden"
                aria-label="Open admin menu"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={22} />
              </button>
            </div>
          </header>

          <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                {activeView === 'dashboard' ? (
                  <AdminDashboard refreshToken={refreshToken} />
                ) : null}
                {activeView === 'appointmentRequests' ? (
                  <AdminAppointmentRequests onDataChange={notifyRefresh} />
                ) : null}
                {activeView === 'appointments' ? (
                  <AdminAppointments onDataChange={notifyRefresh} />
                ) : null}
                {activeView === 'leads' ? <AdminLeads /> : null}
                {activeView === 'patients' ? (
                  <AdminPatients onDataChange={notifyRefresh} />
                ) : null}
                {activeView === 'promotions' ? <AdminPromotions /> : null}
                {activeView === 'settings' ? (
                  <AdminSettings settings={settings} onSave={setSettings} />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const canSubmit = useMemo(() => username.trim() && password.trim(), [username, password]);

  return (
    <div className="grid min-h-screen place-items-center bg-porcelain px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-luxury backdrop-blur-xl sm:p-8"
      >
        <div className="mb-8">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-teal text-white shadow-soft">
            <Sparkles size={25} />
          </span>
          <p className="eyebrow mt-6">Secure Area</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-ink">Admin Login</h1>
          <p className="mt-3 text-sm leading-6 text-ink/62">
            Sign in to manage appointments, patients, promotions, and clinic settings.
          </p>
        </div>

        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (loginAdmin(username.trim(), password)) {
              setError('');
              onLogin();
            } else {
              setError('Invalid username or password.');
            }
          }}
        >
          <label>
            <span className="mb-2 block text-sm font-extrabold text-ink/75">Username</span>
            <input
              className="form-input"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
            />
          </label>
          <label>
            <span className="mb-2 block text-sm font-extrabold text-ink/75">Password</span>
            <input
              className="form-input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
            />
          </label>
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
              {error}
            </div>
          ) : null}
          <button type="submit" className="primary-button w-full" disabled={!canSubmit}>
            Login
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function AdminSidebar({
  activeView,
  isOpen,
  onClose,
  onNavigate,
  onLogout,
}: {
  activeView: AdminView;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: AdminView) => void;
  onLogout: () => void;
}) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-teal/10 bg-white/78 p-5 shadow-soft backdrop-blur-xl lg:block">
        <SidebarContent activeView={activeView} onNavigate={onNavigate} onLogout={onLogout} />
      </aside>

      <AnimatePresence>
        {isOpen ? (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button
              type="button"
              aria-label="Close admin menu"
              className="absolute inset-0 bg-ink/35"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.22 }}
              className="relative h-full w-80 max-w-[88vw] bg-white p-5 shadow-luxury"
            >
              <button
                type="button"
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-cloud"
                onClick={onClose}
                aria-label="Close sidebar"
              >
                <X size={20} />
              </button>
              <SidebarContent activeView={activeView} onNavigate={onNavigate} onLogout={onLogout} />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({
  activeView,
  onNavigate,
  onLogout,
}: {
  activeView: AdminView;
  onNavigate: (view: AdminView) => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal text-white">
          <Sparkles size={23} />
        </span>
        <div>
          <p className="font-display text-xl font-bold leading-5">Lumina</p>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">Admin</p>
        </div>
      </div>

      <nav className="grid gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-extrabold transition ${
                active ? 'bg-ink text-white shadow-soft' : 'text-ink/65 hover:bg-cloud hover:text-ink'
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={19} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        className="mt-auto flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-extrabold text-red-700 transition hover:bg-red-50"
        onClick={onLogout}
      >
        <LogOut size={19} />
        Logout
      </button>
    </div>
  );
}
