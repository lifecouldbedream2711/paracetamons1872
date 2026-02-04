import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, PatientProfile } from '../types';

interface AuthContextType {
  user: User | null;
  patientProfile: PatientProfile | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (profile: Partial<PatientProfile>) => Promise<void>;
  isLoading: boolean;
}

interface RegisterData {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  dob?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for existing session
    const storedUser = localStorage.getItem('clinic_user');
    const storedProfile = localStorage.getItem('clinic_profile');
    
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    if (storedProfile) {
      setPatientProfile(JSON.parse(storedProfile));
    }
    
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // Mock login - in real app, this would call an API
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check for admin account
    if (email === 'admin@gmail.com') {
      const adminUser: User = {
        id: 'admin-1',
        full_name: 'System Administrator',
        email: 'admin@gmail.com',
        phone: '555-0000',
        role: 'ADMIN',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z'
      };
      
      setUser(adminUser);
      localStorage.setItem('clinic_user', JSON.stringify(adminUser));
      setIsLoading(false);
      return;
    }
    
    // Check for doctor accounts
    const doctorEmails = [
      'sarah.johnson@clinic.com',
      'michael.chen@clinic.com',
      'emily.rodriguez@clinic.com',
      'james.wilson@clinic.com',
      'lisa.anderson@clinic.com',
      'robert.brown@clinic.com'
    ];
    
    if (doctorEmails.includes(email)) {
      const doctorUser: User = {
        id: 'doc-' + Math.random().toString(36).substr(2, 9),
        full_name: email.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
        email: email,
        phone: '555-0100',
        role: 'DOCTOR',
        is_active: true,
        created_at: new Date().toISOString()
      };
      
      setUser(doctorUser);
      localStorage.setItem('clinic_user', JSON.stringify(doctorUser));
      setIsLoading(false);
      return;
    }
    
    // Mock patient user data
    const mockUser: User = {
      id: 'patient-1',
      full_name: 'John Doe',
      email: email,
      phone: '555-1234',
      role: 'PATIENT',
      is_active: true,
      created_at: new Date().toISOString()
    };
    
    const mockProfile: PatientProfile = {
      user_id: 'patient-1',
      dob: '1990-01-15',
      gender: 'MALE',
      address: '123 Main St, City, State 12345',
      allergies: 'Penicillin',
      medical_history: 'No major medical conditions'
    };
    
    setUser(mockUser);
    setPatientProfile(mockProfile);
    
    localStorage.setItem('clinic_user', JSON.stringify(mockUser));
    localStorage.setItem('clinic_profile', JSON.stringify(mockProfile));
    
    setIsLoading(false);
  };

  const register = async (userData: RegisterData) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newUser: User = {
      id: `patient-${Date.now()}`,
      full_name: userData.full_name,
      email: userData.email,
      phone: userData.phone,
      role: 'PATIENT',
      is_active: true,
      created_at: new Date().toISOString()
    };
    
    const newProfile: PatientProfile = {
      user_id: newUser.id,
      dob: userData.dob || null,
      gender: userData.gender || null,
      address: userData.address || null,
      allergies: null,
      medical_history: null
    };
    
    setUser(newUser);
    setPatientProfile(newProfile);
    
    localStorage.setItem('clinic_user', JSON.stringify(newUser));
    localStorage.setItem('clinic_profile', JSON.stringify(newProfile));
    
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    setPatientProfile(null);
    localStorage.removeItem('clinic_user');
    localStorage.removeItem('clinic_profile');
  };

  const updateProfile = async (profileUpdates: Partial<PatientProfile>) => {
    if (!patientProfile) return;
    
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const updated = {
      ...patientProfile,
      ...profileUpdates
    };
    
    setPatientProfile(updated);
    localStorage.setItem('clinic_profile', JSON.stringify(updated));
    
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        patientProfile, 
        login, 
        register, 
        logout, 
        updateProfile,
        isLoading 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}