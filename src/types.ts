export type AppView = 'home' | 'internships' | 'jobs' | 'resume-builder' | 'subscription' | 'public-space' | 'login-history';

export interface User {
  email: string;
  phone: string;
  fullName: string;
  friendsCount: number;
  plan: 'free' | 'bronze' | 'silver' | 'gold';
  applicationsCountThisMonth: number;
  resumeAttached: boolean;
  resumeData: ResumeData | null;
  resetPasswordRequestsToday: number;
  lastResetPasswordDate: string | null;
}

export interface ResumeData {
  name: string;
  email: string;
  phone: string;
  qualifications: string;
  experience: string;
  personalInfo: string;
  photoUrl: string;
}

export interface Post {
  id: string;
  authorEmail: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: string[]; // List of user emails who liked
  comments: Comment[];
  createdAt: string;
}

export interface Comment {
  id: string;
  authorName: string;
  authorEmail: string;
  content: string;
  createdAt: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  experience: string; // e.g. "0-2 years", "3-5 years"
  type: string; // e.g. "Full-time", "Part-time", "Contract"
  salary: number; // in Lakhs per annum
  workFromHome: boolean;
  category: string;
  description: string;
  logo: string;
}

export interface Internship {
  id: string;
  title: string;
  company: string;
  location: string;
  stipend: number; // in Rupees
  type: string; // e.g. "Full-time", "Part-time"
  workFromHome: boolean;
  category: string;
  description: string;
  logo: string;
}

export interface LoginAttempt {
  id: string;
  email: string;
  timestamp: string;
  browser: string;
  os: string;
  deviceType: 'desktop' | 'laptop' | 'mobile';
  ipAddress: string;
  status: 'success' | 'failed_otp' | 'failed_mobile_time_window' | 'pending_otp';
  reason?: string;
}

export type SupportedLanguage = 'en' | 'es' | 'hi' | 'pt' | 'zh' | 'fr';

export interface Invoice {
  id: string;
  planName: string;
  amount: number;
  date: string;
  billingEmail: string;
  status: 'Paid';
}
