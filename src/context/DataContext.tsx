import React, { createContext, useState, useEffect } from 'react';
import type {
  Listing,
  Application,
  WorkReport,
  PlatformAnalytics,
  ListingStatus,
  ApplicationStatus,
  ReportReviewStatus,
  ListingRole,
} from '../types';
import { SEED_LISTINGS, SEED_APPLICATIONS, SEED_WORK_REPORTS } from '../data/seedData';
import { useAuth } from './AuthContext';

interface DataContextType {
  listings: Listing[];
  applications: Application[];
  workReports: WorkReport[];
  analytics: PlatformAnalytics;
  createListing: (data: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>) => Listing;
  updateListing: (id: string, updates: Partial<Listing>) => void;
  updateListingStatus: (id: string, status: ListingStatus) => void;
  applyToRole: (
    listingId: string,
    roleId: string,
    formData: {
      introduction: string;
      relevantExperience: string;
      availabilityConfirmed: boolean;
    }
  ) => { success: boolean; error?: string; application?: Application };
  updateApplicationStatus: (
    applicationId: string,
    status: ApplicationStatus,
    providerNotes?: string
  ) => void;
  submitWorkReport: (
    reportData: Omit<WorkReport, 'id' | 'submittedAt' | 'updatedAt' | 'reviewStatus'>
  ) => { success: boolean; error?: string; report?: WorkReport };
  reviewWorkReport: (
    reportId: string,
    status: ReportReviewStatus,
    feedbackNotes: string
  ) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY_LISTINGS = 'promomerge_data_listings_v2';
const STORAGE_KEY_APPLICATIONS = 'promomerge_data_apps_v2';
const STORAGE_KEY_REPORTS = 'promomerge_data_reports_v2';

export const DataContext = createContext<DataContextType | undefined>(undefined);
export { useData } from './useData';

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, updateProfile } = useAuth();

  const [listings, setListings] = useState<Listing[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LISTINGS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading listings', e);
      }
    }
    return SEED_LISTINGS;
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_APPLICATIONS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading applications', e);
      }
    }
    return SEED_APPLICATIONS;
  });

  const [workReports, setWorkReports] = useState<WorkReport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_REPORTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading work reports', e);
      }
    }
    return SEED_WORK_REPORTS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LISTINGS, JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_APPLICATIONS, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(workReports));
  }, [workReports]);

  // Real Analytics calculated from stored records
  const analytics: PlatformAnalytics = {
    totalListings: listings.length,
    activeListings: listings.filter((l) => l.status === 'published').length,
    totalApplications: applications.length,
    acceptedWorkers: applications.filter(
      (a) =>
        a.status === 'accepted' ||
        a.status === 'ready_to_start' ||
        a.status === 'report_submitted' ||
        a.status === 'completed'
    ).length,
    submittedReports: workReports.length,
    completedReviews: workReports.filter((r) => r.reviewStatus === 'approved').length,
    totalEstimatedPayouts: listings.reduce((acc, l) => {
      const filledHeadcount = l.roles.reduce((rAcc, r) => rAcc + r.headcountFilled, 0);
      return acc + filledHeadcount * l.paymentAmount;
    }, 0),
  };

  const createListing = (data: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>): Listing => {
    const id = `list_${Date.now()}`;
    const now = new Date().toISOString();

    const formattedRoles: ListingRole[] = data.roles.map((r, idx) => ({
      ...r,
      id: r.id || `role_${id}_${idx + 1}`,
      listingId: id,
      headcountFilled: 0,
    }));

    const newListing: Listing = {
      ...data,
      id,
      roles: formattedRoles,
      createdAt: now,
      updatedAt: now,
    };

    setListings((prev) => [newListing, ...prev]);
    return newListing;
  };

  const updateListing = (id: string, updates: Partial<Listing>) => {
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l))
    );
  };

  const updateListingStatus = (id: string, status: ListingStatus) => {
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l))
    );
  };

  const applyToRole = (
    listingId: string,
    roleId: string,
    formData: {
      introduction: string;
      relevantExperience: string;
      availabilityConfirmed: boolean;
    }
  ): { success: boolean; error?: string; application?: Application } => {
    // Check if worker already applied
    const existing = applications.find(
      (a) => a.listingId === listingId && a.roleId === roleId && a.workerId === currentUser.id
    );
    if (existing) {
      return { success: false, error: 'You have already applied for this specific role.' };
    }

    const listing = listings.find((l) => l.id === listingId);
    if (!listing) {
      return { success: false, error: 'Listing not found.' };
    }
    if (listing.status !== 'published') {
      return { success: false, error: 'Applications are currently paused or closed for this listing.' };
    }

    const targetRole = listing.roles.find((r) => r.id === roleId);
    if (!targetRole) {
      return { success: false, error: 'Target role not found.' };
    }

    if (targetRole.headcountFilled >= targetRole.headcountNeeded) {
      return { success: false, error: 'All open positions for this role are currently filled.' };
    }

    const newApp: Application = {
      id: `app_${Date.now()}`,
      listingId,
      roleId,
      workerId: currentUser.id,
      workerName: currentUser.fullName,
      workerEmail: currentUser.email,
      workerPhone: currentUser.phone,
      workerBio: currentUser.bio,
      introduction: formData.introduction.trim(),
      relevantExperience: formData.relevantExperience.trim(),
      availabilityConfirmed: formData.availabilityConfirmed,
      status: 'submitted',
      appliedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setApplications((prev) => [newApp, ...prev]);
    return { success: true, application: newApp };
  };

  const updateApplicationStatus = (
    applicationId: string,
    status: ApplicationStatus,
    providerNotes?: string
  ) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId) return app;

        // If newly accepted, increment the role's filled headcount
        if (status === 'accepted' && app.status !== 'accepted') {
          setListings((lPrev) =>
            lPrev.map((l) => {
              if (l.id !== app.listingId) return l;
              return {
                ...l,
                roles: l.roles.map((r) =>
                  r.id === app.roleId
                    ? { ...r, headcountFilled: Math.min(r.headcountNeeded, r.headcountFilled + 1) }
                    : r
                ),
              };
            })
          );
        }

        return {
          ...app,
          status,
          providerNotes: providerNotes !== undefined ? providerNotes : app.providerNotes,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const submitWorkReport = (
    reportData: Omit<WorkReport, 'id' | 'submittedAt' | 'updatedAt' | 'reviewStatus'>
  ): { success: boolean; error?: string; report?: WorkReport } => {
    const existing = workReports.find((r) => r.applicationId === reportData.applicationId);
    const now = new Date().toISOString();

    if (existing) {
      // Resubmitting corrected report
      const updated: WorkReport = {
        ...existing,
        ...reportData,
        reviewStatus: 'pending',
        updatedAt: now,
      };

      setWorkReports((prev) => prev.map((r) => (r.id === existing.id ? updated : r)));
      updateApplicationStatus(reportData.applicationId, 'report_submitted');
      return { success: true, report: updated };
    }

    const newReport: WorkReport = {
      ...reportData,
      id: `rep_${Date.now()}`,
      submittedAt: now,
      updatedAt: now,
      reviewStatus: 'pending',
    };

    setWorkReports((prev) => [newReport, ...prev]);
    updateApplicationStatus(reportData.applicationId, 'report_submitted');
    return { success: true, report: newReport };
  };

  const reviewWorkReport = (
    reportId: string,
    status: ReportReviewStatus,
    feedbackNotes: string
  ) => {
    const targetReport = workReports.find((r) => r.id === reportId);
    if (!targetReport) return;

    const now = new Date().toISOString();

    setWorkReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              reviewStatus: status,
              providerReviewFeedback: feedbackNotes.trim(),
              reviewedAt: now,
              updatedAt: now,
            }
          : r
      )
    );

    // Update corresponding application
    if (status === 'approved') {
      updateApplicationStatus(
        targetReport.applicationId,
        'completed',
        feedbackNotes ? `Review Note: ${feedbackNotes}` : 'Work verified and approved.'
      );

      // If current user is the worker, increment their completedJobsCount
      if (currentUser.id === targetReport.workerId) {
        updateProfile({
          completedJobsCount: (currentUser.completedJobsCount || 0) + 1,
        });
      }
    } else if (status === 'correction_needed') {
      updateApplicationStatus(
        targetReport.applicationId,
        'correction_requested',
        feedbackNotes ? `Correction requested: ${feedbackNotes}` : 'Correction requested by provider.'
      );
    }
  };

  const resetDemoData = () => {
    setListings(SEED_LISTINGS);
    setApplications(SEED_APPLICATIONS);
    setWorkReports(SEED_WORK_REPORTS);
    localStorage.removeItem(STORAGE_KEY_LISTINGS);
    localStorage.removeItem(STORAGE_KEY_APPLICATIONS);
    localStorage.removeItem(STORAGE_KEY_REPORTS);
  };

  return (
    <DataContext.Provider
      value={{
        listings,
        applications,
        workReports,
        analytics,
        createListing,
        updateListing,
        updateListingStatus,
        applyToRole,
        updateApplicationStatus,
        submitWorkReport,
        reviewWorkReport,
        resetDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
