import React, { useState, useEffect } from 'react';
import { UserProfile, Question, AssessmentResult, AIAnalysisResult } from './types';
import { generateQuestions, analyzeCareerPath } from './services/geminiService';
import { SpotlightCard } from './components/SpotlightCard';
import { NavBar } from './components/NavBar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { UserDashboard } from './components/UserDashboard';
import { ChatBot } from './components/ChatBot';
import { VoiceAssistant } from './components/VoiceAssistant';
import { 
  AlertCircle,
  X,
  AlertTriangle,
  ChevronRight,
  BookOpen,
  Target,
  ChevronDown
} from 'lucide-react';

const INITIAL_PROFILE: UserProfile = {
  name: '',
  mode: null,
  gradeOrYear: '',
  favoriteSubjects: [],
  hobbies: []
};

// Predefined Options for Dropdowns
const GRADE_OPTIONS = [
  "9th Grade", 
  "10th Grade", 
  "11th Grade", 
  "12th Grade",
  "College Freshman (Year 1)", 
  "College Sophomore (Year 2)", 
  "College Junior (Year 3)", 
  "College Senior (Year 4)",
  "Graduate Student", 
  "Working Professional"
];

const SUBJECT_OPTIONS = [
  "Computer Science & Technology",
  "Engineering (Mechanical, Electrical, Civil)",
  "Mathematics & Statistics",
  "Physics & Astronomy",
  "Chemistry & Chemical Engineering",
  "Biology & Life Sciences",
  "Medicine & Healthcare",
  "Psychology & Neuroscience",
  "Business, Finance & Economics",
  "Marketing, Media & Communications",
  "Law, Politics & International Relations",
  "History, Philosophy & Theology",
  "Literature, Languages & Writing",
  "Visual Arts, Design & Architecture",
  "Music & Performing Arts",
  "Education & Teaching",
  "Environmental Science & Sustainability"
];

// Default sample report for first-time users
const DEFAULT_REPORT: AIAnalysisResult = {
  summary: "This sample report showcases a strong aptitude for analytical thinking and creative problem-solving. The profile suggests a good fit for technology and design-oriented roles.",
  recommendations: [
    {
      title: "UX/UI Designer",
      description: "Design user-friendly interfaces for digital products.",
      fitReason: "Balances your artistic interest with logic.",
      matchScore: 94,
      roadmap: ["Learn Figma", "Build Portfolio", "Apply for internships"]
    },
    {
      title: "Data Analyst",
      description: "Interpret complex data to help companies make decisions.",
      fitReason: "Matches high cognitive scores in math and logic.",
      matchScore: 88,
      roadmap: ["Learn Python/SQL", "Master Excel", "Data Visualization"]
    }
  ],
  strengths: ["Analytical Thinking", "Visual Creativity", "Problem Solving"],
  weaknesses: ["Public Speaking"],
  radarData: [
    { subject: "Realistic", score: 65, fullMark: 100 },
    { subject: "Investigative", score: 85, fullMark: 100 },
    { subject: "Artistic", score: 90, fullMark: 100 },
    { subject: "Social", score: 40, fullMark: 100 },
    { subject: "Enterprising", score: 60, fullMark: 100 },
    { subject: "Conventional", score: 70, fullMark: 100 },
    { subject: "Logic (Cog)", score: 95, fullMark: 100 },
    { subject: "Verbal (Cog)", score: 80, fullMark: 100 }
  ],
  timestamp: new Date().toISOString()
};

export default function App() {
  // Theme Management
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const [step, setStep] = useState<'welcome' | 'setup' | 'assessment' | 'analyzing' | 'results' | 'user-dashboard'>('welcome');
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [assessmentResults, setAssessmentResults] = useState<AssessmentResult | null>(null);
  
  // History State
  const [savedReports, setSavedReports] = useState<AIAnalysisResult[]>([]);
  
  // Voice Assistant State
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ai_career_reports');
    if (saved) {
      setSavedReports(JSON.parse(saved));
    } else {
      // Seed with default if empty
      setSavedReports([DEFAULT_REPORT]);
    }
  }, []);

  const saveReport = (newReport: AIAnalysisResult) => {
    const updated = [newReport, ...savedReports];
    setSavedReports(updated);
    localStorage.setItem('ai_career_reports', JSON.stringify(updated));
  };

  const [loadingMsg, setLoadingMsg] = useState("");
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const goHome = () => {
    setStep('welcome');
    setProfile(INITIAL_PROFILE);
    setAnswers({});
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setAnalysis(null);
    window.scrollTo(0,0);
  };

  const goToDashboard = () => {
    setStep('user-dashboard');
    window.scrollTo(0,0);
  };

  const startFlow = () => {
    if (step !== 'welcome') {
      setStep('welcome');
    }
    setTimeout(() => {
        document.getElementById('mode-selection')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleModeSelect = (mode: 'high-school' | 'college') => {
    setProfile(p => ({ ...p, mode }));
    setStep('setup');
    setError(null);
    window.scrollTo(0, 0);
  };

  const startAssessment = async () => {
    if (!profile.name.trim()) {
        setValidationError("Please enter your name.");
        return;
    }
    if (!profile.gradeOrYear.trim()) {
        setValidationError("Please select your current grade or year.");
        return;
    }
    if (profile.favoriteSubjects.length === 0 || !profile.favoriteSubjects[0].trim()) {
        setValidationError("Please select an area of interest.");
        return;
    }
    setValidationError(null);
    setError(null);

    setLoadingMsg(`Hi ${profile.name}, Cognix is generating personalized questions for you...`);
    setStep('analyzing');
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            (err) => console.log("Location denied")
        );
    }

    try {
      const qs = await generateQuestions(profile);
      setQuestions(qs);
      setStep('assessment');
    } catch (e: any) {
      setError("Unable to generate questions. Please check your connection and try again.");
      setStep('setup');
    }
  };

  const handleAnswer = (val: string | number) => {
    setAnswers(prev => ({ ...prev, [questions[currentQuestionIndex].id]: val }));
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishAssessment();
    }
  };

  const finishAssessment = async () => {
    setError(null);
    setLoadingMsg("Analyzing your cognitive profile...");
    setStep('analyzing');

    const result: AssessmentResult = {
      interestScores: {},
      personalityScores: {},
      cognitiveScores: {},
      rawAnswers: answers
    };

    questions.forEach(q => {
       const answer = answers[q.id];
       if (!answer) return;

       if (q.type === 'interest') {
          result.interestScores[q.category || 'General'] = (result.interestScores[q.category || 'General'] || 0) + (Number(answer) || 0);
       } else if (q.type === 'personality') {
          result.personalityScores[q.category || 'General'] = (result.personalityScores[q.category || 'General'] || 0) + (Number(answer) || 0);
       } else if (q.type === 'cognitive') {
           result.cognitiveScores[q.category || 'General'] = (result.cognitiveScores[q.category || 'General'] || 0) + 1;
       }
    });

    setAssessmentResults(result);

    try {
      const analysisData = await analyzeCareerPath(profile, result, userLocation);
      setAnalysis(analysisData);
      saveReport(analysisData); // Save to history immediately
      setStep('results');
    } catch (e: any) {
      console.error(e);
      setError("We encountered an issue analyzing your results. Please try again.");
      setStep('assessment');
      setCurrentQuestionIndex(questions.length - 1);
    }
  };

  const renderError = () => {
    if (!error) return null;
    return (
        <div className="max-w-xl mx-auto mb-6 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-200 p-4 rounded-xl border border-red-200 dark:border-red-500/20 flex items-start gap-3 shadow-lg animate-[fadeIn_0.3s_ease-in-out]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1">
                <p className="font-semibold text-sm">Error</p>
                <p className="text-sm opacity-90">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 p-1 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">
                <X className="w-4 h-4" />
            </button>
        </div>
    );
  };

  const renderModeSelection = () => (
    <div id="mode-selection" className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-900/50 transition-colors duration-500">
      <h2 className="text-3xl font-bold mb-8 text-slate-900 dark:text-white">Select Your Level</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
        <button 
          onClick={() => handleModeSelect('high-school')}
          className="group relative overflow-hidden bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 p-8 rounded-2xl text-left transition-all hover:scale-105 hover:shadow-2xl hover:shadow-sky-500/20 shadow-sm duration-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity">
            <BookOpen className="w-24 h-24 text-slate-900 dark:text-white" />
          </div>
          <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">I'm a Student</h3>
          <p className="text-slate-600 dark:text-sky-200">High School (Class 9-12)</p>
          <div className="mt-6 flex items-center text-sky-600 dark:text-sky-300 font-semibold group-hover:dark:text-white transition-colors">
            Find Degree Streams <ChevronRight className="w-4 h-4 ml-1" />
          </div>
        </button>

        <button 
          onClick={() => handleModeSelect('college')}
          className="group relative overflow-hidden bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 p-8 rounded-2xl text-left transition-all hover:scale-105 hover:shadow-2xl hover:shadow-sky-500/20 shadow-sm duration-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity">
            <Target className="w-24 h-24 text-slate-900 dark:text-white" />
          </div>
          <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">I'm a Graduate</h3>
          <p className="text-slate-600 dark:text-sky-200">College / University</p>
          <div className="mt-6 flex items-center text-sky-600 dark:text-sky-300 font-semibold group-hover:dark:text-white transition-colors">
            Find Job Roles <ChevronRight className="w-4 h-4 ml-1" />
          </div>
        </button>
      </div>
    </div>
  );

  const renderSetup = () => (
    <div className="pt-32 pb-20 px-6 min-h-screen">
      <div className="max-w-xl mx-auto">
        {renderError()}
        <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">Tell us a bit about yourself</h2>
        <SpotlightCard noHover className="p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Name <span className="text-red-500 dark:text-red-400">*</span></label>
              <input 
                type="text" 
                className={`w-full bg-slate-50 dark:bg-slate-900/50 border rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-300 outline-none transition-all ${validationError && !profile.name ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
                placeholder="e.g., Alex Smith"
                value={profile.name}
                onChange={e => {
                    setProfile({...profile, name: e.target.value});
                    setValidationError(null);
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Current Grade / Year <span className="text-red-500 dark:text-red-400">*</span></label>
              <div className="relative">
                <select
                    className={`w-full bg-slate-50 dark:bg-slate-900/50 border rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-300 outline-none transition-all appearance-none cursor-pointer ${validationError && !profile.gradeOrYear ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
                    value={profile.gradeOrYear}
                    onChange={e => {
                        setProfile({...profile, gradeOrYear: e.target.value});
                        setValidationError(null);
                    }}
                >
                    <option value="" disabled>Select your current stage...</option>
                    {GRADE_OPTIONS.map((grade) => (
                        <option key={grade} value={grade}>{grade}</option>
                    ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Primary Interest / Field <span className="text-red-500 dark:text-red-400">*</span></label>
              <div className="relative">
                <select 
                    className={`w-full bg-slate-50 dark:bg-slate-900/50 border rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-300 outline-none transition-all appearance-none cursor-pointer ${validationError && profile.favoriteSubjects.length === 0 ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
                    value={profile.favoriteSubjects[0] || ''}
                    onChange={e => {
                        setProfile({...profile, favoriteSubjects: [e.target.value]});
                        setValidationError(null);
                    }}
                >
                    <option value="" disabled>Select a field you are interested in...</option>
                    {SUBJECT_OPTIONS.map((subject) => (
                        <option key={subject} value={subject}>{subject}</option>
                    ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
              <p className="text-xs text-slate-500 mt-2">Cognix will generate a tailored assessment based on this selection.</p>
            </div>
            
            {validationError && (
                 <p className="text-sm text-red-500 dark:text-red-400 flex items-center gap-1">
                     <AlertTriangle className="w-4 h-4" /> {validationError}
                 </p>
            )}

            <button 
              onClick={startAssessment}
              className="w-full btn-primary py-4 rounded-xl font-bold text-lg shadow-lg shadow-sky-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              Start AI Assessment
            </button>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );

  const renderAssessment = () => {
    const q = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex) / questions.length) * 100;

    return (
      <div className="pt-32 pb-20 px-6 min-h-screen">
        <div className="max-w-2xl mx-auto">
          {renderError()}
          <div className="mb-8">
            <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-sky-500 transition-all duration-500 shadow-[0_0_10px_rgba(14,165,233,0.5)]" style={{ width: `${progress}%` }}></div>
            </div>
            <div className="flex justify-between mt-3 text-sm text-slate-500 dark:text-slate-400">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span className="uppercase font-semibold tracking-wider text-sky-600 dark:text-sky-400 text-xs px-2 py-1 bg-sky-100 dark:bg-sky-500/10 rounded">{q.type}</span>
            </div>
          </div>

          <SpotlightCard noHover className="p-8 min-h-[350px] flex flex-col justify-center relative">
            <h3 className="text-2xl font-medium text-slate-900 dark:text-white mb-10 leading-relaxed">{q.text}</h3>

            {q.type === 'cognitive' && q.options ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {q.options.map((opt, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleAnswer(opt)}
                    className="p-4 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-500/20 hover:border-sky-200 dark:hover:border-sky-500/50 hover:text-sky-700 dark:hover:text-white text-slate-700 dark:text-slate-300 transition-all duration-200 text-left shadow-sm dark:shadow-none hover:-translate-y-1 hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex justify-between items-center gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    onClick={() => handleAnswer(val)}
                    className={`w-12 h-12 md:w-16 md:h-16 rounded-full border-2 flex items-center justify-center text-lg font-bold transition-all duration-200 hover:scale-110 hover:shadow-lg active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300
                      ${val === 1 ? 'border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10' : 
                        val === 5 ? 'border-emerald-500/30 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10' : 
                        'border-slate-300 dark:border-slate-600 text-slate-400 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-slate-400 dark:hover:border-slate-500'}`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            )}
             {q.type !== 'cognitive' && (
               <div className="flex justify-between px-2 mt-6 text-xs font-medium text-slate-400 uppercase tracking-widest">
                 <span>Disagree</span>
                 <span>Agree</span>
               </div>
             )}
          </SpotlightCard>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300 selection:bg-sky-500/30">
      <NavBar 
        onStartClick={startFlow} 
        toggleTheme={toggleTheme} 
        isDarkMode={theme === 'dark'} 
        onGoHome={goHome} 
        onGoDashboard={goToDashboard}
        onOpenVoice={() => setIsVoiceOpen(true)}
      />
      
      <main>
        {step === 'welcome' && (
          <>
            <LandingPage onStartClick={startFlow} />
            {renderModeSelection()}
          </>
        )}
        
        {step === 'setup' && renderSetup()}
        {step === 'assessment' && renderAssessment()}
        
        {step === 'analyzing' && (
            <Dashboard 
                isLoading={true} 
                loadingMessage={loadingMsg}
                onRetake={goHome} 
                theme={theme} 
                analysis={null}
                assessmentResults={null}
            />
        )}
        
        {step === 'results' && analysis && (
          <Dashboard 
            analysis={analysis}
            assessmentResults={assessmentResults}
            onRetake={goHome}
            theme={theme}
            isLoading={false}
          />
        )}

        {step === 'user-dashboard' && (
           <UserDashboard 
             reports={savedReports}
             onStartNew={startFlow}
             onViewReport={(report) => {
               setAnalysis(report);
               setStep('results');
               window.scrollTo(0,0);
             }}
           />
        )}
      </main>

      {/* Voice Assistant Overlay */}
      <VoiceAssistant 
        isOpen={isVoiceOpen} 
        onClose={() => setIsVoiceOpen(false)} 
        userName={profile.name}
      />

      <div className="no-print">
         <ChatBot profile={profile} analysis={analysis} />
      </div>
    </div>
  );
}