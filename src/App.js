import React, { useState } from 'react';
import './App.css';
import Navbar from './components/Navbar.js';
import WorkflowText from './components/WorkflowText.js';
import WorkflowImage from './components/WorkflowImage.js';

function App() {
  const [activeTab, setActiveTab] = useState('text'); // 'text' or 'image'

  return (
    <div className="App bg-slate-950 text-slate-100 min-h-screen relative overflow-hidden">
      {/* Background decorations for modern aesthetic */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 container mx-auto px-4 py-8 relative z-10 max-w-5xl">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 text-center mb-8 hidden md:block">
          PearMedia AI Prototype
        </h1>
        
        {activeTab === 'text' ? <WorkflowText /> : <WorkflowImage />}
      </main>
    </div>
  );
}

export default App;
