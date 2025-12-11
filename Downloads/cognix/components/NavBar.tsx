import React, { useState } from 'react';
import { Menu, X, Sun, Moon, LayoutDashboard, AudioWaveform } from 'lucide-react';

interface NavBarProps {
  onStartClick: () => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
  onGoHome: () => void;
  onGoDashboard: () => void;
  onOpenVoice: () => void;
}

// Custom Futuristic Logo Component
const CognixLogo = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg 
    viewBox="0 0 100 100" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
    aria-label="Cognix Logo"
  >
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0.7" />
      </linearGradient>
    </defs>
    {/* Smooth Outer Arc */}
    <path 
      d="M20 50 C 20 20, 80 20, 80 50 C 80 80, 20 80, 20 50 Z" 
      stroke="url(#logoGradient)" 
      strokeWidth="8" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className="opacity-20"
    />
    {/* Inner Futuristic Curves */}
    <path 
      d="M30 50 C 30 35, 70 35, 70 50 C 70 65, 30 65, 30 50" 
      stroke="url(#logoGradient)" 
      strokeWidth="8" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    <circle cx="70" cy="50" r="6" fill="url(#logoGradient)" />
    <circle cx="30" cy="50" r="6" fill="url(#logoGradient)" />
  </svg>
);

export const NavBar: React.FC<NavBarProps> = ({ onStartClick, toggleTheme, isDarkMode, onGoHome, onGoDashboard, onOpenVoice }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const scrollToSection = (id: string) => {
    // If we are not on the landing page, go home first
    onGoHome(); 
    
    // Use a slight delay to allow React to render the LandingPage before scrolling
    setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, 300);
    
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-slate-200 dark:border-[rgba(255,255,255,0.06)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300" 
          onClick={onGoHome}
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onGoHome()}
        >
          <div className="text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform duration-300">
            <CognixLogo className="w-8 h-8" />
          </div>
          <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white font-sans">Cognix</span>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          <button onClick={() => scrollToSection('how-it-works')} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">How it works</button>
          <button onClick={() => scrollToSection('features')} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">Features</button>
          <button onClick={() => scrollToSection('testimonials')} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">Testimonials</button>
          <button onClick={onGoDashboard} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-white transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">
             <LayoutDashboard className="w-4 h-4" /> Dashboard
          </button>
        </div>

        {/* Desktop CTA & Theme Toggle */}
        <div className="hidden md:flex items-center gap-4">
          <button 
            onClick={onOpenVoice}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 transition-all font-medium text-sm animate-[pulse_3s_infinite] hover:scale-105 active:scale-95 hover:shadow-lg hover:shadow-cyan-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            title="Talk with AI"
          >
            <AudioWaveform className="w-4 h-4" />
            Live Voice
          </button>

          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 transition-all duration-300 hover:scale-110 hover:rotate-12 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          
          <button 
            onClick={onStartClick}
            className="btn-primary px-6 py-2.5 rounded-full font-semibold text-sm shadow-lg shadow-sky-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Start Career Test
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-4">
            <button 
                onClick={onOpenVoice}
                className="p-2 rounded-full text-cyan-500 bg-cyan-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
                <AudioWaveform className="w-5 h-5" />
            </button>
            <button 
                onClick={toggleTheme}
                className="p-2 rounded-full text-slate-500 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button className="text-slate-900 dark:text-slate-300 hover:text-sky-600 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded" onClick={toggleMenu}>
                {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 w-full bg-white dark:bg-[#0F1724] border-b border-slate-200 dark:border-[rgba(255,255,255,0.06)] p-6 flex flex-col gap-6 animate-in slide-in-from-top-5 shadow-xl">
          <button onClick={() => { toggleMenu(); onOpenVoice(); }} className="text-left text-lg font-bold text-cyan-500 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded"><AudioWaveform className="w-5 h-5" /> Talk with Cognix</button>
          <button onClick={() => scrollToSection('how-it-works')} className="text-left text-lg font-medium text-slate-900 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">How it works</button>
          <button onClick={() => scrollToSection('features')} className="text-left text-lg font-medium text-slate-900 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">Features</button>
          <button onClick={() => scrollToSection('testimonials')} className="text-left text-lg font-medium text-slate-900 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">Testimonials</button>
          <button onClick={() => { toggleMenu(); onGoDashboard(); }} className="text-left text-lg font-medium text-slate-900 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded">Dashboard</button>
          <button 
            onClick={() => {
              toggleMenu();
              onStartClick();
            }}
            className="btn-primary w-full py-4 rounded-xl font-bold text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Start Career Test
          </button>
        </div>
      )}
    </nav>
  );
};