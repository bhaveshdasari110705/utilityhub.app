import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Info } from 'lucide-react';
import { authAPI } from '../services/api';
import { useSEO } from '../hooks/useSEO';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [responseNote, setResponseNote] = useState(null);

  useSEO({
    title: 'Reset Password',
    description: 'Request password recovery for your UtilityHub account.',
    path: '/forgot-password',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setResponseNote(null);
    try {
      const { data } = await authAPI.forgotPassword(email);
      setResponseNote({ type: 'success', text: data.message });
    } catch (err) {
      setResponseNote({
        type: 'info',
        text:
          err.response?.data?.message ||
          'Outbound email delivery (SMTP) is not configured on this instance. Contact your administrator or reset locally via MongoDB/Admin Dashboard.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <div className="surface-card p-7">
        <h1 className="text-2xl font-bold tracking-tight">Forgot your password?</h1>
        <p className="mt-1 text-xs text-zinc-500">
          Enter your registered email address to check recovery availability.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Account Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="you@example.com"
            />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            <Mail className="h-4 w-4" />
            {busy ? 'Checking...' : 'Request Password Reset'}
          </button>
        </form>

        {responseNote && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{responseNote.text}</p>
          </div>
        )}

        <p className="mt-5 text-center text-xs text-zinc-500">
          Remembered your password?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
