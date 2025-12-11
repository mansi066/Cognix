import React from 'react';
import { GroundingChunk } from '../types';
import { MapPin, Globe, ExternalLink, GraduationCap } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

interface GroundingResultsProps {
  searchChunks?: GroundingChunk[];
  mapsChunks?: GroundingChunk[];
}

export const GroundingResults: React.FC<GroundingResultsProps> = ({ searchChunks, mapsChunks }) => {
  const hasSearch = searchChunks && searchChunks.length > 0;
  const hasMaps = mapsChunks && mapsChunks.length > 0;

  if (!hasSearch && !hasMaps) return null;

  return (
    <div className="mt-12 space-y-8 animate-[fadeIn_1s_ease-out]">
      {hasSearch && (
        <SpotlightCard className="p-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5 text-sky-500 dark:text-sky-400" />
            Trends & Resources
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {searchChunks.map((chunk, idx) => (
              chunk.web ? (
                <a 
                  key={idx} 
                  href={chunk.web.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-sky-500/50 transition-colors h-full flex flex-col">
                    <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2 line-clamp-2 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      {chunk.web.title}
                    </h4>
                    <div className="mt-auto flex items-center gap-2 text-xs text-slate-500">
                       <ExternalLink className="w-3 h-3" /> Visit Source
                    </div>
                  </div>
                </a>
              ) : null
            ))}
          </div>
        </SpotlightCard>
      )}

      {hasMaps && (
        <SpotlightCard className="p-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
            Top Institutions Nearby
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mapsChunks.map((chunk, idx) => (
              chunk.maps ? (
                <a 
                  key={idx} 
                  href={chunk.maps.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-500/20">
                    <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1">{chunk.maps.title}</h4>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> View on Maps
                    </div>
                  </div>
                </a>
              ) : null
            ))}
          </div>
        </SpotlightCard>
      )}
    </div>
  );
};