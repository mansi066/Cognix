import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/geminiService';
import { MessageCircle, X, Send, Bot, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { UserProfile, AIAnalysisResult } from '../types';
import { Content } from '@google/genai';

interface ChatBotProps {
  profile: UserProfile;
  analysis: AIAnalysisResult | null;
}

export const ChatBot: React.FC<ChatBotProps> = ({ profile, analysis }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: 'Hi! I am Cognix, your AI Career Navigator. Ask me anything about degrees, skills, or job trends.' }
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsStreaming(true);

    try {
      // Filter out the initial welcome message from API history to avoid role confusion
      // Use proper Content type structure from @google/genai
      const apiHistory: Content[] = messages.slice(1).map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // Create context string from profile and analysis
      let context = "";
      if (profile.name) context += `User Name: ${profile.name}. `;
      if (profile.gradeOrYear) context += `Current Stage: ${profile.gradeOrYear}. `;
      if (profile.favoriteSubjects && profile.favoriteSubjects.length > 0) {
        context += `Interests: ${profile.favoriteSubjects.join(", ")}. `;
      }
      if (analysis) {
        context += `Assessment Summary: ${analysis.summary}. `;
        if (analysis.recommendations && analysis.recommendations.length > 0) {
           context += `Top Career Recommendation: ${analysis.recommendations[0].title}. `;
        }
      }

      const stream = await sendChatMessage(apiHistory, userMsg, context);
      
      let fullResponse = "";
      setMessages(prev => [...prev, { role: 'model', text: "" }]);

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          fullResponse += text;
          setMessages(prev => {
            const newArr = [...prev];
            newArr[newArr.length - 1].text = fullResponse;
            return newArr;
          });
        }
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting right now. Please try again in a moment." }]);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-sky-600 hover:bg-sky-500 text-white p-4 rounded-full shadow-lg shadow-sky-500/30 transition-all duration-300 hover:scale-110 active:scale-90 hover:shadow-sky-500/50 z-50 flex items-center gap-2 border border-sky-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="font-medium hidden sm:inline">Ask Cognix</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[90vw] sm:w-[400px] h-[500px] glass-panel rounded-2xl shadow-2xl flex flex-col border border-slate-200 dark:border-[rgba(255,255,255,0.1)] z-50 overflow-hidden animate-in slide-in-from-bottom-5 bg-white dark:bg-slate-900">
          {/* Header */}
          <div className="bg-sky-600/90 backdrop-blur-sm p-4 text-white flex justify-between items-center border-b border-sky-500/30">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <h3 className="font-semibold">Cognix Assistant</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/80">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-xl p-3 text-sm leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-sky-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-none shadow-sm'
                }`}>
                  <ReactMarkdown>{m.text}</ReactMarkdown>
                </div>
              </div>
            ))}
            {isStreaming && (
                <div className="flex justify-start">
                    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl rounded-tl-none shadow-sm">
                        <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about careers..."
              className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-full px-4 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-300"
            />
            <button 
                onClick={handleSend}
                disabled={isStreaming || !input.trim()}
                className="bg-sky-600 text-white p-2 rounded-full hover:bg-sky-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 transition-all duration-300 hover:scale-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};