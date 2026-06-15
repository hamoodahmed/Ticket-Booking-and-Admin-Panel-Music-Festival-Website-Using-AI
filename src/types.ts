/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Artist {
  id: string;
  name: string;
  genre: 'EDM' | 'INDIE' | 'HIP-HOP' | 'HOUSE' | 'TECHNO' | 'POP';
  day: 1 | 2 | 3;
  stage: 'Eclipse Stage' | 'Mirage Stage' | 'Cosmic Oasis';
  time: string;
  image: string;
  isHeadliner: boolean;
  biography: string;
  popularity: number; // 1-100 rating
  socials: {
    instagram?: string;
    twitter?: string;
    spotify?: string;
    website?: string;
  };
}

export interface ScheduleItem {
  id: string;
  artistId: string;
  artistName: string;
  timeStart: string;
  timeEnd: string;
  stage: 'Eclipse Stage' | 'Mirage Stage' | 'Cosmic Oasis';
  day: 1 | 2 | 3;
  description?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Tickets' | 'Venue & Parking' | 'Shuttles & Travel' | 'General Info' | 'Security & Camping';
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  image: string;
  badge: string;
}

export interface TicketTier {
  id: 'early_bird' | 'regular' | 'vip' | 'backstage';
  name: string;
  price: number;
  originalPrice?: number;
  description: string;
  perks: string[];
  availability: 'Sold Out' | 'Low Stock' | 'Selling Fast' | 'Available' | 'Locked';
  badge?: string;
  totalQuantity: number;
  soldQuantity: number;
}

export interface PlayableTrack {
  id: string;
  title: string;
  artist: string;
  frequency: number; // synth primary frequency
  type: OscillatorType; // oscillator choice: 'sine' | 'square' | 'sawtooth' | 'triangle'
  tempo: number; // bpm
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Booking {
  bookingId: string;
  userId: string;
  ticketTierId: 'early_bird' | 'regular' | 'vip' | 'backstage';
  quantity: number;
  subtotal: number;
  addParking: boolean;
  addMeals: boolean;
  addMerch: boolean;
  grandTotal: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerAddress: string;
  idCardURL: string; // Base64 or object URL of Government ID Card
  idVerificationStatus: 'pending' | 'verified' | 'rejected';
  idVerificationNotes?: string;
  status: 'pending' | 'paid' | 'cancelled';
  paymentMethod: 'paypal' | 'simulated';
  paymentId?: string;
  ticketCodes: string[];
  createdAt: string;
}

export interface Ticket {
  ticketId: string;
  bookingId: string;
  userId: string;
  ticketTierId: 'early_bird' | 'regular' | 'vip' | 'backstage';
  code: string; // Unique ticket code
  qrCodeData: string; // Payload string for QR
  ownerName: string;
  isScanned: boolean;
  scannedAt?: string;
  createdAt: string;
}

