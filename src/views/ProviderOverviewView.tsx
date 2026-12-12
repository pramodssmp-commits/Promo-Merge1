import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import type { Listing, Application, WorkReport } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ProviderReportReviewModal } from './ProviderReportReviewModal';
import {
  Users,
  FileCheck2,
  PlusCircle,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Calendar,
} from 'lucide-react';

interface ProviderOverviewViewProps {
  onSelectListing: (listing: Listing) => void;
  onPostNewListing: () => void;
  onManageListing: (listing: Listing) => void;
}

export const ProviderOverviewView: React.FC<ProviderOverviewViewProps> = ({
  onPostNewListing,
  onManageListing,
}) => {
  const { currentUser } = useAuth();
  const {
    listings,
    applications,
    workReports,
    analytics,
    updateApplicationStatus,
  } = useData();
  const { success, error } = useToast();

  const [selectedReviewReport, setSelectedReviewReport] = useState<{
    report: WorkReport;
    listing: Listing;
    app: Application;
  } | null>(null);

  // Filter listings owned by this provider
  const myListings = listings;

  // Pending applications waiting for provider decision
  const pendingApplications = applications.filter((a) => a.status === 'submitted');

  // Reports awaiting review
  const pendingReports = workReports.filter((r) => r.reviewStatus === 'pending');

  const handleAcceptApplication = (app: Application) => {
    const listing = listings.find((l) => l.id === app.listingId);
    const role = listing?.roles.find((r) => r.id === app.roleId);
    if (role && role.headcountFilled >= role.headcountNeeded) {
      error(
        'Role Limit Reached',
        `All ${role.headcountNeeded} positions for ${role.roleTitle} are already filled.`
      );
      return;
    }
    updateApplicationStatus(app.id, 'accepted', 'Accepted for upcoming shift.');
    success(
      'Worker Accepted!',
      `${app.workerName} has been selected for ${role?.roleTitle}. Location details unlocked.`
    );
  };

  const handlePassApplication = (app: Application) => {
    updateApplicationStatus(app.id, 'not_selected', 'Thank you for your interest; position filled.');
    success('Application Updated', `Application from ${app.workerName} marked not selected.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 text-zinc-900">
      {/* Top Welcome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-wide">
            Provider Management Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c281e] tracking-tight mt-1.5">
            {currentUser.organizationName || currentUser.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Oversee community work listings, select qualified local applicants, and review shift reports.
          </p>
        </div>

        <button
          onClick={onPostNewListing}
          className="px-5 py-2.5 bg-[#0c281e] text-white rounded-2xl text-xs sm:text-sm font-bold hover:bg-[#143e2f] shadow-md flex items-center gap-2 transition"
        >
          <PlusCircle className="w-4 h-4 text-lime-400" />
          Post New Opportunity
        </button>
      </div>

      {/* Analytics KPI Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-8">
        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs text-center">
          <div className="text-2xl font-black text-[#0c281e]">
            {analytics.totalListings}
          </div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase mt-1 tracking-wider">
            Total Listings
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs text-center">
          <div className="text-2xl font-black text-emerald-700">
            {analytics.activeListings}
          </div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase mt-1 tracking-wider">
            Active Shifts
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs text-center">
          <div className="text-2xl font-black text-blue-700">
            {analytics.totalApplications}
          </div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase mt-1 tracking-wider">
            Applications
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs text-center">
          <div className="text-2xl font-black text-emerald-800">
            {analytics.acceptedWorkers}
          </div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase mt-1 tracking-wider">
            Confirmed Workers
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs text-center">
          <div className="text-2xl font-black text-amber-600">
            {pendingReports.length}
          </div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase mt-1 tracking-wider">
            Reports to Review
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs text-center">
          <div className="text-2xl font-black text-lime-700">
            ₹{analytics.totalEstimatedPayouts.toLocaleString()}
          </div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase mt-1 tracking-wider">
            Team Payouts Log
          </div>
        </div>
      </div>

      {/* Two Column Section: Inbox & Reports to Review */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Applications Inbox */}
        <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between border-b border-zinc-150 pb-3.5 mb-4">
            <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-700" />
              <span>Applicant Inbox (Pending Review)</span>
            </h2>
            <span className="text-xs bg-amber-100 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full">
              {pendingApplications.length}
            </span>
          </div>

          {pendingApplications.length === 0 ? (
            <div className="p-10 text-center text-zinc-400 text-xs my-auto">
              All submitted applications have been reviewed. No pending items.
            </div>
          ) : (
            <div className="space-y-3.5 flex-1 overflow-y-auto max-h-96">
              {pendingApplications.map((app) => {
                const listing = listings.find((l) => l.id === app.listingId);
                const role = listing?.roles.find((r) => r.id === app.roleId);

                return (
                  <div
                    key={app.id}
                    className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-zinc-900 text-sm">{app.workerName}</span>
                        <div className="text-[11px] text-zinc-500">
                          Role: <strong>{role?.roleTitle}</strong> • {listing?.title}
                        </div>
                      </div>
                      <StatusBadge status={app.status} size="sm" />
                    </div>

                    <p className="text-zinc-700 bg-white p-3 rounded-xl border border-zinc-150 text-[11px] leading-relaxed">
                      "{app.introduction}"
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[10px] text-zinc-400">
                        {app.relevantExperience || 'Verified local applicant'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePassApplication(app)}
                          className="px-3 py-1.5 border border-zinc-300 text-zinc-600 hover:bg-zinc-100 rounded-xl font-semibold text-[11px] transition"
                        >
                          Pass
                        </button>
                        <button
                          onClick={() => handleAcceptApplication(app)}
                          className="px-3.5 py-1.5 bg-[#0c281e] text-white hover:bg-[#143e2f] rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
                          Accept Worker
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Work Reports Awaiting Provider Verification */}
        <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between border-b border-zinc-150 pb-3.5 mb-4">
            <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-700" />
              <span>Shift Reports Awaiting Sign-off</span>
            </h2>
            <span className="text-xs bg-emerald-100 text-emerald-900 font-extrabold px-2.5 py-0.5 rounded-full">
              {pendingReports.length}
            </span>
          </div>

          {pendingReports.length === 0 ? (
            <div className="p-10 text-center text-zinc-400 text-xs my-auto">
              All submitted shift reports have been reviewed and verified.
            </div>
          ) : (
            <div className="space-y-3.5 flex-1 overflow-y-auto max-h-96">
              {pendingReports.map((report) => {
                const listing = listings.find((l) => l.id === report.listingId);
                const app = applications.find((a) => a.id === report.applicationId);
                const role = listing?.roles.find((r) => r.id === report.roleId);
                if (!listing || !app) return null;

                return (
                  <div
                    key={report.id}
                    className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-zinc-900 text-sm">{report.workerName}</div>
                        <div className="text-[11px] text-zinc-500">
                          {listing.title} • Role: <strong>{role?.roleTitle}</strong>
                        </div>
                      </div>
                      <span className="text-[10px] bg-amber-100 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full">
                        Pending Sign-off
                      </span>
                    </div>

                    <p className="text-zinc-700 text-[11px] line-clamp-2 leading-relaxed">
                      {report.workSummary}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-zinc-500">
                        {report.evidenceFiles.length} photo evidence files attached
                      </span>
                      <button
                        onClick={() => setSelectedReviewReport({ report, listing, app })}
                        className="px-3.5 py-1.5 bg-emerald-800 text-white hover:bg-emerald-700 rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition shadow-xs"
                      >
                        Inspect & Review Report
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Managed Opportunities List */}
      <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-150 pb-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900">
              Managed Opportunities ({myListings.length})
            </h2>
            <p className="text-xs text-zinc-500">Click any listing to manage roles and track applicants</p>
          </div>

          <button
            onClick={onPostNewListing}
            className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
          >
            <span>+ Create Opportunity</span>
          </button>
        </div>

        <div className="space-y-3">
          {myListings.map((listing) => {
            const totalFilled = listing.roles.reduce((acc, r) => acc + r.headcountFilled, 0);
            const totalNeeded = listing.roles.reduce((acc, r) => acc + r.headcountNeeded, 0);

            return (
              <div
                key={listing.id}
                onClick={() => onManageListing(listing)}
                className="p-5 rounded-2xl border border-zinc-200 hover:border-emerald-700 hover:bg-emerald-50/20 transition cursor-pointer flex flex-wrap items-center justify-between gap-4 group"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={listing.status} size="sm" />
                    <h3 className="font-bold text-zinc-900 text-base group-hover:text-emerald-950 transition">
                      {listing.title}
                    </h3>
                  </div>
                  <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-4">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {listing.neighborhood}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {listing.startDate}
                    </span>
                    <span className="font-bold text-emerald-900">
                      {listing.payRateDisplay}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <div className="text-xs font-bold text-zinc-900">
                      {totalFilled} / {totalNeeded} Workers Filled
                    </div>
                    <div className="text-[10px] text-zinc-400">
                      {listing.roles.length} role definitions
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-emerald-800 group-hover:translate-x-1 transition">
                    <span>Manage</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Report Review Modal */}
      {selectedReviewReport && (
        <ProviderReportReviewModal
          isOpen={true}
          report={selectedReviewReport.report}
          listing={selectedReviewReport.listing}
          application={selectedReviewReport.app}
          onClose={() => setSelectedReviewReport(null)}
          onSuccess={() => setSelectedReviewReport(null)}
        />
      )}
    </div>
  );
};
