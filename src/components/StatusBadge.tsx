import React from 'react';
import type { ApplicationStatus, ListingStatus, ReportReviewStatus } from '../types';
import {
  Clock,
  CheckCircle2,
  XCircle,
  PlayCircle,
  FileCheck2,
  Award,
  AlertCircle,
  PauseCircle,
} from 'lucide-react';

interface StatusBadgeProps {
  status: ApplicationStatus | ListingStatus | ReportReviewStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  switch (status) {
    // Application statuses
    case 'submitted':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 ${sizeClasses}`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          Submitted
        </span>
      );
    case 'accepted':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 ${sizeClasses}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Accepted
        </span>
      );
    case 'not_selected':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200 ${sizeClasses}`}
        >
          <XCircle className="w-3.5 h-3.5 text-zinc-400" />
          Not Selected
        </span>
      );
    case 'ready_to_start':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 ${sizeClasses}`}
        >
          <PlayCircle className="w-3.5 h-3.5 text-blue-600" />
          Ready to Start
        </span>
      );
    case 'report_submitted':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 ${sizeClasses}`}
        >
          <FileCheck2 className="w-3.5 h-3.5 text-indigo-600" />
          Report Submitted
        </span>
      );
    case 'completed':
    case 'approved':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-lime-100 text-lime-900 border border-lime-300 ${sizeClasses}`}
        >
          <Award className="w-3.5 h-3.5 text-lime-700" />
          Reviewed & Completed
        </span>
      );
    case 'correction_requested':
    case 'correction_needed':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 ${sizeClasses}`}
        >
          <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
          Correction Requested
        </span>
      );

    // Listing statuses
    case 'published':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 ${sizeClasses}`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
          Active & Accepting
        </span>
      );
    case 'draft':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-300 ${sizeClasses}`}
        >
          Draft
        </span>
      );
    case 'paused':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 ${sizeClasses}`}
        >
          <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
          Paused
        </span>
      );
    case 'closed':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-zinc-200 text-zinc-700 border border-zinc-300 ${sizeClasses}`}
        >
          Closed
        </span>
      );

    default:
      return (
        <span className={`inline-flex items-center gap-1 rounded-full bg-zinc-100 text-zinc-700 ${sizeClasses}`}>
          {status}
        </span>
      );
  }
};
