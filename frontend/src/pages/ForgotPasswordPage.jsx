import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to generate reset token.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Password Recovery" subtitle="Generate a secure, expiring reset token for your account.">
      {error && (
        <div className="mb-4 rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 flex items-start gap-2 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mb-5 rounded-xl bg-[#111A35] border border-[#20B9E8]/35 p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-[#20B9E8] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Reset Token Generated</span>
          </div>
          <p className="text-[#A9ADC3] leading-relaxed">{result.message}</p>
          {result.devResetToken && (
            <div className="pt-2 space-y-2">
              <div className="font-mono text-[11px] bg-[#080912] p-2.5 rounded-lg border border-white/10 break-all text-[#F3C36D]">
                Token: {result.devResetToken}
              </div>
              <Link
                to={`/reset-password?token=${result.devResetToken}`}
                className="inline-flex items-center gap-1.5 text-[#20B9E8] font-semibold hover:underline"
              >
                Continue to Reset Password
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Account Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@studio.com"
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-white font-semibold text-sm flex items-center justify-center gap-2"
        >
          <KeyRound className="w-4 h-4" />
          {submitting ? 'Generating...' : 'Generate Reset Token'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#A9ADC3]">
        Remembered your password?{' '}
        <Link to="/login" className="text-[#9275FF] font-semibold hover:underline">
          Back to Login
        </Link>
      </p>
    </AuthLayout>
  );
}
