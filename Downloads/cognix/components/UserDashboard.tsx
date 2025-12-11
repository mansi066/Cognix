import React from 'react';
import { AIAnalysisResult } from '../types';
import { SpotlightCard } from './SpotlightCard';
import { Clock, ChevronRight, FileText, Calendar } from 'lucide-react';

interface UserDashboardProps {
  reports: AIAnalysisResult[];
  onViewReport: (report: AIAnalysisResult) => void;
  onStartNew: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ reports, onViewReport, onStartNew }) => {
  return (
    <div className="min-h-screen pt-28 pb-20 px-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-10">
        <div>
           <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">My Assessments</h1>
           <p className="text-slate-600 dark:text-slate-400">View your history and track your career insights.</p>
        </div>
        <button 
           onClick={onStartNew}
           className="btn-primary px-6 py-3 rounded-xl font-bold shadow-lg shadow-sky-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
           Start New Test
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {reports.map((report, idx) => (
          <SpotlightCard 
            key={idx} 
            className="p-6 cursor-pointer group focus-within:ring-2 focus-within:ring-sky-300"
            onClick={() => onViewReport(report)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onViewReport(report);
              }
            }}
          >
             <div className="flex items-center justify-between">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center text-sky-600 dark:text-sky-400">
                        <FileText className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                            {report.recommendations[0]?.title || "Career Assessment"}
                        </h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
                           <span className="flex items-center gap-1">
                             <Calendar className="w-3 h-3" />
                             {report.timestamp ? new Date(report.timestamp).toLocaleDateString() : "Sample Report"}
                           </span>
                           <span className="flex items-center gap-1">
                             <Clock className="w-3 h-3" />
                             {report.timestamp ? new Date(report.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "12:00 PM"}
                           </span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Top Match</div>
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">{report.recommendations[0]?.matchScore || 0}%</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </div>
             </div>
          </SpotlightCard>
        ))}
      </div>
    </div>
  );
};