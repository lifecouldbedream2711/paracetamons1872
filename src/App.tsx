import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { DashboardLayout } from './components/DashboardLayout';
import { ProfilePage } from './components/ProfilePage';
import { SearchPage } from './components/SearchPage';
import { BookingPage } from './components/BookingPage';
import { AppointmentsPage } from './components/AppointmentsPage';
import { HistoryPage } from './components/HistoryPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { Toaster } from './components/ui/sonner';

function AppContent() {
  const { user, isLoading } = useAuth();
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [activeTab, setActiveTab] = useState('search');
  const [bookingData, setBookingData] = useState<{
    doctorId?: string;
    serviceId?: string;
  }>({});

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If not logged in, show auth pages
  if (!user) {
    return (
      <>
        {authView === 'login' ? (
          <LoginPage onSwitchToRegister={() => setAuthView('register')} />
        ) : (
          <RegisterPage onSwitchToLogin={() => setAuthView('login')} />
        )}
      </>
    );
  }

  // Route based on user role
  if (user.role === 'ADMIN') {
    return <AdminDashboard />;
  }

  if (user.role === 'DOCTOR') {
    return <DoctorDashboard />;
  }

  // Patient interface
  const handleBookAppointment = (doctorId: string, serviceId: string) => {
    setBookingData({ doctorId, serviceId });
    setActiveTab('booking');
  };

  const handleBookingComplete = () => {
    setBookingData({});
    setActiveTab('appointments');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'search':
        return <SearchPage onBookAppointment={handleBookAppointment} />;
      case 'appointments':
        return <AppointmentsPage />;
      case 'history':
        return <HistoryPage />;
      case 'profile':
        return <ProfilePage />;
      case 'booking':
        return (
          <BookingPage
            preSelectedDoctorId={bookingData.doctorId}
            preSelectedServiceId={bookingData.serviceId}
            onBack={() => {
              setBookingData({});
              setActiveTab('search');
            }}
            onBookingComplete={handleBookingComplete}
          />
        );
      default:
        return <SearchPage onBookAppointment={handleBookAppointment} />;
    }
  };

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster position="top-right" />
    </AuthProvider>
  );
}
