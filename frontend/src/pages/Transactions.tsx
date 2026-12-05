import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionAPI, reviewAPI, messageAPI } from '../services/api';
import { List, Star, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react';

const STATUS_BADGE: Record<string, string> = {
  requested:   'bg-blue-100 text-blue-700',
  negotiating: 'bg-purple-100 text-purple-700',
  agreed:      'bg-indigo-100 text-indigo-700',
  handed_over: 'bg-yellow-100 text-yellow-700',
  received:    'bg-orange-100 text-orange-700',
  returned:    'bg-teal-100 text-teal-700',
  completed:   'bg-green-100 text-green-700',
  cancelled:   'bg-red-100 text-red-700',
};

const NEXT_ACTIONS: Record<string, { label: string; nextStatus: string; forOwner: boolean; forBorrower: boolean }[]> = {
  requested: [
    { label: 'Accept Request', nextStatus: 'agreed', forOwner: true, forBorrower: false },
    { label: 'Cancel', nextStatus: 'cancelled', forOwner: true, forBorrower: true },
  ],
  agreed: [
    { label: 'Confirm Handover', nextStatus: 'handed_over', forOwner: true, forBorrower: false },
    { label: 'Cancel', nextStatus: 'cancelled', forOwner: true, forBorrower: true },
  ],
  handed_over: [
    { label: 'Confirm Receipt', nextStatus: 'received', forOwner: false, forBorrower: true },
  ],
  received: [
    { label: 'Mark as Returned', nextStatus: 'returned', forOwner: false, forBorrower: true },
  ],
  returned: [
    { label: 'Complete Transaction', nextStatus: 'completed', forOwner: true, forBorrower: false },
  ],
};

interface RatingModalProps {
  tx: any;
  currentUserId: number;
  onDone: () => void;
  onClose: () => void;
}

function RatingModal({ tx, currentUserId, onDone, onClose }: RatingModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const revieweeId = tx.borrower_id === currentUserId ? tx.owner_id : tx.borrower_id;

  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      await reviewAPI.create({
        transaction_id: tx.id,
        reviewee_id: revieweeId,
        rating,
        comment: comment.trim() || undefined,
      });
      onDone();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-1">Leave a Rating</h3>
        <p className="text-gray-500 text-sm mb-5">
          Rate the other student for transaction #{tx.id} — "{tx.listing_title || `Listing #${tx.listing_id}`}"
        </p>

        {/* Star selector */}
        <div className="flex gap-2 mb-5 justify-center">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              onClick={() => setRating(s)}
              className={`text-3xl transition ${s <= rating ? 'text-yellow-400' : 'text-gray-200'}`}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional comment about this student's behaviour, communication, etc."
          rows={3}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none mb-4"
        />

        {error && (
          <p className="text-red-600 text-sm mb-3">{error}</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition text-sm font-medium"
          >
            Skip
          </button>
          <button
            onClick={submit}
            disabled={loading}
            className="flex-1 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Submitting…' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Transactions() {
  const { user } = useAuth();
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [ratingTx, setRatingTx] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try { setTxs((await transactionAPI.list()).data); } catch {}
    setLoading(false);
  };

  const updateStatus = async (txId: number, nextStatus: string) => {
    setActionLoading(txId);
    try {
      await transactionAPI.update(txId, { status: nextStatus });
      await load();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const openChat = async (tx: any) => {
    const otherId = tx.borrower_id === user?.id ? tx.owner_id : tx.borrower_id;
    try {
      const res = await messageAPI.createConversation(
        otherId,
        tx.listing_id,
        tx.listing_title,
      );
      window.location.href = `/messages?conv=${res.data.id}`;
    } catch {}
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  const incoming = txs.filter((t) => t.owner_id === user.id && t.status !== 'completed' && t.status !== 'cancelled');
  const outgoing = txs.filter((t) => t.borrower_id === user.id);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-600">Manage your borrow/rent requests</p>
        </div>

        {/* ── Incoming requests (owner view) ──────────── */}
        {incoming.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
              Incoming Requests
              <span className="bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {incoming.length}
              </span>
            </h2>
            <div className="space-y-3">
              {incoming.map((t) => (
                <TxCard
                  key={t.id}
                  t={t}
                  user={user}
                  expanded={expanded === t.id}
                  onToggle={() => setExpanded(expanded === t.id ? null : t.id)}
                  onAction={updateStatus}
                  onChat={openChat}
                  onRate={() => setRatingTx(t)}
                  actionLoading={actionLoading === t.id}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── My requests (borrower view) ──────────── */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-3">My Requests</h2>
          {loading && <p className="text-gray-400 text-sm">Loading…</p>}
          {!loading && outgoing.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <List size={28} className="text-gray-400" />
              </div>
              <p className="text-gray-500">No requests yet.</p>
              <Link to="/marketplace" className="mt-3 inline-block text-primary-600 font-medium hover:underline text-sm">
                Browse Marketplace →
              </Link>
            </div>
          )}
          <div className="space-y-3">
            {outgoing.map((t) => (
              <TxCard
                key={t.id}
                t={t}
                user={user}
                expanded={expanded === t.id}
                onToggle={() => setExpanded(expanded === t.id ? null : t.id)}
                onAction={updateStatus}
                onChat={openChat}
                onRate={() => setRatingTx(t)}
                actionLoading={actionLoading === t.id}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Rating modal */}
      {ratingTx && (
        <RatingModal
          tx={ratingTx}
          currentUserId={user.id}
          onDone={() => { setRatingTx(null); load(); }}
          onClose={() => setRatingTx(null)}
        />
      )}
    </div>
  );
}

interface TxCardProps {
  t: any;
  user: any;
  expanded: boolean;
  onToggle: () => void;
  onAction: (id: number, status: string) => void;
  onChat: (tx: any) => void;
  onRate: () => void;
  actionLoading: boolean;
}

function TxCard({ t, user, expanded, onToggle, onAction, onChat, onRate, actionLoading }: TxCardProps) {
  const isOwner = t.owner_id === user.id;
  const actions = (NEXT_ACTIONS[t.status] || []).filter((a) =>
    isOwner ? a.forOwner : a.forBorrower
  );
  const badgeCls = STATUS_BADGE[t.status] || 'bg-gray-100 text-gray-700';
  const canRate = t.status === 'completed';

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition"
        onClick={onToggle}
      >
        <div className="flex-1">
          <p className="font-semibold text-gray-900 text-sm">
            {t.listing_title || `Listing #${t.listing_id}`}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {isOwner ? `Borrower: ${t.borrower_name || `#${t.borrower_id}`}` : `Owner: ${t.owner_name || `#${t.owner_id}`}`}
            {' · '}₹{t.agreed_price}
            {t.security_deposit > 0 ? ` + ₹${t.security_deposit} deposit` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeCls}`}>
            {t.status.replace('_', ' ')}
          </span>
          {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-4">
          {/* Dates */}
          {(t.start_date || t.end_date) && (
            <div className="flex gap-4 text-sm text-gray-600">
              {t.start_date && <span>From: {new Date(t.start_date).toLocaleDateString()}</span>}
              {t.end_date && <span>To: {new Date(t.end_date).toLocaleDateString()}</span>}
            </div>
          )}

          {/* Action buttons */}
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((a) => (
                <button
                  key={a.nextStatus}
                  onClick={() => onAction(t.id, a.nextStatus)}
                  disabled={actionLoading}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50 ${
                    a.nextStatus === 'cancelled'
                      ? 'border border-red-300 text-red-600 hover:bg-red-50'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {actionLoading ? 'Updating…' : a.label}
                </button>
              ))}
            </div>
          )}

          {/* Message + Rate buttons */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => onChat(t)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
            >
              <MessageCircle size={15} /> Message
            </button>
            {canRate && (
              <button
                onClick={onRate}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-300 text-yellow-700 rounded-lg text-sm font-medium hover:bg-yellow-100 transition"
              >
                <Star size={15} /> Rate this student
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
