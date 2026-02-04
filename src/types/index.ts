export type UserRole = 'ADMIN' | 'DOCTOR' | 'PATIENT';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export type AppointmentStatus = 
  | 'PENDING' 
  | 'APPROVED'
  | 'REJECTED'
  | 'CONFIRMED' 
  | 'CHECKED_IN' 
  | 'DONE' 
  | 'CANCELED'
  | 'NO_SHOW';

export type ShiftStatus = 'OPEN' | 'CLOSED';

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface PatientProfile {
  user_id: string;
  dob: string | null;
  gender: Gender | null;
  address: string | null;
  allergies: string | null;
  medical_history: string | null;
}

export interface Specialty {
  id: string;
  name: string;
  description: string | null;
}

export interface DoctorProfile {
  user_id: string;
  specialty_id: string;
  license_no: string | null;
  bio: string | null;
}

export interface Doctor extends User {
  profile: DoctorProfile;
  specialty: Specialty;
}

export interface Service {
  id: string;
  specialty_id: string | null;
  name: string;
  price: number;
  duration_min: number;
  description: string | null;
  is_active: boolean;
  specialty?: Specialty;
}

export interface DoctorShift {
  id: string;
  doctor_id: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  slot_min: number;
  max_patients: number;
  note: string | null;
  status: ShiftStatus;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  service_id: string;
  start_at: string;
  end_at: string;
  status: AppointmentStatus;
  reason: string | null;
  created_at: string;
  doctor?: Doctor;
  service?: Service;
  patient?: User;
}

export interface MedicalRecord {
  id: string;
  appointment_id: string;
  symptoms: string | null;
  diagnosis: string | null;
  notes: string | null;
  created_at: string;
}

export interface Prescription {
  id: string;
  appointment_id: string;
  content_text: string;
  created_at: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}