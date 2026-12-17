import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, CheckCircle2, Search } from 'lucide-react';
import clsx from 'clsx';
import { communityApi } from '../api/client';
import useAuthStore from '../store/useAuthStore';

const Messages = () => {
  const { isAuthenticated, openAuthModal } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setConversations([]);
      return;
    }
    setIsLoading(true);
    communityApi
      .getMessages()
      .then((res) => {
        const list = res.conversations || [];
        setConversations(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].partner.id);
        }
      })
      .catch(() => setConversations([]))
      .finally(() => setIsLoading(false));
  }, [isAuthenticated]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedId, conversations]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center max-w-2xl mx-auto">
        <MessageSquare className="w-10 h-10 text-kv-primary mb-3" />
        <h2 className="text-xl font-serif font-bold text-kv-text mb-2">Sign in to Message</h2>
        <p className="text-sm text-kv-textMuted mb-5">Connect directly with authors and publishers on KalamVerse.</p>
        <button onClick={openAuthModal} className="kv-btn-primary px-6 py-2.5 text-sm">
          Sign In
        </button>
      </div>
    );
  }

  const filtered = conversations.filter((c) =>
    c.partner.name.toLowerCase().includes(search.toLowerCase())
  );
  const activeConvo = conversations.find((c) => c.partner.id === selectedId) || null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeConvo) return;
    const text = draft.trim();
    setDraft('');
    try {
      const { message } = await communityApi.sendMessage(activeConvo.partner.id, text);
      setConversations((prev) =>
        prev.map((c) =>
          c.partner.id === activeConvo.partner.id
            ? { ...c, messages: [...c.messages, message] }
            : c
        )
      );
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex h-[calc(100vh-5rem)] md:h-screen max-w-3xl mx-auto border-x border-kv-border/40 bg-kv-background">
      <div className="w-72 border-r border-kv-border/50 flex flex-col">
        <div className="p-4 border-b border-kv-border/50">
          <h1 className="text-base font-semibold text-kv-text mb-3">Messages</h1>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-kv-textMuted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search authors..."
              className="w-full bg-kv-surface border border-kv-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-kv-text focus:outline-none focus:border-kv-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoading ? (
            <p className="text-xs text-kv-textMuted text-center py-8">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-xs text-kv-textMuted text-center py-8 px-3">
              No other users registered yet. Create another account to start messaging.
            </p>
          ) : (
            filtered.map((c) => {
              const lastMsg = c.messages[c.messages.length - 1];
              return (
                <button
                  key={c.partner.id}
                  onClick={() => setSelectedId(c.partner.id)}
                  className={clsx(
                    'w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-colors',
                    selectedId === c.partner.id
                      ? 'bg-kv-primary/15 border border-kv-primary/30'
                      : 'hover:bg-kv-surfaceHover'
                  )}
                >
                  <div className="w-9 h-9 rounded-xl bg-kv-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {c.partner.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-semibold text-kv-text truncate">{c.partner.name}</p>
                      {c.partner.isVerified && <CheckCircle2 className="w-3 h-3 text-kv-primary flex-shrink-0" />}
                    </div>
                    <p className="text-[11px] text-kv-textMuted truncate">
                      {lastMsg ? lastMsg.text : c.partner.role}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {activeConvo ? (
          <>
            <div className="px-5 py-3.5 border-b border-kv-border/50 flex items-center gap-3 bg-kv-surface/40">
              <div className="w-8 h-8 rounded-xl bg-kv-primary flex items-center justify-center text-white text-xs font-bold">
                {activeConvo.partner.avatar}
              </div>
              <div>
                <p className="text-sm font-semibold text-kv-text">{activeConvo.partner.name}</p>
                <p className="text-[11px] text-kv-textMuted">{activeConvo.partner.role}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activeConvo.messages.length === 0 ? (
                <p className="text-xs text-kv-textMuted text-center py-12">
                  Start a conversation with {activeConvo.partner.name}.
                </p>
              ) : (
                activeConvo.messages.map((m) => (
                  <div
                    key={m.id}
                    className={clsx('flex flex-col max-w-[75%]', m.sender === 'me' ? 'ml-auto items-end' : 'items-start')}
                  >
                    <div
                      className={clsx(
                        'px-3.5 py-2 rounded-2xl text-xs sm:text-sm',
                        m.sender === 'me'
                          ? 'bg-kv-primary text-white rounded-br-sm'
                          : 'bg-kv-surface border border-kv-border text-kv-text rounded-bl-sm'
                      )}
                    >
                      {m.text}
                    </div>
                    <span className="text-[10px] text-kv-textMuted mt-1 font-mono">{m.time}</span>
                  </div>
                ))
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-kv-border/50 flex gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${activeConvo.partner.name}...`}
                className="flex-1 bg-kv-surface border border-kv-border rounded-xl px-3.5 py-2 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary"
              />
              <button type="submit" className="kv-btn-primary px-4 py-2 flex items-center gap-1.5 text-xs">
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-kv-textMuted">
            Select a conversation to start messaging.
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
