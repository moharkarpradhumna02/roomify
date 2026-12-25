import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, AlertCircle, Loader2, CheckCircle2, Check } from 'lucide-react';
import { ModalShell, TransitionButton } from '../components/common/MotionPrimitives';
import { RoomifyLogo } from '../components/common/RoomifyLogo';
import { Room3DCanvas } from '../components/three/Room3DCanvas';
import { buildDefaultRoomConfig } from '../data/catalog';
import { isGoogleAuthEnabled } from '../lib/supabase';
import { requestPasswordReset, signInUser, signInWithGoogle } from '../services/authService';
import { UserProfile } from '../types/roomify';

interface LoginPageProps {
  onSuccess: (user: UserProfile) => void;
  onNavigateSignup: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onNavigateSignup }) => {
  const prefersReduced = useReducedMotion();
  const showcaseRoom = useMemo(
    () => buildDefaultRoomConfig('Nordic Suite', 'Bedroom', 280, 260, 180, 'Scandinavian', true),
    []
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [resetLoading, setResetLoading] = useState(false);

  const googleEnabled = isGoogleAuthEnabled();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    const res = await signInUser({ email, password, remember });
    setLoading(false);

    if (res.error || !res.user) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    onSuccess(res.user);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetStatus(null);
    if (!resetEmail.trim()) {
      setResetStatus({ type: 'error', text: 'Please enter your account email.' });
      return;
    }
    setResetLoading(true);
    const res = await requestPasswordReset(resetEmail);
    setResetLoading(false);
    if (res.error) {
      setResetStatus({ type: 'error', text: res.error });
    } else {
      setResetStatus({ type: 'success', text: res.message });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F2EFEA] relative flex items-center justify-center p-4 sm:p-8 overflow-hidden">
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
      >
        <path d="M-80 280 Q 160 320 120 680" stroke="#D8D2C8" strokeWidth="1.5" />
        <path d="M1260 -40 Q 1240 240 1500 340" stroke="#D8D2C8" strokeWidth="1.5" />
      </svg>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[1060px] bg-white rounded-[32px] shadow-[0_24px_70px_-15px_rgba(24,26,31,0.12)] border border-black/5 p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Left Rounded 3D Showcase */}
        <div className="relative hidden lg:flex lg:col-span-6 rounded-[24px] overflow-hidden bg-gradient-to-b from-[#E5EDE8] via-[#F2F6F4] to-[#DCE6E0] min-h-[560px] flex-col justify-between">
          <div className="relative z-20 flex items-center justify-between p-6">
            <span className="px-3 py-1 rounded-full bg-white/75 backdrop-blur-md text-[11px] font-semibold text-[#181A1F] border border-white/60">
              Cloud Studio
            </span>
            <RoomifyLogo size="md" />
          </div>

          <div className="absolute inset-0">
            <Room3DCanvas room={showcaseRoom} interactive={true} autoRotate={true} />
          </div>

          <div className="relative z-20 m-5 p-4 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80">
            <p className="text-xs font-semibold text-[#181A1F]">Nordic Primary Suite</p>
            <p className="text-[11px] text-[#6B7280]">Pick up right where you left off</p>
          </div>
        </div>

        {/* Right Login Pill Form */}
        <div className="col-span-1 lg:col-span-6 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-12">
          <div className="w-full max-w-sm mx-auto">
            <div className="text-center mb-7">
              <div className="lg:hidden mb-4 font-display font-extrabold text-2xl text-[#181A1F]">
                Roomify<span className="text-[#48A983]">.</span>
              </div>
              <h1 className="text-2xl sm:text-[26px] font-display font-bold tracking-tight text-[#181A1F]">
                Welcome back
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-[#6B7280]">
                Sign in to access your saved 3D rooms &amp; spaces
              </p>
            </div>

            {googleEnabled && (
              <>
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-full border border-black/12 bg-white hover:bg-[#F7F8F9] py-3 px-5 text-xs sm:text-sm font-medium text-[#181A1F] transition-colors cursor-pointer"
                >
                  Continue with Google
                </button>
                <div className="relative flex py-4 items-center">
                  <div className="flex-grow border-t border-black/8" />
                  <span className="flex-shrink mx-3 text-[11px] font-medium text-[#9CA3AF] px-2 py-0.5 rounded-full border border-black/8">
                    OR
                  </span>
                  <div className="flex-grow border-t border-black/8" />
                </div>
              </>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 flex items-start gap-2 rounded-2xl bg-red-50 border border-red-200/80 p-3 text-xs text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                autoComplete="email"
                className="w-full rounded-full border border-black/12 bg-white px-5 py-3 text-sm text-[#181A1F] placeholder:text-[#9CA3AF] focus:border-[#48A983] focus:outline-none focus:ring-4 focus:ring-[#98D8BE]/25 transition-all"
              />

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete="current-password"
                  className="w-full rounded-full border border-black/12 bg-white px-5 py-3 pr-11 text-sm text-[#181A1F] placeholder:text-[#9CA3AF] focus:border-[#48A983] focus:outline-none focus:ring-4 focus:ring-[#98D8BE]/25 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#181A1F]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setRemember((v) => !v)}
                  className="flex items-center gap-2 cursor-pointer select-none"
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                      remember ? 'bg-[#48A983] text-white' : 'border border-black/20 bg-white'
                    }`}
                  >
                    {remember && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="text-xs text-[#6B7280]">Remember session</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetStatus(null);
                    setForgotOpen(true);
                  }}
                  className="text-xs font-medium text-[#358767] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <TransitionButton
                type="submit"
                variant="dark"
                disabled={loading}
                className="w-full mt-2 rounded-full py-3.5 px-6 shadow-sm text-sm"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </TransitionButton>
            </form>

            <p className="mt-6 text-center text-xs text-[#6B7280]">
              New to Roomify?{' '}
              <button
                type="button"
                onClick={onNavigateSignup}
                className="font-semibold text-[#358767] hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </div>
        </div>
      </motion.div>

      <ModalShell open={forgotOpen} onClose={() => setForgotOpen(false)}>
        <div className="p-6">
          <h2 className="text-lg font-display font-bold text-[#181A1F]">Reset your password</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Enter the email associated with your Roomify studio and we&apos;ll send reset instructions.
          </p>
          <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@studio.design"
              className="w-full rounded-full border border-black/10 bg-[#F7F8F9] px-4 py-3 text-sm text-[#181A1F] focus:bg-white focus:border-[#48A983] focus:outline-none"
            />
            {resetStatus && (
              <div
                className={`flex items-center gap-2 rounded-2xl p-3 text-xs ${
                  resetStatus.type === 'error'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-[#E2F6ED] text-[#358767]'
                }`}
              >
                {resetStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{resetStatus.text}</span>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2.5 rounded-full text-xs font-medium text-[#6B7280] hover:bg-[#F7F8F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resetLoading}
                className="px-5 py-2.5 rounded-full bg-[#181A1F] text-xs font-semibold text-white cursor-pointer"
              >
                {resetLoading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </div>
          </form>
        </div>
      </ModalShell>
    </div>
  );
};
