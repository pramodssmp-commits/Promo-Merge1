import React, { useState } from 'react';
import type { Application, Listing, WorkReport, MetricCount, EvidenceFile } from '../types';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import {
  X,
  FileCheck2,
  AlertTriangle,
  Upload,
  Plus,
  Trash2,
  ShieldAlert,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';

interface WorkReportModalProps {
  application: Application;
  listing: Listing;
  existingReport?: WorkReport;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const WorkReportModal: React.FC<WorkReportModalProps> = ({
  application,
  listing,
  existingReport,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { currentUser } = useAuth();
  const { submitWorkReport } = useData();
  const { success, error } = useToast();

  const targetRole = listing.roles.find((r) => r.id === application.roleId);

  // Form states
  const [outcomes, setOutcomes] = useState(
    existingReport?.outcomesAchieved ||
      'Completed assigned shift responsibilities, engaged pedestrians, and maintained clean setup.'
  );
  const [summary, setSummary] = useState(
    existingReport?.workSummary ||
      'Arrived punctually at check-in point, completed orientation with shift supervisor, and executed role requirements.'
  );

  // Quantitative metrics
  const [metrics, setMetrics] = useState<MetricCount[]>(
    existingReport?.quantitativeMetrics || [
      { id: '1', label: 'People Approached & Greeted', count: 65, unit: 'people' },
      { id: '2', label: 'Pamphlets / Collateral Handed Out', count: 120, unit: 'items' },
      { id: '3', label: 'Setup Markers / Banners Placed', count: 2, unit: 'units' },
    ]
  );

  // Qualitative feedback (Strictly NO personal phone numbers or names)
  const [attendeeFeedback, setAttendeeFeedback] = useState(
    existingReport?.attendeeFeedbackSummary ||
      'Pedestrians inquired about opening discounts and home delivery radius. General reception was positive with questions regarding weekly organic vegetable baskets.'
  );

  // Evidence files
  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>(
    existingReport?.evidenceFiles || [
      {
        id: 'ev_init_1',
        name: 'field_setup_verification.jpg',
        url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
        caption: 'Promotional table and flyer display stand ready at designated sidewalk corner',
        uploadedAt: '2026-11-17T13:45:00Z',
        fileSizeKb: 480,
      },
    ]
  );

  const [consentConfirmed, setConsentConfirmed] = useState(
    existingReport?.consentAcknowledged ?? true
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleAddMetric = () => {
    setMetrics([
      ...metrics,
      { id: `m_${Date.now()}`, label: 'Additional Tally Item', count: 10, unit: 'count' },
    ]);
  };

  const handleRemoveMetric = (id: string) => {
    setMetrics(metrics.filter((m) => m.id !== id));
  };

  const handleUpdateMetric = (id: string, updates: Partial<MetricCount>) => {
    setMetrics(metrics.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const mockEvidence: EvidenceFile = {
      id: `ev_${Date.now()}`,
      name: file.name,
      url: URL.createObjectURL(file),
      caption: 'Work setup and collateral verification photo',
      uploadedAt: new Date().toISOString(),
      fileSizeKb: Math.round(file.size / 1024) || 350,
    };

    setEvidenceFiles([...evidenceFiles, mockEvidence]);
    e.target.value = '';
  };

  const handleAddSamplePhoto = () => {
    const samplePhotos = [
      {
        url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
        name: 'collateral_distribution_display.jpg',
        caption: 'FreshBite collateral display stand with sanitized handbooks and coupon cards',
      },
      {
        url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
        name: 'sidewalk_clean_wrapup_inspection.jpg',
        caption: 'Post-shift inspection verifying zero leftover paper litter on pavement',
      },
    ];
    const picked = samplePhotos[evidenceFiles.length % samplePhotos.length];
    const newEv: EvidenceFile = {
      id: `ev_${Date.now()}`,
      name: picked.name,
      url: picked.url,
      caption: picked.caption,
      uploadedAt: new Date().toISOString(),
      fileSizeKb: 520,
    };
    setEvidenceFiles([...evidenceFiles, newEv]);
  };

  const handleRemoveEvidence = (id: string) => {
    setEvidenceFiles(evidenceFiles.filter((ev) => ev.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outcomes.trim() || !summary.trim()) {
      setFormError('Please summarize your work outcomes and shift summary.');
      return;
    }

    if (!consentConfirmed) {
      setFormError('You must confirm that no non-consensual identifiable individuals were photographed.');
      return;
    }

    // Check for accidental telephone numbers in feedback summary
    const phoneRegex = /\b\d{10}\b|\+91\d{10}/;
    if (phoneRegex.test(attendeeFeedback)) {
      setFormError(
        'Privacy Policy Notice: A phone number was detected in the feedback notes. In accordance with community standards, do not collect customer telephone numbers or personal records.'
      );
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const res = submitWorkReport({
      applicationId: application.id,
      listingId: listing.id,
      roleId: application.roleId,
      workerId: currentUser.id,
      workerName: currentUser.fullName,
      outcomesAchieved: outcomes.trim(),
      workSummary: summary.trim(),
      quantitativeMetrics: metrics,
      attendeeFeedbackSummary: attendeeFeedback.trim(),
      evidenceFiles,
      consentAcknowledged: true,
    });

    setIsSubmitting(false);

    if (res.success) {
      success(
        existingReport ? 'Report Corrected & Resubmitted' : 'Work Report Submitted!',
        'The Work Provider will review your deliverables and record completion feedback.'
      );
      onSuccess();
      onClose();
    } else {
      error('Submission Error', res.error || 'Failed to submit work report.');
      setFormError(res.error || 'Failed to submit work report.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-zinc-200 overflow-hidden text-zinc-900 my-8">
        {/* Header */}
        <div className="bg-[#0c281e] text-white p-6 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-lime-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4" />
              Work Evidence & Completion Report
            </div>
            <h2 className="text-xl font-bold mt-0.5">
              {existingReport ? 'Resubmit Corrected Shift Report' : 'Submit Shift Evidence & Report'}
            </h2>
            <p className="text-xs text-emerald-200 mt-1">
              {listing.title} • Role: <strong>{targetRole?.roleTitle || 'Assigned Worker'}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-emerald-200 hover:text-white rounded-xl hover:bg-emerald-900/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          {formError && (
            <div className="p-4 bg-rose-50 text-rose-900 border border-rose-200 rounded-2xl text-xs flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{formError}</span>
            </div>
          )}

          {existingReport?.providerReviewFeedback && (
            <div className="p-4 bg-amber-50 text-amber-950 border border-amber-200 rounded-2xl text-xs space-y-1">
              <span className="font-bold block">Provider Feedback / Requested Changes:</span>
              <p className="leading-relaxed">{existingReport.providerReviewFeedback}</p>
            </div>
          )}

          {/* Section 1: Outcomes & Summary */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 border-b border-zinc-150 pb-2">
              1. Shift Summary & Key Deliverables
            </h3>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Outcomes Achieved
              </label>
              <textarea
                rows={2}
                value={outcomes}
                onChange={(e) => setOutcomes(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                placeholder="State the core deliverables completed during the shift..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Detailed Work Summary
              </label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                placeholder="Describe your shift timeline, coordination with on-site supervisor, and clean wrap-up..."
              />
            </div>
          </div>

          {/* Section 2: Quantitative Metrics */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-150 pb-2">
              <h3 className="text-sm font-bold text-zinc-900">
                2. Quantitative Counts & Tallies
              </h3>
              <button
                type="button"
                onClick={handleAddMetric}
                className="text-xs text-emerald-800 font-bold hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Metric
              </button>
            </div>

            <div className="space-y-2.5">
              {metrics.map((metric) => (
                <div
                  key={metric.id}
                  className="flex items-center gap-2.5 bg-zinc-50 p-3 rounded-2xl border border-zinc-200"
                >
                  <input
                    type="text"
                    value={metric.label}
                    onChange={(e) => handleUpdateMetric(metric.id, { label: e.target.value })}
                    className="flex-1 px-3 py-1.5 bg-white border border-zinc-300 rounded-xl text-xs"
                    placeholder="Metric Label (e.g. People Approached)"
                  />
                  <input
                    type="number"
                    value={metric.count}
                    onChange={(e) =>
                      handleUpdateMetric(metric.id, { count: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-20 px-2.5 py-1.5 bg-white border border-zinc-300 rounded-xl text-xs font-bold text-center"
                  />
                  <input
                    type="text"
                    value={metric.unit || ''}
                    onChange={(e) => handleUpdateMetric(metric.id, { unit: e.target.value })}
                    className="w-20 px-2.5 py-1.5 bg-white border border-zinc-300 rounded-xl text-xs"
                    placeholder="Unit"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMetric(metric.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-600 rounded-lg transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Aggregate Feedback Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-zinc-900 border-b border-zinc-150 pb-2">
              3. Aggregate Customer & Attendee Observations
            </h3>

            {/* Strict Privacy Notice */}
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Community Privacy Standard:</strong> Do not record customer names, phone numbers, email addresses, or personal records. Summarize general inquiries, interest levels, and qualitative feedback only.
              </div>
            </div>

            <textarea
              rows={3}
              value={attendeeFeedback}
              onChange={(e) => setAttendeeFeedback(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              placeholder="Summarize common themes and queries from people approached..."
            />
          </div>

          {/* Section 4: Private Photographic Evidence */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-150 pb-2">
              <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-700" />
                4. Private Photographic Evidence ({evidenceFiles.length})
              </h3>
              <button
                type="button"
                onClick={handleAddSamplePhoto}
                className="text-xs text-emerald-800 font-bold hover:underline"
              >
                + Add Demo Sample Photo
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Photographs remain private between you and this Work Provider. Tell workers not to capture identifiable people without consent.
            </p>

            {/* Photos Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {evidenceFiles.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-zinc-50 rounded-2xl border border-zinc-200 overflow-hidden text-xs flex flex-col"
                >
                  <img
                    src={ev.url}
                    alt={ev.caption}
                    className="w-full h-32 object-cover border-b border-zinc-200"
                  />
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <p className="font-semibold text-zinc-800 text-[11px] mb-2">{ev.caption}</p>
                    <div className="flex items-center justify-between text-[10px] text-zinc-400">
                      <span>{ev.fileSizeKb} KB</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEvidence(ev.id)}
                        className="text-rose-600 font-semibold hover:underline"
                      >
                        Remove Photo
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Uploader input */}
            <div className="p-5 border-2 border-dashed border-zinc-300 rounded-2xl bg-zinc-50/50 flex flex-col items-center justify-center text-center">
              <Upload className="w-6 h-6 text-zinc-400 mb-1.5" />
              <label className="cursor-pointer text-xs font-bold text-emerald-900 hover:underline">
                Upload image evidence from device
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[10px] text-zinc-400 mt-0.5">
                JPEG, PNG, or WEBP (Max 10MB)
              </span>
            </div>
          </div>

          {/* Privacy & Consent Confirmation Checkbox */}
          <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-2">
            <label className="flex items-start gap-3 text-xs text-zinc-900 cursor-pointer">
              <input
                type="checkbox"
                checked={consentConfirmed}
                onChange={(e) => setConsentConfirmed(e.target.checked)}
                className="mt-0.5 rounded text-emerald-800 focus:ring-emerald-700"
                required
              />
              <span className="leading-relaxed">
                <strong>Privacy Declaration:</strong> I confirm that all uploaded photographs document the work activity, materials, and venue setup only. No identifiable individuals or minors were photographed without explicit consent.
              </span>
            </label>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-150">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-zinc-300 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[#0c281e] text-white rounded-xl text-xs font-bold hover:bg-[#143e2f] shadow-xs flex items-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4 text-lime-400" />
              {isSubmitting
                ? 'Submitting Report...'
                : existingReport
                ? 'Resubmit Corrected Report'
                : 'Submit Work Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
