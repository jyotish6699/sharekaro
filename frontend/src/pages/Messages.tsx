import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { messageAPI } from '../services/api';
import { MessageCircle, Send, User as UserIcon, CheckCheck } from 'lucide-react';

export default function Messages() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [convs, setConvs] = useState<any[]>([]);
  const [sel, setSel] = useState<any>(null);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  // Auto-select a conversation when navigated here with ?conv=id
  useEffect(() => {
    const convId = searchParams.get('conv');
    if (convId && convs.length > 0) {
      const found = convs.find((c) => String(c.id) === convId);
      if (found) selectConv(found);
    }
  }, [convs, searchParams]);

  // Poll for new messages every 5 seconds when a conversation is open
  useEffect(() => {
    if (!sel) return;
    const id = setInterval(() => loadMsgs(sel.id), 5000);
    return () => clearInterval(id);
  }, [sel]);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const res = await messageAPI.listConversations();
      setConvs(res.data);
    } catch {}
    setLoading(false);
  };

  const selectConv = (c: any) => {
    setSel(c);
    loadMsgs(c.id);
  };

  const loadMsgs = async (id: number) => {
    try {
      const res = await messageAPI.getMessages(id);
      setMsgs(res.data);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch {}
  };

  const send = async () => {
    if (!content.trim() || !sel || sending) return;
    setSending(true);
    try {
      await messageAPI.sendMessage(sel.id, { content: content.trim() });
      setContent('');
      await loadMsgs(sel.id);
    } catch {}
    setSending(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const getOtherParticipant = (c: any) => {
    if (!user) return null;
    return c.participant1_id === user.id ? c.participant2 : c.participant1;
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-600">Conversations with other students</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6" style={{ height: '72vh' }}>

          {/* ── Conversation list ──────────────────────────── */}
          <div className="lg:w-1/3 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-bold text-gray-900">Conversations</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loading && (
                <p className="text-center text-gray-400 py-8 text-sm">Loading…</p>
              )}
              {!loading && convs.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
                  <MessageCircle size={36} className="text-gray-300 mb-3" />
                  <p className="text-gray-500 text-sm">No conversations yet.</p>
                  <p className="text-gray-400 text-xs mt-1">
                    Open a listing and click "Message Owner" to start one.
                  </p>
                </div>
              )}
              {!loading && convs.map((c: any) => {
                const other = getOtherParticipant(c);
                const isActive = sel?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => selectConv(c)}
                    className={`p-4 cursor-pointer border-b border-gray-50 hover:bg-gray-50 transition ${
                      isActive ? 'bg-primary-50 border-l-4 border-l-primary-500' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <UserIcon size={18} className="text-primary-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {other?.full_name || `Student #${c.participant1_id === user.id ? c.participant2_id : c.participant1_id}`}
                        </p>
                        {c.listing_title && (
                          <p className="text-xs text-primary-600 truncate">📦 {c.listing_title}</p>
                        )}
                        {c.last_message && (
                          <p className="text-xs text-gray-400 truncate">{c.last_message}</p>
                        )}
                      </div>
                      {other?.average_rating > 0 && (
                        <span className="text-xs text-yellow-600 font-medium flex-shrink-0">
                          ★ {other.average_rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Chat window ───────────────────────────────── */}
          <div className="lg:flex-1 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
            {!sel ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
                <MessageCircle size={48} className="text-gray-200" />
                <p className="text-sm">Select a conversation to start messaging</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <UserIcon size={18} className="text-primary-600" />
                  </div>
                  <div className="flex-1">
                    {(() => {
                      const other = getOtherParticipant(sel);
                      return (
                        <>
                          <h3 className="font-semibold text-gray-900 text-sm">
                            {other?.full_name || 'Student'}
                            {other?.is_verified && (
                              <span className="ml-2 text-xs text-green-600 font-normal">✓ Verified</span>
                            )}
                          </h3>
                          {sel.listing_title && (
                            <p className="text-xs text-primary-600">re: {sel.listing_title}</p>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {msgs.length === 0 && (
                    <p className="text-center text-gray-400 text-sm py-8">
                      No messages yet — say hello!
                    </p>
                  )}
                  {msgs.map((m: any) => {
                    const isMe = m.sender_id === user.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                            isMe
                              ? 'bg-primary-600 text-white rounded-br-sm'
                              : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                          }`}
                        >
                          <p className="text-sm leading-relaxed">{m.content}</p>
                          <div className={`text-[10px] mt-1 flex items-center gap-1 ${isMe ? 'text-white/60 justify-end' : 'text-gray-400'}`}>
                            {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {isMe && <CheckCheck size={10} />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-100 bg-gray-50">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      onKeyDown={handleKey}
                      placeholder="Type a message… (Enter to send)"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                    />
                    <button
                      onClick={send}
                      disabled={!content.trim() || sending}
                      className="bg-primary-600 text-white px-5 py-3 rounded-xl hover:bg-primary-700 transition flex items-center gap-2 disabled:opacity-50"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
