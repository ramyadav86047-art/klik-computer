'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';

interface AdminAuthGateProps {
  isConfigured: boolean;
  credentialSource: 'env' | 'database' | 'none';
  onAuthenticated: (username: string) => void;
}

export function AdminAuthGate({
  isConfigured,
  credentialSource,
  onAuthenticated,
}: AdminAuthGateProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isConfigured) {
      if (username.trim().length < 3) {
        setError('Username must be at least 3 characters.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = isConfigured ? '/api/auth/login' : '/api/auth/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KlikCMS',
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        username?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        onAuthenticated(data.username || username.trim());
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#061144] via-[#0d226e] to-[#3b1578] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-white/20">
        <div className="bg-[#081548] px-6 py-6 text-white text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-white p-1 mx-auto shadow-lg overflow-hidden">
            <SafeImage
              src="/images/klik-logo.jpg"
              alt="Klik Computer"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <h1 className="font-display font-extrabold text-xl tracking-tight">
            {isConfigured ? 'Admin Dashboard Sign In' : 'First-Time Admin Setup'}
          </h1>
          <p className="text-xs text-blue-100/80">
            Klik Computer Content Management System
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {!isConfigured && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                No administrator password is configured yet. Create the single
                authorized admin account below. It will be securely hashed and
                locked immediately after setup.
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-username"
              className="block text-xs font-bold text-[#081548] mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-[#081548] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type="password"
                autoComplete={isConfigured ? 'current-password' : 'new-password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isConfigured ? 'Enter password' : 'Minimum 8 characters'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
              />
            </div>
          </div>

          {!isConfigured && (
            <div>
              <label
                htmlFor="admin-password-confirm"
                className="block text-xs font-bold text-[#081548] mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                />
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-semibold"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#081548] via-[#11329e] to-[#5b21b6] text-white font-display font-bold text-sm shadow-md hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
          >
            {submitting
              ? isConfigured
                ? 'Signing In...'
                : 'Creating Admin Account...'
              : isConfigured
              ? 'Sign In to Dashboard'
              : 'Create Admin Account & Enter'}
          </button>

          {credentialSource === 'env' && (
            <p className="text-[11px] text-center text-slate-500">
              Admin credentials are managed via server environment variables.
            </p>
          )}

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#11329e] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Website</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
