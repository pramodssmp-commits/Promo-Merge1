import React, { useState } from 'react';
import type { Listing, ListingRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  ShieldCheck,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Send,
  ChevronRight,
  Phone,
  Copy,
  Check,
} from 'lucide-react';

interface ListingDetailViewProps {
  listing: Listing;
  onBack: () => void;
  onNavigateToMyWork: () => void;
}

export const ListingDetailView: React.FC<ListingDetailViewProps> = ({
  listing,
  onBack,
  onNavigateToMyWork,
}) => {
  const { currentUser, activeRole } = useAuth();
  const { applications, applyToRole } = useData();
  const { success, error } = useToast();

  const [copiedContact, setCopiedContact] = useState(false);

  // User's applications for this listing
  const userApplications = applications.filter(
    (a) => a.listingId === listing.id && a.workerId === currentUser.id
  );

  const isAccepted = userApplications.some(
    (a) =>
      a.status === 'accepted' ||
      a.status === 'ready_to_start' ||
      a.status === 'report_submitted' ||
      a.status === 'completed'
  );

  // Apply Modal state
  const [selectedRoleForApply, setSelectedRoleForApply] = useState<ListingRole | null>(null);
  const [intro, setIntro] = useState('');
  const [experience, setExperience] = useState('');
  const [availabilityConfirmed, setAvailabilityConfirmed] = useState(true);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccess, setApplySuccess] = useState(false);

  const handleOpenApplyModal = (role: ListingRole) => {
    // Check if worker already applied for this role
    const existing = userApplications.find((a) => a.roleId === role.id);
    if (existing) {
      error('Already Applied', `You have already submitted an application for ${role.roleTitle}.`);
      return;
    }

    setSelectedRoleForApply(role);
    setIntro(
      `Hello ${listing.providerName}, I am available for the scheduled shift on ${listing.startDate} and have relevant experience for the ${role.roleTitle} role.`
    );
    setExperience(currentUser.bio || 'Punctual, articulate, and dedicated to thorough execution.');
    setAvailabilityConfirmed(true);
    setApplyError(null);
    setApplySuccess(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoleForApply) return;
    if (!intro.trim()) {
      setApplyError('Please write a brief introduction for the work provider.');
      return;
    }

    const res = applyToRole(listing.id, selectedRoleForApply.id, {
      introduction: intro.trim(),
      relevantExperience: experience.trim(),
      availabilityConfirmed,
    });

    if (res.success) {
      setApplySuccess(true);
      success('Application Submitted!', `Your application for ${selectedRoleForApply.roleTitle} has been sent.`);
      setTimeout(() => {
        setSelectedRoleForApply(null);
      }, 1400);
    } else {
      setApplyError(res.error || 'Failed to submit application.');
    }
  };

  const handleCopyContact = () => {
    navigator.clipboard.writeText(listing.providerContactMethod);
    setCopiedContact(true);
    setTimeout(() => setCopiedContact(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 text-zinc-900">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold text-emerald-900 hover:text-emerald-950 mb-5 bg-white hover:bg-emerald-50 px-3.5 py-2 rounded-xl border border-zinc-200 shadow-xs transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Opportunities
      </button>

      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 sm:p-8 shadow-xs mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 uppercase tracking-wide">
              {listing.category.replace('_', ' ')}
            </span>
            <span className="text-xs text-zinc-500 font-medium">
              Offered by <strong className="text-zinc-900">{listing.providerName}</strong>
            </span>
          </div>

          <StatusBadge status={listing.status} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c281e] tracking-tight mb-3">
          {listing.title}
        </h1>

        <p className="text-sm text-zinc-600 leading-relaxed mb-6 max-w-3xl font-normal">
          {listing.description}
        </p>

        {/* Typical Shift Flow Banner */}
        <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200/90 text-xs text-zinc-700">
          <div className="font-bold text-zinc-900 mb-1 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-700" />
            Typical Shift Flow:
          </div>
          <p className="leading-relaxed">{listing.typicalShiftSummary}</p>
        </div>
      </div>

      {/* Grid of Key Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Left Column: Schedule & Pay */}
        <div className="md:col-span-1 space-y-5">
          {/* Pay Terms Card */}
          <div className="bg-white p-6 rounded-3xl border border-zinc-200/90 shadow-xs">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
              Payment Terms & Basis
            </span>
            <div className="text-2xl font-black text-[#0c281e] mb-1.5">
              {listing.payRateDisplay}
            </div>
            {listing.totalTeamCostDisplay && (
              <div className="text-xs font-bold text-emerald-900 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 mb-3 inline-block">
                {listing.totalTeamCostDisplay}
              </div>
            )}
            <p className="text-[11px] text-zinc-500 leading-relaxed border-t border-zinc-100 pt-3">
              Payment terms represent a direct agreement between the provider and worker upon verified completion. PromoMerge does not take worker fees.
            </p>
          </div>

          {/* Schedule Card */}
          <div className="bg-white p-6 rounded-3xl border border-zinc-200/90 shadow-xs space-y-4">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
              Dates & Working Hours
            </span>
            <div className="flex items-start gap-3 text-xs text-zinc-700">
              <Calendar className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <div className="font-bold text-zinc-900 text-sm">
                  {listing.startDate} {listing.startDate !== listing.endDate ? `to ${listing.endDate}` : '(Single Day Shift)'}
                </div>
                <div className="text-zinc-500 mt-0.5">{listing.workDaysCount} scheduled work day(s)</div>
              </div>
            </div>

            <div className="flex items-start gap-3 text-xs text-zinc-700">
              <Clock className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <div className="font-bold text-zinc-900 text-sm">{listing.shiftHours}</div>
                <div className="text-zinc-500 mt-0.5">{listing.durationHoursPerDay} hours per shift day</div>
              </div>
            </div>

            <div className="p-3 bg-zinc-50 rounded-xl text-xs text-zinc-600 border border-zinc-150 leading-relaxed">
              <strong>Break Policy:</strong> {listing.breaksDescription}
            </div>
          </div>

          {/* Organizer Permission Confirmation */}
          <div className="bg-emerald-50/70 p-5 rounded-3xl border border-emerald-200 text-xs text-emerald-950">
            <div className="flex items-center gap-2 font-bold text-emerald-900 mb-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              Organizer Permission Confirmed
            </div>
            <p className="text-[11px] text-emerald-900/90 leading-relaxed">
              {listing.organizerPermissionDetails}
            </p>
          </div>
        </div>

        {/* Right Columns: Roles & Unlocked Address */}
        <div className="md:col-span-2 space-y-6">
          {/* Reporting Location & Privacy Protection */}
          <div className="bg-white p-6 rounded-3xl border border-zinc-200/90 shadow-xs">
            <h3 className="text-base font-bold text-zinc-900 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-700" />
              Neighborhood & Reporting Location
            </h3>

            <div className="text-xs text-zinc-700 mb-4 bg-zinc-50 p-3 rounded-xl border border-zinc-150">
              <span className="font-semibold text-zinc-900">Public Meeting Landmark:</span>{' '}
              {listing.meetingLocationPublic} ({listing.neighborhood}, {listing.city})
            </div>

            {/* Address Privacy Reveal Card */}
            {isAccepted ? (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-300 text-xs text-emerald-950 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm">
                    <Unlock className="w-4 h-4 text-emerald-700" />
                    Exact Address Unlocked (Accepted Worker View)
                  </div>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded-full">
                    Confirmed Worker
                  </span>
                </div>
                <p className="font-semibold text-zinc-900 text-sm pt-1">
                  {listing.meetingLocationPrivate}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-200 text-xs text-emerald-900">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Phone className="w-3.5 h-3.5" />
                    {listing.providerContactMethod}
                  </span>
                  <button
                    onClick={handleCopyContact}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-lg text-emerald-950 font-bold text-[11px] transition"
                  >
                    {copiedContact ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedContact ? 'Copied' : 'Copy Contact'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50/90 rounded-2xl border border-amber-200/90 text-xs text-amber-950 flex items-start gap-3">
                <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-amber-950 text-sm">Exact Door Address Protected</div>
                  <p className="text-[11px] text-amber-900 mt-1 leading-relaxed">
                    For worker and venue security, exact door instructions and supervisor direct phone numbers are protected. They unlock automatically once the Work Provider accepts your application.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Defined Roles for this Opportunity */}
          <div className="bg-white p-6 rounded-3xl border border-zinc-200/90 shadow-xs">
            <h3 className="text-base font-bold text-zinc-900 mb-4 flex items-center justify-between">
              <span>Roles for this Shift ({listing.roles.length})</span>
              <span className="text-xs text-zinc-500 font-normal">Select an open role to apply</span>
            </h3>

            <div className="space-y-4">
              {listing.roles.map((role) => {
                const existingApp = userApplications.find((a) => a.roleId === role.id);
                const isRoleFull = role.headcountFilled >= role.headcountNeeded;

                return (
                  <div
                    key={role.id}
                    className="p-5 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 hover:bg-zinc-50 transition space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-zinc-900">{role.roleTitle}</h4>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isRoleFull
                              ? 'bg-zinc-200 text-zinc-600'
                              : 'bg-lime-100 text-lime-950 border border-lime-300/60'
                          }`}
                        >
                          {role.headcountFilled}/{role.headcountNeeded} positions filled
                        </span>
                      </div>

                      {role.rolePayRateDisplay && (
                        <span className="text-xs font-extrabold text-[#0c281e]">
                          {role.rolePayRateDisplay}
                        </span>
                      )}
                    </div>

                    {/* Responsibilities list */}
                    <div>
                      <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                        Core Responsibilities:
                      </div>
                      <ul className="text-xs text-zinc-700 space-y-1 list-disc list-inside">
                        {role.responsibilities.map((resp, i) => (
                          <li key={i}>{resp}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Proof requirements */}
                    <div className="p-3 bg-white rounded-xl border border-zinc-200 text-xs text-zinc-600">
                      <span className="font-bold text-zinc-800 block mb-1">
                        Required Proof for Verification:
                      </span>
                      <ul className="space-y-0.5 list-disc list-inside text-[11px]">
                        {role.proofRequirements.map((proof, i) => (
                          <li key={i}>{proof}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Action button */}
                    <div className="flex items-center justify-between pt-1">
                      {existingApp ? (
                        <div className="flex items-center gap-2.5">
                          <StatusBadge status={existingApp.status} />
                          <button
                            onClick={onNavigateToMyWork}
                            className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
                          >
                            <span>Manage in My Work</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleOpenApplyModal(role)}
                          disabled={isRoleFull || activeRole === 'provider'}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                            isRoleFull
                              ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                              : activeRole === 'provider'
                              ? 'bg-zinc-100 text-zinc-500'
                              : 'bg-[#0c281e] text-white hover:bg-[#143e2f] shadow-xs'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          {isRoleFull
                            ? 'Role Filled'
                            : activeRole === 'provider'
                            ? 'Switch to Worker Persona to Apply'
                            : `Apply for ${role.roleTitle}`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Operational, Safety & Cancellation Guidelines */}
          <div className="bg-white p-6 rounded-3xl border border-zinc-200/90 shadow-xs space-y-4 text-xs text-zinc-700">
            <h3 className="text-base font-bold text-zinc-900">
              Shift Operations & Safety Protocols
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-150">
                <span className="font-bold text-zinc-900 block mb-1">
                  Materials Provided by Provider:
                </span>
                <ul className="list-disc list-inside space-y-0.5 text-zinc-600 text-[11px]">
                  {listing.materialsProvided.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-150">
                <span className="font-bold text-zinc-900 block mb-1">
                  Dress Code & Attire:
                </span>
                <p className="text-zinc-600 text-[11px] leading-relaxed">
                  {listing.attireClothingNotes}
                </p>
              </div>

              <div className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-150">
                <span className="font-bold text-zinc-900 block mb-1">
                  Safety & Environment Notes:
                </span>
                <p className="text-zinc-600 text-[11px] leading-relaxed">
                  {listing.safetyNotes}
                </p>
              </div>

              <div className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-150">
                <span className="font-bold text-zinc-900 block mb-1">
                  Cancellation Policy:
                </span>
                <p className="text-zinc-600 text-[11px] leading-relaxed">
                  {listing.cancellationTerms}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Application Drawer / Modal */}
      {selectedRoleForApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-zinc-200 overflow-hidden text-zinc-900">
            <div className="bg-[#0c281e] text-white p-6">
              <span className="text-xs text-lime-400 font-bold uppercase tracking-wider">
                Application Form
              </span>
              <h2 className="text-lg font-bold mt-0.5">
                Apply for {selectedRoleForApply.roleTitle}
              </h2>
              <p className="text-xs text-emerald-200 mt-1">
                {listing.title} • {listing.payRateDisplay}
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {applySuccess ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-emerald-950 text-sm">
                    Application Submitted Successfully!
                  </h4>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    The work provider ({listing.providerName}) has received your application. You can track status anytime in My Work.
                  </p>
                </div>
              ) : (
                <>
                  {applyError && (
                    <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{applyError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Brief Introduction to the Work Provider
                    </label>
                    <textarea
                      rows={3}
                      value={intro}
                      onChange={(e) => setIntro(e.target.value)}
                      required
                      placeholder="Why are you a great fit for this shift? Mention your punctuality and communication..."
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Relevant Past Experience & Skills
                    </label>
                    <textarea
                      rows={2}
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="e.g. Previous brand promotion, college event setup, community drives..."
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                    />
                  </div>

                  <div className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-2">
                    <label className="flex items-start gap-2.5 text-xs text-zinc-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={availabilityConfirmed}
                        onChange={(e) => setAvailabilityConfirmed(e.target.checked)}
                        className="mt-0.5 rounded text-emerald-800 focus:ring-emerald-700"
                        required
                      />
                      <span>
                        I confirm I am available on <strong>{listing.startDate}</strong> for the shift hours (<strong>{listing.shiftHours}</strong>) and agree to follow safety protocols.
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRoleForApply(null)}
                      className="px-4 py-2 border border-zinc-300 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#0c281e] text-white rounded-xl text-xs font-bold hover:bg-[#143e2f] shadow-xs flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5 text-lime-400" />
                      Submit Application
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
