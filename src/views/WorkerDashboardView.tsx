import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { Application, Listing, WorkReport } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { WorkReportModal } from './WorkReportModal';
import {
  Briefcase,
  Clock,
  Unlock,
  Phone,
  FileCheck2,
  Award,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Compass,
  MessageSquare,
} from 'lucide-react';

interface WorkerDashboardViewProps {
  onSelectListing: (listing: Listing) => void;
  onExploreMore?: () => void;
}

export const WorkerDashboardView: React.FC<WorkerDashboardViewProps> = ({
  onSelectListing,
  onExploreMore,
}) => {
  const { currentUser } = useAuth();
  const { applications, listings, workReports } = useData();

  const [activeTab, setActiveTab] = useState<'active' | 'pending' | 'completed'>('active');
  const [selectedReportApp, setSelectedReportApp] = useState<{
    app: Application;
    listing: Listing;
    report?: WorkReport;
  } | null>(null);

  // Filter current user's applications
  const myApplications = applications.filter((a) => a.workerId === currentUser.id);

  // Group applications by status category
  const activeAssignments = myApplications.filter(
    (a) =>
      a.status === 'accepted' ||
      a.status === 'ready_to_start' ||
      a.status === 'correction_requested'
  );

  const pendingApplications = myApplications.filter(
    (a) => a.status === 'submitted' || a.status === 'not_selected'
  );

  const completedOrUnderReview = myApplications.filter(
    (a) => a.status === 'report_submitted' || a.status === 'completed'
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 text-zinc-900">
      {/* Header and Quick Stats */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-wide">
              Worker Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c281e] tracking-tight mt-1.5">
              My Work & Assignments
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
              Track your applications, upcoming shifts, unlocked reporting locations, and evidence submissions.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white border border-zinc-200 px-4 py-2 rounded-2xl shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-lime-100 text-[#0c281e] flex items-center justify-center font-bold">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-zinc-900">
                {currentUser.completedJobsCount || 0} Shifts Completed
              </div>
              <div className="text-[11px] text-zinc-500">
                ★ {currentUser.rating || 5.0} Community Rating
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-200 text-xs font-bold pt-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-3 px-3.5 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'active'
                ? 'border-emerald-800 text-emerald-950 font-extrabold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Active Shifts & Action Items</span>
            {activeAssignments.length > 0 && (
              <span className="bg-lime-400 text-[#0c281e] px-2 py-0.5 rounded-full text-[11px] font-black">
                {activeAssignments.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-3 px-3.5 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'pending'
                ? 'border-emerald-800 text-emerald-950 font-extrabold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Submitted Applications</span>
            <span className="bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full text-[11px]">
              {pendingApplications.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`pb-3 px-3.5 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'completed'
                ? 'border-emerald-800 text-emerald-950 font-extrabold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Submitted & Verified Reports</span>
            <span className="bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full text-[11px]">
              {completedOrUnderReview.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Active Shifts */}
      {activeTab === 'active' && (
        <div className="space-y-5">
          {activeAssignments.length === 0 ? (
            <div className="p-12 bg-white rounded-3xl border border-zinc-200 text-center text-zinc-500 max-w-lg mx-auto my-6 shadow-xs">
              <Briefcase className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="font-bold text-zinc-800 text-base mb-1">No active shifts scheduled right now</h3>
              <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                When a work provider accepts your application, your confirmed shift and unlocked location details will appear here.
              </p>
              {onExploreMore && (
                <button
                  onClick={onExploreMore}
                  className="px-4 py-2 bg-[#0c281e] text-white rounded-xl text-xs font-bold hover:bg-[#143e2f] transition inline-flex items-center gap-1.5"
                >
                  <Compass className="w-4 h-4" />
                  Explore Opportunities
                </button>
              )}
            </div>
          ) : (
            activeAssignments.map((app) => {
              const listing = listings.find((l) => l.id === app.listingId);
              if (!listing) return null;
              const role = listing.roles.find((r) => r.id === app.roleId);
              const existingReport = workReports.find((r) => r.applicationId === app.id);

              return (
                <div
                  key={app.id}
                  className="bg-white rounded-3xl border border-emerald-200/90 p-6 shadow-xs hover:border-emerald-600 transition space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={app.status} />
                      <span className="text-xs font-bold text-zinc-900">
                        {listing.providerName}
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-[#0c281e]">
                      {listing.payRateDisplay}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 mb-1">
                      {listing.title}
                    </h3>
                    <div className="inline-block px-3 py-1 bg-zinc-100 rounded-lg text-xs font-semibold text-zinc-800">
                      Confirmed Role: <strong>{role?.roleTitle || 'Assigned Worker'}</strong>
                    </div>
                  </div>

                  {/* Correction Alert Banner */}
                  {app.status === 'correction_requested' && (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-950 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block mb-0.5">Work Provider Requested Corrections:</strong>
                        <p>{app.providerNotes}</p>
                      </div>
                    </div>
                  )}

                  {/* Unlocked Private Location & Supervisor Contact */}
                  <div className="bg-emerald-50/70 p-5 rounded-2xl border border-emerald-200 text-xs space-y-2.5">
                    <div className="flex items-center gap-2 font-bold text-emerald-950 text-sm">
                      <Unlock className="w-4 h-4 text-emerald-700" />
                      Official Reporting Details Unlocked
                    </div>
                    <div className="font-semibold text-zinc-900">
                      <strong>Exact Address:</strong> {listing.meetingLocationPrivate}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-emerald-900 text-xs">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {listing.startDate} • {listing.shiftHours}
                      </span>
                      <span className="flex items-center gap-1.5 font-medium">
                        <Phone className="w-3.5 h-3.5" />
                        {listing.providerContactMethod}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-100">
                    <button
                      onClick={() => onSelectListing(listing)}
                      className="text-xs font-bold text-zinc-600 hover:text-zinc-900 flex items-center gap-1"
                    >
                      <span>View Opportunity Overview</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setSelectedReportApp({ app, listing, report: existingReport })}
                      className="px-5 py-2.5 bg-[#0c281e] text-white rounded-xl text-xs font-bold hover:bg-[#143e2f] shadow-sm flex items-center gap-2 transition"
                    >
                      <FileCheck2 className="w-4 h-4 text-lime-400" />
                      {app.status === 'correction_requested'
                        ? 'Resubmit Corrected Report'
                        : 'Submit Work Evidence & Report'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Submitted / Pending Applications */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingApplications.length === 0 ? (
            <div className="p-12 bg-white rounded-3xl border border-zinc-200 text-center text-zinc-500 max-w-lg mx-auto my-6 shadow-xs">
              <Clock className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="font-bold text-zinc-800 text-base mb-1">No applications currently under review</h3>
              <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                Explore open opportunities across your neighborhood and apply to available roles.
              </p>
              {onExploreMore && (
                <button
                  onClick={onExploreMore}
                  className="px-4 py-2 bg-[#0c281e] text-white rounded-xl text-xs font-bold hover:bg-[#143e2f] transition inline-flex items-center gap-1.5"
                >
                  <Compass className="w-4 h-4" />
                  Explore Opportunities
                </button>
              )}
            </div>
          ) : (
            pendingApplications.map((app) => {
              const listing = listings.find((l) => l.id === app.listingId);
              if (!listing) return null;
              const role = listing.roles.find((r) => r.id === app.roleId);

              return (
                <div
                  key={app.id}
                  className="bg-white rounded-3xl border border-zinc-200/90 p-6 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={app.status} />
                    <span className="text-xs text-zinc-400 font-medium">
                      Applied on {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-zinc-900">
                    {listing.title}
                  </h3>
                  <div className="text-xs text-zinc-600">
                    Offered by <strong>{listing.providerName}</strong> • {listing.neighborhood}
                  </div>

                  <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs text-zinc-700 space-y-2">
                    <div>
                      <span className="font-bold text-zinc-900">Role Applied:</span> {role?.roleTitle} ({listing.payRateDisplay})
                    </div>
                    <div>
                      <span className="font-bold text-zinc-900">My Introduction:</span> "{app.introduction}"
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => onSelectListing(listing)}
                      className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
                    >
                      <span>View Opportunity Listing</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 3: Completed Reports & Under Review */}
      {activeTab === 'completed' && (
        <div className="space-y-5">
          {completedOrUnderReview.length === 0 ? (
            <div className="p-12 bg-white rounded-3xl border border-zinc-200 text-center text-zinc-500 max-w-lg mx-auto my-6 shadow-xs">
              <CheckCircle2 className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="font-bold text-zinc-800 text-base mb-1">No completed shift reports yet</h3>
              <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                Completed work reports, verified evidence, and feedback notes will be cataloged here.
              </p>
            </div>
          ) : (
            completedOrUnderReview.map((app) => {
              const listing = listings.find((l) => l.id === app.listingId);
              if (!listing) return null;
              const report = workReports.find((r) => r.applicationId === app.id);
              const role = listing.roles.find((r) => r.id === app.roleId);

              return (
                <div
                  key={app.id}
                  className="bg-white rounded-3xl border border-zinc-200/90 p-6 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={app.status} />
                    <span className="text-xs font-bold text-emerald-900">
                      {listing.payRateDisplay}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-zinc-900 mb-0.5">
                      {listing.title}
                    </h3>
                    <div className="text-xs text-zinc-500">
                      Role: <strong>{role?.roleTitle}</strong> • Provider: {listing.providerName}
                    </div>
                  </div>

                  {report && (
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs text-zinc-700 space-y-3">
                      <div>
                        <strong className="text-zinc-900 block mb-1">Shift Deliverables & Summary:</strong>
                        <p className="leading-relaxed">{report.workSummary}</p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {report.quantitativeMetrics.map((m) => (
                          <span
                            key={m.id}
                            className="px-2.5 py-1 bg-white rounded-lg border border-zinc-200 text-[11px] font-semibold text-zinc-800"
                          >
                            <strong>{m.count}</strong> {m.label}
                          </span>
                        ))}
                      </div>

                      {report.providerReviewFeedback && (
                        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 font-medium text-xs mt-2 flex items-start gap-2">
                          <MessageSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <div>
                            <strong>Provider Feedback Recorded:</strong> {report.providerReviewFeedback}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                    <span className="text-[11px] text-zinc-500">
                      {report?.evidenceFiles.length || 0} photo evidence items verified
                    </span>
                    <button
                      onClick={() => onSelectListing(listing)}
                      className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
                    >
                      <span>View Listing Details</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Work Report Modal */}
      {selectedReportApp && (
        <WorkReportModal
          isOpen={true}
          application={selectedReportApp.app}
          listing={selectedReportApp.listing}
          existingReport={selectedReportApp.report}
          onClose={() => setSelectedReportApp(null)}
          onSuccess={() => {
            setSelectedReportApp(null);
            setActiveTab('completed');
          }}
        />
      )}
    </div>
  );
};
