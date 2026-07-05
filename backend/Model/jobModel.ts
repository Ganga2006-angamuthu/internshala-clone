export interface JobModel {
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
