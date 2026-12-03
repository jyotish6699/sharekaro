import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../services/api';
import { Bell } from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try { setNotifs((await notificationAPI.list()).data); } catch {}
    setLoading(false);
  };

  const markRead = async (id: number) => {
    try { await notificationAPI.markRead(id); load(); } catch {}
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-600">Stay updated with platform activity</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-bold text-gray-900">Notification History</h3></div>
          <div className="p-6">
            {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}
            {!loading && notifs.length === 0 && (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><Bell size={32} className="text-gray-400" /></div>
                <p className="text-gray-500">No notifications yet.</p>
              </div>
            )}
            {!loading && notifs.length > 0 && (
              <div className="divide-y divide-gray-100">
                {notifs.map((n: any) => (
                  <div key={n.id} onClick={() => markRead(n.id)} className="p-4 cursor-pointer hover:bg-gray-50 transition flex justify-between items-start group">
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className={n.is_read ? "font-semibold text-gray-900" : "font-semibold text-gray-900 text-primary-600"}>{n.title}</h4>
                        <span className={n.is_read ? "text-xs font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600" : "text-xs font-medium px-2 py-0.5 rounded bg-primary-100 text-primary-700"}>{n.type}</span>
                      </div>
                      <p className="text-gray-600 text-sm">{n.content}</p>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(n.created_at).toLocaleDateString()}</span>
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
