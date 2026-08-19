import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { MessageSquarePlus, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const { user } = useAuth();
  const [totalChats, setTotalChats] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      const { count, error } = await supabase
        .from('chats')
        .select('*', { count: 'exact', head: true });
        
      if (!error && count !== null) {
        setTotalChats(count);
      }
      setLoading(false);
    };

    fetchStats();
  }, [user]);

  const handleNewChat = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('chats')
      .insert({ title: 'New Conversation', user_id: user.id })
      .select()
      .single();

    if (!error && data) {
      navigate(`/chat?id=${data.id}`);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto w-full">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'User'}!
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          What would you like to explore today?
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1 */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-primary/10 text-primary rounded-lg">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Total Conversations</h3>
              <p className="text-muted-foreground text-sm">Chats you've had with AskFlow AI</p>
            </div>
          </div>
          <div className="text-4xl font-bold text-foreground mt-4">
            {loading ? '-' : totalChats}
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-gradient-to-br from-primary to-blue-600 rounded-xl p-6 shadow-md text-primary-foreground flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <MessageSquarePlus className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Start New Chat</h3>
              <p className="text-primary-foreground/80 text-sm">Begin a new AI conversation</p>
            </div>
          </div>
          <button
            onClick={handleNewChat}
            className="mt-4 w-full bg-white text-primary font-medium py-3 rounded-lg hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <MessageSquarePlus className="w-5 h-5" />
            Start Chat
          </button>
        </div>
      </div>
    </div>
  );
};
