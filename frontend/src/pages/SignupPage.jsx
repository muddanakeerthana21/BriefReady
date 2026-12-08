import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, AlertCircle } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms of Service to create your account.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name, email, password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Turn ambiguous client messages into confident plans.">
      {error && (
        <div className="mb-4 rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@studio.com"
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Password (min 8 characters)</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full px-4 py-2.5 pr-11 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A9ADC3] hover:text-white"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A9ADC3] mb-1.5">Confirm Password</label>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your password"
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-white text-sm focus:outline-none focus:border-[#9275FF]"
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#A9ADC3] cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 rounded border-white/20 bg-[#080912] text-[#7652EF]"
          />
          <span>
            I agree to the BriefReady Terms of Service and understand that AI analysis insights assist human
            review rather than replacing client sign-off.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7652EF] via-[#9275FF] to-[#20B9E8] text-white font-semibold text-sm shadow-glow hover:opacity-95 disabled:opacity-60 transition flex items-center justify-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#A9ADC3]">
        Already have an account?{' '}
        <Link to="/login" className="text-[#20B9E8] font-semibold hover:underline">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}
