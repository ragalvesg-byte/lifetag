import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import RescuerView from './components/RescuerView';
import ProfileEditor from './components/ProfileEditor';
import Toast from './components/Toast';
import { getProfileByTag, saveProfileData, DEFAULT_USER_DATA } from './lib/supabase';
import { ShieldCheck, Zap } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('public-view');
  const [userData, setUserData] = useState(DEFAULT_USER_DATA);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Check URL query parameters for ?tag=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tagParam = params.get('tag') || 'usr_maria_oliveira';

    async function loadData() {
      setLoading(true);
      const data = await getProfileByTag(tagParam);
      setUserData(data);
      setLoading(false);
    }

    loadData();
  }, []);

  const handleShowToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleRemoveToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleSaveProfile = async (updatedData) => {
    const res = await saveProfileData(updatedData);
    if (res.success) {
      setUserData(updatedData);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 font-sans min-h-screen flex flex-col justify-between selection:bg-rose-500 selection:text-white">
      {/* Top Header Navigation */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isConnected={true} 
      />

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto w-full px-4 py-6 flex-grow">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
            <div className="w-12 h-12 border-4 border-rose-500/30 border-t-rose-500 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-400 font-medium">Carregando Ficha Médica LifeTag...</p>
          </div>
        ) : (
          <>
            {activeTab === 'public-view' && (
              <RescuerView 
                userData={userData} 
                onShowToast={handleShowToast} 
              />
            )}

            {activeTab === 'user-editor' && (
              <ProfileEditor 
                userData={userData} 
                onSave={handleSaveProfile} 
                onSwitchToPublicView={() => setActiveTab('public-view')}
                onShowToast={handleShowToast} 
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 LifeTag QR System - Sistema de Emergência Médica no Supabase.</p>
          <div className="flex items-center gap-3 text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
              <span>Dados Criptografados</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Acesso Instantâneo</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Toast Notification Container */}
      <Toast toasts={toasts} onClose={handleRemoveToast} />
    </div>
  );
}
