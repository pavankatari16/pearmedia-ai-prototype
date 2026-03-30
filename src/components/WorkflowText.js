import React, { useState, useEffect } from 'react';
import { Wand2, Loader2, ImagePlus, AlertCircle, Copy } from 'lucide-react';
import { enhancePrompt, generateImage } from '../utils/apiHelpers.js';
import ImageCard from './ImageCard.js';

const WorkflowText = () => {
  const [inputPrompt, setInputPrompt] = useState("");
  const [enhancedPrompt, setEnhancedPrompt] = useState("");
  const [generatedImages, setGeneratedImages] = useState([]);
  
  const [loadingType, setLoadingType] = useState(null); // 'enhance', 'generate', null
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      generatedImages.forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [generatedImages]);

  const handleEnhance = async () => {
    if (!inputPrompt.trim()) {
      setError("Please describe an image first.");
      return;
    }
    
    setError(null);
    setLoadingType('enhance');
    try {
      const result = await enhancePrompt(inputPrompt);
      setEnhancedPrompt(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingType(null);
    }
  };

  const handleGenerate = async () => {
    if (!enhancedPrompt.trim()) {
      setError("The enhanced prompt is empty. Please generate one first.");
      return;
    }

    setError(null);
    setLoadingType('generate');
    // Clear previous if regenerating
    setGeneratedImages([]);
    try {
      const urls = await generateImage(enhancedPrompt, 1);
      setGeneratedImages(urls);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingType(null);
    }
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(enhancedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in relative z-10">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Input Section */}
      <div className="glass-panel rounded-2xl p-6 shadow-xl flex flex-col gap-4">
        <label className="text-sm font-semibold text-purple-300 uppercase tracking-wider">
          Idea Context
        </label>
        <textarea
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          placeholder="A majestic cat sitting on a throne..."
          className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-y min-h-[120px] transition-all"
        />
        <div className="flex justify-end">
          <button
            onClick={handleEnhance}
            disabled={loadingType === 'enhance' || !inputPrompt.trim()}
            className="bg-purple-600 hover:bg-purple-500 text-white font-medium py-2.5 px-6 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-purple-600/30"
          >
            {loadingType === 'enhance' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
            {loadingType === 'enhance' ? "Enhancing..." : "Enhance Prompt"}
          </button>
        </div>
      </div>

      {/* Enhanced Prompt Section (Only shows if enhanced prompt exists) */}
      {enhancedPrompt && (
        <div className="glass-panel rounded-2xl p-6 shadow-xl flex flex-col gap-4 border border-purple-500/30 animate-fade-in">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-blue-300 uppercase tracking-wider flex items-center gap-2">
              <SparklesIcon className="w-4 h-4" /> Cinematic Prompt
            </label>
            <button 
              onClick={copyPrompt}
              className="text-slate-400 hover:text-white transition-colors flex items-center gap-1 text-sm bg-slate-800/50 px-3 py-1 rounded-md"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <textarea
            value={enhancedPrompt}
            onChange={(e) => setEnhancedPrompt(e.target.value)}
            className="w-full bg-slate-900/50 border border-purple-500/30 rounded-xl p-4 text-purple-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-y min-h-[140px] text-lg font-medium shadow-inner transition-all"
          />
          <div className="flex justify-end mt-2">
            <button
              onClick={handleGenerate}
              disabled={loadingType === 'generate'}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3 px-8 rounded-xl transition-all shadow-xl shadow-blue-600/30 flex items-center gap-2 disabled:opacity-50 transform hover:-translate-y-0.5"
            >
              {loadingType === 'generate' ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImagePlus className="w-5 h-5" />}
              {loadingType === 'generate' ? "Generating Art..." : "Generate Image"}
            </button>
          </div>
        </div>
      )}

      {/* Generated Images Grid */}
      {generatedImages.length > 0 && (
        <div className="grid grid-cols-1 gap-6 pt-4 animate-fade-in">
          {generatedImages.map((url, idx) => (
            <ImageCard 
              key={idx} 
              imageUrl={url} 
              onRegenerate={handleGenerate} 
              isRegenerating={loadingType === 'generate'} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Mini isolated component
const SparklesIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
);

export default WorkflowText;
