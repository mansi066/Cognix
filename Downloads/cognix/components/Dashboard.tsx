import React, { useState } from 'react';
import { SpotlightCard } from './SpotlightCard';
import { AIAnalysisResult, AssessmentResult } from '../types';
import { GroundingResults } from './GroundingResults';
import { 
  Download, 
  RefreshCw, 
  Target, 
  TrendingUp, 
  Brain,
  Loader2
} from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface DashboardProps {
  analysis?: AIAnalysisResult | null;
  assessmentResults?: AssessmentResult | null;
  onRetake: () => void;
  theme: 'light' | 'dark';
  isLoading?: boolean;
  loadingMessage?: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  analysis, 
  assessmentResults, 
  onRetake, 
  theme,
  isLoading = false,
  loadingMessage = "Analyzing..."
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  // Use AI-provided radar data, or fallback to visual placeholder if something went wrong
  const chartData = React.useMemo(() => {
    // Preferred set of categories (RIASEC) to keep chart consistent
    const preferredSubjects = [
      'Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional'
    ];

    if (analysis?.radarData && analysis.radarData.length > 0) {
      // Normalize incoming data into numeric scores and ensure known subjects first
      const lookup: Record<string, number> = {};
      analysis.radarData.forEach(d => {
        const subj = String(d.subject || '').trim();
        const n = Number(d.score);
        lookup[subj] = Number.isFinite(n) ? n : 0;
      });

      // Build ordered chart data using preferred subjects first, then any extras
      const ordered = preferredSubjects.map(s => ({ subject: s, A: lookup[s] ?? 0, fullMark: 100 }));
      // Append any subjects not in preferred list
      analysis.radarData.forEach(d => {
        const subj = String(d.subject || '').trim();
        if (!preferredSubjects.includes(subj)) {
          const n = Number(d.score);
          ordered.push({ subject: subj || 'Other', A: Number.isFinite(n) ? n : 0, fullMark: d.fullMark ?? 100 });
        }
      });

      console.debug('Normalized radar chart data:', ordered);
      return ordered;
    }

    // Fallback sample data so chart is visible even with no AI data
    const fallback = [
      { subject: 'Realistic', A: 65, fullMark: 100 },
      { subject: 'Investigative', A: 85, fullMark: 100 },
      { subject: 'Artistic', A: 70, fullMark: 100 },
      { subject: 'Social', A: 50, fullMark: 100 },
      { subject: 'Enterprising', A: 60, fullMark: 100 },
      { subject: 'Conventional', A: 55, fullMark: 100 }
    ];
    console.debug('Using fallback radar data:', fallback);
    return fallback;
  }, [analysis?.radarData]);

  const handleDownloadPDF = async () => {
    const element = document.getElementById('dashboard-content');
    if (!element) return;
    
    setIsGeneratingPdf(true);
    try {
        const bgColor = theme === 'dark' ? '#0F1724' : '#ffffff';
        const canvas = await html2canvas(element, {
            scale: 2,
            backgroundColor: bgColor,
            useCORS: true,
            ignoreElements: (node) => {
                return node.classList.contains('no-print');
            }
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: 'a4'
        });

        const imgWidth = 210; 
        const pageHeight = 297; 
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        pdf.save('AI_Career_Path_Report.pdf');
    } catch (err) {
        console.error("PDF generation failed", err);
        alert("Failed to generate PDF. Please try again.");
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-28 pb-24 bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        {/* Loading Header */}
        <div className="mb-12 space-y-4 animate-pulse">
           <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-full" />
           <div className="h-10 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg" />
           <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-full" />
           {loadingMessage && (
               <div className="mt-4 p-4 rounded-xl bg-sky-50 dark:bg-sky-900/10 border border-sky-100 dark:border-sky-500/20 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                   <Loader2 className="w-5 h-5 text-sky-500 animate-spin" />
                   <span className="text-sky-700 dark:text-sky-300 font-medium">{loadingMessage}</span>
               </div>
           )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
            {/* Skeleton Stats */}
            <div className="lg:col-span-4 space-y-6">
                {[1, 2, 3].map(i => (
                    <SpotlightCard key={i} className="p-6 h-32 flex flex-col justify-center gap-3 bg-white/40 dark:bg-slate-900/40" noHover>
                        <div className="flex justify-between animate-pulse">
                            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
                            <div className="h-5 w-5 bg-slate-200 dark:bg-slate-800 rounded-full" />
                        </div>
                        <div className="h-8 w-16 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                    </SpotlightCard>
                ))}
            </div>

            {/* Skeleton Chart with Shimmer */}
            <div className="lg:col-span-8">
                <SpotlightCard className="h-full min-h-[400px] flex flex-col p-6 relative overflow-hidden bg-white/40 dark:bg-slate-900/40" noHover>
                     <div className="flex items-center gap-2 mb-6 animate-pulse">
                         <div className="h-6 w-6 bg-slate-200 dark:bg-slate-800 rounded-full" />
                         <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
                     </div>
                     <div className="flex-1 w-full relative flex items-center justify-center">
                        {/* Shimmering Radar Lines */}
                        <div className="relative w-64 h-64">
                            {/* Concentric Hexagons/Circles simulating radar grid */}
                            {[100, 75, 50, 25].map((size, idx) => (
                                <div 
                                    key={size}
                                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-slate-200 dark:border-slate-700/50 rounded-full"
                                    style={{ 
                                        width: `${size}%`, 
                                        height: `${size}%`,
                                        animation: `pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite`,
                                        animationDelay: `${idx * 0.3}s`
                                    }}
                                />
                            ))}
                            {/* Axes */}
                            <div className="absolute inset-0">
                                {[0, 60, 120, 180, 240, 300].map(deg => (
                                    <div 
                                        key={deg}
                                        className="absolute top-1/2 left-1/2 w-full h-[1px] bg-slate-200 dark:bg-slate-700/50 -translate-x-1/2 -translate-y-1/2"
                                        style={{ transform: `translate(-50%, -50%) rotate(${deg}deg)` }}
                                    />
                                ))}
                            </div>
                            
                            {/* Moving Shimmer Overlay */}
                            <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-sky-500/10 to-transparent animate-shimmer" />
                        </div>
                     </div>
                </SpotlightCard>
            </div>
        </div>
        
        {/* Skeleton Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {[1, 2].map(i => (
             <SpotlightCard key={i} className="h-64 bg-white/40 dark:bg-slate-900/40" noHover>
               <div className="p-6 h-full flex flex-col gap-4 animate-pulse">
                 <div className="flex justify-between">
                    <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-full" />
                 </div>
                 <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded mt-2" />
                 <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
                 <div className="mt-auto space-y-2">
                    <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                 </div>
               </div>
             </SpotlightCard>
           ))}
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div id="dashboard-content" className="max-w-7xl mx-auto px-6 py-28 pb-24 bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      {/* Summary Header */}
      <div className="mb-12 animate-[fadeIn_0.5s_ease-out]">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-500/20 text-xs font-bold uppercase tracking-wider">
            AI-Generated Report
          </span>
          <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
            Real-time Analysis
          </span>
          {analysis.timestamp && (
            <span className="text-xs text-slate-500 dark:text-slate-400 ml-auto">
               Generated: {new Date(analysis.timestamp).toLocaleDateString()}
            </span>
          )}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">Your Career Insights</h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {analysis.summary}
        </p>
      </div>

      {/* Score Cards & Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12 animate-[fadeIn_0.7s_ease-out]">
        {/* Stats Column */}
        <div className="lg:col-span-4 space-y-6">
          <SpotlightCard className="p-6">
             <div className="flex justify-between items-start mb-2">
               <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Top Match Score</h3>
               <Target className="w-5 h-5 text-sky-500" />
             </div>
             <p className="text-3xl font-bold text-slate-900 dark:text-white">
                {analysis.recommendations[0]?.matchScore || 0}%
             </p>
             <p className="text-xs text-slate-500 mt-1">Based on assessment data</p>
          </SpotlightCard>
          
          <SpotlightCard className="p-6">
             <div className="flex justify-between items-start mb-2">
               <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Questions Analyzed</h3>
               <Brain className="w-5 h-5 text-cyan-500" />
             </div>
             <p className="text-3xl font-bold text-slate-900 dark:text-white">
                {assessmentResults ? Object.keys(assessmentResults.rawAnswers).length : 15}
             </p>
             <p className="text-xs text-slate-500 mt-1">Across Interest, Personality, Cognitive</p>
          </SpotlightCard>

          <SpotlightCard className="flex-1 p-6">
             <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-4 flex items-center gap-2">
               <TrendingUp className="w-4 h-4 text-emerald-500" /> Key Strengths
             </h3>
             <ul className="space-y-3">
                {analysis.strengths.slice(0, 3).map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5"></div>
                    {w}
                  </li>
                ))}
             </ul>
          </SpotlightCard>
        </div>

        {/* Chart Column */}
        <div className="lg:col-span-8">
          <SpotlightCard className="h-full flex flex-col p-6">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2">
              <Brain className="w-5 h-5 text-sky-400" /> Multi-dimensional Profile
            </h3>

            {/* Explicit height is required for Recharts to measure the container */}
            <div style={{ width: '100%', height: 420 }}>
              {/* Ensure chartData values are numeric */}
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData}>
                  <PolarGrid stroke={theme === 'dark' ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)"} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: theme === 'dark' ? '#cbd5e1' : '#334155', fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fill: theme === 'dark' ? '#94a3b8' : '#94a3b8', fontSize: 10 }} />
                  <Radar name="Profile" dataKey="A" stroke="#38bdf8" strokeWidth={2} fill="#0ea5e9" fillOpacity={0.28} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* Recommendations */}
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white animate-[fadeIn_0.9s_ease-out]">
        <Target className="w-6 h-6 text-sky-500" /> Recommended Careers
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 animate-[fadeIn_0.9s_ease-out]">
        {analysis.recommendations.length > 0 ? analysis.recommendations.map((rec, idx) => (
          <SpotlightCard key={idx} className="flex flex-col p-0">
            <div className="p-6 border-b border-slate-200 dark:border-[rgba(255,255,255,0.06)] bg-slate-50/50 dark:bg-[rgba(255,255,255,0.02)]">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold text-sky-700 dark:text-sky-300">{rec.title}</h3>
                <span className="bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-bold px-3 py-1 rounded-full border border-sky-200 dark:border-sky-500/30">
                  {rec.matchScore}% Match
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm mt-3 leading-relaxed">
                {rec.description}
              </p>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Why this fits</h4>
                <p className="text-sm text-slate-700 dark:text-slate-300">{rec.fitReason}</p>
              </div>

              <div>
                 <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Roadmap</h4>
                 <ul className="space-y-2">
                   {rec.roadmap.slice(0,3).map((step, i) => (
                     <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                       <span className="flex items-center justify-center w-5 h-5 rounded-full bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 text-xs font-bold shrink-0">
                         {i + 1}
                       </span>
                       {step}
                     </li>
                   ))}
                 </ul>
              </div>
            </div>
          </SpotlightCard>
        )) : (
            <div className="col-span-2 p-8 text-center border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-500">
                No specific recommendations found. Please retry the assessment.
            </div>
        )}
      </div>

      {/* Grounding & Actions */}
      <div className="no-print">
        <GroundingResults searchChunks={analysis.searchGrounding} mapsChunks={analysis.mapsGrounding} />
      </div>

      <div className="mt-12 flex flex-col sm:flex-row justify-center gap-4 no-print">
        <button 
          onClick={handleDownloadPDF}
          disabled={isGeneratingPdf}
          className="btn-primary px-8 py-3 rounded-full font-bold flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          {isGeneratingPdf ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />} 
          {isGeneratingPdf ? "Generating PDF..." : "Download PDF Report"}
        </button>
        <button 
          onClick={onRetake}
          className="px-8 py-3 rounded-full font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <RefreshCw className="w-5 h-5" /> Retake Test
        </button>
      </div>
    </div>
  );
};