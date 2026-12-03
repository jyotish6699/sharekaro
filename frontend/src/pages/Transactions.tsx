import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Check, CircleDollarSign, Clock3, PackageCheck, RotateCcw, ShieldCheck } from 'lucide-react';
import { getAssetUrl, getErrorMessage, transactionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Transaction } from '../types';

const flow = ['requested', 'agreed', 'handed_over', 'received', 'returned', 'completed'];
const labels: Record<string, string> = {
  requested: 'Request sent',
  negotiating: 'Discussing',
  agreed: 'Accepted',
  handed_over: 'Handed over',
  received: 'Received',
  returned: 'Returned',
  completed: 'Complete',
  cancelled: 'Cancelled',
};

export default function Transactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await transactionAPI.list();
      setTransactions(data);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Borrowing activity could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  const updateStatus = async (transaction: Transaction, status: string) => {
    setUpdatingId(transaction.id);
    setError('');
    try {
      await transactionAPI.update(transaction.id, { status });
      await loadTransactions();
    } catch (updateError) {
      setError(getErrorMessage(updateError, 'That update could not be saved.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const actionsFor = (transaction: Transaction) => {
    const isOwner = user?.id === transaction.owner_id;
    if (transaction.status === 'requested') {
      return isOwner
        ? [{ status: 'agreed', label: 'Accept request', primary: true }, { status: 'cancelled', label: 'Decline', primary: false }]
        : [{ status: 'cancelled', label: 'Withdraw request', primary: false }];
    }
    if (transaction.status === 'agreed') {
      return isOwner
        ? [{ status: 'handed_over', label: 'Confirm handover', primary: true }, { status: 'cancelled', label: 'Cancel agreement', primary: false }]
        : [{ status: 'cancelled', label: 'Cancel agreement', primary: false }];
    }
    if (transaction.status === 'handed_over' && !isOwner) return [{ status: 'received', label: 'Confirm item received', primary: true }];
    if (transaction.status === 'received' && !isOwner) return [{ status: 'returned', label: 'Mark item returned', primary: true }];
    if (transaction.status === 'returned' && isOwner) return [{ status: 'completed', label: 'Confirm return', primary: true }];
    return [];
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-12">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Borrowing, made clear</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">Your transactions</h1>
            <p className="mt-2 text-slate-600">Both students confirm each step, from request to return.</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-primary-100 bg-white px-4 py-3 text-xs font-semibold text-slate-600"><ShieldCheck size={16} className="text-primary-700" /> Confirm handovers in person</div>
        </div>

        {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? (
          <div className="mt-8 space-y-4">{[0, 1].map((item) => <div key={item} className="h-52 animate-pulse rounded-3xl bg-slate-200" />)}</div>
        ) : transactions.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <PackageCheck size={36} className="mx-auto text-primary-600" />
            <h2 className="mt-4 text-xl font-black text-slate-900">No borrowing activity yet</h2>
            <p className="mt-2 text-sm text-slate-500">When you request an item or someone requests yours, you’ll see the full handover timeline here.</p>
            <a href="/marketplace" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-bold text-white hover:bg-primary-800">Explore items <ArrowRight size={16} /></a>
          </section>
        ) : (
          <div className="mt-8 space-y-5">
            {transactions.map((transaction) => {
              const isOwner = user?.id === transaction.owner_id;
              const actionButtons = actionsFor(transaction);
              const activeIndex = flow.indexOf(transaction.status);
              return (
                <article key={transaction.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                    <div className="h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-primary-50 sm:h-28 sm:w-36">
                      {transaction.listing_image ? <img src={getAssetUrl(transaction.listing_image)} alt={transaction.listing_title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-primary-400"><PackageCheck size={32} /></div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary-700">{isOwner ? 'You are lending' : 'You requested to borrow'}</p>
                          <h2 className="mt-1 text-xl font-black text-slate-950">{transaction.listing_title}</h2>
                          <p className="mt-1 text-sm text-slate-500">{isOwner ? `Requested by ${transaction.borrower_name}` : `Owner: ${transaction.owner_name}`}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${transaction.status === 'completed' ? 'bg-primary-50 text-primary-800' : transaction.status === 'cancelled' ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-800'}`}>
                          {labels[transaction.status] || transaction.status}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1.5"><CircleDollarSign size={16} className="text-primary-700" /> {transaction.agreed_price === 0 ? 'Free to borrow' : `₹${transaction.agreed_price} / day`}</span>
                        {transaction.security_deposit > 0 && <span>₹{transaction.security_deposit} refundable deposit</span>}
                        <span className="inline-flex items-center gap-1.5"><Clock3 size={15} /> Started {new Date(transaction.created_at).toLocaleDateString()}</span>
                        {transaction.end_date && <span className="inline-flex items-center gap-1.5"><Clock3 size={15} /> Expected return {new Date(transaction.end_date).toLocaleString()}</span>}
                      </div>
                    </div>
                  </div>

                  {transaction.status !== 'cancelled' && (
                    <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
                      <ol className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                        {flow.map((step, index) => {
                          const complete = activeIndex >= index;
                          return (
                            <li key={step} className="flex flex-col items-center text-center">
                              <span className={`flex h-8 w-8 items-center justify-center rounded-full ${complete ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                {complete ? <Check size={15} /> : <span className="text-xs font-bold">{index + 1}</span>}
                              </span>
                              <span className={`mt-2 text-[10px] font-semibold sm:text-xs ${complete ? 'text-primary-800' : 'text-slate-400'}`}>{labels[step]}</span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}

                  {actionButtons.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <p className="text-xs leading-5 text-slate-500">Only confirm a handover or return after you’ve met and checked the item.</p>
                      <div className="flex flex-wrap gap-2">
                        {actionButtons.map((action) => (
                          <button key={action.status} type="button" onClick={() => updateStatus(transaction, action.status)} disabled={updatingId === transaction.id} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-60 ${action.primary ? 'bg-primary-700 text-white hover:bg-primary-800' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'}`}>
                            {action.status === 'completed' ? <BadgeCheck size={16} /> : action.status === 'returned' ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
                            {updatingId === transaction.id ? 'Saving…' : action.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {transaction.status === 'completed' && <div className="flex items-center gap-2 border-t border-primary-100 bg-primary-50 px-6 py-4 text-sm font-semibold text-primary-900"><BadgeCheck size={18} /> Return confirmed by both students. Thanks for sharing!</div>}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
