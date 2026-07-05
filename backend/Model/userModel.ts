export interface UserModel {
  email: string;
  phone: string;
  fullName: string;
  friendsCount: number;
  plan: 'free' | 'bronze' | 'silver' | 'gold';
  applicationsCountThisMonth: number;
  resumeAttached: boolean;
  resumeData: {
    name: string;
    email: string;
    phone: string;
    qualifications: string;
    experience: string;
    personalInfo: string;
    photoUrl: string;
  } | null;
  resetPasswordRequestsToday: number;
  lastResetPasswordDate: string | null;
}
