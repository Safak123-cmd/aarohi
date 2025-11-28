import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import { getRealtimeGossip } from '../services/geminiService';

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  isMe: boolean;
}

export const GossipRoom: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<{intensity: number}[]>(Array(10).fill({intensity: 50}));

  useEffect(() => {
    fetchNewGossip();
    const interval = setInterval(() => Math.random() > 0.6 && fetchNewGossip(), 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchNewGossip = async () => {
    const text = await getRealtimeGossip([]);
    setMessages(prev => [...prev.slice(-20), { id: Date.now().toString(), sender: `Stranger`, text, isMe: false }]);
    setData(prev => [...prev.slice(1), { intensity: Math.random() * 100 }]);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'You', text: input, isMe: true }]);
    setInput('');
    setData(prev => [...prev.slice(1), { intensity: 90 + Math.random() * 10 }]);
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto p-6 animate-fade-in">
      <div className="glass-card rounded-[2.5rem] p-6 flex flex-col h-full border border-white/50 relative overflow-hidden bg-white/60">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4 z-10">
          <h2 className="text-2xl font-bold text-slate-900 font-space">🤫 Gossip Room</h2>
          <div className="bg-rose-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">LIVE</div>
        </div>

        {/* Live Graph */}
        <div className="h-20 w-full mb-4 bg-white/40 rounded-2xl overflow-hidden relative border border-white/20">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="gossipGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <YAxis hide domain={[0, 100]} />
              <Area type="monotone" dataKey="intensity" stroke="#f43f5e" strokeWidth={2} fill="url(#gossipGradient)" isAnimationActive={true} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Chat */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide mb-4 z-10">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'} animate-fade-in`}>
              <span className="text-[10px] text-slate-500 mb-1 px-2 font-bold">{msg.sender}</span>
              <div className={`px-5 py-3 rounded-2xl text-sm shadow-sm max-w-[85%] font-medium ${
                msg.isMe 
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-tr-none shadow-md' 
                  : 'bg-white text-slate-900 border border-slate-100 rounded-tl-none shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2 z-10">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Spill the tea..."
            className="flex-1 glass-input rounded-full px-5 py-3 placeholder-slate-400 text-sm font-medium border-slate-200 bg-white/80"
          />
          <button onClick={handleSend} className="bg-slate-900 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold hover:scale-105 transition-all shadow-lg">
            ➤
          </button>
        </div>
      </div>
    </div>
  );
};