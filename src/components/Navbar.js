import React from 'react';
import { Sparkles, Palette } from 'lucide-react';

const Navbar = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="w-full glass-panel sticky top-0 z-50 py-4 px-6 mb-8 flex flex-col md:flex-row items-center justify-between shadow-xl">
      <div className="flex items-center gap-2 mb-4 md:mb-0">
        <Sparkles className="text-purple-400 w-6 h-6" />
        <span className="font-bold text-xl tracking-wide md:hidden">PearMedia AI</span>
      </div>

      <div className="flex bg-slate-800/50 p-1 rounded-2xl border border-slate-700/50 w-full md:w-auto shadow-inner">
        <button
          onClick={() => setActiveTab('text')}
          className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ease-out 
            ${activeTab === 'text' 
            ? 'bg-gradient-to-r from-purple-500 to-indigo-600 shadow-lg text-white' 
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'}`}
        >
          <Sparkles className="w-4 h-4" />
          Creative Studio
        </button>
        <button
          onClick={() => setActiveTab('image')}
          className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ease-out
            ${activeTab === 'image' 
            ? 'bg-gradient-to-r from-blue-500 to-teal-500 shadow-lg text-white' 
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'}`}
        >
          <Palette className="w-4 h-4" />
          Style Lab
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
