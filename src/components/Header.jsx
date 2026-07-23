import React from 'react';
import { HeartPulse, ShieldAlert, PenSquare, Database } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, isConnected }) {
  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 px-4 py-3">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Brand Logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setActiveTab('public-view')}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-red-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-rose-500/20">
            <HeartPulse className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <span className="font-heading font-extrabold text-xl tracking-tight text-white block leading-none">
              LifeTag <span className="text-rose-500">QR</span>
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Sistema de Emergência Médica
            </span>
          </div>
        </div>

        {/* Status Indicator & View Switcher Tabs */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>Supabase: Connected</span>
          </div>

          <nav className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs sm:text-sm font-medium">
            <button
              onClick={() => setActiveTab('public-view')}
              className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                activeTab === 'public-view'
                  ? 'bg-rose-600 text-white font-semibold shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Visão do Socorrista</span>
            </button>


            <button
              onClick={() => setActiveTab('user-editor')}
              className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                activeTab === 'user-editor'
                  ? 'bg-rose-600 text-white font-semibold shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PenSquare className="w-4 h-4" />
              <span>Editar Ficha & QR</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
