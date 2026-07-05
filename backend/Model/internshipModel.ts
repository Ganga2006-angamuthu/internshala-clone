export interface InternshipModel {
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
