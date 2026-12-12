import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Compass, Briefcase, PlusCircle, User, ArrowLeftRight } from 'lucide-react';

interface MobileBottomNavProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenProfile: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  setCurrentView,
  onOpenProfile,
}) => {
  const { activeRole, switchDemoRole } = useAuth();
  const { applications, workReports } = useData();

  const workerActiveCount = applications.filter(
    (a) => a.status === 'accepted' || a.status === 'ready_to_start' || a.status === 'correction_requested'
  ).length;

  const providerInboxCount =
    applications.filter((a) => a.status === 'submitted').length +
    workReports.filter((r) => r.reviewStatus === 'pending').length;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0c281e] border-t border-emerald-900/80 px-2 py-1.5 flex items-center justify-around shadow-2xl safe-area-bottom">
      {activeRole === 'worker' ? (
        <>
          <button
            onClick={() => setCurrentView('worker_discovery')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg text-[11px] font-medium transition ${
              currentView === 'worker_discovery' || currentView === 'listing_detail'
                ? 'text-lime-400'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            <Compass className="w-5 h-5 mb-0.5" />
            <span>Explore</span>
          </button>

          <button
            onClick={() => setCurrentView('worker_dashboard')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg text-[11px] font-medium transition relative ${
              currentView === 'worker_dashboard'
                ? 'text-lime-400'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            <Briefcase className="w-5 h-5 mb-0.5" />
            <span>My Work</span>
            {workerActiveCount > 0 && (
              <span className="absolute top-0 right-2 w-4 h-4 bg-lime-400 text-[#0c281e] font-bold text-[10px] rounded-full flex items-center justify-center">
                {workerActiveCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              switchDemoRole('provider');
              setCurrentView('provider_overview');
            }}
            className="flex flex-col items-center py-1 px-2 rounded-lg text-[11px] font-medium text-emerald-300/80 hover:text-white"
          >
            <ArrowLeftRight className="w-5 h-5 mb-0.5 text-lime-400" />
            <span>To Provider</span>
          </button>

          <button
            onClick={onOpenProfile}
            className="flex flex-col items-center py-1 px-3 rounded-lg text-[11px] font-medium text-emerald-200/70 hover:text-white"
          >
            <User className="w-5 h-5 mb-0.5" />
            <span>Profile</span>
          </button>
        </>
      ) : (
        <>
          <button
            onClick={() => setCurrentView('provider_overview')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg text-[11px] font-medium transition relative ${
              currentView === 'provider_overview' || currentView === 'provider_listing_manager'
                ? 'text-lime-400'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            <Briefcase className="w-5 h-5 mb-0.5" />
            <span>Overview</span>
            {providerInboxCount > 0 && (
              <span className="absolute top-0 right-2 w-4 h-4 bg-amber-400 text-zinc-900 font-bold text-[10px] rounded-full flex items-center justify-center">
                {providerInboxCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentView('provider_post_wizard')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg text-[11px] font-medium transition ${
              currentView === 'provider_post_wizard'
                ? 'text-lime-400'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            <PlusCircle className="w-5 h-5 mb-0.5" />
            <span>Post</span>
          </button>

          <button
            onClick={() => {
              switchDemoRole('worker');
              setCurrentView('worker_discovery');
            }}
            className="flex flex-col items-center py-1 px-2 rounded-lg text-[11px] font-medium text-emerald-300/80 hover:text-white"
          >
            <ArrowLeftRight className="w-5 h-5 mb-0.5 text-lime-400" />
            <span>To Worker</span>
          </button>

          <button
            onClick={onOpenProfile}
            className="flex flex-col items-center py-1 px-3 rounded-lg text-[11px] font-medium text-emerald-200/70 hover:text-white"
          >
            <User className="w-5 h-5 mb-0.5" />
            <span>Profile</span>
          </button>
        </>
      )}
    </div>
  );
};
