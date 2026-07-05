export interface ApplicationModel {
  id: string;
  userEmail: string;
  opportunityId: string;
  opportunityType: 'internship' | 'job';
  status: 'applied' | 'shortlisted' | 'rejected';
  createdAt: string;
}
