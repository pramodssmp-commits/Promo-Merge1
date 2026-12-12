import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { X, UserCheck, ShieldAlert, CheckCircle2, ArrowRight, GraduationCap, Building2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup' | 'forgot';
  onSuccessRole?: (role: UserRole) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
  onSuccessRole,
}) => {
  const { loginWithEmail, registerUser, resetPasswordRequest, switchDemoRole } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);
  const [selectedRole, setSelectedRole] = useState<UserRole>('worker');

  // Form states
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setStatusMessage({ text: 'Please enter a valid email address.', isError: true });
      return;
    }

    setLoading(true);
    setStatusMessage(null);
    const res = await loginWithEmail(email, selectedRole);
    setLoading(false);

    if (res.success) {
      if (onSuccessRole) onSuccessRole(selectedRole);
      onClose();
    } else {
      setStatusMessage({ text: res.error || 'Authentication failed.', isError: true });
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setStatusMessage({ text: 'Please enter your full name and email.', isError: true });
      return;
    }

    setLoading(true);
    setStatusMessage(null);
    const res = await registerUser({
      fullName,
      email,
      role: selectedRole,
      phone,
      organizationName: selectedRole === 'provider' ? orgName : undefined,
    });
    setLoading(false);

    if (res.success) {
      if (onSuccessRole) onSuccessRole(selectedRole);
      onClose();
    } else {
      setStatusMessage({ text: res.error || 'Registration failed.', isError: true });
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setStatusMessage({ text: 'Please enter your account email.', isError: true });
      return;
    }

    setLoading(true);
    const res = await resetPasswordRequest(email);
    setLoading(false);
    setStatusMessage({ text: res.message });
  };

  const handleQuickDemo = (role: UserRole) => {
    switchDemoRole(role);
    if (onSuccessRole) onSuccessRole(role);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-zinc-200 overflow-hidden text-zinc-900">
        {/* Modal Header */}
        <div className="bg-[#0c281e] text-white p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-lime-400 uppercase tracking-wider">
              PromoMerge Access
            </span>
            <h2 className="text-xl font-bold">
              {mode === 'signin' && 'Sign In to PromoMerge'}
              {mode === 'signup' && 'Create Your Account'}
              {mode === 'forgot' && 'Reset Password'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-emerald-200 hover:text-white rounded-lg hover:bg-emerald-900/60"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Demo Switcher Section */}
        <div className="bg-emerald-50/70 p-4 border-b border-emerald-100">
          <div className="text-xs font-semibold text-emerald-900 uppercase tracking-wide mb-2 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-emerald-700" />
            Quick Demo Auto-Logins
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickDemo('worker')}
              className="px-3 py-2 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-lg text-left text-xs text-emerald-950 font-medium transition shadow-xs flex flex-col"
            >
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                Aarav (Worker)
              </span>
              <span className="text-[10px] text-zinc-500">Student & Promoter</span>
            </button>
            <button
              onClick={() => handleQuickDemo('provider')}
              className="px-3 py-2 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-lg text-left text-xs text-emerald-950 font-medium transition shadow-xs flex flex-col"
            >
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                Ananya (Provider)
              </span>
              <span className="text-[10px] text-zinc-500">FreshBite Store Lead</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5">
          {/* Role Choice for Sign In & Sign Up */}
          {mode !== 'forgot' && (
            <div className="mb-4">
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Account Type Path
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('worker')}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    selectedRole === 'worker'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-700'
                      : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Worker / Promoter</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('provider')}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    selectedRole === 'provider'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-700'
                      : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Work Provider</span>
                </button>
              </div>
            </div>
          )}

          {statusMessage && (
            <div
              className={`p-3 rounded-lg text-xs mb-4 flex items-start gap-2 ${
                statusMessage.isError
                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}
            >
              {statusMessage.isError ? (
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Sign In Form */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={selectedRole === 'worker' ? 'aarav@student.ac.in' : 'manager@store.com'}
                  required
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-emerald-700 hover:underline font-medium"
                >
                  Forgot your password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#0c281e] text-white font-semibold text-sm rounded-lg hover:bg-[#143e2f] transition flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? 'Authenticating...' : `Sign In as ${selectedRole === 'worker' ? 'Worker' : 'Provider'}`}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2 text-xs text-zinc-500">
                Don’t have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-emerald-800 font-semibold hover:underline"
                >
                  Create one now
                </button>
              </div>
            </form>
          )}

          {/* Sign Up Form */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  required
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  required
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              {selectedRole === 'provider' && (
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Business / Institution / Organization Name
                  </label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. Green Leaf Cafe or Event Co"
                    required
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Contact Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98000 00000"
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#0c281e] text-white font-semibold text-sm rounded-lg hover:bg-[#143e2f] transition flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? 'Registering...' : `Register as ${selectedRole === 'worker' ? 'Worker' : 'Work Provider'}`}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2 text-xs text-zinc-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="text-emerald-800 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {/* Forgot Password Form */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-3">
              <p className="text-xs text-zinc-600">
                Enter your account email below to receive a secure password recovery instruction link.
              </p>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Registered Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@domain.com"
                  required
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#0c281e] text-white font-semibold text-sm rounded-lg hover:bg-[#143e2f] transition"
              >
                {loading ? 'Sending...' : 'Send Reset Instructions'}
              </button>

              <div className="text-center pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="text-emerald-800 font-semibold hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
