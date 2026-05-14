import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useSocket } from '@context/SocketContext';
import { useChatHistory } from '@hooks/useChat';
import { useAuth } from '@context/AuthContext';
import Skeleton from '@components/ui/Skeleton';
import api from '@api/axios';

const AIChatbot = () => {
  const socket = useSocket();
  const { user } = useAuth();
  const { data: history, isLoading } = useChatHistory();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [aiMeta, setAiMeta] = useState({ mode: 'api', reason: null });
  const [notice, setNotice] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const audioInputRef = useRef(null);

  const sanitizeText = (text) => {
    if (typeof text !== 'string') return text;
    return text
      .replace(/^AI engine is running in offline fallback mode \(OpenAI call failed\)\.\s*/i, '')
      .replace(/^AI service is unavailable\.\s*/i, '')
      .trim();
  };

  const createClientId = () => {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  };

  useEffect(() => {
    if (!history) return;
    setMessages((prev) => {
      if (prev.length) return prev;
      return history.map((msg, i) => ({
        id: msg._id || null,
        clientId: msg._id || `history-${i}-${msg.createdAt || 'no-date'}`,
        type: msg.type,
        text: sanitizeText(msg.text),
        time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
    });
  }, [history]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!socket) return undefined;

    const handleAIResponse = (response) => {
      setMessages((prev) => [
        ...prev,
        {
          id: response.id || null,
          clientId: response.id || createClientId(),
          type: 'ai',
          text: sanitizeText(response.text),
          time: new Date(response.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      if (response?.meta?.mode) {
        setAiMeta(response.meta);
        if (response.meta.mode === 'api') setNotice(null);
      }
      if (response?.notice) setNotice(response.notice);
      setIsTyping(false);
    };

    const handleAITyping = () => {
      setIsTyping(true);
    };

    socket.on('ai_response', handleAIResponse);
    socket.on('ai_typing', handleAITyping);

    return () => {
      socket.off('ai_response', handleAIResponse);
      socket.off('ai_typing', handleAITyping);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleDisconnect = () => {
      setAiMeta({ mode: 'fallback', reason: 'socket_disconnected' });
    };

    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('disconnect', handleDisconnect);
    };
  }, [socket]);

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!input.trim() || !socket) return;

    const newMessage = {
      id: null,
      clientId: createClientId(),
      type: 'user',
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMessage]);
    socket.emit('user_message', { text: input, userId: user?.id || user?._id });
    setIsTyping(true);
    setInput('');
  };

  const handleSuggestionClick = (suggestion) => {
    if (!socket) return;
    const newMessage = {
      id: null,
      clientId: createClientId(),
      type: 'user',
      text: suggestion,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, newMessage]);
    socket.emit('user_message', { text: suggestion, userId: user?.id || user?._id });
    setIsTyping(true);
  };

  const handlePickAudio = () => {
    audioInputRef.current?.click();
  };

  const handleNewChat = async () => {
    if (!socket || !user) return;
    
    try {
      // Clear history on backend
      await api.delete('/chat/history');
      // Reset local state
      setMessages([]);
      setNotice(null);
      setInput('');
      setAiMeta({ mode: 'api', reason: null });
      
      // Focus input
      inputRef.current?.focus();
    } catch (err) {
      console.error('Failed to reset chat:', err);
      setNotice('Failed to start new chat. Please try again.');
    }
  };

  const handleAudioSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !socket) return;

    const form = new FormData();
    form.append('audio', file);

    try {
      setNotice('Transcribing audio…');
      const response = await api.post('/chat/transcribe', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const text = response?.data?.data?.text;
      if (typeof text === 'string' && text.trim()) {
        const newMessage = {
          id: null,
          clientId: createClientId(),
          type: 'user',
          text: text.trim(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, newMessage]);
        socket.emit('user_message', { text: text.trim(), userId: user?.id || user?._id });
        setIsTyping(true);
        setNotice(null);
      } else {
        setNotice('Transcription returned empty text.');
      }
    } catch (err) {
      const msg = err?.response?.message || err?.message || 'Transcription failed';
      setNotice(String(msg));
    }
  };

  const suggestions = [
    "I feel stressed today",
    "Help me relax",
    "I feel anxious",
    "Give me motivation",
    "Breathing exercises",
    "How can I improve my mood?"
  ];

  return (
    <div className="flex flex-col h-full gap-4 p-4 lg:gap-6 lg:p-6 overflow-hidden bg-slate-50/50">
      <header className="flex items-center justify-between bg-white/50 backdrop-blur-md rounded-[1.5rem] p-4 border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div
              className={cn(
                "w-2.5 h-2.5 rounded-full absolute -top-0.5 -right-0.5 border-2 border-white animate-pulse",
                socket?.connected ? (aiMeta?.mode === 'api' ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-rose-500'
              )}
              aria-hidden="true"
            />
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Icons.HiOutlineSparkles size={20} aria-hidden="true" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-display font-bold text-slate-900 leading-none">
                {socket?.connected ? (aiMeta?.mode === 'api' ? 'AI Assistant: Online' : 'AI Assistant: Limited') : 'AI Assistant: Offline'}
              </h1>
            </div>
            <p className="text-[10px] font-medium text-slate-400 mt-1">
              {aiMeta?.mode === 'api'
                ? 'Your wellness companion is ready to help'
                : 'Using basic responses while AI is unavailable'}
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-1 gap-4 lg:gap-6 min-h-0 overflow-hidden">
        <div className="flex-1 flex flex-col bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 min-w-0 overflow-hidden relative">
          <div className="flex items-center justify-between p-6 border-b border-slate-50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center text-white shadow-xl shadow-blue-600/20">
                <Icons.HiOutlineSparkles size={24} aria-hidden="true" />
              </div>
              <div>
            <h2 className="text-lg font-display font-[900] text-slate-900 tracking-tight">MindCare AI</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Your safe space for emotional wellness</p>
          </div>
        </div>
        <button
          onClick={handleNewChat}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all duration-300 font-display font-bold text-xs group"
        >
          <Icons.FiPlus className="group-hover:rotate-90 transition-transform duration-300" />
          New Chat
        </button>
      </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth custom-scrollbar">
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-20 w-3/4 rounded-2xl" />
                <Skeleton className="h-20 w-3/4 ml-auto rounded-2xl" />
                <Skeleton className="h-20 w-3/4 rounded-2xl" />
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {notice && (
                  <div
                    key="notice"
                    className="px-5 py-3 rounded-2xl bg-amber-50 border border-amber-100 text-[12px] font-semibold text-amber-800"
                  >
                    {notice}
                  </div>
                )}
                {messages.map((msg, idx) => (
                  <motion.div 
                    key={`${msg.clientId}-${idx}`}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className={cn(
                      "flex gap-4",
                      msg.type === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    {msg.type === 'ai' && (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 flex-shrink-0 mt-1">
                        <Icons.HiOutlineSparkles size={18} aria-hidden="true" />
                      </div>
                    )}
                    <div className={cn(
                      "max-w-[75%] space-y-2 group",
                      msg.type === 'user' ? "items-end" : "items-start"
                    )}>
                      <div className={cn(
                        "p-5 rounded-[2rem] text-[13px] leading-relaxed shadow-sm transition-all duration-300",
                        msg.type === 'user' 
                          ? "bg-blue-600 text-white border border-blue-500 rounded-tr-none hover:shadow-xl hover:shadow-blue-600/20" 
                          : "bg-white/70 backdrop-blur-md text-slate-700 border border-slate-100 rounded-tl-none hover:bg-white hover:border-blue-100"
                      )}>
                        {msg.text}
                      </div>
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest px-2">{msg.time}</span>
                    </div>
                  </motion.div>
                ))}
                {isTyping && (
                  <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <Icons.HiOutlineSparkles size={18} className="animate-spin" />
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </motion.div>
                )}
                <div key="end" ref={messagesEndRef} />
              </AnimatePresence>
            )}
          </div>

          <div className="p-8 bg-white border-t border-slate-50">
            <div className="flex flex-wrap gap-2 mb-6">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="px-4 py-2 rounded-xl bg-slate-50 text-[11px] font-bold text-slate-500 hover:bg-blue-50 hover:text-blue-600 border border-transparent hover:border-blue-100 transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="relative flex items-center gap-4">
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message here..."
                  className="w-full bg-slate-50 border-none rounded-2xl pl-6 pr-14 py-5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={handlePickAudio}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <Icons.FiPaperclip size={20} />
                </button>
              </div>
              <Button type="submit" disabled={!input.trim()} className="h-[60px] w-[60px] rounded-2xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-xl shadow-blue-600/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100">
                <Icons.FiSend size={24} />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot;
