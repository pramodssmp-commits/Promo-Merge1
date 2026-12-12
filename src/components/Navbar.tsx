import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import {
  Compass,
  Briefcase,
  PlusCircle,
  ShieldCheck,
  User,
  LogOut,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Building2,
  GraduationCap,
  ShieldAlert,
} from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onOpenAuth,
  onOpenProfile,
}) => {
  const { currentUser, activeRole, switchDemoRole, logout, isDemoMode } = useAuth();
  const { applications, workReports, resetDemoData } = useData();
  const { success } = useToast();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  // Active worker assignments
  const workerActiveCount = applications.filter(
    (a) =>
      a.workerId === currentUser.id &&
      (a.status === 'accepted' || a.status === 'ready_to_start' || a.status === 'correction_requested')
  ).length;

  // Provider pending inbox
  const providerPendingCount =
    applications.filter((a) => a.status === 'submitted').length +
    workReports.filter((r) => r.reviewStatus === 'pending').length;

  return (
    <header className="sticky top-0 z-40 bg-[#0c281e] text-white border-b border-emerald-900/60 shadow-md">
      {/* Demo Notification & Switcher Top Bar */}
      <div className="bg-[#143d2f] text-xs px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between border-b border-emerald-800/40 text-emerald-100">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-lime-400 text-[#0c281e] px-2.5 py-0.5 rounded-full font-bold text-[11px] tracking-wide uppercase">
            <Sparkles className="w-3 h-3" />
            Hackathon Demo Mode
          </span>
          <span className="hidden sm:inline text-emerald-200/70 text-[11px]">
            {isDemoMode ? 'Local persistence engine active' : 'Supabase live DB connected'}
          </span>
        </div>

        {/* Persona Switcher Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-emerald-300/80 text-[11px] hidden sm:inline">Active Persona:</span>
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center gap-2 bg-[#0c281e] hover:bg-emerald-950 border border-emerald-700/60 text-emerald-50 px-3 py-1 rounded-lg text-xs font-medium transition shadow-xs"
              aria-label="Switch Persona"
            >
              <span className="w-2 h-2 rounded-full bg-lime-400"></span>
              <span className="font-semibold">
                {activeRole === 'worker'
                  ? 'Aarav (Worker)'
                  : activeRole === 'provider'
                  ? 'Ananya (Work Provider)'
                  : 'Priya (Trust Lead)'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-emerald-300" />
            </button>

            {roleDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-64 bg-white text-zinc-900 rounded-xl shadow-2xl border border-zinc-200 py-2 z-50 animate-in fade-in slide-in-from-top-1">
                <div className="px-3.5 py-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-100">
                  Switch Testing Persona
                </div>

                <button
                  onClick={() => {
                    switchDemoRole('worker');
                    setCurrentView('worker_discovery');
                    setRoleDropdownOpen(false);
                    success('Switched to Worker Persona', 'Viewing as Aarav Sharma (Student & Promoter)');
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs flex items-start gap-2.5 hover:bg-emerald-50 transition ${
                    activeRole === 'worker' ? 'bg-emerald-50/90 font-semibold text-emerald-950' : 'text-zinc-700'
                  }`}
                >
                  <div className="p-1.5 bg-emerald-100 text-emerald-900 rounded-lg shrink-0 mt-0.5">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-zinc-900">Worker / Promoter</div>
                    <div className="text-[11px] text-zinc-500 font-normal">Aarav Sharma • Discover & Apply</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    switchDemoRole('provider');
                    setCurrentView('provider_overview');
                    setRoleDropdownOpen(false);
                    success('Switched to Provider Persona', 'Viewing as Ananya Sen (FreshBite Store Lead)');
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs flex items-start gap-2.5 hover:bg-emerald-50 transition ${
                    activeRole === 'provider' ? 'bg-emerald-50/90 font-semibold text-emerald-950' : 'text-zinc-700'
                  }`}
                >
                  <div className="p-1.5 bg-lime-100 text-[#0c281e] rounded-lg shrink-0 mt-0.5">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-zinc-900">Work Provider</div>
                    <div className="text-[11px] text-zinc-500 font-normal">Ananya Sen • Postings & Review</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    switchDemoRole('moderator');
                    setCurrentView('moderator_view');
                    setRoleDropdownOpen(false);
                    success('Switched to Moderator Persona', 'Viewing as Priya Menon (Trust & Safety Lead)');
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs flex items-start gap-2.5 hover:bg-emerald-50 transition ${
                    activeRole === 'moderator' ? 'bg-emerald-50/90 font-semibold text-emerald-950' : 'text-zinc-700'
                  }`}
                >
                  <div className="p-1.5 bg-amber-100 text-amber-900 rounded-lg shrink-0 mt-0.5">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-zinc-900">Trust & Safety Council</div>
                    <div className="text-[11px] text-zinc-500 font-normal">Priya Menon • Compliance Audits</div>
                  </div>
                </button>

                <div className="border-t border-zinc-100 mt-1.5 pt-1.5 px-2">
                  <button
                    onClick={() => {
                      if (window.confirm('Reset all demo opportunities, applications, and reports to default seeds?')) {
                        resetDemoData();
                        setRoleDropdownOpen(false);
                        success('Demo State Reset', 'Restored 5 official seed opportunities and clean history.');
                      }
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs text-zinc-600 hover:text-rose-600 hover:bg-rose-50 flex items-center gap-2 rounded-lg transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Reset Demo Data to Fresh Seeds</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => {
            if (activeRole === 'worker') setCurrentView('worker_discovery');
            else if (activeRole === 'provider') setCurrentView('provider_overview');
            else setCurrentView('moderator_view');
          }}
          className="flex items-center gap-3 text-left focus:outline-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lime-400 to-emerald-500 flex items-center justify-center text-[#0c281e] font-black text-xl shadow-md group-hover:scale-105 transition">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-white font-sans">
                PromoMerge
              </span>
              <span className="text-[10px] bg-emerald-800/90 text-lime-300 font-bold px-2 py-0.5 rounded-full border border-emerald-700/60 uppercase tracking-wide">
                Community
              </span>
            </div>
            <p className="text-[11px] text-emerald-200/80 hidden sm:block leading-tight">
              Local work & event staffing marketplace
            </p>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          {activeRole === 'worker' ? (
            <>
              <button
                onClick={() => setCurrentView('worker_discovery')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  currentView === 'worker_discovery' || currentView === 'listing_detail'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-emerald-200 hover:bg-emerald-900/60 hover:text-white'
                }`}
              >
                <Compass className="w-4 h-4 text-lime-400" />
                Find Opportunities
              </button>

              <button
                onClick={() => setCurrentView('worker_dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition relative ${
                  currentView === 'worker_dashboard'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-emerald-200 hover:bg-emerald-900/60 hover:text-white'
                }`}
              >
                <Briefcase className="w-4 h-4 text-emerald-300" />
                My Work
                {workerActiveCount > 0 && (
                  <span className="ml-1 bg-lime-400 text-[#0c281e] text-xs font-black px-1.5 py-0.2 rounded-full">
                    {workerActiveCount}
                  </span>
                )}
              </button>
            </>
          ) : activeRole === 'provider' ? (
            <>
              <button
                onClick={() => setCurrentView('provider_overview')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  currentView === 'provider_overview'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-emerald-200 hover:bg-emerald-900/60 hover:text-white'
                }`}
              >
                <Briefcase className="w-4 h-4 text-lime-400" />
                Provider Dashboard
                {providerPendingCount > 0 && (
                  <span className="ml-1 bg-amber-400 text-zinc-900 text-xs font-black px-1.5 py-0.2 rounded-full">
                    {providerPendingCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setCurrentView('provider_post_wizard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm ${
                  currentView === 'provider_post_wizard'
                    ? 'bg-lime-400 text-[#0c281e]'
                    : 'bg-emerald-700 hover:bg-emerald-600 text-white'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                Post Opportunity
              </button>
            </>
          ) : (
            <button
              onClick={() => setCurrentView('moderator_view')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-800 text-white"
            >
              <ShieldCheck className="w-4 h-4 text-lime-400" />
              Platform Compliance & Audits
            </button>
          )}
        </nav>

        {/* User Account Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 text-xs sm:text-sm font-medium border border-emerald-700/50 transition"
            title="Profile & Settings"
          >
            <div className="w-7 h-7 rounded-full bg-emerald-700 text-lime-300 flex items-center justify-center font-bold text-xs border border-emerald-600">
              {currentUser.fullName.charAt(0)}
            </div>
            <div className="text-left hidden lg:block">
              <div className="font-bold leading-tight text-white">{currentUser.fullName}</div>
              <div className="text-[11px] text-emerald-300 capitalize">
                {activeRole === 'provider' ? 'Work Provider' : activeRole}
              </div>
            </div>
          </button>

          <button
            onClick={onOpenAuth}
            className="p-2 text-emerald-300 hover:text-white hover:bg-emerald-900/80 rounded-xl transition"
            title="Sign in / Register new account"
            aria-label="Account Settings"
          >
            <User className="w-4 h-4" />
          </button>

          <button
            onClick={logout}
            className="p-2 text-emerald-300 hover:text-rose-300 hover:bg-rose-950/40 rounded-xl transition hidden sm:block"
            title="Sign out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
