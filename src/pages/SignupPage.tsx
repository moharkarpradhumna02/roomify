import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, Check, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { RoomifyLogo } from '../components/common/RoomifyLogo';
import { TransitionButton } from '../components/common/MotionPrimitives';
import { Room3DCanvas } from '../components/three/Room3DCanvas';
import { buildDefaultRoomConfig } from '../data/catalog';
import { isGoogleAuthEnabled } from '../lib/supabase';
import { signInWithGoogle, signUpUser } from '../services/authService';
import { UserProfile } from '../types/roomify';

interface SignupPageProps {
  onSuccess: (user: UserProfile) => void;
  onNavigateLogin: () => void;
}

export const SignupPage: React.FC<SignupPageProps> = ({ onSuccess, onNavigateLogin }) => {
  const prefersReduced = useReducedMotion();
  const showcaseRoom = useMemo(
    () => buildDefaultRoomConfig('Villa Living Room', 'Living Room', 230, 230, 180, 'Modern Mint', true),
    []
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordChecks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
  };
  const passwordValid = passwordChecks.length && passwordChecks.upper && passwordChecks.number;
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const googleEnabled = isGoogleAuthEnabled();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!passwordValid) {
      setError('Password must be 8+ characters with an uppercase letter and a number.');
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms of Service to continue.');
      return;
    }

    setLoading(true);
    const res = await signUpUser({ fullName, email, password });
    setLoading(false);

    if (res.error || !res.user) {
      setError(res.error || 'Could not create your account.');
      return;
    }
    onSuccess(res.user);
  };

  return (
    <div className="min-h-screen w-full bg-[#F2EFEA] relative flex items-center justify-center p-4 sm:p-8 overflow-hidden">
      {/* Subtle curved architectural background lines */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
      >
        <path d="M-80 280 Q 160 320 120 680" stroke="#D8D2C8" strokeWidth="1.5" />
        <path d="M1260 -40 Q 1240 240 1500 340" stroke="#D8D2C8" strokeWidth="1.5" />
      </svg>

      {/* Centered Floating Rounded Card */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[1060px] bg-white rounded-[32px] shadow-[0_24px_70px_-15px_rgba(24,26,31,0.12)] border border-black/5 p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Left Rounded 3D Interior Showcase */}
        <div className="relative hidden lg:flex lg:col-span-6 rounded-[24px] overflow-hidden bg-gradient-to-b from-[#EDE7DE] via-[#F5F2EC] to-[#E5DED3] min-h-[580px] flex-col justify-between">
          {/* Top-right Roomify animated brand mark */}
          <div className="relative z-20 flex items-center justify-between p-6">
            <span className="px-3 py-1 rounded-full bg-white/75 backdrop-blur-md text-[11px] font-semibold text-[#181A1F] border border-white/60">
              3D Interior Studio
            </span>
            <RoomifyLogo size="md" variant="light" className="drop-shadow-sm" />
          </div>

          {/* Interactive 3D Room */}
          <div className="absolute inset-0">
            <Room3DCanvas room={showcaseRoom} interactive={true} autoRotate={true} />
          </div>

          {/* Subtle bottom glass caption */}
          <div className="relative z-20 m-5 p-4 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-[#181A1F]">Villa Living Room</p>
              <p className="text-[11px] text-[#6B7280]">Interactive 3D • Drag to orbit</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#98D8BE]/40 text-[#1E4D3B] text-[11px] font-semibold">
              Mint Edition
            </span>
          </div>
        </div>

        {/* Right Minimalist Pill Form */}
        <div className="col-span-1 lg:col-span-6 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-12">
          <div className="w-full max-w-sm mx-auto">
            <div className="text-center mb-7">
              <div className="lg:hidden mb-4 font-display font-extrabold text-2xl text-[#181A1F]">
                Roomify<span className="text-[#48A983]">.</span>
              </div>
              <h1 className="text-2xl sm:text-[26px] font-display font-bold tracking-tight text-[#181A1F]">
                Create your account
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-[#6B7280]">
                Let&apos;s get started with your 14 days free trial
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
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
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
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                autoComplete="name"
                className="w-full rounded-full border border-black/12 bg-white px-5 py-3 text-sm text-[#181A1F] placeholder:text-[#9CA3AF] focus:border-[#48A983] focus:outline-none focus:ring-4 focus:ring-[#98D8BE]/25 transition-all"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                autoComplete="email"
                className="w-full rounded-full border border-black/12 bg-white px-5 py-3 text-sm text-[#181A1F] placeholder:text-[#9CA3AF] focus:border-[#48A983] focus:outline-none focus:ring-4 focus:ring-[#98D8BE]/25 transition-all"
              />

              {/* Side-by-side Password & Confirm pill inputs matching reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete="new-password"
                    className="w-full rounded-full border border-black/12 bg-white px-5 py-3 pr-10 text-sm text-[#181A1F] placeholder:text-[#9CA3AF] focus:border-[#48A983] focus:outline-none focus:ring-4 focus:ring-[#98D8BE]/25 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#181A1F]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm"
                    autoComplete="new-password"
                    className="w-full rounded-full border border-black/12 bg-white px-5 py-3 pr-10 text-sm text-[#181A1F] placeholder:text-[#9CA3AF] focus:border-[#48A983] focus:outline-none focus:ring-4 focus:ring-[#98D8BE]/25 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#181A1F]"
                  >
                    {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {password.length > 0 && (
                <div className="flex flex-wrap justify-center gap-3 text-[11px] pt-0.5">
                  <span className={`inline-flex items-center gap-1 ${passwordChecks.length ? 'text-[#358767]' : 'text-[#9CA3AF]'}`}>
                    <CheckCircle2 className="w-3 h-3" /> 8+ chars
                  </span>
                  <span className={`inline-flex items-center gap-1 ${passwordChecks.upper ? 'text-[#358767]' : 'text-[#9CA3AF]'}`}>
                    <CheckCircle2 className="w-3 h-3" /> Uppercase
                  </span>
                  <span className={`inline-flex items-center gap-1 ${passwordChecks.number ? 'text-[#358767]' : 'text-[#9CA3AF]'}`}>
                    <CheckCircle2 className="w-3 h-3" /> Number
                  </span>
                </div>
              )}

              {/* Remember me & Terms row */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRememberMe((v) => !v)}
                  className="flex items-center gap-2.5 text-left cursor-pointer select-none"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                      rememberMe ? 'bg-[#48A983] text-white' : 'border border-black/20 bg-white'
                    }`}
                  >
                    {rememberMe && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className="text-xs text-[#4B5563]">Remember me for 30 days</span>
                </button>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-black/20 accent-[#48A983]"
                  />
                  <span className="text-[11px] text-[#6B7280]">
                    I agree to Roomify&apos;s Terms &amp; Privacy Policy
                  </span>
                </label>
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
                    Creating account...
                  </span>
                ) : (
                  <>
                    <span>Sign Up</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </TransitionButton>
            </form>

            <p className="mt-6 text-center text-xs text-[#6B7280]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onNavigateLogin}
                className="font-semibold text-[#358767] hover:underline cursor-pointer"
              >
                Login
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
