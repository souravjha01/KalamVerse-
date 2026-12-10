import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, Search, CheckCircle2, Paperclip, BookOpen, MoreVertical, Sparkles, Phone, Video } from 'lucide-react';
import clsx from 'clsx';
import useAuthStore from '../store/useAuthStore';

const INITIAL_CONVERSATIONS = [
  {
    id: 'c1',
    user: {
      name: 'Nebula Press',
      role: 'Traditional Publisher',
      avatar: 'NP',
      isVerified: true,
      color: 'from-emerald-700 to-teal-950',
      isOnline: true,
    },
    unread: 1,
    lastMessage: 'We reviewed your sample chapter for Echoes of Syntax. We would love to discuss a publishing contract.',
    timestamp: '14m ago',
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Hello Sourav, thank you for submitting your synopsis through VerseConnect.',
        time: '10:30 AM',
      },
      {
        id: 'm2',
        sender: 'them',
        text: 'The cyberpunk worldbuilding and your philosophical approach to neural interfaces caught our editorial board’s full attention.',
        time: '10:32 AM',
      },
      {
        id: 'm3',
        sender: 'me',
        text: 'Thank you! The entire first act is ready for inspection. I aimed for a balance between visceral tech-noir and lyrical prose.',
        time: '10:45 AM',
      },
      {
        id: 'm4',
        sender: 'them',
        text: 'We reviewed your sample chapter for Echoes of Syntax. We would love to discuss a publishing contract.',
        time: '11:15 AM',
        hasAttachment: {
          title: 'Contract_Proposal_Terms_NebulaPress.pdf',
          size: '1.4 MB',
          type: 'contract',
        },
      },
    ],
  },
  {
    id: 'c2',
    user: {
      name: 'Celeste Noir',
      role: 'Dark Fantasy Poet',
      avatar: 'CN',
      isVerified: true,
      color: 'from-rose-800 to-stone-900',
      isOnline: false,
    },
    unread: 0,
    lastMessage: 'Would you be open to collaborating on a dual anthology of midnight verses?',
    timestamp: '2h ago',
    messages: [
      {
        id: 'm201',
        sender: 'them',
        text: 'Read your recent stanza on the feed. The cadence was sublime.',
        time: 'Yesterday',
      },
      {
        id: 'm202',
        sender: 'them',
        text: 'Would you be open to collaborating on a dual anthology of midnight verses?',
        time: '2h ago',
      },
    ],
  },
  {
    id: 'c3',
    user: {
      name: 'Crimson Ink Publishing',
      role: 'Hybrid Publisher',
      avatar: 'CI',
      isVerified: true,
      color: 'from-red-900 to-black',
      isOnline: true,
    },
    unread: 0,
    lastMessage: 'Our 2027 Fall catalog is accepting dark speculative novellas.',
    timestamp: '1d ago',
    messages: [
      {
        id: 'm301',
        sender: 'them',
        text: 'Our 2027 Fall catalog is accepting dark speculative novellas. Feel free to send over a query pitch.',
        time: '1d ago',
      },
    ],
  },
  {
    id: 'c4',
    user: {
      name: 'Lyra Voss',
      role: 'Experimental Poet',
      avatar: 'LV',
      isVerified: true,
      color: 'from-sky-600 to-blue-900',
      isOnline: false,
    },
    unread: 0,
    lastMessage: 'Loved the metaphor about glass interfaces!',
    timestamp: '3d ago',
    messages: [
      {
        id: 'm401',
        sender: 'them',
        text: 'Loved the metaphor about glass interfaces! It inspired my newest sonnet.',
        time: '3d ago',
      },
    ],
  },
];

const Messages = () => {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState('c1');
  const [inputMessage, setInputMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const activeConv = conversations.find((c) => c.id === activeId) || conversations[0];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: inputMessage.trim(),
      time: 'Just now',
    };

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === activeId) {
          return {
            ...conv,
            messages: [...conv.messages, newMessage],
            lastMessage: inputMessage.trim(),
            timestamp: 'Just now',
          };
        }
        return conv;
      })
    );

    setInputMessage('');
  };

  const filteredConversations = conversations.filter((c) =>
    c.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-65px)] md:min-h-screen bg-kv-background transition-colors">
      {/* ── Top Header ── */}
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-md border-b border-kv-border/50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-kv-primary" />
          <h1 className="text-xl font-serif font-bold text-kv-text">Literary Inquiries & DMs</h1>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-kv-primary/10 text-kv-primary border border-kv-primary/20">
          Encrypted Literary Network
        </span>
      </header>

      {/* ── Main Chat Interface ── */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr] overflow-hidden">
        {/* Conversations List */}
        <div className="border-r border-kv-border/50 flex flex-col h-full bg-kv-surface/40">
          <div className="p-3 border-b border-kv-border/40">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-kv-textMuted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search publishers & authors..."
                className="w-full bg-kv-background border border-kv-border/60 rounded-xl pl-9 pr-3 py-2 text-xs text-kv-text placeholder-kv-textMuted focus:outline-none focus:border-kv-primary"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-kv-border/20 scrollbar-none">
            {filteredConversations.map((conv) => {
              const isActive = conv.id === activeId;
              return (
                <button
                  key={conv.id}
                  onClick={() => {
                    setActiveId(conv.id);
                    // Clear unread
                    setConversations((prev) =>
                      prev.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c))
                    );
                  }}
                  className={clsx(
                    'w-full text-left p-3.5 flex items-start gap-3 transition-colors',
                    isActive ? 'bg-kv-surfaceHover border-l-2 border-kv-primary' : 'hover:bg-kv-surfaceHover/50'
                  )}
                >
                  {/* Avatar with status */}
                  <div className="relative flex-shrink-0">
                    <div
                      className={clsx(
                        'w-10 h-10 rounded-full bg-gradient-to-tr flex items-center justify-center text-white font-bold text-xs shadow-md',
                        conv.user.color
                      )}
                    >
                      {conv.user.avatar}
                    </div>
                    {conv.user.isOnline && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-kv-surface" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="font-semibold text-kv-text text-sm truncate">{conv.user.name}</span>
                        {conv.user.isVerified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-kv-primary flex-shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] text-kv-textMuted flex-shrink-0">{conv.timestamp}</span>
                    </div>

                    <p className="text-[11px] text-kv-textMuted font-medium truncate mb-1">{conv.user.role}</p>

                    <p className="text-xs text-kv-textMuted/80 truncate leading-snug">{conv.lastMessage}</p>
                  </div>

                  {conv.unread > 0 && (
                    <span className="w-4 h-4 rounded-full bg-kv-primary text-white text-[10px] font-bold flex items-center justify-center">
                      {conv.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Thread */}
        <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-65px)] bg-kv-background/60">
          {/* Active Header */}
          <div className="px-6 py-3.5 border-b border-kv-border/50 bg-kv-surface/60 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={clsx(
                  'w-9 h-9 rounded-full bg-gradient-to-tr flex items-center justify-center text-white font-bold text-xs shadow-sm',
                  activeConv.user.color
                )}
              >
                {activeConv.user.avatar}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-semibold text-kv-text text-sm">{activeConv.user.name}</h3>
                  {activeConv.user.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-kv-primary" />}
                </div>
                <p className="text-[11px] text-kv-textMuted">{activeConv.user.role} · {activeConv.user.isOnline ? 'Online now' : 'Offline'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-kv-textMuted">
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-kv-surface border border-kv-border text-kv-primary">
                <Sparkles className="w-3 h-3" /> Manuscript Deal Room
              </span>
              <button className="p-2 rounded-lg hover:bg-kv-surfaceHover hover:text-kv-text transition-colors">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Bubble View */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="text-center py-2">
              <span className="text-[11px] text-kv-textMuted font-mono px-3 py-1 rounded-full bg-kv-surface border border-kv-border/40">
                Direct Communication Established
              </span>
            </div>

            {activeConv.messages.map((msg) => {
              const isMe = msg.sender === 'me';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={clsx('flex flex-col', isMe ? 'items-end' : 'items-start')}
                >
                  <div
                    className={clsx(
                      'max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm',
                      isMe
                        ? 'bg-kv-primary text-white rounded-br-none shadow-[0_2px_12px_rgba(99,102,241,0.2)]'
                        : 'bg-kv-surface border border-kv-border text-kv-text rounded-bl-none'
                    )}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {/* Attachment preview if present */}
                    {msg.hasAttachment && (
                      <div className="mt-3 p-3 rounded-xl bg-black/20 border border-white/10 flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-amber-300 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate text-white">{msg.hasAttachment.title}</p>
                          <p className="text-[10px] text-white/70">{msg.hasAttachment.size} · Official Proposal Document</p>
                        </div>
                        <button className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-colors">
                          Review
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-kv-textMuted mt-1 px-1">{msg.time}</span>
                </motion.div>
              );
            })}
          </div>

          {/* Message Input Box */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-kv-border/50 bg-kv-surface/40">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="p-2.5 rounded-xl text-kv-textMuted hover:text-kv-text hover:bg-kv-surface transition-colors border border-kv-border"
                title="Attach Manuscript or Query PDF"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={`Message ${activeConv.user.name}...`}
                className="flex-1 bg-kv-background border border-kv-border rounded-xl px-4 py-2.5 text-sm text-kv-text placeholder-kv-textMuted focus:outline-none focus:border-kv-primary transition-all"
              />

              <button
                type="submit"
                disabled={!inputMessage.trim()}
                className="p-2.5 rounded-xl bg-kv-primary hover:bg-kv-primaryHover text-white disabled:opacity-40 transition-all shadow-[0_0_12px_rgba(99,102,241,0.3)]"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Messages;
