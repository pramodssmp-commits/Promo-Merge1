import React, { useState } from 'react';
import type { Listing, Application, WorkReport, ListingStatus } from '../types';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { ProviderReportReviewModal } from './ProviderReportReviewModal';
import {
  ArrowLeft,
  Users,
  CheckCircle2,
  XCircle,
  FileCheck2,
  Edit,
  PauseCircle,
  PlayCircle,
  StopCircle,
} from 'lucide-react';

interface ProviderListingManagerViewProps {
  listing: Listing;
  onBack: () => void;
  onEditListing: (listing: Listing) => void;
}

export const ProviderListingManagerView: React.FC<ProviderListingManagerViewProps> = ({
  listing,
  onBack,
  onEditListing,
}) => {
  const { applications, workReports, updateListingStatus, updateApplicationStatus } = useData();
  const toast = useToast();

  // Find applications for this listing
  const listingApplications = applications.filter((a) => a.listingId === listing.id);

  // Selected report for review modal
  const [selectedReviewReport, setSelectedReviewReport] = useState<{
    report: WorkReport;
    app: Application;
  } | null>(null);

  const [activeRoleFilter, setActiveRoleFilter] = useState<string>('all');

  const handleStatusChange = (newStatus: ListingStatus) => {
    updateListingStatus(listing.id, newStatus);
    const labels: Record<ListingStatus, string> = {
      published: 'Listing published & accepting applicants',
      paused: 'Listing paused — applications suspended',
      closed: 'Listing closed to further applications',
      draft: 'Listing moved to draft',
    };
    toast.info('Listing Status Updated', labels[newStatus] || newStatus);
  };

  const handleAcceptApplication = (app: Application) => {
    const role = listing.roles.find((r) => r.id === app.roleId);
    if (role && role.headcountFilled >= role.headcountNeeded) {
      toast.error('Role Capacity Reached', `All ${role.headcountNeeded} positions for ${role.roleTitle} are already filled.`);
      return;
    }
    updateApplicationStatus(app.id, 'accepted', 'Accepted for upcoming shift.');
    toast.success('Worker Accepted', `${app.workerName} has been assigned to ${role?.roleTitle || 'role'}.`);
  };

  const handlePassApplication = (app: Application) => {
    updateApplicationStatus(app.id, 'not_selected', 'Thank you for your interest; positions filled.');
    toast.info('Application Passed', `${app.workerName}'s application has been archived.`);
  };

  const filteredApps = listingApplications.filter(
    (a) => activeRoleFilter === 'all' || a.roleId === activeRoleFilter
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 text-zinc-900">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 mb-3 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Provider Dashboard
      </button>

      {/* Listing Summary Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 uppercase">
              {listing.category.replace('_', ' ')}
            </span>
            <StatusBadge status={listing.status} />
          </div>

          {/* Listing Lifecycle Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditListing(listing)}
              className="px-3 py-1.5 border border-zinc-300 rounded-lg text-xs font-medium text-zinc-700 hover:bg-zinc-50 flex items-center gap-1"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </button>

            {listing.status === 'published' ? (
              <button
                onClick={() => handleStatusChange('paused')}
                className="px-3 py-1.5 border border-amber-300 bg-amber-50 text-amber-900 rounded-lg text-xs font-semibold hover:bg-amber-100 flex items-center gap-1"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                Pause Applications
              </button>
            ) : listing.status === 'paused' ? (
              <button
                onClick={() => handleStatusChange('published')}
                className="px-3 py-1.5 border border-emerald-300 bg-emerald-50 text-emerald-900 rounded-lg text-xs font-semibold hover:bg-emerald-100 flex items-center gap-1"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Resume Accepting
              </button>
            ) : null}

            {listing.status !== 'closed' && (
              <button
                onClick={() => handleStatusChange('closed')}
                className="px-3 py-1.5 border border-zinc-300 bg-zinc-100 text-zinc-700 rounded-lg text-xs font-semibold hover:bg-zinc-200 flex items-center gap-1"
              >
                <StopCircle className="w-3.5 h-3.5" />
                Close Listing
              </button>
            )}
          </div>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-[#0c281e]">
          {listing.title}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-zinc-600 bg-zinc-50 p-3.5 rounded-xl border border-zinc-200">
          <div>
            <strong>Pay Terms:</strong> {listing.payRateDisplay}
          </div>
          <div>
            <strong>Shift Date:</strong> {listing.startDate} ({listing.shiftHours})
          </div>
          <div>
            <strong>Reporting Area:</strong> {listing.neighborhood}
          </div>
        </div>

        {/* Roles & Headcount Fill Progress */}
        <div className="pt-2">
          <div className="text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2">
            Role Headcount & Fill Status
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {listing.roles.map((r) => {
              const isFull = r.headcountFilled >= r.headcountNeeded;
              const percent = Math.min(100, Math.round((r.headcountFilled / r.headcountNeeded) * 100));

              return (
                <div
                  key={r.id}
                  className="p-3.5 bg-zinc-50 rounded-xl border border-zinc-200 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between font-bold text-zinc-900">
                    <span>{r.roleTitle}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isFull ? 'bg-zinc-200 text-zinc-700' : 'bg-lime-100 text-lime-900'
                      }`}
                    >
                      {r.headcountFilled} of {r.headcountNeeded} filled
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-700 h-full transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Applications & Reports Section */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-700" />
              <span>Applicants & Shift Reports ({listingApplications.length})</span>
            </h2>
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-zinc-500 font-medium">Filter Role:</span>
            <select
              value={activeRoleFilter}
              onChange={(e) => setActiveRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-zinc-300 rounded-lg text-xs bg-zinc-50"
            >
              <option value="all">All Roles</option>
              {listing.roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.roleTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Empty state */}
        {filteredApps.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs">
            No applications received for this filter selection yet.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApps.map((app) => {
              const role = listing.roles.find((r) => r.id === app.roleId);
              const report = workReports.find((r) => r.applicationId === app.id);

              return (
                <div
                  key={app.id}
                  className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/60 hover:bg-zinc-50 transition space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-800 text-lime-300 font-bold text-xs flex items-center justify-center">
                        {app.workerName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-zinc-900 text-sm">{app.workerName}</div>
                        <div className="text-[11px] text-zinc-500">
                          Role: <strong>{role?.roleTitle}</strong> • Applied on{' '}
                          {new Date(app.appliedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <StatusBadge status={app.status} />
                  </div>

                  {/* Intro & Experience */}
                  <div className="p-3 bg-white rounded-lg border border-zinc-200 text-xs space-y-1.5">
                    <div>
                      <strong>Worker Introduction:</strong> {app.introduction}
                    </div>
                    {app.relevantExperience && (
                      <div className="text-zinc-600">
                        <strong>Relevant Experience:</strong> {app.relevantExperience}
                      </div>
                    )}
                    {app.providerNotes && (
                      <div className="text-emerald-900 bg-emerald-50/70 p-2 rounded text-[11px]">
                        <strong>Provider Note:</strong> {app.providerNotes}
                      </div>
                    )}
                  </div>

                  {/* Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="text-[11px] text-zinc-500">
                      Applicant Email: {app.workerEmail}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Submitted status actions: Accept or Pass */}
                      {app.status === 'submitted' && (
                        <>
                          <button
                            onClick={() => handlePassApplication(app)}
                            className="px-3 py-1.5 border border-zinc-300 text-zinc-600 hover:bg-zinc-100 rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Pass
                          </button>
                          <button
                            onClick={() => handleAcceptApplication(app)}
                            className="px-3 py-1.5 bg-[#0c281e] text-white hover:bg-[#143e2f] rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
                            Accept Worker
                          </button>
                        </>
                      )}

                      {/* If report is submitted or review requested, button to inspect */}
                      {(app.status === 'report_submitted' ||
                        app.status === 'completed' ||
                        app.status === 'correction_requested') &&
                        report && (
                          <button
                            onClick={() => setSelectedReviewReport({ report, app })}
                            className="px-3.5 py-1.5 bg-emerald-800 text-white hover:bg-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs"
                          >
                            <FileCheck2 className="w-3.5 h-3.5 text-lime-400" />
                            {app.status === 'completed'
                              ? 'View Completed Report'
                              : 'Inspect & Review Work Report'}
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Report Review Modal */}
      {selectedReviewReport && (
        <ProviderReportReviewModal
          isOpen={true}
          report={selectedReviewReport.report}
          listing={listing}
          application={selectedReviewReport.app}
          onClose={() => setSelectedReviewReport(null)}
          onSuccess={() => setSelectedReviewReport(null)}
        />
      )}
    </div>
  );
};
