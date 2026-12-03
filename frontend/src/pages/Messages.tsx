import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { messageAPI } from '../services/api';
import { User as UserIcon, Send } from 'lucide-react';

export default function Messages() {
  const { user } = useAuth();
  const [convs, setConvs] = useState<any[]>([]);
  const [sel, setSel] = useState<any>(null);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try { setConvs((await messageAPI.listConversations()).data); } catch {}
    setLoading(false);
  };

  const loadMsgs = async (id: number) => {
    try { setMsgs((await messageAPI.getMessages(id)).data); } catch {}
  };

  const send = async () => {
    if (!content.trim() || !sel) return;
    try {
      await messageAPI.sendMessage(sel.id, { content });
      setContent('');
      loadMsgs(sel.id);
    } catch {}
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-600">Conversations with other students</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 h-[70vh]">
          <div className="lg:w-1/3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 bg-gray-50"><h3 className="text-lg font-bold text-gray-900">Conversations</h3></div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}
              {!loading && convs.length === 0 && <p className="text-center text-gray-500">No conversations yet.</p>}
              {!loading && convs.map((c: any) => (
                <div key={c.id} onClick={() => { setSel(c); loadMsgs(c.id); }} className={`p-3 rounded-lg cursor-pointer border ${sel?.id === c.id ? 'bg-primary-50 border-primary-200' : 'border-transparent hover:bg-gray-50'}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center"><UserIcon size={20} className="text-gray-400" /></div>
                      <div className="flex-1"><p className="text-sm font-semibold text-gray-900 truncate">Participant {c.id}</p></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:flex-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
            {!sel && (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                Select a conversation to start messaging
              </div>
            )}
            {sel && (
              <div className="flex flex-col h-full">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center"><UserIcon size={20} className="text-gray-400" /></div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Conversation #{sel.id}</h3>
                      <p className="text-xs text-gray-500">Student</p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {msgs.map((m: any) => (
                    <div key={m.id} className={`flex ${m.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 rounded-lg ${m.sender_id === user?.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-900'}`}>
                        {m.content}
                        <div className="text-[10px] opacity-60 mt-1">{new Date(m.created_at).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-gray-100 bg-gray-50">
                  <div className="flex gap-2">
                    <input type="text" value={content} onChange={e => setContent(e.target.value)} placeholder="Type a message..." className="flex-1 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" />
                    <button onClick={send} className="bg-primary-600 text-white px-5 py-3 rounded-lg hover:bg-primary-700 transition flex items-center gap-2"><Send size={18} /></button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
