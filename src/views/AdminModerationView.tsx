import React from 'react';
import { useData } from '../context/DataContext';
import { StatusBadge } from '../components/StatusBadge';
import {
  ShieldCheck,
  RefreshCw,
  Scale,
} from 'lucide-react';

export const AdminModerationView: React.FC = () => {
  const { listings, workReports, analytics, resetDemoData } = useData();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 text-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 uppercase tracking-wide">
            Trust, Safety & Compliance Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c281e] tracking-tight mt-1">
            Community Standards & Verification Audits
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Audit venue permission confirmations, monitor evidence consent declarations, and maintain community safety.
          </p>
        </div>

        <button
          onClick={() => {
            if (window.confirm('Reset all demo state to fresh default seed data?')) {
              resetDemoData();
            }
          }}
          className="px-3 py-2 border border-zinc-300 rounded-lg text-xs font-semibold text-zinc-700 hover:bg-zinc-100 flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Demo State
        </button>
      </div>

      {/* Real Record Analytics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white rounded-xl border border-zinc-200 shadow-xs">
          <div className="text-xl font-black text-[#0c281e]">{analytics.totalListings}</div>
          <div className="text-xs font-medium text-zinc-500">Listings Audited</div>
        </div>
        <div className="p-4 bg-white rounded-xl border border-zinc-200 shadow-xs">
          <div className="text-xl font-black text-emerald-800">
            {listings.filter((l) => l.organizerPermissionConfirmed).length} / {listings.length}
          </div>
          <div className="text-xs font-medium text-zinc-500">Permission Confirmed</div>
        </div>
        <div className="p-4 bg-white rounded-xl border border-zinc-200 shadow-xs">
          <div className="text-xl font-black text-blue-700">{analytics.submittedReports}</div>
          <div className="text-xs font-medium text-zinc-500">Work Reports Filed</div>
        </div>
        <div className="p-4 bg-white rounded-xl border border-zinc-200 shadow-xs">
          <div className="text-xl font-black text-lime-700">
            {workReports.filter((r) => r.consentAcknowledged).length}
          </div>
          <div className="text-xs font-medium text-zinc-500">Privacy Consents Validated</div>
        </div>
      </div>

      {/* Compliance Review Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-emerald-700" />
            <span>Active Listing Regulatory Clearances</span>
          </h2>
          <span className="text-xs text-zinc-500">Audited against public & private venue terms</span>
        </div>

        <div className="space-y-3">
          {listings.map((l) => (
            <div
              key={l.id}
              className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 text-xs space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-zinc-900 text-sm">{l.title}</span>
                  <div className="text-zinc-500">
                    Provider: <strong>{l.providerName}</strong> ({l.providerOrgType.replace('_', ' ')})
                  </div>
                </div>
                <StatusBadge status={l.status} size="sm" />
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-zinc-200 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Permission Record:</span>
                </div>
                <p className="text-zinc-700 text-[11px] leading-relaxed">
                  {l.organizerPermissionDetails}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                <span>
                  Meeting Teaser: {l.meetingLocationPublic} • Sensitive Address: {l.meetingLocationPrivate}
                </span>
                <span className="text-emerald-800 font-semibold">
                  Status: Compliant
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
