// PromoMerge Core Types & Domain Model

export type UserRole = 'worker' | 'provider' | 'moderator';

export interface UserProfile {
  id: string;
  role: UserRole;
  email: string;
  fullName: string;
  phone?: string;
  bio?: string;
  organizationName?: string;
  avatarUrl?: string;
  location?: string;
  skills?: string[];
  rating?: number;
  completedJobsCount?: number;
  createdAt: string;
}

export type ListingCategory =
  | 'retail_promotion'
  | 'event_operations'
  | 'production_crew'
  | 'civic_public'
  | 'tech_event';

export type ProviderOrgType =
  | 'local_business'
  | 'event_organizer'
  | 'venue'
  | 'authorized_institution';

export type PaymentBasis =
  | 'per_worker_shift'
  | 'per_worker_day'
  | 'per_worker_hour'
  | 'team_total_shift';

export type ListingStatus = 'draft' | 'published' | 'paused' | 'closed';

export interface ListingRole {
  id: string;
  listingId: string;
  roleTitle: string;
  responsibilities: string[];
  headcountNeeded: number;
  headcountFilled: number;
  eligibilityCriteria?: string[];
  requiredSkills?: string[];
  proofRequirements: string[];
  rolePayRateDisplay?: string; // Optional custom role pay override
}

export interface Listing {
  id: string;
  providerId: string;
  providerName: string;
  providerOrgType: ProviderOrgType;
  category: ListingCategory;
  title: string;
  description: string;
  typicalShiftSummary: string;
  neighborhood: string;
  city: string;
  meetingLocationPublic: string;
  meetingLocationPrivate: string; // Kept private until worker is accepted
  startDate: string;
  endDate: string;
  workDaysCount: number;
  shiftHours: string; // e.g. "9:00 AM - 1:00 PM (4 hours)"
  breaksDescription: string;
  durationHoursPerDay: number;
  totalHeadcount: number;
  paymentAmount: number;
  paymentCurrency: string; // '₹'
  paymentBasis: PaymentBasis;
  payRateDisplay: string; // e.g. "₹700 per worker for one 4-hour shift"
  totalTeamCostDisplay?: string; // e.g. "₹2,100 total team budget (3 workers)"
  expectedOutcomes: string[];
  assessmentMethod: string;
  materialsProvided: string[];
  attireClothingNotes: string;
  travelAccessibilityNotes: string;
  safetyNotes: string;
  cancellationTerms: string;
  providerContactMethod: string;
  organizerPermissionConfirmed: boolean;
  organizerPermissionDetails: string;
  status: ListingStatus;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  roles: ListingRole[];
}

export type ApplicationStatus =
  | 'submitted'
  | 'accepted'
  | 'not_selected'
  | 'ready_to_start'
  | 'report_submitted'
  | 'completed'
  | 'correction_requested';

export interface Application {
  id: string;
  listingId: string;
  roleId: string;
  workerId: string;
  workerName: string;
  workerEmail: string;
  workerPhone?: string;
  workerBio?: string;
  introduction: string;
  relevantExperience: string;
  availabilityConfirmed: boolean;
  status: ApplicationStatus;
  providerNotes?: string;
  appliedAt: string;
  updatedAt: string;
}

export interface MetricCount {
  id: string;
  label: string;
  count: number;
  unit?: string;
}

export interface EvidenceFile {
  id: string;
  name: string;
  url: string;
  caption: string;
  uploadedAt: string;
  fileSizeKb: number;
}

export type ReportReviewStatus = 'pending' | 'approved' | 'correction_needed';

export interface WorkReport {
  id: string;
  applicationId: string;
  listingId: string;
  roleId: string;
  workerId: string;
  workerName: string;
  outcomesAchieved: string;
  workSummary: string;
  quantitativeMetrics: MetricCount[];
  attendeeFeedbackSummary: string; // Strict rule: No personal phone numbers or identifiable data
  evidenceFiles: EvidenceFile[];
  consentAcknowledged: boolean; // Confirms no non-consensual identifiable individuals photographed
  submittedAt: string;
  updatedAt: string;
  reviewStatus: ReportReviewStatus;
  providerReviewFeedback?: string;
  reviewedAt?: string;
}

export interface PlatformAnalytics {
  totalListings: number;
  activeListings: number;
  totalApplications: number;
  acceptedWorkers: number;
  submittedReports: number;
  completedReviews: number;
  totalEstimatedPayouts: number;
}
