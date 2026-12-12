import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import type {
  Listing,
  ListingCategory,
  ProviderOrgType,
  PaymentBasis,
  ListingRole,
} from '../types';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ArrowRight,
  ArrowLeft,
  Save,
  Check,
} from 'lucide-react';

interface ProviderPostingWizardProps {
  onSuccess: (newListing: Listing) => void;
  onCancel: () => void;
  editingListing?: Listing;
}

export const ProviderPostingWizard: React.FC<ProviderPostingWizardProps> = ({
  onSuccess,
  onCancel,
  editingListing,
}) => {
  const { currentUser } = useAuth();
  const { createListing, updateListing } = useData();
  const { success } = useToast();

  const [activeStep, setActiveStep] = useState<number>(1);
  const [showLivePreview, setShowLivePreview] = useState<boolean>(false);

  // Form Fields - Step 1: Basics
  const [title, setTitle] = useState(
    editingListing?.title || 'Weekend Neighborhood Store Promotion & Flyer Distribution'
  );
  const [providerName, setProviderName] = useState(
    editingListing?.providerName || currentUser.organizationName || currentUser.fullName
  );
  const [providerOrgType, setProviderOrgType] = useState<ProviderOrgType>(
    editingListing?.providerOrgType || 'local_business'
  );
  const [category, setCategory] = useState<ListingCategory>(
    editingListing?.category || 'retail_promotion'
  );
  const [description, setDescription] = useState(
    editingListing?.description ||
      'Engage local foot traffic along key commercial intersections to promote our seasonal discount offerings. Promoters will share flyers, answer community inquiries, and record field distribution counts.'
  );
  const [typicalShiftSummary, setTypicalShiftSummary] = useState(
    editingListing?.typicalShiftSummary ||
      '15-minute briefing and collateral issuance, 3.5 hours active sidewalk engagement, 15-minute debrief and tally logging.'
  );

  // Form Fields - Step 2: Location & Timing
  const [neighborhood, setNeighborhood] = useState(
    editingListing?.neighborhood || 'Indiranagar 100ft Road'
  );
  const [city, setCity] = useState(editingListing?.city || 'Bengaluru');
  const [meetingLocationPublic, setMeetingLocationPublic] = useState(
    editingListing?.meetingLocationPublic || 'Near CMH Metro Station Exit A'
  );
  const [meetingLocationPrivate, setMeetingLocationPrivate] = useState(
    editingListing?.meetingLocationPrivate ||
      'FreshBite Market Storefront, #242 100ft Road (Rear Staff Loading Dock). Check in with Manager Manoj.'
  );
  const [startDate, setStartDate] = useState(
    editingListing?.startDate || '2026-11-28'
  );
  const [endDate, setEndDate] = useState(
    editingListing?.endDate || '2026-11-28'
  );
  const [workDaysCount, setWorkDaysCount] = useState<number>(
    editingListing?.workDaysCount || 1
  );
  const [shiftHours, setShiftHours] = useState(
    editingListing?.shiftHours || '10:00 AM – 02:00 PM (4 hours)'
  );
  const [breaksDescription, setBreaksDescription] = useState(
    editingListing?.breaksDescription || 'One 20-minute refreshment and hydration break.'
  );
  const [durationHoursPerDay, setDurationHoursPerDay] = useState<number>(
    editingListing?.durationHoursPerDay || 4
  );

  // Form Fields - Step 3: Roles & Pay
  const [paymentAmount, setPaymentAmount] = useState<number>(
    editingListing?.paymentAmount || 700
  );
  const [paymentBasis, setPaymentBasis] = useState<PaymentBasis>(
    editingListing?.paymentBasis || 'per_worker_shift'
  );
  const [roles, setRoles] = useState<ListingRole[]>(
    editingListing?.roles || [
      {
        id: 'r_1',
        listingId: '',
        roleTitle: 'Outreach Promoter',
        responsibilities: [
          'Distribute pamphlets to pedestrians warmly',
          'Explain the store opening discount vouchers',
          'Record tally of people approached',
        ],
        headcountNeeded: 2,
        headcountFilled: 0,
        eligibilityCriteria: ['Fluent communication', 'Punctual and approachable'],
        proofRequirements: ['Logged count of pamphlets shared', 'Photo of active setup'],
        rolePayRateDisplay: '₹700 for 4-hour shift',
      },
      {
        id: 'r_2',
        listingId: '',
        roleTitle: 'Field Proof Reporter',
        responsibilities: [
          'Coordinate supply replenishment with promoters',
          'Photograph promotional stand and clean perimeter',
          'Summarize customer questions into aggregate digest',
        ],
        headcountNeeded: 1,
        headcountFilled: 0,
        eligibilityCriteria: ['Smartphone with good camera', 'Attention to detail'],
        proofRequirements: ['3-5 photos of setup and collateral', 'Aggregate feedback summary'],
        rolePayRateDisplay: '₹700 for 4-hour shift',
      },
    ]
  );

  // Form Fields - Step 4: Guidelines, Materials & Safety
  const [expectedOutcomes, setExpectedOutcomes] = useState<string[]>(
    editingListing?.expectedOutcomes || [
      'Greet 60+ community members with polite store introduction.',
      'Circulate 100 promotional discount flyers responsibly.',
      'Record qualitative customer feedback without personal data.',
    ]
  );
  const [assessmentMethod, setAssessmentMethod] = useState(
    editingListing?.assessmentMethod ||
      'Verified via submitted photo evidence, count logs, and supervisor check-in.'
  );
  const [materialsProvided, setMaterialsProvided] = useState<string[]>(
    editingListing?.materialsProvided || [
      'Official branded apron & photo lanyard badge',
      'Printed full-color flyer bundles',
      'Drinking water and snack box',
    ]
  );
  const [attireClothingNotes, setAttireClothingNotes] = useState(
    editingListing?.attireClothingNotes ||
      'Comfortable walking sneakers and dark trousers. Branded apron will be worn over your top.'
  );
  const [travelAccessibilityNotes, setTravelAccessibilityNotes] = useState(
    editingListing?.travelAccessibilityNotes ||
      'Adjacent to metro transit and regular bus routes. Free 2-wheeler parking available.'
  );
  const [safetyNotes, setSafetyNotes] = useState(
    editingListing?.safetyNotes ||
      'Stay strictly on wide pedestrian sidewalks. Do not enter traffic lanes. Water provided.'
  );
  const [cancellationTerms, setCancellationTerms] = useState(
    editingListing?.cancellationTerms ||
      'Notice required at least 12 hours prior to scheduled shift.'
  );
  const [providerContactMethod, setProviderContactMethod] = useState(
    editingListing?.providerContactMethod ||
      'Contact Store Supervisor Manoj via phone/WhatsApp upon arrival (+91 98860 54321).'
  );

  // Form Fields - Step 5: Permission Confirmation
  const [permissionConfirmed, setPermissionConfirmed] = useState<boolean>(
    editingListing?.organizerPermissionConfirmed ?? true
  );
  const [permissionDetails, setPermissionDetails] = useState<string>(
    editingListing?.organizerPermissionDetails ||
      'Official storefront trade authorization and merchant association approval for pedestrian collateral distribution.'
  );

  const [formError, setFormError] = useState<string | null>(null);

  // Auto-calculated helpers
  const totalHeadcount = roles.reduce((acc, r) => acc + r.headcountNeeded, 0);
  const totalTeamCost = totalHeadcount * paymentAmount;
  const payRateDisplay = `₹${paymentAmount} per worker for one ${durationHoursPerDay}-hour shift`;
  const totalTeamCostDisplay = `₹${totalTeamCost.toLocaleString()} total team budget (${totalHeadcount} workers)`;

  const handleAddRole = () => {
    setRoles([
      ...roles,
      {
        id: `r_${Date.now()}`,
        listingId: '',
        roleTitle: 'Event Operations Assistant',
        responsibilities: ['Assist with on-site coordination and queue management'],
        headcountNeeded: 1,
        headcountFilled: 0,
        eligibilityCriteria: ['Reliable and energetic'],
        proofRequirements: ['End of shift verification checklist'],
        rolePayRateDisplay: payRateDisplay,
      },
    ]);
  };

  const handleRemoveRole = (idx: number) => {
    if (roles.length <= 1) {
      setFormError('A listing must have at least one defined role.');
      return;
    }
    setRoles(roles.filter((_, i) => i !== idx));
  };

  const handleUpdateRole = (idx: number, updates: Partial<ListingRole>) => {
    setRoles(roles.map((r, i) => (i === idx ? { ...r, ...updates } : r)));
  };

  const validateStep = (stepNumber: number): boolean => {
    setFormError(null);
    if (stepNumber === 1) {
      if (!title.trim() || !description.trim() || !providerName.trim()) {
        setFormError('Please enter a listing title, description, and organization name.');
        return false;
      }
    } else if (stepNumber === 2) {
      if (
        !neighborhood.trim() ||
        !city.trim() ||
        !meetingLocationPublic.trim() ||
        !meetingLocationPrivate.trim() ||
        !shiftHours.trim()
      ) {
        setFormError('Please complete all location landmarks, reporting address, and shift hours.');
        return false;
      }
    } else if (stepNumber === 3) {
      if (paymentAmount <= 0) {
        setFormError('Payment amount must be greater than zero.');
        return false;
      }
      if (roles.length === 0 || roles.some((r) => !r.roleTitle.trim() || r.headcountNeeded <= 0)) {
        setFormError('All roles must have a title and headcount of at least 1.');
        return false;
      }
    } else if (stepNumber === 4) {
      if (!assessmentMethod.trim() || !providerContactMethod.trim()) {
        setFormError('Please describe how work will be assessed and provide supervisor contact info.');
        return false;
      }
    } else if (stepNumber === 5) {
      if (!permissionConfirmed) {
        setFormError('You must confirm that your organization holds legitimate authorization for this activity.');
        return false;
      }
      if (!permissionDetails.trim()) {
        setFormError('Please provide permit reference details or authorization notes.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => Math.min(5, prev + 1));
    }
  };

  const handlePrevious = () => {
    setFormError(null);
    setActiveStep((prev) => Math.max(1, prev - 1));
  };

  const handleSaveOrPublish = (status: 'published' | 'draft') => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3) || !validateStep(4) || !validateStep(5)) {
      return;
    }

    const listingPayload: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'> = {
      providerId: currentUser.id,
      providerName: providerName.trim(),
      providerOrgType,
      category,
      title: title.trim(),
      description: description.trim(),
      typicalShiftSummary: typicalShiftSummary.trim(),
      neighborhood: neighborhood.trim(),
      city: city.trim(),
      meetingLocationPublic: meetingLocationPublic.trim(),
      meetingLocationPrivate: meetingLocationPrivate.trim(),
      startDate,
      endDate,
      workDaysCount,
      shiftHours,
      breaksDescription,
      durationHoursPerDay,
      totalHeadcount,
      paymentAmount,
      paymentCurrency: '₹',
      paymentBasis,
      payRateDisplay,
      totalTeamCostDisplay,
      expectedOutcomes,
      assessmentMethod: assessmentMethod.trim(),
      materialsProvided,
      attireClothingNotes: attireClothingNotes.trim(),
      travelAccessibilityNotes: travelAccessibilityNotes.trim(),
      safetyNotes: safetyNotes.trim(),
      cancellationTerms: cancellationTerms.trim(),
      providerContactMethod: providerContactMethod.trim(),
      organizerPermissionConfirmed: permissionConfirmed,
      organizerPermissionDetails: permissionDetails.trim(),
      status,
      isDemo: true,
      roles,
    };

    if (editingListing) {
      updateListing(editingListing.id, listingPayload);
      success('Opportunity Updated!', `Changes to "${title}" have been saved.`);
      onSuccess({ ...editingListing, ...listingPayload, updatedAt: new Date().toISOString() });
    } else {
      const created = createListing(listingPayload);
      success(
        status === 'published' ? 'Opportunity Published!' : 'Draft Saved',
        status === 'published'
          ? 'Your opportunity is now visible to workers across Bengaluru.'
          : 'Saved in your drafts. You can edit or publish anytime.'
      );
      onSuccess(created);
    }
  };

  const STEPS = [
    { num: 1, title: 'Basics & Overview' },
    { num: 2, title: 'Location & Schedule' },
    { num: 3, title: 'Roles & Pay Terms' },
    { num: 4, title: 'Protocols & Safety' },
    { num: 5, title: 'Permission Confirmation' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 text-zinc-900">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-900 hover:text-emerald-950 mb-2 bg-white hover:bg-emerald-50 px-3.5 py-2 rounded-xl border border-zinc-200 shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c281e] tracking-tight">
            {editingListing ? 'Edit Opportunity' : 'Post New Community Opportunity'}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Define clear roles, transparent pay, and secure meeting details for local workers.
          </p>
        </div>

        {/* Live Preview Toggle Button */}
        <button
          type="button"
          onClick={() => setShowLivePreview(!showLivePreview)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border shadow-xs ${
            showLivePreview
              ? 'bg-[#0c281e] text-white border-emerald-900'
              : 'bg-white text-emerald-950 border-emerald-300 hover:bg-emerald-50'
          }`}
        >
          <Eye className="w-4 h-4 text-lime-400" />
          {showLivePreview ? 'Back to Form Editor' : 'Worker Live Preview'}
        </button>
      </div>

      {formError && (
        <div className="mb-6 p-4 bg-rose-50 text-rose-900 border border-rose-200 rounded-2xl text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span className="leading-relaxed font-semibold">{formError}</span>
        </div>
      )}

      {/* Live Preview Mode */}
      {showLivePreview ? (
        <div className="bg-zinc-100 p-6 sm:p-8 rounded-3xl border border-zinc-300 space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-500 uppercase tracking-wider">
            <span>Simulated Worker View</span>
            <span className="text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full font-bold">
              Live Preview
            </span>
          </div>

          <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-md max-w-3xl mx-auto space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 uppercase tracking-wide">
                {category.replace('_', ' ')}
              </span>
              <span className="text-sm font-extrabold text-[#0c281e]">{payRateDisplay}</span>
            </div>

            <h2 className="text-xl font-bold text-zinc-900">{title}</h2>
            <p className="text-xs text-zinc-600 leading-relaxed">{description}</p>

            <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs space-y-1.5">
              <div>
                <strong>Location:</strong> {neighborhood}, {city} (Public: {meetingLocationPublic})
              </div>
              <div className="text-[11px] text-zinc-500 flex items-center gap-1.5 pt-1">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                Exact door address ({meetingLocationPrivate}) protected until application is accepted.
              </div>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-950 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-700 inline mr-1.5" />
              Organizer Permission Confirmed: {permissionDetails}
            </div>

            <div className="space-y-3">
              <span className="text-xs font-bold text-zinc-800 uppercase tracking-wider block">
                Defined Roles ({roles.length}):
              </span>
              {roles.map((r, i) => (
                <div key={i} className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 text-xs space-y-1">
                  <div className="font-bold text-zinc-900 flex justify-between">
                    <span>{r.roleTitle}</span>
                    <span className="text-emerald-800 font-extrabold">{r.headcountNeeded} openings</span>
                  </div>
                  <div className="text-zinc-600 text-[11px]">
                    Responsibilities: {r.responsibilities.join(', ')}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => setShowLivePreview(false)}
                className="text-xs text-emerald-800 font-bold hover:underline"
              >
                Return to Editor Form
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Multi-Step Stepper & Form */
        <div className="bg-white rounded-3xl border border-zinc-200/90 shadow-xs overflow-hidden">
          {/* Stepper Header */}
          <div className="grid grid-cols-5 border-b border-zinc-200 text-center text-xs font-bold bg-zinc-50">
            {STEPS.map((step) => {
              const isCurrent = activeStep === step.num;
              const isPast = activeStep > step.num;

              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => {
                    if (step.num < activeStep || validateStep(activeStep)) {
                      setActiveStep(step.num);
                    }
                  }}
                  className={`py-3.5 px-2 border-b-2 transition flex items-center justify-center gap-1.5 ${
                    isCurrent
                      ? 'border-emerald-800 bg-white text-emerald-950 font-black'
                      : isPast
                      ? 'border-transparent text-emerald-800 hover:text-emerald-950'
                      : 'border-transparent text-zinc-400'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isCurrent
                        ? 'bg-[#0c281e] text-white'
                        : isPast
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-zinc-200 text-zinc-500'
                    }`}
                  >
                    {isPast ? <Check className="w-3 h-3" /> : step.num}
                  </span>
                  <span className="hidden sm:inline">{step.title}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-8">
            {/* Step 1: Work Overview */}
            {activeStep === 1 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-zinc-900 border-b border-zinc-150 pb-2">
                  Step 1: Work Opportunity Details & Category
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Organization / Business Name
                    </label>
                    <input
                      type="text"
                      value={providerName}
                      onChange={(e) => setProviderName(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Organization Type
                    </label>
                    <select
                      value={providerOrgType}
                      onChange={(e) => setProviderOrgType(e.target.value as ProviderOrgType)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                    >
                      <option value="local_business">Local Retail / Merchant Storefront</option>
                      <option value="event_organizer">Event Organizer / Festival Team</option>
                      <option value="venue">Private Venue / Grounds</option>
                      <option value="authorized_institution">Authorized Public / Civic Institution</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Opportunity Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ListingCategory)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                    >
                      <option value="retail_promotion">Retail Promotion & Sampling</option>
                      <option value="event_operations">Event Operations & Setup</option>
                      <option value="production_crew">Production & Media Crew Support</option>
                      <option value="civic_public">Civic & Community Public Drive</option>
                      <option value="tech_event">Tech Conference & Attendee Check-In</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Listing Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                      placeholder="e.g. Indiranagar Weekend Store Launch Pamphlet Campaign"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Description & Objectives
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                    placeholder="Describe what the assignment entails and what workers will achieve..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Typical Shift Summary
                  </label>
                  <input
                    type="text"
                    value={typicalShiftSummary}
                    onChange={(e) => setTypicalShiftSummary(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                    placeholder="e.g. 15-min briefing, 3.5 hrs active sidewalk engagement, 15-min clean wrap-up."
                  />
                </div>
              </div>
            )}

            {/* Step 2: Location & Timing */}
            {activeStep === 2 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-zinc-900 border-b border-zinc-150 pb-2">
                  Step 2: Neighborhood, Schedule & Sensitive Reporting Address
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Neighborhood / Area
                    </label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                      placeholder="e.g. Indiranagar 100ft Road"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Public Meeting Landmark (Visible in Discovery)
                    </label>
                    <input
                      type="text"
                      value={meetingLocationPublic}
                      onChange={(e) => setMeetingLocationPublic(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                      placeholder="e.g. Near CMH Metro Station Exit A"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-emerald-950 mb-1.5 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-emerald-700" />
                      Private Exact Reporting Address (Unlocked Upon Selection)
                    </label>
                    <input
                      type="text"
                      value={meetingLocationPrivate}
                      onChange={(e) => setMeetingLocationPrivate(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-emerald-300 bg-emerald-50/40 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                      placeholder="e.g. Storefront #242, Rear Staff Door. Check in with Manager Manoj."
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Number of Work Days
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={workDaysCount}
                      onChange={(e) => setWorkDaysCount(parseInt(e.target.value, 10) || 1)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Shift Hours Description
                    </label>
                    <input
                      type="text"
                      value={shiftHours}
                      onChange={(e) => setShiftHours(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. 09:30 AM – 01:30 PM (4 hours)"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Daily Duration (Hours)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      value={durationHoursPerDay}
                      onChange={(e) => setDurationHoursPerDay(parseFloat(e.target.value) || 4)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Breaks & Refreshments
                    </label>
                    <input
                      type="text"
                      value={breaksDescription}
                      onChange={(e) => setBreaksDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. One 20-min hydration break."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Roles & Pay Terms */}
            {activeStep === 3 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-150 pb-2">
                  <h2 className="text-base font-bold text-zinc-900">
                    Step 3: Roles, Headcount & Compensation Basis
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddRole}
                    className="text-xs text-emerald-800 font-bold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Another Role
                  </button>
                </div>

                {/* Pay Basis Calculator Box */}
                <div className="p-5 bg-emerald-50/70 rounded-2xl border border-emerald-200 text-xs text-emerald-950 space-y-3">
                  <div className="font-bold text-sm text-emerald-950">
                    Payment Terms & Budget Calculator
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold mb-1">Pay Amount (₹)</label>
                      <input
                        type="number"
                        min={0}
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold mb-1">Payment Basis</label>
                      <select
                        value={paymentBasis}
                        onChange={(e) => setPaymentBasis(e.target.value as PaymentBasis)}
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs"
                      >
                        <option value="per_worker_shift">Per Worker for One Shift</option>
                        <option value="per_worker_day">Per Worker Per Full Day</option>
                        <option value="per_worker_hour">Per Worker Per Hour</option>
                        <option value="team_total_shift">Total Team Stipend</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold mb-1">Calculated Team Budget</label>
                      <div className="px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-extrabold text-emerald-950">
                        {totalTeamCostDisplay}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-emerald-900/80">
                    Illustrated Pay Display: <strong>{payRateDisplay}</strong>
                  </p>
                </div>

                {/* Roles List */}
                <div className="space-y-4">
                  {roles.map((role, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-zinc-800">
                          Role #{idx + 1}
                        </span>
                        {roles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRole(idx)}
                            className="text-rose-600 hover:text-rose-800 text-xs flex items-center gap-1 font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove Role
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Role Title
                          </label>
                          <input
                            type="text"
                            value={role.roleTitle}
                            onChange={(e) => handleUpdateRole(idx, { roleTitle: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-xl text-xs"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Number of Workers Needed (Headcount)
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={role.headcountNeeded}
                            onChange={(e) =>
                              handleUpdateRole(idx, {
                                headcountNeeded: parseInt(e.target.value, 10) || 1,
                              })
                            }
                            className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-xl text-xs font-bold"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                          Core Responsibilities (Comma separated)
                        </label>
                        <input
                          type="text"
                          value={role.responsibilities.join(', ')}
                          onChange={(e) =>
                            handleUpdateRole(idx, {
                              responsibilities: e.target.value.split(',').map((s) => s.trim()),
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-xl text-xs"
                          placeholder="e.g. Distribute flyers warmly, Record pedestrian counts, Maintain clean stand"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                          Required Proof for Completion (Comma separated)
                        </label>
                        <input
                          type="text"
                          value={role.proofRequirements.join(', ')}
                          onChange={(e) =>
                            handleUpdateRole(idx, {
                              proofRequirements: e.target.value.split(',').map((s) => s.trim()),
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-xl text-xs"
                          placeholder="e.g. Photo of stand setup, Logged count of leaflets handed out"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Guidelines, Materials & Safety */}
            {activeStep === 4 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-zinc-900 border-b border-zinc-150 pb-2">
                  Step 4: Shift Guidelines, Materials & Safety Protocols
                </h2>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Expected Shift Outcomes (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={expectedOutcomes.join(', ')}
                    onChange={(e) =>
                      setExpectedOutcomes(e.target.value.split(',').map((s) => s.trim()))
                    }
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                    placeholder="e.g. Greet 60+ attendees, Distribute 100 flyers, Record queries"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    How Completion Will Be Assessed
                  </label>
                  <input
                    type="text"
                    value={assessmentMethod}
                    onChange={(e) => setAssessmentMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                    placeholder="e.g. Verified via submitted tally counts, collateral photos, and manager debrief."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Materials & Kit Provided by You
                    </label>
                    <input
                      type="text"
                      value={materialsProvided.join(', ')}
                      onChange={(e) =>
                        setMaterialsProvided(e.target.value.split(',').map((s) => s.trim()))
                      }
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. Branded apron, 200 flyers, clipboard, water"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Worker Attire & Clothing Requirements
                    </label>
                    <input
                      type="text"
                      value={attireClothingNotes}
                      onChange={(e) => setAttireClothingNotes(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. Closed-toe walking shoes, neat casual jeans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Safety & Operational Notes
                    </label>
                    <input
                      type="text"
                      value={safetyNotes}
                      onChange={(e) => setSafetyNotes(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. Remain on pedestrian walkways; stay clear of roadway."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Cancellation Terms
                    </label>
                    <input
                      type="text"
                      value={cancellationTerms}
                      onChange={(e) => setCancellationTerms(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. At least 12 hours advance notice required."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Travel, Parking & Accessibility Notes
                    </label>
                    <input
                      type="text"
                      value={travelAccessibilityNotes}
                      onChange={(e) => setTravelAccessibilityNotes(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. Near metro exit; public parking behind venue."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      On-Site Supervisor Contact Method
                    </label>
                    <input
                      type="text"
                      value={providerContactMethod}
                      onChange={(e) => setProviderContactMethod(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs"
                      placeholder="e.g. WhatsApp/Call Store Lead Manoj (+91 98860 54321) on arrival."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Permission Confirmation */}
            {activeStep === 5 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-zinc-900 border-b border-zinc-150 pb-2">
                  Step 5: Location Permission & Regulatory Compliance
                </h2>

                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-950 space-y-3.5">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-900">
                    <ShieldCheck className="w-5 h-5 text-emerald-700" />
                    Regulatory & Property Owner Confirmation
                  </div>
                  <p className="leading-relaxed">
                    PromoMerge requires all work providers to maintain appropriate authorization for signage, public space activity, venue traffic markers, and event staging.
                  </p>

                  <label className="flex items-start gap-3 cursor-pointer font-bold text-xs text-emerald-950 pt-2 border-t border-emerald-200">
                    <input
                      type="checkbox"
                      checked={permissionConfirmed}
                      onChange={(e) => setPermissionConfirmed(e.target.checked)}
                      className="mt-0.5 rounded text-emerald-800 focus:ring-emerald-700"
                      required
                    />
                    <span>
                      I solemnly confirm that our organization holds authorized permission for this activity at the specified location.
                    </span>
                  </label>

                  <div>
                    <label className="block text-[11px] font-bold text-zinc-700 mb-1.5">
                      Permission Details / Reference Permit Number:
                    </label>
                    <textarea
                      rows={2}
                      value={permissionDetails}
                      onChange={(e) => setPermissionDetails(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-emerald-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                      placeholder="e.g. BBMP Ward Permission #2026-441 / Venue Operations Clearance"
                      required
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stepper Footer Controls */}
          <div className="p-5 bg-zinc-50 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              {activeStep > 1 && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="px-4 py-2 border border-zinc-300 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-100 flex items-center gap-1.5 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Previous
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSaveOrPublish('draft')}
                className="px-4 py-2 border border-zinc-300 bg-white hover:bg-zinc-50 rounded-xl text-xs font-bold text-zinc-700 flex items-center gap-1.5 transition"
              >
                <Save className="w-3.5 h-3.5" />
                Save Draft
              </button>

              {activeStep < 5 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2 bg-[#0c281e] text-white rounded-xl text-xs font-bold hover:bg-[#143e2f] flex items-center gap-1.5 transition shadow-xs"
                >
                  Next Step
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSaveOrPublish('published')}
                  className="px-6 py-2.5 bg-lime-400 text-[#0c281e] rounded-xl text-xs font-extrabold hover:bg-lime-300 shadow-sm flex items-center gap-1.5 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Publish Opportunity Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
