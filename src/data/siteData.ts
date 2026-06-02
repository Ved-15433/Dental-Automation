import {
  BadgeCheck,
  CalendarCheck,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Smile,
  Star,
  Syringe,
  Timer,
  WandSparkles,
} from 'lucide-react';
import type { Promo, Service, Testimonial } from '../types';

export const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
];

export const contactInfo = {
  address: '24 Pearl Avenue, Wellness District, New Delhi',
  phone: '+91 98765 43210',
  email: 'hello@luminadental.example',
  hours: 'Mon - Sat, 09:00 AM - 07:00 PM',
};

export const promos: Promo[] = [
  {
    id: 'consultation',
    title: 'Free Smile Consultation',
    description: 'Meet our dental expert and receive a personalized care plan.',
    imageUrl:
      'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=80',
    tag: 'Limited slots',
  },
  {
    id: 'braces',
    title: '20% Off Braces',
    description: 'Advanced orthodontic plans for confident, aligned smiles.',
    imageUrl:
      'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
    tag: 'Orthodontics',
  },
  {
    id: 'whitening',
    title: 'Teeth Whitening Offer',
    description: 'Professional whitening for a brighter smile in one visit.',
    imageUrl:
      'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=900&q=80',
    tag: 'Cosmetic',
  },
  {
    id: 'root-canal',
    title: 'Root Canal Discount',
    description: 'Pain-focused treatment with modern comfort-first protocols.',
    imageUrl:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80',
    tag: 'Pain relief',
  },
];

export const trustStats = [
  { label: 'Years of Experience', value: 14, suffix: '+', icon: BadgeCheck },
  { label: 'Patients Served', value: 8200, suffix: '+', icon: Smile },
  { label: 'Treatments Completed', value: 12000, suffix: '+', icon: CalendarCheck },
  { label: 'Success Rate', value: 98, suffix: '%', icon: ShieldCheck },
];

export const services: Service[] = [
  {
    title: 'Tooth Pain',
    description: 'Fast diagnosis and gentle care for sudden pain or sensitivity.',
    icon: HeartPulse,
  },
  {
    title: 'Root Canal',
    description: 'Precision endodontic treatment designed around comfort.',
    icon: Stethoscope,
  },
  {
    title: 'Braces',
    description: 'Modern alignment options for teens and adults.',
    icon: Sparkles,
  },
  {
    title: 'Teeth Whitening',
    description: 'Clinic-grade brightening with enamel-conscious protocols.',
    icon: WandSparkles,
  },
  {
    title: 'Dental Implants',
    description: 'Durable tooth replacement with careful planning and support.',
    icon: ShieldCheck,
  },
  {
    title: 'Cleaning',
    description: 'Routine hygiene care for fresh, healthy smiles.',
    icon: Star,
  },
  {
    title: 'Cosmetic Dentistry',
    description: 'Smile design, veneers, and subtle aesthetic enhancements.',
    icon: Smile,
  },
  {
    title: 'Emergency Care',
    description: 'Same-day support for urgent dental discomfort and injury.',
    icon: Timer,
  },
];

export const testimonials: Testimonial[] = [
  {
    name: 'Aarav Mehta',
    treatment: 'Root Canal',
    quote:
      'The care felt calm and incredibly professional. I walked in anxious and left relieved.',
    rating: 5,
  },
  {
    name: 'Nisha Kapoor',
    treatment: 'Whitening',
    quote:
      'Beautiful clinic, clear guidance, and the whitening result looked natural.',
    rating: 5,
  },
  {
    name: 'Kabir Sethi',
    treatment: 'Braces',
    quote:
      'Every appointment was organized, warm, and easy to understand. Excellent experience.',
    rating: 5,
  },
];

export const contactCards = [
  { label: 'Visit Us', value: contactInfo.address, icon: MapPin },
  { label: 'Call', value: contactInfo.phone, icon: Phone },
  { label: 'Email', value: contactInfo.email, icon: Mail },
  { label: 'Hours', value: contactInfo.hours, icon: Timer },
];

export const reasonOptions = [
  'Tooth Pain',
  'Braces',
  'Root Canal',
  'Teeth Cleaning',
  'Whitening',
  'Implants',
  'Consultation',
  'Emergency',
  'Other',
] as const;
