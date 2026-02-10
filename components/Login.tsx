
import React, { useState, useEffect, useRef } from 'react';
import { Lock, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

const DEFAULT_PASSWORD = 'admin'; // Standard password for shop owner access

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Slight delay to provide a professional, secure feedback loop
    setTimeout(() => {
      if (password === DEFAULT_PASSWORD) {
        onLogin();
      } else {
        setError(true);
        setIsLoading(false);
        setPassword('');
        inputRef.current?.focus();
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-indigo-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Premium background decorations */}
      <div className="absolute top-[-15%] right-[-15%] w-[500px] h-[500px] bg-indigo-800 rounded-full blur-[120px] opacity-30 animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-yellow-600 rounded-full blur-[100px] opacity-10"></div>
      
      <div className="max-w-md w-full relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20">
          <div className="bg-indigo-700 p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent)] pointer-events-none"></div>
            <div className="w-24 h-24 bg-yellow-400 rounded-[2rem] flex items-center justify-center text-indigo-900 font-black text-5xl mx-auto shadow-2xl rotate-3 mb-6 relative z-10 border-4 border-white">
              H
            </div>
            <h1 className="text-white text-3xl font-black uppercase tracking-tight relative z-10">Haroon Gold Smith</h1>
            <div className="mt-2 inline-block px-3 py-1 bg-indigo-800/50 rounded-full border border-indigo-400/20 relative z-10">
              <p className="text-indigo-100 text-[10px] font-black uppercase tracking-[0.2em] opacity-90">Enterprise Ledger v2.0</p>
            </div>
          </div>

          <div className="p-10 pt-12">
            <div className="mb-10 text-center">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-tighter mb-4">
                <ShieldCheck size={14} className="text-indigo-500" />
                <span>Encrypted Entry Point</span>
              </div>
              <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">System Access</h2>
              <p className="text-gray-400 text-xs mt-2 font-medium">Please enter your master password to continue.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="relative group">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Administrator Pin</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-gray-300 group-focus-within:text-indigo-600 transition-colors">
                      <Lock size={20} />
                    </div>
                    <input
                      ref={inputRef}
                      type="password"
                      required
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className={`block w-full pl-14 pr-4 py-5 bg-gray-50 border-2 rounded-2xl text-lg font-black tracking-[0.5em] focus:outline-none transition-all placeholder:tracking-normal placeholder:font-bold ${
                        error 
                          ? 'border-rose-100 bg-rose-50 text-rose-900 focus:border-rose-300' 
                          : 'border-gray-100 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-100'
                      }`}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError(false);
                      }}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-center space-x-3 text-rose-600 bg-rose-50 p-4 rounded-2xl border border-rose-100 animate-in slide-in-from-top-2">
                  <AlertCircle size={20} className="shrink-0" />
                  <span className="text-[11px] font-black uppercase leading-tight">Access Denied: The password you entered is incorrect.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="group relative w-full bg-indigo-900 hover:bg-black text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.25em] shadow-2xl shadow-indigo-200 flex items-center justify-center space-x-4 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Unlock Dashboard</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="bg-gray-50 p-8 text-center border-t border-gray-100">
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
              Haroon Gold Smith &copy; {new Date().getFullYear()} Official Shop Utility
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
