import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, UserRound } from 'lucide-react';
import { getErrorMessage, messageAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Conversation {
  id: number;
  participant1_id: number;
  participant2_id: number;
}

interface Message {
  id: number;
  sender_id: number;
  content: string;
  created_at: string;
}

export default function Messages() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [names, setNames] = useState<Record<number, string>>({});
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const userId = user?.id;

  const partnerId = (conversation: Conversation) => conversation.participant1_id === userId ? conversation.participant2_id : conversation.participant1_id;
  const partnerName = (conversation: Conversation) => names[partnerId(conversation)] || `Student #${partnerId(conversation)}`;

  const openConversation = async (conversation: Conversation) => {
    setSelected(conversation);
    setError('');
    try {
      const { data } = await messageAPI.getMessages(conversation.id);
      setMessages(data);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Messages could not be loaded.'));
    }
  };

  useEffect(() => {
    if (!userId) return;
    let active = true;
    const initialize = async () => {
      setLoading(true);
      setError('');
      try {
        let { data: items } = await messageAPI.listConversations();
        const requestedConversationId = Number(searchParams.get('conversation'));
        const requestedUserId = Number(searchParams.get('user'));
        if (requestedConversationId && !items.some((item: Conversation) => item.id === requestedConversationId)) {
          throw new Error('That conversation is not available to your account.');
        }
        if (!requestedConversationId && requestedUserId && requestedUserId !== userId) {
          await messageAPI.createConversation(requestedUserId);
          ({ data: items } = await messageAPI.listConversations());
        }
        if (!active) return;
        setConversations(items);
        const partnerIds: number[] = [...new Set<number>(items.map((item: Conversation) => item.participant1_id === userId ? item.participant2_id : item.participant1_id))];
        const userResults = await Promise.all(partnerIds.map(async (id) => {
          const response = await userAPI.getUser(id);
          return [id, response.data.full_name] as const;
        }));
        if (!active) return;
        setNames(Object.fromEntries(userResults));
        const target = requestedConversationId
          ? items.find((item: Conversation) => item.id === requestedConversationId)
          : requestedUserId
            ? items.find((item: Conversation) => partnerIds.includes(requestedUserId) && (item.participant1_id === requestedUserId || item.participant2_id === requestedUserId))
            : null;
        if (target) await openConversation(target);
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError, 'Conversations could not be loaded.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    void initialize();
    return () => { active = false; };
  }, [searchParams, userId]);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim() || !selected || sending) return;
    setSending(true);
    setError('');
    try {
      await messageAPI.sendMessage(selected.id, { content: content.trim() });
      setContent('');
      await openConversation(selected);
    } catch (sendError) {
      setError(getErrorMessage(sendError, 'Your message could not be sent.'));
    } finally {
      setSending(false);
    }
  };

  if (!user) return <div className="py-20 text-center">Please log in.</div>;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-12">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Student to student</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">Messages</h1>
        <p className="mt-2 text-slate-600">Coordinate item details and safe campus handovers.</p>
        {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="mt-7 flex min-h-[65vh] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:flex-row">
          <aside className="flex max-h-60 flex-col border-b border-slate-100 lg:max-h-none lg:w-[320px] lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-100 bg-slate-50 px-5 py-4"><h2 className="font-black text-slate-900">Conversations</h2></div>
            <div className="flex-1 overflow-y-auto p-3">
              {loading ? <p className="p-5 text-center text-sm text-slate-500">Loading conversations…</p> : conversations.length === 0 ? <p className="p-5 text-center text-sm text-slate-500">No conversations yet. Contact an item owner to start one.</p> : (
                <div className="space-y-1">
                  {conversations.map((conversation) => (
                    <button key={conversation.id} type="button" onClick={() => void openConversation(conversation)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${selected?.id === conversation.id ? 'bg-primary-50 text-primary-900' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700"><UserRound size={19} /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{partnerName(conversation)}</span><span className="text-xs text-slate-400">Student conversation</span></span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <section className="flex min-h-[420px] flex-1 flex-col">
            {!selected ? <div className="flex flex-1 flex-col items-center justify-center px-6 text-center text-slate-400"><Send size={30} className="text-primary-300" /><p className="mt-3 text-sm">Choose a conversation to view messages.</p></div> : (
              <>
                <header className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-700"><UserRound size={19} /></span>
                  <div><h2 className="font-bold text-slate-900">{partnerName(selected)}</h2><p className="text-xs text-slate-500">ShareKaro student</p></div>
                </header>
                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {messages.length === 0 ? <p className="pt-8 text-center text-sm text-slate-400">Say hello and coordinate the details.</p> : messages.map((message) => (
                    <div key={message.id} className={`flex ${message.sender_id === user.id ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[70%] ${message.sender_id === user.id ? 'rounded-br-md bg-primary-700 text-white' : 'rounded-bl-md bg-slate-100 text-slate-800'}`}>
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                        <p className="mt-1 text-right text-[10px] opacity-60">{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={send} className="flex gap-2 border-t border-slate-100 bg-slate-50 p-4">
                  <input aria-label="Message" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write a message…" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" />
                  <button type="submit" disabled={!content.trim() || sending} aria-label="Send message" className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"><Send size={17} /><span className="hidden sm:inline">{sending ? 'Sending…' : 'Send'}</span></button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
