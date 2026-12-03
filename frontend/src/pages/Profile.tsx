import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Pencil, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import type { User } from '../types';

interface ProfileForm {
  full_name: string;
  phone: string;
  department: string;
  course: string;
  hostel_block: string;
}

export default function Profile() {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [form, setForm] = useState<ProfileForm>({ full_name: '', phone: '', department: '', course: '', hostel_block: '' });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await userAPI.getProfile();
      setProfile(data);
      setForm({
        full_name: data.full_name || '',
        phone: data.phone || '',
        department: data.department || '',
        course: data.course || '',
        hostel_block: data.hostel_block || '',
      });
    } catch (loadError: any) {
      setError(loadError.response?.data?.detail || 'We could not load your profile. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await userAPI.updateProfile(form);
      setProfile(data);
      setUser(data);
      setEditing(false);
      setSuccess('Your profile has been updated.');
    } catch (saveError: any) {
      setError(saveError.response?.data?.detail || 'We could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <main className="mx-auto max-w-5xl px-5 py-16 text-center text-slate-500">Loading your profile…</main>;
  }
  if (!profile) {
    return <main className="mx-auto max-w-5xl px-5 py-16"><div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">{error || 'Profile unavailable.'}</div></main>;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Your campus identity</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">My profile</h1>
          </div>
          <button type="button" onClick={() => { setEditing((current) => !current); setError(''); setSuccess(''); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-primary-200 hover:text-primary-800">
            <Pencil size={16} /> {editing ? 'Cancel editing' : 'Edit profile'}
          </button>
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {success && <div role="status" className="mb-5 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-800">{success}</div>}

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-primary-800 to-teal-700 px-6 py-8 text-white sm:px-9">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-emerald-100">
                <UserRound size={37} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-black">{profile.full_name}</h2>
                <p className="mt-1 text-sm text-emerald-50/90">{profile.email}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold capitalize">{profile.role}</span>
                  <span className="rounded-full bg-emerald-300/20 px-3 py-1 text-xs font-bold text-emerald-100">ShareKaro member</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-white/10 px-4 py-3"><strong className="block text-xl">{profile.active_listings}</strong><span className="text-xs text-white/70">Listings</span></div>
                <div className="rounded-2xl bg-white/10 px-4 py-3"><strong className="block text-xl">{profile.completed_transactions}</strong><span className="text-xs text-white/70">Completed</span></div>
              </div>
            </div>
          </div>
          <div className="grid gap-8 p-6 sm:grid-cols-2 sm:p-9">
            <div>
              <h3 className="flex items-center gap-2 font-bold text-slate-900"><UserRound size={17} className="text-primary-700" /> Student details</h3>
              <dl className="mt-5 space-y-4 text-sm">
                <div><dt className="text-slate-500">Student ID</dt><dd className="mt-1 font-semibold text-slate-800">{profile.student_id || 'Not added'}</dd></div>
                <div><dt className="text-slate-500">Department / course</dt><dd className="mt-1 font-semibold text-slate-800">{[profile.department, profile.course].filter(Boolean).join(' · ') || 'Not added'}</dd></div>
                <div><dt className="text-slate-500">Hostel / block</dt><dd className="mt-1 font-semibold text-slate-800">{profile.hostel_block || 'Not added'}</dd></div>
                <div><dt className="text-slate-500">Rating</dt><dd className="mt-1 font-semibold text-slate-800">{profile.average_rating.toFixed(1)} / 5</dd></div>
              </dl>
            </div>
            {editing && (
              <form onSubmit={saveProfile} className="rounded-2xl bg-slate-50 p-5">
                <h3 className="mb-4 font-bold text-slate-900">Edit your details</h3>
                <div className="space-y-3">
                  {([
                    ['full_name', 'Full name'],
                    ['phone', 'Phone'],
                    ['department', 'Department'],
                    ['course', 'Course'],
                    ['hostel_block', 'Hostel / block'],
                  ] as const).map(([field, label]) => (
                    <label key={field} className="block text-xs font-semibold text-slate-600">
                      {label}
                      <input value={form[field]} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" />
                    </label>
                  ))}
                </div>
                <button type="submit" disabled={saving} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-800 disabled:opacity-60">
                  <CheckCircle2 size={16} /> {saving ? 'Saving…' : 'Save changes'}
                </button>
              </form>
            )}
          </div>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary-200 bg-primary-50 p-5">
          <div><p className="font-bold text-primary-900">Ready to share?</p><p className="text-sm text-primary-800/80">Create a listing or find something to borrow.</p></div>
          <div className="flex gap-4 text-sm font-bold text-primary-800">
            <Link to="/listings/create" className="hover:underline">List an item</Link>
            <Link to="/marketplace" className="hover:underline">Explore items</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
