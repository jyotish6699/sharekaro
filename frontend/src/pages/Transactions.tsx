import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { transactionAPI } from '../services/api';
import { List } from 'lucide-react';

export default function Transactions() {
  const { user } = useAuth();
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try { setTxs((await transactionAPI.list()).data); } catch {}
    setLoading(false);
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Transactions</h1>
          <p className="text-gray-600">Track your borrowing and renting history</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-bold text-gray-900">Transaction History</h3></div>
          <div className="p-6">
            {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}
            {!loading && txs.length === 0 && <div className="text-center py-16"><div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><List size={32} className="text-gray-400" /></div><p className="text-gray-500">No transactions yet.</p></div>}
            {!loading && txs.length > 0 && (
              <div className="divide-y divide-gray-100">
                {txs.map((t: any) => (
                  <div key={t.id} className="p-4 flex justify-between items-start hover:bg-gray-50 transition">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">Listing #{t.listing_id}</h3>
                      <p className="text-gray-500 text-sm">Status: {t.status}</p>
                      <p className="text-gray-500 text-sm">₹{t.agreed_price} {t.security_deposit > 0 ? `+ ₹${t.security_deposit} deposit` : ''}</p>
                    </div>
                    <span className={t.status === 'completed' ? "text-xs font-medium px-2 py-1 rounded bg-green-100 text-green-700" : t.status === 'cancelled' ? "text-xs font-medium px-2 py-1 rounded bg-red-100 text-red-700" : "text-xs font-medium px-2 py-1 rounded bg-gray-100 text-gray-700"}>
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
