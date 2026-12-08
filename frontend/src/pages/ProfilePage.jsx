import { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.profile?.role || '');
  const [company, setCompany] = useState(user?.profile?.company || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved('');
    try {
      await updateProfile({ name, profile: { role, company, bio } });
      setSaved('Profile updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="User Profile" subtitle="Manage your architect identity and workspace profile.">
      <form onSubmit={handleSave} className="max-w-2xl glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
        {saved && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 flex items-center gap-2 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4" />
            <span>{saved}</span>
          </div>
        )}

        <div>
          <label className="block text-xs text-[#A9ADC3] mb-1.5">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-[#A9ADC3] mb-1.5">Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912]/60 border border-white/10 text-sm text-[#A9ADC3] cursor-not-allowed"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#A9ADC3] mb-1.5">Role / Title</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A9ADC3] mb-1.5">Studio / Company</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#A9ADC3] mb-1.5">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#080912] border border-white/15 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-sm font-semibold"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </DashboardLayout>
  );
}
