
import React, { useState, useRef, useEffect } from 'react';
import { generateImage } from '../services/geminiService';

const TRACKS = [
  { title: "Lofi Rain", url: "https://assets.mixkit.co/music/preview/mixkit-driving-ambience-200.mp3", mood: "Chill", artist: "Rainy Vibes" },
  { title: "Summer Breeze", url: "https://assets.mixkit.co/music/preview/mixkit-valley-sunset-127.mp3", mood: "Relaxed", artist: "Sunsets" },
  { title: "Deep Focus", url: "https://assets.mixkit.co/music/preview/mixkit-dreaming-big-31.mp3", mood: "Zen", artist: "Mindset" },
  { title: "Gaming Mode", url: "https://assets.mixkit.co/music/preview/mixkit-cbpd-400.mp3", mood: "Hype", artist: "Level Up" },
  { title: "Night Walk", url: "https://assets.mixkit.co/music/preview/mixkit-night-sky-with-stars-time-lapse-1613.mp3", mood: "Sleep", artist: "Starlight" },
  { title: "Morning Coffee", url: "https://assets.mixkit.co/music/preview/mixkit-piano-horror-653.mp3", mood: "Happy", artist: "Acoustic" },
];

export const CreativeStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'music' | 'art' | 'mandala'>('music');

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto p-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-black text-slate-900 font-space">Creative Studio 🎨</h2>
      </div>

      <div className="glass-panel p-2 rounded-2xl mb-6 flex gap-2 justify-center w-full max-w-md mx-auto bg-white/40">
         {['music', 'art', 'mandala'].map((tab) => (
           <button 
             key={tab}
             onClick={() => setActiveTab(tab as any)}
             className={`flex-1 py-2 rounded-xl font-bold transition-all capitalize text-sm ${
               activeTab === tab ? 'bg-white text-slate-900 shadow-md scale-105' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
             }`}
           >
             {tab === 'music' ? '🎧 Music' : tab === 'art' ? '🖌️ AI Art' : '🏵️ Mandala'}
           </button>
         ))}
      </div>

      <div className="flex-1 glass-card rounded-[2.5rem] p-6 md:p-8 overflow-hidden border border-white/50 relative flex flex-col bg-white/60">
        {activeTab === 'music' && <MusicPlayer />}
        {activeTab === 'art' && <ArtGenerator />}
        {activeTab === 'mandala' && <MandalaMaker />}
      </div>
    </div>
  );
};

const MusicPlayer = () => {
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  
  const filteredTracks = TRACKS.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.mood.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <input 
          type="text" 
          placeholder="Search vibes..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="glass-input w-full rounded-xl px-4 py-2 text-sm bg-white/50"
        />
      </div>
      <div className="w-full space-y-3 overflow-y-auto pr-2 scrollbar-hide flex-1">
        {filteredTracks.map((track, i) => (
          <div key={i} className={`p-4 rounded-2xl flex items-center justify-between transition-all group ${currentTrack === track.url ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-100' : 'bg-white/40 hover:bg-white border border-white/20'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${currentTrack === track.url ? 'bg-indigo-100 text-indigo-600 animate-spin-slow' : 'bg-white text-slate-400'}`}>
                {currentTrack === track.url ? '🎵' : '💿'}
              </div>
              <div>
                <h4 className="font-bold text-base text-slate-900">{track.title}</h4>
                <div className="flex items-center gap-2">
                  <p className={`text-xs ${currentTrack === track.url ? 'text-slate-500' : 'text-slate-400'}`}>{track.artist}</p>
                  <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-bold uppercase">{track.mood}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setCurrentTrack(currentTrack === track.url ? null : track.url)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${currentTrack === track.url ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
            >
              {currentTrack === track.url ? '⏸' : '▶'}
            </button>
          </div>
        ))}
        {filteredTracks.length === 0 && <p className="text-center text-slate-400 mt-10">No vibes found.</p>}
      </div>
      {currentTrack && <audio src={currentTrack} autoPlay loop className="hidden" />}
    </div>
  );
};

const ArtGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      setImage(await generateImage(prompt));
    } catch (e) { alert("Error generating art. Try again."); }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full items-center text-center">
      <h3 className="text-2xl font-bold text-slate-900 mb-2">AI Dream Canvas</h3>
      <p className="text-slate-500 text-sm mb-6">Describe whatever is in your mind.</p>
      
      <div className="w-full flex gap-2 mb-6">
        <input 
          type="text" 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A cyberpunk cat in neon rain..."
          className="flex-1 glass-input rounded-2xl px-5 py-3 text-sm placeholder-slate-400 font-medium bg-white/70"
        />
        <button onClick={handleGenerate} disabled={loading} className="bg-slate-900 text-white px-6 rounded-2xl font-bold hover:shadow-lg transition-all hover:scale-105 disabled:opacity-50">
          {loading ? '...' : 'Create'}
        </button>
      </div>
      <div className="w-full flex-1 bg-white/30 rounded-3xl flex items-center justify-center border border-white/40 overflow-hidden relative shadow-inner min-h-[300px]">
        {loading ? (
          <div className="flex flex-col items-center">
             <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-4"></div>
             <div className="text-slate-500 animate-pulse font-bold">Painting your dream...</div>
          </div>
        ) : image ? (
          <img src={image} className="w-full h-full object-contain animate-fade-in" alt="AI Art" />
        ) : (
          <div className="text-center opacity-30">
             <span className="text-6xl block mb-2">🎨</span>
             <span className="font-bold">Your canvas is empty</span>
          </div>
        )}
      </div>
    </div>
  );
};

const MandalaMaker = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [color, setColor] = useState('#0f172a');
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [segments, setSegments] = useState(12);

  // Initialize and handle resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
          canvas.width = container.offsetWidth;
          canvas.height = container.offsetHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
      }
    };
    
    // Initial setup with a small delay to ensure container is rendered
    setTimeout(handleResize, 100);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCoordinates = (e: any) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: any) => {
    setIsDrawing(true);
    setLastPos(getCoordinates(e));
  };

  const draw = (e: any) => {
    if (!isDrawing || !canvasRef.current) return;
    e.preventDefault(); // Prevent scrolling on touch devices
    
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const currentPos = getCoordinates(e);
    const { width, height } = canvasRef.current;
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    const angle = (Math.PI * 2) / segments;

    for (let i = 0; i < segments; i++) {
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(i * angle);
      
      // Draw stroke
      ctx.beginPath();
      ctx.moveTo(lastPos.x - centerX, lastPos.y - centerY);
      ctx.lineTo(currentPos.x - centerX, currentPos.y - centerY);
      ctx.stroke();

      // Draw mirrored stroke (kaleidoscope effect)
      ctx.scale(1, -1);
      ctx.beginPath();
      ctx.moveTo(lastPos.x - centerX, lastPos.y - centerY);
      ctx.lineTo(currentPos.x - centerX, currentPos.y - centerY);
      ctx.stroke();

      ctx.restore();
    }
    setLastPos(currentPos);
  };

  const stopDrawing = () => setIsDrawing(false);

  const clear = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
       <div className="flex flex-wrap gap-4 justify-between items-center mb-4 px-1">
          <div className="flex gap-2 items-center overflow-x-auto scrollbar-hide py-2 px-1">
            {['#0f172a', '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'].map(c => (
              <button 
                key={c} 
                onClick={() => setColor(c)} 
                className={`w-8 h-8 rounded-full border-2 border-white shadow-sm transition-transform ${color === c ? 'scale-110 ring-2 ring-slate-400' : ''}`} 
                style={{ backgroundColor: c }} 
              />
            ))}
          </div>
          <div className="flex items-center gap-4">
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Complexity</span>
                <input 
                  type="range" 
                  min="4" max="24" step="2" 
                  value={segments} 
                  onChange={(e) => setSegments(parseInt(e.target.value))}
                  className="w-24 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                />
             </div>
             <button onClick={clear} className="text-xs bg-white border border-slate-200 text-slate-900 px-4 py-2 rounded-full font-bold hover:bg-slate-50 shadow-sm transition-colors">
               Clear
             </button>
          </div>
       </div>
       <div 
         ref={containerRef} 
         className="flex-1 bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-inner relative touch-none cursor-crosshair"
       >
         <canvas 
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="w-full h-full block"
         />
       </div>
       <p className="text-center text-[10px] text-slate-400 mt-3 font-bold uppercase tracking-widest">Draw to create • Relax</p>
    </div>
  );
};
