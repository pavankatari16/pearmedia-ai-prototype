import React, { useState } from 'react';
import { Download, RefreshCw, CheckCircle2 } from 'lucide-react';

const ImageCard = ({ imageUrl, onRegenerate, isRegenerating }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pearmedia-ai-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
    } catch (e) {
      console.error("Failed to download image", e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full relative group animate-fade-in glass-panel rounded-xl overflow-hidden shadow-2xl transition-all duration-300 hover:shadow-purple-500/20">
      <div className="aspect-square bg-slate-800 w-full rounded-t-xl overflow-hidden relative">
        <img 
          src={imageUrl} 
          alt="Generated AI art" 
          className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
          <button 
            onClick={handleDownload}
            disabled={downloading}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all font-medium text-sm border border-white/20"
          >
            {downloaded ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Download className="w-4 h-4" />}
            {downloaded ? "Saved!" : "Download"}
          </button>
          
          {onRegenerate && (
            <button 
              onClick={onRegenerate}
              disabled={isRegenerating}
              className="bg-purple-600/80 hover:bg-purple-600 backdrop-blur-md text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all font-medium text-sm border border-purple-400/30 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRegenerating ? "animate-spin" : ""}`} />
              {isRegenerating ? "Variations..." : "Regenerate"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageCard;
