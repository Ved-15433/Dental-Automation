import type { LucideIcon } from 'lucide-react';

export interface Promo {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  tag: string;
}

export interface Service {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface Testimonial {
  name: string;
  treatment: string;
  quote: string;
  rating: number;
}

export type ReasonForVisit =
  | 'Tooth Pain'
  | 'Braces'
  | 'Root Canal'
  | 'Teeth Cleaning'
  | 'Whitening'
  | 'Implants'
  | 'Consultation'
  | 'Emergency'
  | 'Other';

export interface AppointmentFormValues {
  fullName: string;
  address: string;
  contactNumber: string;
  reason: ReasonForVisit | '';
  customReason: string;
  appointmentDate: string;
  appointmentTime: string;
}

export interface AppointmentSubmission {
  fullName: string;
  address: string;
  contactNumber: string;
  reason: ReasonForVisit;
  customReason?: string;
  appointmentDate: string;
  appointmentTime: string;
}

export interface LeadFormValues {
  name: string;
  contact: string;
  reason: ReasonForVisit | '';
  customReason: string;
}

export interface LeadSubmission {
  name: string;
  contact: string;
  reason: ReasonForVisit;
  customReason?: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  contact: string;
  contact_normalized: string;
  reason: ReasonForVisit;
  custom_reason: string | null;
  appointment_booked: boolean;
  logged: boolean;
  created_at: string;
  updated_at?: string;
}

export class DuplicateLeadError extends Error {
  constructor() {
    super('This contact number is already registered as a lead. Our team will contact you shortly.');
    this.name = 'DuplicateLeadError';
  }
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'treated';
export type AppointmentRequestStatus = 'pending' | 'confirmed' | 'cancelled';
export type ConfirmedAppointmentStatus = 'confirmed' | 'booked' | 'cancelled';

export interface AppointmentRecord {
  id: string;
  appointment_request_id?: string | null;
  name: string;
  address: string;
  phone: string;
  reason: ReasonForVisit;
  custom_reason: string | null;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  appointment_status: ConfirmedAppointmentStatus;
  created_at: string;
  updated_at?: string;
}

export interface AppointmentRequestRecord {
  id: string;
  name: string;
  address: string;
  phone: string;
  reason: ReasonForVisit;
  custom_reason: string | null;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  appointment_status: AppointmentRequestStatus;
  created_at: string;
  updated_at?: string;
}

export interface PatientRecord {
  id: string;
  name: string;
  phone: string;
  status: 'treated';
  review_req: boolean;
  appointment_date: string | null;
  follow_up_date: string;
  follow_up_req: boolean;
  treatment_history: string | null;
  notes: string | null;
  created_at: string;
  updated_at?: string;
}

export interface PromotionRecord {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ClinicSettings {
  clinicName: string;
  contactNumber: string;
  workingHours: string;
}
