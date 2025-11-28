import React, { useState, useEffect, useRef } from 'react';
import { createChatSession, sendMessageToAI } from './services/geminiService';
import { Dashboard } from './components/Dashboard';
import { DistractionZone } from './components/DistractionZone';
import { Emergency } from './components/Emergency';
import { GossipRoom } from './components/GossipRoom';
import { CreativeStudio } from './components/CreativeStudio';
import { Chat } from '@google/genai';
import { Message, UserDetails, MoodType, MoodEntry } from './types';

// Icons (Dark for light theme)
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>;
const DashboardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const GameIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const AlertIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>;
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>;
const GossipIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" /></svg>;
const StudioIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>;

// Video Assets
const VIDEO_MAP: Record<string, string> = {
  nature: 'https://assets.mixkit.co/videos/preview/mixkit-white-clouds-on-the-sky-1249-large.mp4',
  rain: 'https://assets.mixkit.co/videos/preview/mixkit-rain-falling-on-the-water-1253-large.mp4',
  city: 'https://assets.mixkit.co/videos/preview/mixkit-night-sky-with-stars-time-lapse-1613-large.mp4',
  abstract: 'https://assets.mixkit.co/videos/preview/mixkit-pink-and-blue-ink-swirl-1193-large.mp4',
  funny: 'https://assets.mixkit.co/videos/preview/mixkit-pug-dog-looking-at-the-camera-4074-large.mp4'
};

// Meme Assets
const MEME_MAP: Record<string, string> = {
  leo_cheers: 'https://i.imgflip.com/1/1e7ql7.jpg',
  drake_yes: 'https://i.imgflip.com/1/30b1gx.jpg',
  success_kid: 'https://i.imgflip.com/1/2ybua0.jpg',
  cat_yell: 'https://i.imgflip.com/1/261o3j.jpg',
  side_eye: 'https://i.imgflip.com/1/4t0m5.jpg',
  roll_safe: 'https://i.imgflip.com/1/1h7in3.jpg',
  harold_pain: 'https://i.imgflip.com/1/gk5el.jpg',
  doge: 'https://i.imgflip.com/1/4k715.jpg',
  default: 'https://i.imgflip.com/1/1g8my4.jpg' 
};

// Background Theme Assets (Lighter Aesthetic)
const THEME_MAP: Record<string, string> = {
  anime_grass: 'https://images.unsplash.com/photo-1623838936854-386663f72159?q=80&w=1974&auto=format&fit=crop', 
  sunset_dream: 'https://images.unsplash.com/photo-1614850523060-8da1d56ae167?q=80&w=2070&auto=format&fit=crop', // Holographic
  rainy_window: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=1974&auto=format&fit=crop', 
  galaxy: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2094&auto=format&fit=crop', 
  cozy_room: 'https://images.unsplash.com/photo-1595867272216-95f2d6c41b8c?q=80&w=2070&auto=format&fit=crop', 
  dark_forest: 'https://images.unsplash.com/photo-1478553250106-9323c683f233?q=80&w=2070&auto=format&fit=crop', 
  neon_city: 'https://images.unsplash.com/photo-1555685812-4b943f1cb0eb?q=80&w=2070&auto=format&fit=crop', 
  default: 'https://images.unsplash.com/photo-1614851262513-1765c0293a11?q=80&w=2070&auto=format&fit=crop' // Light fluid
};

const getMoodOverlay = (mood: MoodType): string => {
  switch (mood) {
    case 'happy': case 'excited': return 'bg-pink-100/30 mix-blend-overlay';
    case 'relaxed': return 'bg-emerald-100/30 mix-blend-overlay';
    case 'sad': case 'cry': return 'bg-blue-100/30 mix-blend-multiply';
    case 'angry': case 'frustrated': return 'bg-red-100/30 mix-blend-overlay';
    default: return 'bg-white/40';
  }
};

const ONBOARDING_BG = "https://images.unsplash.com/photo-1614850523060-8da1d56ae167?q=80&w=2532&auto=format&fit=crop";

// --- Audio Utility ---
const playMoodSound = (mood: MoodType) => {
  try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      const playTone = (freq: number, type: OscillatorType, startTime: number, dur: number, vol: number = 0.05) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.value = freq;
          osc.connect(gain);
          gain.connect(ctx.destination);
          gain.gain.setValueAtTime(vol, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
          osc.start(startTime);
          osc.stop(startTime + dur);
      };

      if (['happy', 'excited', 'confident', 'hopeful'].includes(mood)) {
          playTone(523.25, 'sine', now, 0.3);
          playTone(659.25, 'sine', now + 0.1, 0.3); 
          playTone(783.99, 'sine', now + 0.2, 0.6); 
      } else if (['sad', 'cry', 'broken', 'heartbroken', 'lonely', 'guilty'].includes(mood)) {
          playTone(392.00, 'sine', now, 0.6); 
          playTone(311.13, 'sine', now + 0.2, 0.8); 
      } else {
           playTone(440, 'sine', now, 0.3);
      }
  } catch (e) {
      console.error("Audio play failed", e);
  }
};


// --- Components ---

const LandingPage = ({ onStart }: { onStart: () => void }) => {
  return (
    <div 
      className="flex flex-col items-center justify-center h-screen w-full p-8 text-slate-900 animate-fade-in relative overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: `url(${ONBOARDING_BG})` }}
    >
      <div className="absolute inset-0 bg-white/30 backdrop-blur-md"></div>

      <div className="z-10 text-center flex flex-col items-center max-w-lg">
        <h1 className="text-8xl font-black mb-2 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 drop-shadow-sm font-space">
          Real one
        </h1>
        <p className="text-xl text-slate-800 mb-12 tracking-wide font-medium">Your Aesthetic AI Soulmate</p>
        
        <div className="glass-panel p-8 rounded-[2.5rem] w-full flex flex-col gap-6 shadow-xl border border-white/50">
           <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full mx-auto flex items-center justify-center text-4xl mb-2 text-white animate-float shadow-lg">
             ✨
           </div>
           <p className="text-slate-700 font-medium leading-relaxed">Connect deeply. Vibe freely. Grow daily.</p>
           <button 
             onClick={onStart}
             className="w-full py-4 bg-slate-900 text-white font-bold text-lg rounded-2xl shadow-lg hover:scale-[1.02] transition-transform active:scale-95"
           >
             Start Your Journey
           </button>
        </div>
      </div>
    </div>
  );
};

const Onboarding = ({ onComplete, onBack }: { onComplete: (data: UserDetails) => void, onBack: () => void }) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<UserDetails>({});
  const [error, setError] = useState<string>('');
  
  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleGenderSelect = (gender: string) => {
    setFormData({ ...formData, gender });
    setTimeout(() => handleNext(), 300);
  };

  const steps = [
    { name: 'name', label: "Let's setup your profile. Name?", type: 'text', placeholder: 'Your Name' },
    { name: 'email', label: "What's your Email ID?", type: 'email', placeholder: 'you@example.com' },
    { name: 'age', label: "How old are you?", type: 'number', placeholder: 'Age' },
    { name: 'gender', label: "Gender Identity? ⚧️", type: 'select', options: ['Male', 'Female', 'Transgender'] },
    { name: 'mobile', label: "Mobile Number 📱", type: 'tel', placeholder: '10-digit number' },
    { name: 'country', label: "Where are you from? 🌍", type: 'text', placeholder: 'Country' },
    { name: 'hobby', label: "Favorite Hobby? 🪁", type: 'text', placeholder: 'Reading, Gaming...' },
    { name: 'dob', label: "Birthday? 🎂", type: 'date', placeholder: '' },
    { name: 'favColor', label: "Favorite Color? 🎨", type: 'text', placeholder: 'e.g. Pink' },
    { name: 'favFood', label: "Favorite Food? 🍔", type: 'text', placeholder: 'e.g. Pizza' },
    { name: 'favCelebrity', label: "Fav Celebrity? 🌟", type: 'text', placeholder: 'e.g. Taylor Swift' },
    { name: 'favTvShow', label: "Fav TV Show? 📺", type: 'text', placeholder: 'e.g. Stranger Things' },
    { name: 'favDay', label: "Fav Day? 📅", type: 'text', placeholder: 'e.g. Friday' },
  ];

  const validateStep = (name: string, value: any): string | null => {
    if (!value) return "This field is required ✨";
    const strVal = String(value).trim();
    
    switch (name) {
      case 'mobile':
        if (!/^\d{10}$/.test(strVal)) return "Please enter a valid 10-digit number 📱";
        break;
      case 'age':
        if (isNaN(Number(value)) || Number(value) < 10 || Number(value) > 100) return "Please enter a valid age (10-100) 🎂";
        break;
      case 'name':
        if (!/^[a-zA-Z\s]+$/.test(strVal) || strVal.length < 2) return "Please enter a valid name (letters only) 🔤";
        break;
      case 'country':
        if (!/^[a-zA-Z\s.-]+$/.test(strVal) || strVal.length < 3) return "Please enter a valid country name 🌍";
        break;
      case 'favColor':
        if (!/^[a-zA-Z\s]+$/.test(strVal) || strVal.length < 3) return "Please enter a real color (letters only) 🎨";
        break;
      case 'favFood':
        if (strVal.length < 3 || /^\d+$/.test(strVal)) return "Please enter a valid food name 🍔";
        break;
      case 'favCelebrity':
        if (strVal.length < 2 || /^\d+$/.test(strVal)) return "Please enter a valid celebrity name 🌟";
        break;
      case 'favTvShow':
        if (strVal.length < 2) return "Please enter a valid TV show title 📺";
        break;
      case 'hobby':
        if (strVal.length < 3 || /^\d+$/.test(strVal)) return "Please enter a valid hobby 🪁";
        break;
      case 'favDay':
        if (!/^[a-zA-Z\s]+$/.test(strVal)) return "Please enter a valid day 📅";
        break;
    }
    return null;
  };

  const handleNext = () => {
    const currentField = steps[step];
    const validationError = validateStep(currentField.name, (formData as any)[currentField.name]);
    
    if (validationError) {
      setError(validationError);
      return;
    }

    if (step < steps.length - 1) {
      setStep(step + 1);
      setError('');
    } else {
      onComplete({ ...formData, onboarded: true });
    }
  };
  
  const handlePrevious = () => {
    setError('');
    if (step > 0) setStep(step - 1);
    else onBack();
  };

  const handleSendOtp = () => {
    if (!formData.email) return;
    setIsVerifying(true);
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setTimeout(() => {
      setIsVerifying(false);
      setOtpSent(true);
    }, 2000);
  };

  const handleVerifyOtp = () => {
    if (otpInput.length < 4) return;
    setIsVerifying(true);
    if (otpInput === generatedOtp || otpInput === '1234') {
        setTimeout(() => {
            setIsVerifying(false);
            setEmailVerified(true);
            setTimeout(() => handleNext(), 1000);
        }, 1500);
    } else {
        setTimeout(() => {
            setIsVerifying(false);
            alert("Incorrect OTP! Try again.");
        }, 1000);
    }
  };

  const currentField = steps[step];

  return (
    <div 
      className="flex flex-col items-center justify-center min-h-screen p-6 text-slate-900 animate-fade-in w-full relative bg-cover bg-center"
      style={{ backgroundImage: `url(${ONBOARDING_BG})` }}
    >
      <div className="absolute inset-0 bg-white/40 backdrop-blur-lg"></div>
      
      <button 
        onClick={handlePrevious} 
        className="absolute top-6 left-6 glass-button p-3 rounded-full text-slate-900 z-50 hover:bg-white"
      >
        <BackIcon />
      </button>

      <div className="glass-panel p-10 rounded-[2.5rem] w-full max-w-md shadow-2xl relative border-white/40">
        <div className="w-full bg-slate-200 h-1.5 rounded-full mb-10 overflow-hidden">
          <div className="bg-slate-900 h-full rounded-full transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }}></div>
        </div>
        
        <h2 className="text-3xl font-bold mb-8 text-center drop-shadow-sm leading-tight text-slate-900 font-space">{currentField.label}</h2>
        
        {currentField.name === 'email' ? (
           <div className="flex flex-col gap-4">
              {!emailVerified ? (
                 <>
                    {!otpSent ? (
                        <>
                           <input
                              name="email"
                              type="email"
                              placeholder="you@example.com"
                              value={formData.email || ''}
                              onChange={handleChange}
                              className="glass-input w-full rounded-2xl px-6 py-4 text-xl placeholder-slate-500 font-medium"
                              autoFocus
                           />
                           <button
                              onClick={handleSendOtp}
                              disabled={!formData.email || isVerifying}
                              className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 text-lg mt-4"
                           >
                              {isVerifying ? "Sending..." : "Send Verification OTP 📩"}
                           </button>
                        </>
                    ) : (
                        <>
                           <div className="bg-indigo-50 p-4 rounded-2xl text-center border border-indigo-100 animate-pulse">
                              <p className="text-xs text-indigo-800 uppercase font-bold tracking-widest mb-1">Verification Code</p>
                              <p className="text-3xl font-mono font-bold tracking-[0.5em] text-indigo-900">{generatedOtp}</p>
                           </div>
                           <input
                              type="text"
                              placeholder="0000"
                              value={otpInput}
                              onChange={(e) => setOtpInput(e.target.value)}
                              className="glass-input w-full rounded-2xl px-6 py-4 text-center text-3xl tracking-widest font-bold text-slate-900"
                              maxLength={6}
                           />
                           <button
                              onClick={handleVerifyOtp}
                              disabled={otpInput.length < 4 || isVerifying}
                              className="w-full bg-emerald-500 text-white font-bold py-4 rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 text-lg mt-2"
                           >
                              {isVerifying ? "Verifying..." : "Verify OTP ✅"}
                           </button>
                           <button onClick={() => setOtpSent(false)} className="text-xs text-slate-500 hover:text-slate-800 underline mt-2">Use different email</button>
                        </>
                    )}
                 </>
              ) : (
                  <div className="text-center py-10">
                     <div className="text-6xl mb-4 animate-bounce">✅</div>
                     <h3 className="text-2xl font-bold text-emerald-600">You're Verified!</h3>
                  </div>
              )}
           </div>
        ) : currentField.type === 'select' ? (
           <div className="grid grid-cols-1 gap-4">
              {currentField.options?.map((opt) => (
                 <button
                    key={opt}
                    onClick={() => handleGenderSelect(opt)}
                    className={`py-5 rounded-2xl font-bold text-lg transition-all glass-button ${formData.gender === opt ? 'bg-slate-900 text-white border-slate-900 scale-105' : 'text-slate-900 hover:bg-white'}`}
                 >
                    {opt}
                 </button>
              ))}
           </div>
        ) : (
           <>
              <input
                name={currentField.name}
                type={currentField.type}
                placeholder={currentField.placeholder}
                value={(formData as any)[currentField.name] || ''}
                onChange={handleChange}
                maxLength={currentField.name === 'mobile' ? 10 : undefined}
                className={`glass-input w-full rounded-2xl px-6 py-4 text-xl placeholder-slate-500 mb-2 font-medium text-slate-900 ${error ? 'border-red-400' : ''}`}
                autoFocus
              />
              {error && <p className="text-red-500 text-sm mb-6 font-bold animate-pulse">⚠️ {error}</p>}
              {!error && <div className="mb-8"></div>}
              <button
                onClick={handleNext}
                disabled={!(formData as any)[currentField.name]}
                className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 text-lg"
              >
                {step === steps.length - 1 ? "Complete Setup ✨" : "Next ➡️"}
              </button>
           </>
        )}
      </div>
    </div>
  );
};

const MoodSpill = ({ onMoodSelect }: { onMoodSelect: (mood: MoodType) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const moods: { type: MoodType; emoji: string; label: string; color: string }[] = [
    { type: 'happy', emoji: '😄', label: 'Happy', color: 'from-pink-200 to-rose-200' },
    { type: 'excited', emoji: '🤩', label: 'Excited', color: 'from-blue-200 to-indigo-200' },
    { type: 'relaxed', emoji: '😌', label: 'Relaxed', color: 'from-emerald-100 to-green-200' },
    { type: 'confident', emoji: '😎', label: 'Confident', color: 'from-purple-200 to-indigo-300' },
    { type: 'hopeful', emoji: '🤞', label: 'Hopeful', color: 'from-yellow-100 to-orange-200' },
    
    { type: 'neutral', emoji: '😐', label: 'Neutral', color: 'from-gray-200 to-gray-300' },
    { type: 'tired', emoji: '😴', label: 'Tired', color: 'from-indigo-100 to-blue-200' },
    { type: 'bored', emoji: '😒', label: 'Bored', color: 'from-slate-200 to-gray-300' },
    { type: 'shy', emoji: '🫣', label: 'Shy', color: 'from-pink-100 to-rose-100' },
    { type: 'awkward', emoji: '😬', label: 'Awkward', color: 'from-orange-100 to-amber-100' },

    { type: 'frustrated', emoji: '😤', label: 'Frustrated', color: 'from-teal-200 to-emerald-300' },
    { type: 'anxious', emoji: '😰', label: 'Anxious', color: 'from-violet-200 to-purple-200' },
    { type: 'sad', emoji: '😔', label: 'Sad', color: 'from-amber-200 to-orange-200' },
    { type: 'cry', emoji: '🥺', label: 'To Cry', color: 'from-sky-200 to-blue-300' },
    { type: 'lonely', emoji: '🙍', label: 'Lonely', color: 'from-indigo-300 to-blue-400' },
    { type: 'angry', emoji: '😡', label: 'Angry', color: 'from-red-300 to-rose-400' },
    { type: 'guilty', emoji: '😣', label: 'Guilty', color: 'from-slate-300 to-gray-400' },
    { type: 'embarrassed', emoji: '😳', label: 'Embarrassed', color: 'from-rose-200 to-red-200' },
    { type: 'jealous', emoji: '😒', label: 'Jealous', color: 'from-emerald-300 to-green-400' },
    { type: 'heartbroken', emoji: '💔', label: 'Broken', color: 'from-rose-400 to-red-500' },
    { type: 'broken', emoji: '🥀', label: 'Withered', color: 'from-purple-300 to-indigo-400' },
  ];

  const filteredMoods = moods.filter(m => m.label.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleSelect = (m: MoodType) => {
      playMoodSound(m);
      onMoodSelect(m);
  };

  return (
    <div className="flex flex-col items-center min-h-screen p-6 animate-fade-in bg-slate-50 w-full">
      <div className="sticky top-0 bg-slate-50/90 backdrop-blur-xl w-full z-20 py-6 text-center border-b border-slate-200">
        <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight font-space">Spill Your Mood ✨</h1>
        <p className="text-slate-500 mb-6 font-medium">How are you feeling right now?</p>
        
        <div className="max-w-md mx-auto relative group">
           <input 
             type="text"
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             placeholder="Search emotions..."
             className="w-full bg-white border border-slate-200 rounded-full px-6 py-4 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-100 transition-all text-center shadow-sm"
           />
           <span className="absolute right-5 top-4 text-slate-400 group-focus-within:text-slate-600 transition-colors">🔍</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full max-w-4xl pb-10 mt-8">
        {filteredMoods.map((m) => (
          <button
            key={m.type}
            onClick={() => handleSelect(m.type)}
            className={`bg-gradient-to-br ${m.color} relative overflow-hidden group hover:scale-[1.03] transition-all p-4 rounded-[2rem] shadow-sm hover:shadow-xl flex flex-col items-center justify-center h-44 border border-white/40`}
          >
             <div className="absolute inset-0 bg-white/40 group-hover:bg-transparent transition-colors"></div>
            <span className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">{m.emoji}</span>
            <span className="text-slate-800 font-bold text-lg tracking-wide">{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const MoodReasonInput = ({ mood, onSubmit }: { mood: MoodType, onSubmit: (reason: string) => void }) => {
  const [reason, setReason] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-xl p-4 animate-fade-in">
      <div className="glass-panel p-8 rounded-[2.5rem] max-w-lg w-full shadow-2xl relative text-center border-white/60">
        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">💭</div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2 font-space">Tell me more...</h2>
        <p className="text-slate-600 mb-8 font-medium">Why are you feeling {mood}? (I can help better if I know!)</p>
        
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="I failed my test... / I got a promotion... / I'm just bored..."
          className="glass-input w-full rounded-3xl p-6 text-slate-900 mb-8 resize-none h-40 text-lg leading-relaxed placeholder-slate-400 border-slate-200 focus:bg-white"
          autoFocus
        />
        
        <div className="flex gap-4">
          <button 
            onClick={() => onSubmit("")}
            className="flex-1 glass-button py-4 rounded-2xl text-slate-500 font-bold hover:bg-slate-100"
          >
            Skip
          </button>
          <button 
            onClick={() => onSubmit(reason)}
            className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:scale-[1.02] transition-all shadow-lg"
          >
            Start Chat 🚀
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'onboarding' | 'moodSpill' | 'reason' | 'chat' | 'dashboard' | 'games' | 'emergency' | 'gossip' | 'studio'>('landing');
  const [mood, setMood] = useState<MoodType>('neutral');
  const [currentTheme, setCurrentTheme] = useState<string>('default');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<UserDetails>({});
  const [showGrateful, setShowGrateful] = useState(false);
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);

  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('real_one_user_details');
    const storedHistory = localStorage.getItem('real_one_mood_history');
    
    if (storedUser) {
      setUserData(JSON.parse(storedUser));
      setView('moodSpill');
    }

    if (storedHistory) {
      setMoodHistory(JSON.parse(storedHistory));
    } else {
      setMoodHistory([
        { day: 'Mon', score: 6, mood: 'neutral' },
        { day: 'Tue', score: 8, mood: 'happy' },
        { day: 'Wed', score: 4, mood: 'sad' },
        { day: 'Thu', score: 7, mood: 'excited' },
        { day: 'Fri', score: 5, mood: 'tired' },
      ]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleReasonSubmit = async (reason: string) => {
    setView('chat');
    try {
      chatSessionRef.current = createChatSession(userData, moodHistory);
      setIsLoading(true);
      const moodPrompt = `[SYSTEM: User just opened the app. Mood: ${mood}. Reason: "${reason || 'None'}". Provide a warm welcome, solution if needed, and be supportive.]`;
      
      const response = await sendMessageToAI(chatSessionRef.current, moodPrompt);
      const botMsg: Message = { 
        id: Date.now().toString(), 
        role: 'model', 
        text: response.text, 
        timestamp: new Date(),
        videoUrl: response.videoVibe && response.videoVibe !== 'none' ? VIDEO_MAP[response.videoVibe] : undefined,
        memeUrl: response.memeId && response.memeId !== 'none' ? MEME_MAP[response.memeId] : undefined,
        bigEmoji: response.bigEmoji
      };
      setMessages([botMsg]);
      setIsLoading(false);
      
      if (response.visualTheme && THEME_MAP[response.visualTheme]) setCurrentTheme(response.visualTheme);

      // Score logic
      const scoreMap: Record<string, number> = { 'happy': 9, 'excited': 10, 'sad': 2, 'broken': 1, 'neutral': 5 }; 
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      setMoodHistory(prev => {
        const newEntry = { day: days[new Date().getDay()], score: scoreMap[mood] || 5, mood: mood };
        const newHistory = [...prev, newEntry];
        if (newHistory.length > 7) newHistory.shift();
        localStorage.setItem('real_one_mood_history', JSON.stringify(newHistory));
        return newHistory;
      });

    } catch (e) {
      console.error(e);
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!chatSessionRef.current || !text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendMessageToAI(chatSessionRef.current, text);
      const botMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: response.text, 
        timestamp: new Date(),
        videoUrl: response.videoVibe && response.videoVibe !== 'none' ? VIDEO_MAP[response.videoVibe] : undefined,
        memeUrl: response.memeId && response.memeId !== 'none' ? MEME_MAP[response.memeId] : undefined,
        bigEmoji: response.bigEmoji
      };
      setMessages(prev => [...prev, botMsg]);
      setMood(response.detectedMood);
      if (response.visualTheme && THEME_MAP[response.visualTheme]) setCurrentTheme(response.visualTheme);
      
      if (response.collectedData) {
        const updatedUser = { ...userData, ...response.collectedData };
        setUserData(updatedUser);
        localStorage.setItem('real_one_user_details', JSON.stringify(updatedUser));
      }

      if (response.suggestedAction === 'meme' || response.suggestedAction === 'game') setTimeout(() => setView('games'), 4000); 
      else if (response.suggestedAction === 'emergency') setView('emergency');

    } catch (error) { console.error(error); } 
    finally { setIsLoading(false); }
  };

  const handleBack = () => {
    if (view !== 'moodSpill' && view !== 'landing') {
      setView('moodSpill');
      setMessages([]); 
    }
  };

  if (view === 'landing') return <LandingPage onStart={() => setView('onboarding')} />;
  if (view === 'onboarding') return <Onboarding onComplete={(data) => { setUserData(data); localStorage.setItem('real_one_user_details', JSON.stringify(data)); setView('moodSpill'); }} onBack={() => setView('landing')} />;
  if (view === 'moodSpill') return <MoodSpill onMoodSelect={(m) => { setMood(m); setView('reason'); if(THEME_MAP[m as any]) setCurrentTheme(m as any); }} />;
  if (view === 'reason') return <MoodReasonInput mood={mood} onSubmit={handleReasonSubmit} />;

  return (
    <div 
      className="min-h-screen w-full flex flex-col md:flex-row bg-cover bg-center font-sans relative overflow-hidden"
      style={{ backgroundImage: `url(${THEME_MAP[currentTheme]})` }}
    >
      <div className={`fixed inset-0 pointer-events-none transition-colors duration-1000 ${getMoodOverlay(mood)}`}></div> 
      <div className="fixed inset-0 bg-white/20 pointer-events-none backdrop-blur-[2px]"></div>

      {/* Main Content */}
      <main className="flex-1 min-h-screen relative z-10 flex flex-col min-w-0">
        <header className="px-6 py-4 flex justify-between items-center shrink-0 z-20">
          <div className="flex items-center gap-4">
             <button onClick={handleBack} className="glass-button p-2 rounded-full text-slate-900 bg-white hover:bg-slate-100">
              <BackIcon />
            </button>
            <h1 className="text-2xl font-black text-slate-900 tracking-wide drop-shadow-sm font-space">Real one</h1>
          </div>
          <button onClick={() => setShowGrateful(true)} className="glass-button px-5 py-2 rounded-full text-xs font-bold text-slate-900 uppercase tracking-wider bg-white/60">
            🙏 Grateful
          </button>
        </header>

        <div className="flex-1 relative flex flex-col">
           {view === 'chat' && (
            <div className="flex-1 flex flex-col w-full max-w-4xl mx-auto relative h-[calc(100vh-80px)]">
              <div className="flex-1 overflow-y-auto p-4 space-y-8 pb-32 scrollbar-hide">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-fade-in group`}>
                    <div className={`px-6 py-4 max-w-[85%] text-lg leading-relaxed shadow-sm font-medium ${
                      msg.role === 'user' 
                        ? 'bg-slate-900 text-white rounded-[2rem] rounded-br-none shadow-xl' 
                        : 'bg-white/80 backdrop-blur-md border border-white/50 text-slate-900 rounded-[2rem] rounded-bl-none shadow-lg'
                    }`}>
                      {msg.text}
                      {msg.bigEmoji && <div className="mt-4 text-center text-8xl animate-bounce">{msg.bigEmoji}</div>}
                    </div>
                    {msg.videoUrl && (
                      <div className="mt-3 rounded-3xl overflow-hidden shadow-2xl border border-white/40 w-full max-w-sm">
                         <video src={msg.videoUrl} autoPlay loop muted playsInline className="w-full h-48 object-cover" />
                      </div>
                    )}
                    {msg.memeUrl && (
                       <div className="mt-3 rounded-3xl overflow-hidden shadow-2xl border border-white/40 w-full max-w-[500px]">
                          <img src={msg.memeUrl} alt="Meme" className="w-full h-auto object-contain max-h-[500px]" />
                       </div>
                    )}
                    <span className="text-[10px] text-slate-500 mt-1 px-2 font-bold">{msg.role === 'user' ? 'You' : 'Real one'}</span>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-2 pl-4">
                     <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                     <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                     <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              
              <div className="sticky bottom-0 w-full p-4 md:p-6 bg-gradient-to-t from-white/90 to-transparent">
                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }} className="flex gap-2 glass-panel p-2 rounded-full max-w-3xl mx-auto shadow-2xl border-white/50 bg-white/70">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your thoughts..."
                    className="flex-1 bg-transparent border-none focus:ring-0 px-6 py-3 text-slate-900 placeholder-slate-500 text-lg outline-none font-medium"
                    disabled={isLoading}
                  />
                  <button type="submit" disabled={isLoading || !input.trim()} className="p-3 bg-slate-900 text-white rounded-full hover:scale-105 transition-all shadow-lg disabled:opacity-50">
                    <SendIcon />
                  </button>
                </form>
              </div>
            </div>
          )}

          {view === 'dashboard' && <Dashboard moodHistory={moodHistory} userDetails={userData} onLogout={() => { localStorage.clear(); window.location.reload(); }} />}
          {view === 'games' && <DistractionZone currentMood={mood} userDetails={userData} />}
          {view === 'emergency' && <Emergency />}
          {view === 'gossip' && <GossipRoom />}
          {view === 'studio' && <CreativeStudio />}
        </div>
      </main>

      {/* Navigation Dock */}
      <nav className="w-full md:w-28 h-24 md:h-screen fixed bottom-0 md:sticky md:top-0 z-30 flex flex-row md:flex-col justify-center items-center gap-4 md:gap-8 p-4 shrink-0 bg-white/60 backdrop-blur-xl border-t md:border-l border-white/40 shadow-2xl">
        <NavButton active={view === 'chat'} onClick={() => setView('chat')} icon={<HomeIcon />} label="Chat" />
        <NavButton active={view === 'gossip'} onClick={() => setView('gossip')} icon={<GossipIcon />} label="Gossip" />
        <NavButton active={view === 'games'} onClick={() => setView('games')} icon={<GameIcon />} label="Vibe" />
        <NavButton active={view === 'studio'} onClick={() => setView('studio')} icon={<StudioIcon />} label="Studio" />
        <NavButton active={view === 'dashboard'} onClick={() => setView('dashboard')} icon={<DashboardIcon />} label="You" />
        <NavButton active={view === 'emergency'} onClick={() => setView('emergency')} icon={<AlertIcon />} label="Help" danger />
      </nav>

      {showGrateful && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-md p-6 animate-fade-in">
          <div className="glass-panel p-10 rounded-[3rem] max-w-md text-center shadow-2xl relative border-white/50">
            <h2 className="text-6xl mb-6">💖</h2>
            <h3 className="text-3xl font-bold text-slate-900 mb-4 font-space">You Matter.</h3>
            <p className="text-slate-600 mb-10 text-lg font-medium leading-relaxed">
              Your vibe is unique. The world is better with you in it. Take a deep breath.
            </p>
            <button onClick={() => setShowGrateful(false)} className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:scale-[1.02] transition-transform">
              I am Grateful 🌸
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label, danger }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300 group ${
      active 
        ? danger ? 'bg-red-500 text-white shadow-lg scale-110' : 'bg-slate-900 text-white shadow-xl scale-110' 
        : danger ? 'text-red-400 hover:bg-red-50' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
    }`}
  >
    <div className="transform group-hover:-translate-y-1 transition-transform duration-300">
       {icon}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-widest mt-1 opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-1">{label}</span>
  </button>
);

export default App;