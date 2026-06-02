import { useEffect, useState } from 'react';
import { AdminPortal } from './components/admin/AdminPortal';
import { AppointmentModal } from './components/appointment/AppointmentModal';
import { AboutDoctor } from './components/sections/AboutDoctor';
import { Contact } from './components/sections/Contact';
import { Footer } from './components/sections/Footer';
import { Hero } from './components/sections/Hero';
import { Navbar } from './components/sections/Navbar';
import { Services } from './components/sections/Services';
import { Testimonials } from './components/sections/Testimonials';
import { TrustStats } from './components/sections/TrustStats';

export function App() {
  if (window.location.pathname === '/admin') {
    return <AdminPortal />;
  }

  return <PublicWebsite />;
}

function PublicWebsite() {
  const [isAppointmentOpen, setAppointmentOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);

  useEffect(() => {
    if (hasAutoOpened) return;

    const timer = window.setTimeout(() => {
      setAppointmentOpen(true);
      setHasAutoOpened(true);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [hasAutoOpened]);

  const openAppointment = () => {
    setHasAutoOpened(true);
    setAppointmentOpen(true);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-porcelain text-ink">
      <Navbar onBook={openAppointment} />
      <main>
        <Hero onBook={openAppointment} />
        <TrustStats />
        <Services onBook={openAppointment} />
        <AboutDoctor />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <AppointmentModal
        isOpen={isAppointmentOpen}
        onClose={() => setAppointmentOpen(false)}
      />
    </div>
  );
}
