import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Loader2, Sparkles, ImagePlus, AlertCircle } from 'lucide-react';
import { analyzeImage, generateImage } from '../utils/apiHelpers.js';
import ImageCard from './ImageCard.js';

const WorkflowImage = () => {
  const [uploadedImage, setUploadedImage] = useState(null); // base64
  const [analysisData, setAnalysisData] = useState(null);
  const [generatedImages, setGeneratedImages] = useState([]);
  
  const [loadingType, setLoadingType] = useState(null); // 'analyze', 'generate'
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      generatedImages.forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [generatedImages]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result;
      setUploadedImage(base64);
      setAnalysisData(null);
      setGeneratedImages([]);
      setError(null);

      // Begin fluid workflow (Analysis -> Generation)
      try {
        setLoadingType('analyze');
        const extractedData = await analyzeImage(base64);
        setAnalysisData(extractedData);
        
        setLoadingType('generate');
        const buildPrompt = (d) => `${d.subject}, ${d.style} style, ${d.lighting} lighting, ${d.palette}, highly detailed, realistic`;
        const prompt = buildPrompt(extractedData);
        console.log("Prompt sent to HF:", prompt);
        
        const urls = await generateImage(prompt);
        setGeneratedImages(urls);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingType(null);
      }
    };
    
    reader.onerror = () => {
      setError("Failed to read the file.");
    };
    
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setUploadedImage(null);
    setAnalysisData(null);
    setGeneratedImages([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in relative z-10">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Upload & Analysis */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl shadow-xl border border-slate-700/50">
            <label className="text-sm font-semibold text-teal-300 uppercase tracking-wider mb-4 block">
              Reference Image Explorer
            </label>
            
            {!uploadedImage ? (
              <div 
                className="border-2 border-dashed border-slate-600 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:text-white hover:border-teal-400/50 hover:bg-teal-900/10 cursor-pointer transition-all min-h-[250px]"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-10 h-10 mb-4" />
                <p className="font-medium text-lg text-center">Click to upload image</p>
                <p className="text-sm mt-2 opacity-75">PNG, JPG, WEBP formats supported</p>
              </div>
            ) : (
              <div className="relative group rounded-xl overflow-hidden border border-slate-700 bg-black/50 w-full aspect-square flex items-center justify-center">
                <img src={uploadedImage} alt="Uploaded reference" className="max-w-full max-h-full object-contain" />
                <button 
                  onClick={removeImage}
                  className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg transition-transform hover:scale-110"
                >
                  <X className="w-5 h-5" />
                </button>
                {loadingType && (
                  <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-lg flex items-center gap-2 border border-slate-700 shadow-xl">
                    <Loader2 className="w-4 h-4 animate-spin text-teal-400" />
                    <span className="text-sm font-medium text-slate-200">
                      {loadingType === 'analyze' ? 'Extracting style details...' : 'Generating variations...'}
                    </span>
                  </div>
                )}
              </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileUpload}
            />
          </div>

          {/* Analysis Data Box */}
          {analysisData && (
            <div className="glass-panel p-6 rounded-2xl shadow-xl border border-teal-500/30 animate-fade-in relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-[50px] pointer-events-none"></div>

              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-teal-100">
                <Sparkles className="w-5 h-5 text-teal-400" />
                Style Context Extracted
              </h3>
              <div className="space-y-3 relative z-10">
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
                  <span className="text-xs uppercase text-slate-400 font-bold tracking-wider">Subject</span>
                  <p className="text-slate-100 font-medium">{analysisData.subject || "Unknown"}</p>
                </div>
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
                  <span className="text-xs uppercase text-slate-400 font-bold tracking-wider">Style</span>
                  <p className="text-slate-100 font-medium">{analysisData.style || "Unknown"}</p>
                </div>
                <div className="flex gap-3">
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50 flex-1">
                    <span className="text-xs uppercase text-slate-400 font-bold tracking-wider">Lighting</span>
                    <p className="text-slate-100 font-medium">{analysisData.lighting || "Unknown"}</p>
                  </div>
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50 flex-1">
                    <span className="text-xs uppercase text-slate-400 font-bold tracking-wider">Palette</span>
                    <p className="text-slate-100 font-medium">{analysisData.palette || "Unknown"}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Generation Results */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl shadow-xl border border-slate-700/50 h-full flex flex-col">
            <label className="text-sm font-semibold text-emerald-300 uppercase tracking-wider mb-4 block">
              Variations Matrix
            </label>
            
            <div className="flex-1 flex flex-col justify-center">
              {generatedImages.length > 0 ? (
                <div className="grid gap-6 animate-fade-in">
                  {generatedImages.map((url, idx) => (
                    <ImageCard 
                      key={idx} 
                      imageUrl={url} 
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-500 flex flex-col items-center justify-center h-full min-h-[300px]">
                  <ImagePlus className="w-12 h-12 mb-3 opacity-20" />
                  <p>{loadingType ? "Awaiting magic..." : "Variations will appear here"}</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default WorkflowImage;
