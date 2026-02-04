import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { 
  Users, 
  UserCog,
  Stethoscope, 
  Briefcase,
  Calendar,
  ClipboardList,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { ManageDoctorsPage } from './ManageDoctorsPage';
import { ManageSpecialtiesPage } from './ManageSpecialtiesPage';
import { ManageServicesPage } from './ManageServicesPage';
import { ManageShiftsPage } from './ManageShiftsPage';
import { ManageAppointmentsPage } from './ManageAppointmentsPage';

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('doctors');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  const menuItems = [
    { id: 'doctors', label: 'Manage Doctors', icon: UserCog },
    { id: 'specialties', label: 'Specialties', icon: Stethoscope },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'shifts', label: 'Doctor Shifts', icon: Calendar },
    { id: 'appointments', label: 'Appointments', icon: ClipboardList }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'doctors':
        return <ManageDoctorsPage />;
      case 'specialties':
        return <ManageSpecialtiesPage />;
      case 'services':
        return <ManageServicesPage />;
      case 'shifts':
        return <ManageShiftsPage />;
      case 'appointments':
        return <ManageAppointmentsPage />;
      default:
        return <ManageDoctorsPage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-purple-600 p-2 rounded-lg">
                <Users className="size-6 text-white" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">Admin Portal</div>
                <div className="text-xs text-gray-500">System Management</div>
              </div>
            </div>

            {/* Desktop menu */}
            <div className="hidden md:flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                <span className="font-medium">{user?.full_name}</span>
              </span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="size-4 mr-2" />
                Logout
              </Button>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="size-6" />
              ) : (
                <Menu className="size-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-3 space-y-2">
              <div className="text-sm text-gray-600 pb-2 border-b">
                <span className="font-medium">{user?.full_name}</span>
              </div>
              {menuItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-purple-50 text-purple-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="size-5" />
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                <LogOut className="size-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar - Desktop only */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <nav className="bg-white rounded-lg shadow-sm p-4 space-y-1">
              {menuItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-purple-50 text-purple-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="size-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1">
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
}
