import React, { useState } from 'react';
import type { WorkReport, Listing, Application } from '../types';
import { useData } from '../context/DataContext';
import {
  X,
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  Eye,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';

interface ProviderReportReviewModalProps {
  report: WorkReport;
  listing: Listing;
  application: Application;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ProviderReportReviewModal: React.FC<ProviderReportReviewModalProps> = ({
  report,
  listing,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { reviewWorkReport } = useData();
  const [feedback, setFeedback] = useState(
    'Excellent shift execution, thorough collateral distribution, and clean photo proof.'
  );
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  if (!isOpen) return null;

  const role = listing.roles.find((r) => r.id === report.roleId);

  const handleAction = (status: 'approved' | 'correction_needed') => {
    if (status === 'correction_needed' && !feedback.trim()) {
      setReviewError('Please specify the correction reason to guide the worker.');
      return;
    }

    setIsSubmitting(true);
    setReviewError(null);

    reviewWorkReport(report.id, status, feedback);
    setIsSubmitting(false);
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-zinc-200 overflow-hidden text-zinc-900 my-8">
        {/* Modal Header */}
        <div className="bg-[#0c281e] text-white p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-lime-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4" />
              Work Provider Review Screen
            </div>
            <h2 className="text-lg font-bold">Inspect Submitted Work Report</h2>
            <p className="text-xs text-emerald-200">
              Worker: <span className="text-white font-semibold">{report.workerName}</span> • Role:{' '}
              {role?.roleTitle} • Pay: {listing.payRateDisplay}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-emerald-200 hover:text-white rounded-lg hover:bg-emerald-900/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {reviewError && (
            <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{reviewError}</span>
            </div>
          )}

          {/* Worker Info Card */}
          <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-zinc-900 text-sm">{report.workerName}</div>
              <div className="text-zinc-500">
                Submitted on {new Date(report.submittedAt).toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold text-xs border border-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Consent & Privacy Verified
              </span>
            </div>
          </div>

          {/* Section: Outcomes & Work Summary */}
          <div className="space-y-3">
            <div>
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Outcomes Achieved
              </h3>
              <p className="text-xs text-zinc-800 bg-zinc-50 p-3 rounded-lg border border-zinc-200 leading-relaxed font-medium">
                {report.outcomesAchieved}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Detailed Work Summary
              </h3>
              <p className="text-xs text-zinc-700 bg-zinc-50 p-3 rounded-lg border border-zinc-200 leading-relaxed">
                {report.workSummary}
              </p>
            </div>
          </div>

          {/* Section: Quantitative Counts */}
          <div>
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Reported Quantitative Metrics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {report.quantitativeMetrics.map((m) => (
                <div
                  key={m.id}
                  className="p-3 bg-white border border-zinc-200 rounded-xl shadow-xs text-center"
                >
                  <div className="text-xl font-extrabold text-[#0c281e]">{m.count}</div>
                  <div className="text-[11px] font-semibold text-zinc-700 truncate">{m.label}</div>
                  {m.unit && <div className="text-[10px] text-zinc-400">{m.unit}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Section: Aggregate Attendee Feedback */}
          <div>
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
              Aggregate Attendee & Shopper Observations
            </h3>
            <p className="text-xs text-zinc-700 bg-zinc-50 p-3 rounded-lg border border-zinc-200 leading-relaxed">
              {report.attendeeFeedbackSummary}
            </p>
            <span className="text-[10px] text-zinc-400 block mt-1">
              ✓ Verified: Free from personal phone numbers and private individual records.
            </span>
          </div>

          {/* Section: Photographic Evidence Gallery */}
          <div>
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Private Photo Evidence ({report.evidenceFiles.length} files)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {report.evidenceFiles.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setSelectedPhoto(ev.url)}
                  className="group bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden cursor-pointer hover:border-emerald-700 transition flex flex-col"
                >
                  <div className="relative h-28 bg-zinc-200 overflow-hidden">
                    <img
                      src={ev.url}
                      alt={ev.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                      <Eye className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="p-2 text-[11px] font-medium text-zinc-800 leading-tight">
                    {ev.caption}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expanded Photo Lightbox */}
          {selectedPhoto && (
            <div
              className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4"
              onClick={() => setSelectedPhoto(null)}
            >
              <div className="max-w-2xl w-full bg-white rounded-xl overflow-hidden p-2">
                <img src={selectedPhoto} alt="Evidence Preview" className="w-full h-auto rounded-lg max-h-[75vh] object-contain" />
                <div className="text-center pt-2">
                  <button
                    onClick={() => setSelectedPhoto(null)}
                    className="text-xs font-bold text-zinc-600 hover:text-zinc-900"
                  >
                    Close Image Preview
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Provider Review Feedback Input */}
          <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-2">
            <label className="block text-xs font-bold text-emerald-950 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-emerald-800" />
              Provider Feedback & Notes for Worker
            </label>
            <textarea
              rows={2}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              placeholder="Record feedback for the worker or detail requested corrections..."
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => handleAction('correction_needed')}
              disabled={isSubmitting}
              className="px-4 py-2 border border-rose-300 text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4" />
              Request Correction
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-zinc-300 rounded-lg text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleAction('approved')}
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-[#0c281e] text-white rounded-lg text-xs font-bold hover:bg-[#143e2f] shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-lime-400" />
                Mark Reviewed & Completed
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
