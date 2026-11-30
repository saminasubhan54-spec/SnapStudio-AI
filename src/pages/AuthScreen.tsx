import React, { useState } from 'react';
import {
  Sparkles,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Check,
  X,
  KeyRound,
  ChevronLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

type AuthMode = 'signup' | 'signin' | 'forgot';

interface AuthScreenProps {
  onComplete?: () => void;
  onClose?: () => void;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthScreen: React.FC<AuthScreenProps> = ({ onComplete, onClose }) => {
  const { signUp, signIn, resetPassword, continueWithGoogle, skipAuth } = useApp();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Google Sign-In interactive modal state
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('saminasubhan54@gmail.com');
  const [googleName, setGoogleName] = useState('Samina Subhan');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleModeSwitch = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};

    if (mode === 'signup') {
      const trimmedName = fullName.trim();
      if (!trimmedName) {
        errors.name = 'Please enter your full name.';
      } else if (trimmedName.length < 2) {
        errors.name = 'Name should be at least 2 characters.';
      }
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address (e.g. you@example.com).';
    }

    if (!password) {
      errors.password = 'Please enter a password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'signup') {
        const result = await signUp(fullName, email, password);
        if (!result.ok) {
          setFormError(result.error || 'Could not create account. Please try again.');
          return;
        }
        onComplete?.();
      } else if (mode === 'signin') {
        const result = await signIn(email, password);
        if (!result.ok) {
          setFormError(result.error || 'Unable to sign in. Please check your credentials.');
          return;
        }
        onComplete?.();
      } else if (mode === 'forgot') {
        const result = await resetPassword(email, password);
        if (!result.ok) {
          setFormError(result.error || 'Could not reset password. Please check your email.');
          return;
        }
        onComplete?.();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);
    setIsGoogleLoading(true);
    try {
      const targetEmail = googleEmail.trim() || 'saminasubhan54@gmail.com';
      const targetName = googleName.trim() || 'Samina Subhan';
      const result = await continueWithGoogle(targetEmail, targetName);
      if (!result.ok) {
        setFormError(result.error || 'Google sign-in could not be completed. Please try again.');
        return;
      }
      setIsGoogleModalOpen(false);
      onComplete?.();
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSkip = async () => {
    setFormError(null);
    await skipAuth();
    onComplete?.();
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0F172A] text-slate-50 flex flex-col items-center justify-center px-5 py-10 overflow-y-auto">
      {/* Optional Top Close Button */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication"
          className="absolute top-5 right-5 z-20 p-2.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Studio Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[26rem] h-[26rem] rounded-full bg-[#6366F1]/15 blur-3xl" />
        <div className="absolute -bottom-28 right-1/4 w-[20rem] h-[20rem] rounded-full bg-[#10B981]/10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#6366F1] via-purple-500 to-pink-500 p-0.5 shadow-glow-primary mb-3">
            <div className="w-full h-full rounded-[14px] bg-[#0F172A] flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-[#6366F1]" />
            </div>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            SnapStudio <span className="text-[#6366F1]">AI</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xs">
            {mode === 'signup' && 'Create your studio account to save credits, edits, and creative projects.'}
            {mode === 'signin' && 'Welcome back. Sign in to access your studio, credits, and saved projects.'}
            {mode === 'forgot' && 'Reset your password and regain access to your account.'}
          </p>
        </div>

        {/* Main Card Surface */}
        <div className="w-full bg-[#1E293B] border border-slate-700/60 rounded-3xl p-6 sm:p-7 shadow-studio">
          {/* Mode Switcher */}
          {mode !== 'forgot' ? (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#0F172A]/80 border border-slate-800 mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => handleModeSwitch('signin')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                  mode === 'signin'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/25'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => handleModeSwitch('signup')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                  mode === 'signup'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/25'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-800">
              <button
                type="button"
                onClick={() => handleModeSwitch('signin')}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to Sign In</span>
              </button>
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Password Reset</span>
              </span>
            </div>
          )}

          {/* Perks Pill for New Accounts */}
          {mode === 'signup' && (
            <div className="mb-5 px-3.5 py-2.5 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/25 flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-[#10B981]/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-[#10B981]" />
              </div>
              <p className="text-xs text-emerald-200/95 font-medium">
                Includes <span className="font-bold text-[#10B981]">5 free AI credits</span> &amp; saved project history
              </p>
            </div>
          )}

          {/* Form Error Banner */}
          {formError && (
            <div
              role="alert"
              className="mb-5 px-3.5 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-200"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed">{formError}</p>
            </div>
          )}

          {/* Form Success Banner */}
          {formSuccess && (
            <div
              role="status"
              className="mb-5 px-3.5 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5 text-emerald-200"
            >
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed">{formSuccess}</p>
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-fullname" className="block text-xs font-semibold text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    placeholder="Samina Subhan"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl bg-[#0F172A]/85 border text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors ${
                      fieldErrors.name
                        ? 'border-rose-500/70 focus:border-rose-400'
                        : 'border-slate-700/80 focus:border-[#6366F1]'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="text-[11px] text-rose-400 font-medium pl-1">{fieldErrors.name}</p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder="saminasubhan54@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl bg-[#0F172A]/85 border text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors ${
                    fieldErrors.email
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-slate-700/80 focus:border-[#6366F1]'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-rose-400 font-medium pl-1">{fieldErrors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-300">
                  {mode === 'forgot' ? 'New Password' : 'Password'}
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('forgot')}
                    className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' || mode === 'forgot' ? 'new-password' : 'current-password'}
                  placeholder={mode === 'signup' || mode === 'forgot' ? 'At least 6 characters' : 'Enter your password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  className={`w-full pl-10 pr-11 py-3 rounded-2xl bg-[#0F172A]/85 border text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors ${
                    fieldErrors.password
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-slate-700/80 focus:border-[#6366F1]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-rose-400 font-medium pl-1">{fieldErrors.password}</p>
              )}
            </div>

            {/* Primary CTA */}
            <button
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
              className="w-full mt-2 py-3.5 px-4 rounded-2xl bg-[#6366F1] hover:bg-[#4F46E5] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#6366F1]/25 transition-all cursor-pointer"
            >
              <span>
                {isSubmitting
                  ? mode === 'signup'
                    ? 'Creating Account...'
                    : mode === 'forgot'
                      ? 'Resetting Password...'
                      : 'Signing In...'
                  : mode === 'signup'
                    ? 'Create Account'
                    : mode === 'forgot'
                      ? 'Reset Password & Sign In'
                      : 'Sign In'}
              </span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-5 flex items-center justify-center">
            <div className="w-full border-t border-slate-700/70" />
            <span className="px-3 bg-[#1E293B] text-[11px] font-medium text-slate-400 uppercase tracking-wider shrink-0">
              or
            </span>
            <div className="w-full border-t border-slate-700/70" />
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={() => setIsGoogleModalOpen(true)}
            disabled={isSubmitting || isGoogleLoading}
            className="w-full py-3 px-4 rounded-2xl bg-[#0F172A]/80 hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 border border-slate-700 text-slate-100 font-semibold text-sm flex items-center justify-center gap-3 transition-all cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{isGoogleLoading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>
        </div>

        {/* Skip for now footer */}
        <div className="mt-6 text-center space-y-1.5">
          <p className="text-xs text-slate-400">
            Create an account to keep your credits &amp; projects safe.
          </p>
          <button
            type="button"
            onClick={handleSkip}
            disabled={isSubmitting || isGoogleLoading}
            className="text-xs font-semibold text-slate-300 hover:text-[#10B981] underline underline-offset-4 transition-colors py-1 px-2 cursor-pointer"
          >
            Skip for now
          </button>
        </div>
      </div>

      {/* Interactive Google Sign-In Sheet / Modal */}
      {isGoogleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1E293B] border border-slate-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <h3 className="text-sm font-bold text-white">Google Sign-In</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsGoogleModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Confirm your Google Account to link your creations and credits:
            </p>

            <form onSubmit={handleGoogleSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Display Name</label>
                <input
                  type="text"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Samina Subhan"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Google Email</label>
                <input
                  type="email"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                  placeholder="saminasubhan54@gmail.com"
                />
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsGoogleModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGoogleLoading}
                  className="flex-1 py-2.5 rounded-xl bg-[#6366F1] hover:bg-[#4F46E5] text-white text-xs font-bold shadow-md shadow-indigo-500/25"
                >
                  {isGoogleLoading ? 'Connecting...' : 'Authorize'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
