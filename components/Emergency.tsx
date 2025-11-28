import React from 'react';

export const Emergency: React.FC = () => {
  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto p-4 animate-fade-in overflow-y-auto scrollbar-hide">
      <div className="bg-red-50 border border-red-100 rounded-3xl p-6 text-center mb-6 shadow-sm">
        <h2 className="text-3xl font-bold text-red-600 mb-2 font-space">Help is here. ❤️</h2>
        <p className="text-red-900/70 font-medium">You are not alone. Please reach out to these professionals.</p>
      </div>

      <div className="space-y-4 pb-20">
        <ContactCard icon="🚨" title="National Emergency" number="112" color="bg-red-50 text-red-700 border-red-100" />
        <ContactCard icon="🚑" title="Ambulance" number="108" color="bg-orange-50 text-orange-700 border-orange-100" />
        <ContactCard icon="🚓" title="Police" number="100" color="bg-blue-50 text-blue-700 border-blue-100" />
        <ContactCard icon="💻" title="Cyber Crime" number="1930" color="bg-indigo-50 text-indigo-700 border-indigo-100" />
        <ContactCard icon="👶" title="Child Helpline" number="1098" color="bg-yellow-50 text-yellow-700 border-yellow-100" />
        <ContactCard icon="🦸‍♀️" title="Women Helpline" number="1091" color="bg-pink-50 text-pink-700 border-pink-100" />
        <ContactCard icon="🧠" title="Mental Health Support" number="14416" color="bg-purple-50 text-purple-700 border-purple-100" />
      </div>

      <div className="mt-4 text-center glass-panel p-4 rounded-xl bg-white/60">
        <p className="text-sm font-medium text-slate-600 italic">
          "This too shall pass. Your life matters more than you know."
        </p>
      </div>
    </div>
  );
};

const ContactCard = ({ icon, title, number, color }: { icon: string, title: string, number: string, color: string }) => (
  <div className={`p-4 rounded-2xl flex items-center justify-between hover:scale-[1.02] transition-transform border shadow-sm ${color.includes('border') ? color : color + ' border-transparent'}`}>
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl shadow-sm">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-slate-800">{title}</h3>
        <p className="text-sm text-slate-500">Tap to call</p>
      </div>
    </div>
    <a href={`tel:${number}`} className="bg-slate-900 text-white px-4 py-2 rounded-lg font-bold shadow-md">
      {number}
    </a>
  </div>
);