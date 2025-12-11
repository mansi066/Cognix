import React, { useEffect, useState, useRef } from 'react';
import { SpotlightCard } from './SpotlightCard';
import { ChevronRight, Brain, Target, FileText, Sparkles, Zap, BarChart3, Fingerprint, Layers, Quote, Mail, Send, Sun, CloudRain, Snowflake, CheckCircle2 } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface LandingPageProps {
  onStartClick: () => void;
}

const CHART_DATA = [
  { subject: 'Logic', A: 95, fullMark: 100 },
  { subject: 'Creative', A: 85, fullMark: 100 },
  { subject: 'Social', A: 65, fullMark: 100 },
  { subject: 'Verbal', A: 75, fullMark: 100 },
  { subject: 'Analytical', A: 90, fullMark: 100 },
  { subject: 'Tech', A: 80, fullMark: 100 },
];

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  color: string;
  delay?: number;
}

const FeatureCardLarge: React.FC<FeatureCardProps> = ({ icon, title, desc, color, delay = 0 }) => (
  <div 
    className="group relative p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl overflow-hidden animate-[slideUp_0.8s_ease-out_forwards] opacity-0" 
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-10 rounded-bl-full group-hover:opacity-20 transition-all duration-500 ease-out`} />
    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">{title}</h3>
    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
      {desc}
    </p>
  </div>
);

const ScrollReveal = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1) transform ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// --- Dynamic Environment Components ---

type WeatherType = 'sun' | 'rain' | 'snow';

const WeatherCanvas = ({ weather }: { weather: WeatherType }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: any[] = [];
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const count = weather === 'rain' ? 300 : weather === 'snow' ? 150 : 0;
      for (let i = 0; i < count; i++) {
        particles.push(createParticle());
      }
    };

    const createParticle = () => {
      const w = canvas.width;
      const h = canvas.height;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 0.5 + 0.5, // Depth for parallax/speed
        speedY: weather === 'rain' ? Math.random() * 15 + 10 : Math.random() * 2 + 1,
        speedX: weather === 'rain' ? Math.random() * 2 - 1 : Math.random() * 2 - 1,
        length: weather === 'rain' ? Math.random() * 20 + 10 : 0,
        radius: weather === 'snow' ? Math.random() * 3 + 1 : 0,
        opacity: Math.random() * 0.5 + 0.3
      };
    };

    const update = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (weather === 'sun') return;

      // Darken overlay for rain/snow
      if (weather === 'rain') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.6)';
        ctx.lineWidth = 1.5;
      } else if (weather === 'snow') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      }

      particles.forEach(p => {
        // Movement
        p.y += p.speedY * p.z;
        p.x += p.speedX * p.z;

        // Mouse Interaction (Repulsion)
        const dx = p.x - mouseRef.current.x;
        const dy = p.y - mouseRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const interactionRadius = 150;

        if (dist < interactionRadius) {
           const force = (interactionRadius - dist) / interactionRadius;
           const angle = Math.atan2(dy, dx);
           p.x += Math.cos(angle) * force * 5;
           p.y += Math.sin(angle) * force * 5;
        }

        // Reset if out of bounds
        if (p.y > canvas.height) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width || p.x < 0) {
            p.x = Math.random() * canvas.width;
        }

        // Draw
        ctx.beginPath();
        if (weather === 'rain') {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.speedX * 2, p.y + p.length);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * p.z, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(update);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    
    resize();
    update();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [weather]);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
};

const TiltContainer = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [glow, setGlow] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Limit rotation to avoid extreme angles
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;

    setRotation({ x: rotateX, y: rotateY });
    setGlow({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  return (
    <div 
      className="perspective-1000"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        ref={ref}
        className="transition-transform duration-200 ease-out will-change-transform"
        style={{ 
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
        <div 
            className="absolute inset-0 pointer-events-none rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-500"
            style={{
                background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.15) 0%, transparent 80%)`,
                zIndex: 10
            }}
        />
      </div>
    </div>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({ onStartClick }) => {
  const [mounted, setMounted] = useState(false);
  const [weather, setWeather] = useState<WeatherType>('sun');

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-0 overflow-hidden relative selection:bg-cyan-500/30">
      
      <WeatherCanvas weather={weather} />

      <div className={`aurora-bg transition-opacity duration-1000 ${weather === 'sun' ? 'opacity-100' : 'opacity-30'}`}>
        <div className="aurora-blob aurora-1"></div>
        <div className="aurora-blob aurora-2"></div>
        <div className="aurora-blob aurora-3"></div>
      </div>

      {/* Environment Controls */}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-2 p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-xl transition-all hover:bg-white/20">
         <button onClick={() => setWeather('sun')} className={`p-3 rounded-full transition-all duration-300 ${weather === 'sun' ? 'bg-amber-400 text-white shadow-[0_0_15px_#fbbf24]' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}><Sun className={`w-5 h-5 ${weather === 'sun' ? 'animate-[spin_10s_linear_infinite]' : ''}`} /></button>
         <button onClick={() => setWeather('rain')} className={`p-3 rounded-full transition-all duration-300 ${weather === 'rain' ? 'bg-blue-500 text-white shadow-[0_0_15px_#3b82f6]' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}><CloudRain className={`w-5 h-5 ${weather === 'rain' ? 'animate-bounce' : ''}`} /></button>
         <button onClick={() => setWeather('snow')} className={`p-3 rounded-full transition-all duration-300 ${weather === 'snow' ? 'bg-slate-200 text-slate-800 shadow-[0_0_15px_white]' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}><Snowflake className={`w-5 h-5 ${weather === 'snow' ? 'animate-spin' : ''}`} /></button>
      </div>

      <section className="relative max-w-7xl mx-auto px-6 mb-32 flex flex-col items-center text-center z-10">
        <div className={`mb-8 transition-all duration-700 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
           <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 backdrop-blur-md shadow-lg shadow-sky-500/5 dark:shadow-sky-900/20 hover:scale-105 transition-transform duration-300 cursor-default">
              <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400 animate-pulse" />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-widest">Powered by Cognix AI</span>
           </div>
        </div>

        <h1 className={`text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 leading-tight max-w-4xl transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1) delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          Discover your ideal <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-cyan-600 to-sky-500 dark:from-white dark:via-sky-200 dark:to-slate-400 animate-gradient-x">career path</span> with Cognix.
        </h1>

        <p className={`text-lg text-slate-600 dark:text-slate-300 max-w-2xl mb-10 leading-relaxed transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1) delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          Unsure about your future? Answer a quick psychometric & cognitive test, and let Cognix's intelligent engine analyze your unique profile to suggest the perfect degrees or job roles.
        </p>

        <div className={`flex flex-col sm:flex-row gap-4 mb-24 transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1) delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <button 
            onClick={onStartClick}
            className="btn-primary px-8 py-4 rounded-full font-bold text-base flex items-center gap-2 shadow-[0_0_30px_rgba(14,165,233,0.3)] hover:shadow-[0_0_50px_rgba(6,182,212,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 hover:-translate-y-1 transition-all duration-300"
          >
            Start Career Test <ChevronRight className="w-4 h-4" />
          </button>
          <button 
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({behavior:'smooth'})}
            className="px-8 py-4 rounded-full font-bold text-base text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            See how it works
          </button>
        </div>

        <div className={`w-full max-w-5xl mx-auto transition-all duration-1000 delay-700 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
          <div className="animate-float">
            <TiltContainer>
              <div className="relative rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-white/80 dark:bg-[#0B0D14]/80 backdrop-blur-xl shadow-2xl shadow-sky-500/10 dark:shadow-sky-900/20 overflow-hidden">
                <div className="h-12 border-b border-slate-200 dark:border-slate-800 flex items-center px-4 gap-2 bg-slate-50/50 dark:bg-slate-900/50">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                  </div>
                  <div className="ml-4 h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-full" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                  <div className="hidden md:block col-span-2 border-r border-slate-200 dark:border-slate-800 p-4 space-y-4 bg-slate-50/30 dark:bg-slate-900/30">
                      <div className="h-8 w-8 bg-sky-500 rounded-lg mb-6 opacity-80" />
                      <div className="space-y-2">
                        {[1,2,3,4].map(i => <div key={i} className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full" />)}
                      </div>
                  </div>
                  <div className="col-span-12 md:col-span-10 p-6 md:p-8">
                      <div className="flex justify-between items-center mb-8">
                        <div>
                          <div className="h-2 w-16 bg-sky-400 rounded-full mb-2" />
                          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Cognix Analysis</h3>
                        </div>
                        <div className="flex gap-2">
                          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-md" />
                          <div className="h-8 w-20 bg-sky-600 rounded-md" />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative h-64 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 p-2 flex items-center justify-center overflow-hidden group">
                            <div className="absolute top-2 right-2 flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></div>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">Ability Profile</span>
                            </div>
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={CHART_DATA}>
                                <PolarGrid stroke="rgba(148, 163, 184, 0.2)" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar name="Profile" dataKey="A" stroke="#38bdf8" strokeWidth={2} fill="#0ea5e9" fillOpacity={0.4} className="group-hover:opacity-80 transition-opacity duration-300" />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/50">
                              <div className="flex justify-between mb-2">
                                  <span className="text-slate-500 dark:text-slate-400 text-sm">Psychometric Fit</span>
                                  <span className="text-emerald-500 dark:text-emerald-400 text-sm">92%</span>
                              </div>
                              <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full w-[92%] bg-emerald-500 animate-[shimmer_2s_infinite]" />
                              </div>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/50">
                              <div className="flex justify-between mb-2">
                                  <span className="text-slate-500 dark:text-slate-400 text-sm">Logic Score</span>
                                  <span className="text-cyan-500 dark:text-cyan-400 text-sm">88%</span>
                              </div>
                              <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full w-[88%] bg-cyan-500 animate-[shimmer_2s_infinite]" />
                              </div>
                            </div>
                            <div className="flex gap-2">
                                <div className="flex-1 p-3 rounded-lg bg-sky-50 dark:bg-sky-900/10 border border-sky-100 dark:border-sky-500/20 text-center"><div className="text-xl font-bold text-sky-600 dark:text-sky-400">High</div><div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wide">Cognitive</div></div>
                                <div className="flex-1 p-3 rounded-lg bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-100 dark:border-cyan-500/20 text-center"><div className="text-xl font-bold text-cyan-600 dark:text-cyan-400">ENTJ</div><div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wide">Type</div></div>
                            </div>
                        </div>
                      </div>
                  </div>
                </div>
              </div>
            </TiltContainer>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 mb-32 scroll-mt-24">
        <div className="text-center mb-16 animate-[fadeIn_0.5s_ease-out]">
          <span className="text-sky-500 dark:text-sky-400 font-semibold tracking-wider text-sm uppercase">Simple Process</span>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mt-2">How It Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
           {/* Connecting Line (Desktop) */}
           <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-sky-500/0 via-sky-500/50 to-sky-500/0 z-0" />
           
           {[
             { 
               icon: <FileText className="w-6 h-6 text-white" />, 
               title: "1. Create Profile", 
               desc: "Enter your grade, interests, and hobbies to tailor the experience.",
               color: "from-blue-400 to-blue-600"
             },
             { 
               icon: <Brain className="w-6 h-6 text-white" />, 
               title: "2. AI Assessment", 
               desc: "Answer 15 adaptive questions analyzing logic, personality, and aptitude.",
               color: "from-indigo-400 to-indigo-600"
             },
             { 
               icon: <Target className="w-6 h-6 text-white" />, 
               title: "3. Get Roadmap", 
               desc: "Receive a detailed career path, skills gap analysis, and download pdf report.",
               color: "from-violet-400 to-violet-600"
             }
           ].map((step, idx) => (
             <ScrollReveal key={idx} delay={idx * 200}>
               <div className="relative z-10 flex flex-col items-center text-center group">
                 <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-6 shadow-xl shadow-sky-500/20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 border border-white/10 relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {step.icon}
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-sky-500 transition-colors">{step.title}</h3>
                 <p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-xs">{step.desc}</p>
               </div>
             </ScrollReveal>
           ))}
        </div>
      </section>

      <section id="features" className="max-w-7xl mx-auto px-6 mb-32 scroll-mt-24">
        <div className="text-center mb-16">
          <span className="text-sky-500 dark:text-sky-400 font-semibold tracking-wider text-sm uppercase">AI-Powered</span>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mt-2">Comprehensive Analysis</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           <FeatureCardLarge icon={<Fingerprint className="w-6 h-6 text-white" />} title="Psychometric" desc="Deep dive into personality traits." color="from-cyan-500 to-sky-600" delay={0} />
           <FeatureCardLarge icon={<Zap className="w-6 h-6 text-white" />} title="Cognitive" desc="Test logical & creative thinking." color="from-sky-500 to-blue-500" delay={150} />
           <FeatureCardLarge icon={<Layers className="w-6 h-6 text-white" />} title="Career Match" desc="AI matches you to 500+ paths." color="from-teal-500 to-emerald-600" delay={300} />
        </div>
      </section>

      <section id="testimonials" className="max-w-7xl mx-auto px-6 mb-32 scroll-mt-24">
        <div className="text-center mb-16">
          <span className="text-emerald-500 dark:text-emerald-400 font-semibold tracking-wider text-sm uppercase">Success Stories</span>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mt-2">Student Journeys</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollReveal delay={0}>
            <SpotlightCard className="p-8 h-full">
               <Quote className="w-8 h-8 text-sky-500 mb-6 opacity-50" />
               <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed mb-6">"I was completely torn between Engineering and Design. The cognitive test showed I had strong visual reasoning skills, which gave me the confidence to pursue UI/UX."</p>
               <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden ring-2 ring-slate-100 dark:ring-slate-800"><img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" alt="Sarah J" className="w-full h-full object-cover" /></div>
                  <div><h4 className="font-bold text-slate-900 dark:text-white">Sarah Jenkins</h4><p className="text-xs text-slate-500 dark:text-slate-400">Design Student, NY</p></div>
               </div>
            </SpotlightCard>
          </ScrollReveal>
          <ScrollReveal delay={200}>
            <SpotlightCard className="p-8 h-full">
               <Quote className="w-8 h-8 text-sky-500 mb-6 opacity-50" />
               <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed mb-6">"The roadmap feature is a game changer. It didn't just tell me 'Data Science', it gave me the exact skills and courses I needed to focus on."</p>
               <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden ring-2 ring-slate-100 dark:ring-slate-800"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150" alt="Michael C" className="w-full h-full object-cover" /></div>
                  <div><h4 className="font-bold text-slate-900 dark:text-white">Michael Chen</h4><p className="text-xs text-slate-500 dark:text-slate-400">Data Analyst, SF</p></div>
               </div>
            </SpotlightCard>
          </ScrollReveal>
          <ScrollReveal delay={400}>
            <SpotlightCard className="p-8 h-full">
               <Quote className="w-8 h-8 text-sky-500 mb-6 opacity-50" />
               <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed mb-6">"Honestly, I was skeptical about AI career advice, but the personality breakdown was frighteningly accurate. It helped me realize why I felt burnout."</p>
               <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden ring-2 ring-slate-100 dark:ring-slate-800"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150" alt="Priya P" className="w-full h-full object-cover" /></div>
                  <div><h4 className="font-bold text-slate-900 dark:text-white">Priya Patel</h4><p className="text-xs text-slate-500 dark:text-slate-400">MBA Candidate</p></div>
               </div>
            </SpotlightCard>
          </ScrollReveal>
        </div>
      </section>

      <section id="contact" className="synthwave-container py-32">
        <div className="synthwave-stars"></div>
        <div className="synthwave-sun animate-float-delayed"></div>
        <div className="synthwave-grid"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
            <div className="mb-10 animate-[fadeIn_1s_ease-out]">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">Join the Future</h2>
                <p className="text-slate-300 text-lg max-w-lg mx-auto drop-shadow-md">Get cutting-edge career insights delivered at lightspeed. Subscribe to our newsletter today.</p>
            </div>
            <form className="w-full max-w-md mx-auto flex flex-col md:flex-row gap-3 animate-[slideUp_1s_ease-out_0.2s] opacity-0 [animation-fill-mode:forwards]" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Enter your email address" className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-transparent transition-all shadow-[0_0_15px_rgba(14,165,233,0.2)] focus:shadow-[0_0_25px_rgba(14,165,233,0.4)]" />
              <button className="px-8 py-4 rounded-full font-bold text-white bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.5)] transform hover:scale-105 active:scale-95 hover:shadow-cyan-500/50 transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">Subscribe <Send className="w-4 h-4" /></button>
            </form>
            <div className="mt-16 flex justify-center gap-8 text-white/40 text-sm animate-[fadeIn_1s_ease-out_0.5s] opacity-0 [animation-fill-mode:forwards]">
               <a href="#" className="hover:text-white transition-colors hover:drop-shadow-[0_0_5px_white]">Twitter</a>
               <a href="#" className="hover:text-white transition-colors hover:drop-shadow-[0_0_5px_white]">Instagram</a>
               <a href="#" className="hover:text-white transition-colors hover:drop-shadow-[0_0_5px_white]">LinkedIn</a>
            </div>
        </div>
      </section>
    </div>
  );
};