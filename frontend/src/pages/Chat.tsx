import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Send, Loader2, PlusCircle, Bot, User as UserIcon } from 'lucide-react';
import axios from 'axios';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  created_at: string;
}

export const Chat = () => {
  const [searchParams] = useSearchParams();
  const chatId = searchParams.get('id');
  const { session, user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatId) {
      fetchMessages(chatId);
    } else {
      setLoadingHistory(false);
    }
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async (id: string) => {
    setLoadingHistory(true);
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', id)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
    }
    setLoadingHistory(false);
  };

  const createNewChat = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('chats')
      .insert({ title: 'New Conversation', user_id: user.id })
      .select()
      .single();

    if (!error && data) {
      navigate(`/chat?id=${data.id}`);
      setMessages([]);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    let currentChatId = chatId;

    // If no chat exists, create one first
    if (!currentChatId) {
      if (!user) return;
      const { data, error } = await supabase
        .from('chats')
        .insert({ title: input.substring(0, 30) || 'New Conversation', user_id: user.id })
        .select()
        .single();
      
      if (!error && data) {
        currentChatId = data.id;
        navigate(`/chat?id=${data.id}`, { replace: true });
      } else {
        return;
      }
    }

    const userMessageContent = input.trim();
    setInput('');
    
    // Optimistic UI update
    const tempMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessageContent,
      created_at: new Date().toISOString(),
    };
    
    setMessages((prev) => [...prev, tempMessage]);
    setSending(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(
        `${apiUrl}/api/chat`,
        { chatId: currentChatId, message: userMessageContent },
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        }
      );

      // Add AI response to UI
      if (response.data) {
        setMessages((prev) => [...prev, response.data]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      // Fallback/error message could be added here
    } finally {
      setSending(false);
      // Refetch history to get real IDs and ensure consistency
      if (currentChatId) {
        fetchMessages(currentChatId);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-background relative">
      {/* Header */}
      <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card shrink-0 z-10 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">AI Chatbot</h2>
        <button
          onClick={createNewChat}
          className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-md transition-colors text-sm font-medium"
        >
          <PlusCircle className="w-4 h-4" />
          New Chat
        </button>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {loadingHistory ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col h-full items-center justify-center text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">How can I help you today?</h3>
            <p className="text-muted-foreground">
              Send a message to AskFlow AI to get started. I can answer questions, help you write, or just chat.
            </p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto w-full space-y-6 pb-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'model' && (
                  <div className="w-8 h-8 shrink-0 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-sm">
                    <Bot className="w-5 h-5" />
                  </div>
                )}
                
                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-3.5 shadow-sm text-[15px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-sm'
                      : 'bg-card border border-border text-foreground rounded-tl-sm'
                  }`}
                  style={{ whiteSpace: 'pre-wrap' }}
                >
                  {msg.content}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 shrink-0 bg-secondary rounded-full flex items-center justify-center text-secondary-foreground shadow-sm">
                    <UserIcon className="w-5 h-5" />
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="flex gap-4 justify-start">
                <div className="w-8 h-8 shrink-0 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border shrink-0">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
            placeholder="Type your message to AskFlow..."
            className="w-full pl-6 pr-14 py-4 bg-card border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-primary shadow-sm text-foreground transition-shadow disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="absolute right-2 p-2.5 bg-primary text-primary-foreground rounded-full hover:opacity-90 disabled:opacity-50 transition-all shadow-sm"
          >
            {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
          </button>
        </form>
        <p className="text-center text-xs text-muted-foreground mt-3">
          AskFlow AI can make mistakes. Consider verifying important information.
        </p>
      </div>
    </div>
  );
};
