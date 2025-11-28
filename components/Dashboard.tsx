import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { MoodEntry, UserDetails } from '../types';

interface DashboardProps {
  moodHistory: MoodEntry[];
  userDetails: UserDetails;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ moodHistory, userDetails, onLogout }) => {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto p-6 overflow-y-auto scrollbar-hide">
      <div className="mb-8">
        <h2 className="text-4xl font-black text-slate-900 mb-1 drop-shadow-sm font-space">
           Your Sanctuary 🌿
        </h2>
        <p className="text-slate-500 font-medium">Welcome back, {userDetails.name || 'Friend'}.</p>
      </div>

      {/* User Card */}
      <div className="glass-card p-8 rounded-[2rem] mb-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-white/60 bg-white/60">
        <div className="flex items-center gap-6">
           <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-4xl shadow-lg ring-4 ring-white">
              👤
           </div>
           <div>
              <h3 className="text-slate-900 font-bold text-2xl mb-1">{userDetails.name || 'Anonymous'}</h3>
              <p className="text-slate-500 text-sm mb-3 font-medium">{userDetails.email || 'No email set'}</p>
              <div className="flex gap-2 flex-wrap">
                 {userDetails.favColor && <span className="text-xs bg-white text-slate-700 font-bold px-3 py-1 rounded-full border border-slate-200">🎨 {userDetails.favColor}</span>}
                 {userDetails.hobby && <span className="text-xs bg-white text-slate-700 font-bold px-3 py-1 rounded-full border border-slate-200">🪁 {userDetails.hobby}</span>}
              </div>
           </div>
        </div>
      </div>

      {/* Weekly Mood Trend */}
      <div className="glass-card p-8 rounded-[2rem] mb-8 bg-white/60">
        <div className="flex justify-between items-end mb-6">
          <h3 className="text-slate-900 font-bold text-xl">Vibe Check Graph</h3>
          <span className="text-xs text-slate-400 uppercase tracking-widest font-bold">Last 7 Days</span>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={moodHistory}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="day" 
                tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} 
                axisLine={false} 
                tickLine={false} 
                dy={10}
              />
              <YAxis hide domain={[0, 10]} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', background: '#fff', color: '#0f172a', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                itemStyle={{ color: '#0f172a' }}
              />
              <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Self Care Menu */}
      <h3 className="text-slate-900 font-bold mb-4 text-xl px-2">Daily Rituals ✨</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <SelfCareCard icon="💧" title="Hydrate" desc="Drink water." />
        <SelfCareCard icon="🧘‍♀️" title="Breathe" desc="Inhale deep." />
        <SelfCareCard icon="😴" title="Sleep" desc="8 hours." />
        <SelfCareCard icon="🚶" title="Walk" desc="Touch grass." />
        <SelfCareCard icon="📓" title="Journal" desc="Write it out." />
        <SelfCareCard icon="🙆‍♀️" title="Stretch" desc="Relax shoulders." />
        <SelfCareCard icon="📵" title="Detox" desc="Screen off." />
        <SelfCareCard icon="🍏" title="Nourish" desc="Eat greens." />
      </div>

      <div className="mb-20 flex justify-center">
        <button 
          onClick={() => setShowLogoutConfirm(true)}
          className="glass-button text-red-500 border-red-200 hover:bg-red-50 px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all bg-white"
        >
          Logout
        </button>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-md p-6 animate-fade-in">
          <div className="glass-panel p-8 rounded-[2rem] max-w-sm w-full text-center border-white/50 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Leaving already?</h3>
            <p className="text-slate-500 mb-8 font-medium">We'll miss your vibe.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 glass-button py-3 rounded-xl text-slate-900 font-bold">Stay</button>
              <button onClick={onLogout} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-600">Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SelfCareCard = ({ icon, title, desc }: any) => (
  <div className="glass-button p-4 rounded-2xl flex flex-col items-center text-center group cursor-pointer bg-white/70 hover:bg-white">
    <span className="text-3xl mb-3 transform group-hover:scale-110 transition-transform">{icon}</span>
    <h4 className="font-bold text-slate-900 mb-1">{title}</h4>
    <p className="text-xs text-slate-500 font-medium">{desc}</p>
  </div>
);