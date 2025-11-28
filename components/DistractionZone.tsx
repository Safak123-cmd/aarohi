import React, { useState, useEffect } from 'react';
import { UserDetails, MoodType } from '../types';
import { getMeditationGuide, getFreshJokeOrMeme } from '../services/geminiService';

interface DistractionZoneProps {
  currentMood?: MoodType;
  userDetails?: UserDetails;
}

const ONLINE_OPPONENTS = [
  { name: 'Luna_Sky 🌙', avatar: '🦊' },
  { name: 'VibeCheck ⚡', avatar: '🐯' },
  { name: 'StarGazer 🌟', avatar: '🐼' },
  { name: 'Ocean 🌊', avatar: '🐙' },
];

const CELEB_QUOTES = [
  { text: "No matter what people tell you, words and ideas can change the world.", author: "Robin Williams", type: "deep" },
  { text: "Love yourself first and everything else falls into line.", author: "Lucille Ball", type: "love" },
  { text: "You can't stop the waves, but you can learn to surf.", author: "Jon Kabat-Zinn", type: "zen" },
];

export const DistractionZone: React.FC<DistractionZoneProps> = ({ currentMood, userDetails }) => {
  const [activeTab, setActiveTab] = useState<'play' | 'laugh' | 'zen' | 'inspire'>('play');
  const [activeGame, setActiveGame] = useState<'tictactoe' | 'bubble' | 'flower' | 'whack'>('tictactoe');
  const [usersOnline] = useState(1200 + Math.floor(Math.random() * 500)); 

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto p-4 md:p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
           <h2 className="text-3xl font-black text-slate-900 drop-shadow-sm font-space">Vibe Station ⚡</h2>
           <p className="text-slate-500 text-sm font-medium">Distract yourself. Feel better.</p>
        </div>
        <div className="glass-button px-4 py-2 rounded-full text-xs font-bold text-emerald-600 flex items-center gap-2 bg-white/80">
           <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
           {usersOnline} Online
        </div>
      </div>
      
      {/* Tabs */}
      <div className="glass-panel p-2 rounded-2xl mb-6 flex gap-2 overflow-x-auto scrollbar-hide bg-white/40">
        {['play', 'laugh', 'zen', 'inspire'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-3 px-6 rounded-xl font-bold transition-all capitalize text-sm whitespace-nowrap ${
              activeTab === tab ? 'bg-white text-slate-900 shadow-md scale-105' : 'text-slate-500 hover:bg-white/40 hover:text-slate-900'
            }`}
          >
            {tab === 'play' ? '🎮 Play' : tab === 'laugh' ? '😂 Laugh' : tab === 'zen' ? '🧘‍♀️ Zen' : '✨ Inspire'}
          </button>
        ))}
      </div>

      <div className="flex-1 glass-card rounded-[2rem] p-6 overflow-hidden relative border border-white/50 bg-white/60">
        {activeTab === 'play' && (
          <div className="h-full flex flex-col overflow-y-auto scrollbar-hide">
             <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <GameTab active={activeGame === 'tictactoe'} onClick={() => setActiveGame('tictactoe')} label="Tic-Tac-Toe" icon="❌" />
                <GameTab active={activeGame === 'bubble'} onClick={() => setActiveGame('bubble')} label="Pop It" icon="🫧" />
                <GameTab active={activeGame === 'flower'} onClick={() => setActiveGame('flower')} label="Bloom" icon="🌸" />
                <GameTab active={activeGame === 'whack'} onClick={() => setActiveGame('whack')} label="Whack" icon="🔨" />
             </div>
            
            <div className="flex-1 bg-white/40 rounded-[2rem] p-4 md:p-8 flex items-center justify-center border border-white/50 relative overflow-hidden shadow-inner">
              {activeGame === 'tictactoe' && <OnlineTicTacToe />}
              {activeGame === 'bubble' && <BubblePop />}
              {activeGame === 'flower' && <FindFlowerGame />}
              {activeGame === 'whack' && <WhackAEmo />}
            </div>
          </div>
        )}
        {activeTab === 'laugh' && <JokeGenerator />}
        {activeTab === 'zen' && <BreathingExercise currentMood={currentMood} userDetails={userDetails} />}
        {activeTab === 'inspire' && <InspireFeed />}
      </div>
    </div>
  );
};

const GameTab = ({ active, onClick, label, icon }: any) => (
  <button 
    onClick={onClick}
    className={`py-4 rounded-2xl font-bold text-sm transition-all flex flex-col items-center gap-2 ${
      active ? 'bg-white text-slate-900 border border-slate-100 shadow-md' : 'bg-white/20 text-slate-500 hover:bg-white/40 hover:text-slate-900'
    }`}
  >
    <span className="text-2xl">{icon}</span>
    {label}
  </button>
);

// --- Sub Components ---

const WhackAEmo = () => {
  const [score, setScore] = useState(0);
  const [activeHole, setActiveHole] = useState<number | null>(null);
  const [gameActive, setGameActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    let interval: any, timer: any;
    if (gameActive) {
      interval = setInterval(() => {
        setActiveHole(Math.floor(Math.random() * 9));
        setTimeout(() => setActiveHole(null), 800);
      }, 1000);
      timer = setInterval(() => setTimeLeft(prev => prev > 0 ? prev - 1 : 0), 1000);
    }
    if (timeLeft === 0) setGameActive(false);
    return () => { clearInterval(interval); clearInterval(timer); };
  }, [gameActive, timeLeft]);

  const startGame = () => { setScore(0); setTimeLeft(30); setGameActive(true); };

  return (
    <div className="flex flex-col items-center w-full max-w-sm text-slate-900">
      <div className="flex justify-between w-full mb-6 font-bold px-4">
        <span>Score: {score}</span>
        <span>Time: {timeLeft}s</span>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6 w-full">
        {Array(9).fill(null).map((_, i) => (
          <button
            key={i}
            onClick={() => activeHole === i && setScore(s => s + 1)}
            className={`aspect-square rounded-2xl bg-white/40 shadow-sm flex items-center justify-center text-4xl transition-all border border-white/50 ${activeHole === i ? 'cursor-pointer scale-105 bg-white' : ''}`}
          >
            {activeHole === i ? '🤡' : ''}
          </button>
        ))}
      </div>
      {!gameActive && (
        <button onClick={startGame} className="bg-slate-900 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-all">
          {timeLeft === 30 ? 'Start Game' : 'Play Again'}
        </button>
      )}
    </div>
  );
};

const InspireFeed = () => {
  const [quote, setQuote] = useState(CELEB_QUOTES[0]);
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="text-6xl mb-6 animate-pulse">🌟</div>
      <div className="glass-panel p-8 rounded-[2rem] mb-8 w-full max-w-lg bg-white/60 border-white/60">
        <p className="text-2xl font-light text-slate-900 italic mb-4">"{quote.text}"</p>
        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">— {quote.author}</p>
      </div>
      <button 
        onClick={() => setQuote(CELEB_QUOTES[Math.floor(Math.random() * CELEB_QUOTES.length)])}
        className="glass-button px-8 py-3 rounded-full text-slate-900 font-bold bg-white"
      >
        Inspire Me Again
      </button>
    </div>
  );
};

const FindFlowerGame = () => {
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [bubbles, setBubbles] = useState<any[]>([]);
  
  const init = () => {
    const b = Array(6).fill(null).map((_, i) => ({ id: i, hasFlower: false, popped: false }));
    b[Math.floor(Math.random() * 6)].hasFlower = true;
    setBubbles(b);
    setGameState('playing');
  };
  
  useEffect(init, []);

  const pop = (i: number) => {
    if (gameState !== 'playing' || bubbles[i].popped) return;
    const newB = [...bubbles];
    newB[i].popped = true;
    setBubbles(newB);
    if (newB[i].hasFlower) setGameState('won');
  };

  return (
    <div className="text-center">
      <h3 className="text-2xl font-bold text-slate-900 mb-8">{gameState === 'won' ? 'Found it! 🎉' : 'Find the Flower 🌸'}</h3>
      <div className="grid grid-cols-3 gap-6 mb-8">
        {bubbles.map((b, i) => (
          <button key={i} onClick={() => pop(i)} className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl transition-all ${b.popped ? 'bg-white/20 scale-90' : 'bg-gradient-to-br from-indigo-200 to-purple-200 hover:scale-105 shadow-md'}`}>
            {b.popped ? (b.hasFlower ? '🌸' : '💨') : '🫧'}
          </button>
        ))}
      </div>
      {gameState !== 'playing' && <button onClick={init} className="bg-slate-900 text-white px-6 py-2 rounded-full font-bold">Again</button>}
    </div>
  );
};

const OnlineTicTacToe = () => {
  return (
    <div className="text-center text-slate-900">
      <div className="text-6xl mb-4">🌍</div>
      <h3 className="font-bold text-xl mb-2">Multiplayer Sim</h3>
      <p className="opacity-60 mb-6 font-medium">Connect with randoms.</p>
      <button className="bg-slate-900 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-all">Find Match</button>
    </div>
  );
};

const BubblePop = () => {
  const [bubbles, setBubbles] = useState(Array(20).fill(false));
  return (
    <div className="grid grid-cols-5 gap-4">
      {bubbles.map((p, i) => (
        <button key={i} onClick={() => { const n = [...bubbles]; n[i] = !n[i]; setBubbles(n); }} className={`w-12 h-12 rounded-full border-2 border-slate-300 transition-all ${p ? 'bg-transparent scale-90 opacity-50' : 'bg-gradient-to-br from-pink-200 to-purple-200 shadow-sm'}`} />
      ))}
    </div>
  );
};

const BreathingExercise = ({ currentMood, userDetails }: any) => {
  const [guide, setGuide] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="w-64 h-64 rounded-full border-4 border-white/50 flex items-center justify-center relative mb-8 animate-[pulse_4s_ease-in-out_infinite]">
         <div className="absolute inset-0 bg-white/40 rounded-full blur-xl animate-[pulse_4s_ease-in-out_infinite_reverse]"></div>
         <span className="text-2xl font-light text-slate-900 z-10">Breathe</span>
      </div>
      <button 
        onClick={async () => setGuide(await getMeditationGuide(currentMood, userDetails))} 
        className="glass-button px-6 py-3 rounded-full text-slate-900 font-bold bg-white"
      >
        Get AI Guide
      </button>
      {guide && <p className="mt-6 text-slate-700 font-medium max-w-md animate-fade-in">{guide}</p>}
    </div>
  );
};

const JokeGenerator = () => {
  const [text, setText] = useState("Tap for a joke!");
  return (
    <div className="text-center p-8">
       <div className="glass-panel p-8 rounded-[2rem] mb-8 min-h-[150px] flex items-center justify-center bg-white/70">
         <p className="text-xl text-slate-900 font-medium">{text}</p>
       </div>
       <button onClick={async () => setText(await getFreshJokeOrMeme([]))} className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-4 rounded-full font-bold shadow-lg hover:scale-105 transition-all">Generate Funny</button>
    </div>
  );
};