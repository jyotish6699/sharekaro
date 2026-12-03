import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck, ClipboardList, FileWarning, UserRound } from 'lucide-react';
import { adminAPI, getErrorMessage, reportAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface ReportItem {
  id: number;
  reporter_id: number;
  reported_user_id?: number | null;
  listing_id?: number | null;
  transaction_id?: number | null;
  reason: string;
  description?: string | null;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashboard, reportQueue] = await Promise.all([
        adminAPI.dashboard(),
        reportAPI.list(),
      ]);
      setStats(dashboard.data);
      setReports(reportQueue.data.filter((report: ReportItem) => !['resolved', 'dismissed'].includes(report.status)));
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Admin data could not be loaded. Check your permissions and try again.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const updateReport = async (id: number, status: string) => {
    setBusy(id);
    setError('');
    try {
      await reportAPI.update(id, status);
      await load();
    } catch (reportError) {
      setError(getErrorMessage(reportError, 'The report update could not be saved.'));
    } finally {
      setBusy(null);
    }
  };

  if (!user) return <div className="py-20 text-center">Please log in.</div>;
  if (user.role !== 'admin') return <div className="py-20 text-center text-slate-500">Admin access required.</div>;

  const cards = [
    { label: 'Total students', value: stats?.total_users, icon: UserRound, color: 'bg-sky-50 text-sky-700' },
    { label: 'Active listings', value: stats?.active_listings, icon: ClipboardList, color: 'bg-primary-50 text-primary-700' },
    { label: 'Transactions', value: stats?.total_transactions, icon: BadgeCheck, color: 'bg-violet-50 text-violet-700' },
    { label: 'Open reports', value: stats?.open_reports, icon: FileWarning, color: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 lg:py-12">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Platform management</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">Admin dashboard</h1>
          <p className="mt-2 text-slate-600">Monitor marketplace activity and resolve community reports.</p>
        </div>
        {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, color }) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-slate-950">{loading ? '—' : value ?? 0}</p></div><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon size={21} /></span></div></div>)}
        </section>

        <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
            <div><h2 className="text-lg font-black text-slate-950">Open reports</h2><p className="mt-1 text-sm text-slate-500">Review issues reported by the community.</p></div>
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">{reports.length} open</span>
          </header>
          {loading ? <p className="p-6 text-sm text-slate-500">Loading reports…</p> : reports.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No open reports.</p> : (
            <div className="divide-y divide-slate-100">
              {reports.map((report) => (
                <article key={report.id} className="p-5 sm:px-6">
                  <div className="flex items-start gap-3">
                    <FileWarning size={18} className="mt-0.5 shrink-0 text-amber-600" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900">{report.reason}</p>
                      <p className="mt-1 text-sm text-slate-600">{report.description || 'No additional details.'}</p>
                      <p className="mt-2 text-xs text-slate-400">Report #{report.id} · submitted {new Date(report.created_at).toLocaleDateString()}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" disabled={busy === report.id} onClick={() => updateReport(report.id, 'resolved')} className="rounded-lg bg-primary-50 px-3 py-2 text-xs font-bold text-primary-800 hover:bg-primary-100 disabled:opacity-50">Mark resolved</button>
                        <button type="button" disabled={busy === report.id} onClick={() => updateReport(report.id, 'dismissed')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Dismiss</button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
