import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import api from '../services/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setSuccess(data.message);
      setTimeout(() => navigate('/login'), 1600);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Set New Password" subtitle="Enter your reset token and choose a new password.">
      {error && (
        <div className="mb-4 rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 flex items-start gap-2 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 flex items-start gap-2 text-xs text-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Reset Token</label>
          <input
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste reset token"
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm font-mono focus:outline-none focus:border-[#9275FF]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Confirm New Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-white font-semibold text-sm flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          {submitting ? 'Updating...' : 'Reset Password'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#A9ADC3]">
        <Link to="/login" className="text-[#20B9E8] hover:underline">
          Return to Login
        </Link>
      </p>
    </AuthLayout>
  );
}
