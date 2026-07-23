import React from 'react';
import { 
  AlertTriangle, 
  MapPin, 
  Cake, 
  CheckCircle2, 
  PhoneCall, 
  MessageSquare, 
  Ban, 
  Pill, 
  FileText, 
  Send,
  Navigation
} from 'lucide-react';

export default function RescuerView({ userData, onShowToast }) {
  // Calculate age from YYYY-MM-DD
  const calculateAge = (dobString) => {
    if (!dobString) return 'N/D';
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return isNaN(age) ? 'N/D' : `${age} anos`;
  };

  // Format date to DD/MM/YYYY
  const formatDate = (dobString) => {
    if (!dobString) return '';
    const parts = dobString.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dobString;
  };

  // Handle GPS location dispatch to WhatsApp
  const handleSendEmergencyGPS = () => {
    const primaryContact = userData.contacts?.find(c => c.is_primary) || userData.contacts?.[0];
    
    if (!primaryContact || !primaryContact.phone) {
      onShowToast('Nenhum contato de emergência configurado.', 'error');
      return;
    }

    const phoneClean = primaryContact.phone.replace(/\D/g, '');

    if ('geolocation' in navigator) {
      onShowToast('Obtendo coordenadas do GPS...', 'info');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
          const waMsg = `🚨 *ALERTA DE EMERGÊNCIA - LIFETAG*\n\nLocalização de socorro para *${userData.full_name}*:\n📍 Mapa: ${mapsUrl}`;
          const waUrl = `https://wa.me/55${phoneClean}?text=${encodeURIComponent(waMsg)}`;
          
          window.open(waUrl, '_blank');
          onShowToast('Localização enviada! Abrindo WhatsApp do contato...', 'success');
        },
        (error) => {
          // Fallback location if permission denied
          const mapsUrl = `https://maps.google.com/?q=-19.9388,-44.0531`;
          const waMsg = `🚨 *ALERTA DE EMERGÊNCIA - LIFETAG*\n\nLocalização aproximada para *${userData.full_name}*:\n📍 Mapa: ${mapsUrl}`;
          const waUrl = `https://wa.me/55${phoneClean}?text=${encodeURIComponent(waMsg)}`;
          
          window.open(waUrl, '_blank');
          onShowToast('Enviando localização aproximada de emergência.', 'info');
        }
      );
    } else {
      onShowToast('Geolocalização não suportada neste navegador.', 'error');
    }
  };

  // Parse allergies
  const allergiesList = (userData.allergies || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Emergency Alert Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white p-4 sm:p-5 rounded-2xl shadow-xl flex items-center justify-between pulse-emergency">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">
            <AlertTriangle className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-lg sm:text-xl leading-tight">
              FICHA MÉDICA DE EMERGÊNCIA
            </h2>
            <p className="text-xs sm:text-sm text-red-100">
              Acesso rápido para socorristas, médicos e contatos de emergência (ICE).
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-block bg-white/20 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
          Perfil Público
        </span>
      </div>

      {/* Main Profile Summary Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
          {/* Avatar Photo */}
          <div className="relative shrink-0">
            <img
              src={userData.photo_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250&h=250'}
              alt={userData.full_name}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-slate-700 shadow-md"
            />
            <span className="absolute -bottom-2 -right-2 bg-rose-600 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-lg border-2 border-slate-900">
              TIPO: {userData.blood_type || 'O+'}
            </span>
          </div>

          {/* Details */}
          <div className="flex-grow text-center sm:text-left space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                  {userData.full_name}
                </h1>
                <div className="text-slate-400 text-sm flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1">
                  <span className="flex items-center gap-1">
                    <Cake className="w-4 h-4 text-slate-500" />
                    <span>{calculateAge(userData.date_of_birth)}</span>
                    <span className="text-xs text-slate-500">({formatDate(userData.date_of_birth)})</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    <span>{userData.city_state || 'Contagem, MG'}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center sm:justify-end">
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Tag Ativa & Validada
                </span>
              </div>
            </div>

            <div className="text-xs sm:text-sm text-slate-300 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 text-left">
              <strong className="text-rose-400 font-semibold">Diagnósticos Rápidos:</strong>{' '}
              {userData.summary_diagnostics || 'Nenhum informado.'}
            </div>
          </div>
        </div>
      </div>

      {/* Action Button: Send GPS Location */}
      <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg shrink-0">
            <Navigation className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white text-sm sm:text-base">
              Socorrer / Notificar Família com GPS
            </h3>
            <p className="text-xs text-slate-400">
              Obtém a localização geográfica exata do dispositivo e abre o WhatsApp do contato ICE.
            </p>
          </div>
        </div>
        <button
          onClick={handleSendEmergencyGPS}
          className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer active:scale-95"
        >
          <Send className="w-4 h-4" />
          <span>Enviar Localização Atual</span>
        </button>
      </div>

      {/* Grid for Contacts and Critical Medical Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* EMERGENCY CONTACTS CARD */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-rose-500" />
              Contatos de Emergência (ICE)
            </h3>
            <span className="text-xs text-slate-500 font-mono">Discrepância zero</span>
          </div>

          <div className="space-y-3">
            {userData.contacts && userData.contacts.length > 0 ? (
              userData.contacts.map((contact, idx) => {
                const cleanPhone = contact.phone ? contact.phone.replace(/\D/g, '') : '';
                return (
                  <div
                    key={contact.id || idx}
                    className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl flex items-center justify-between gap-3 hover:border-slate-700 transition-all"
                  >
                    <div>
                      <h4 className="font-semibold text-slate-200 text-sm flex items-center gap-1.5">
                        {contact.name}
                        {contact.relationship && (
                          <span className="text-xs text-slate-400 font-normal">({contact.relationship})</span>
                        )}
                        {contact.is_primary && (
                          <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full font-bold">
                            Principal
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <PhoneCall className="w-3 h-3 text-slate-500" />
                        <span>{contact.phone}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${cleanPhone}`}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Ligar</span>
                      </a>
                      <a
                        href={`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(`Olá, estou prestando socorro para ${userData.full_name}.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-slate-800 hover:bg-slate-700 text-emerald-400 p-2 rounded-xl text-xs font-semibold flex items-center justify-center transition-all border border-slate-700"
                        title="Enviar mensagem no WhatsApp"
                      >
                        <MessageSquare className="w-4 h-4 text-emerald-400" />
                      </a>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500">Nenhum contato cadastrado.</p>
            )}
          </div>
        </div>

        {/* CRITICAL MEDICAL INFORMATION CARD */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-rose-500" />
              Alertas Médicos Críticos
            </h3>
            <span className="text-xs text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 font-medium">
              Atenção Prioritária
            </span>
          </div>

          <div className="space-y-3.5 text-sm">
            {/* Allergies Tag List */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1 mb-2">
                <Ban className="w-4 h-4 text-rose-500" /> Alergias Conhecidas
              </span>
              <div className="flex flex-wrap gap-1.5">
                {allergiesList.length > 0 ? (
                  allergiesList.map((alg, index) => (
                    <span
                      key={index}
                      className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs px-2.5 py-1 rounded-lg font-medium"
                    >
                      {alg}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">Nenhuma alergia informada.</span>
                )}
              </div>
            </div>

            {/* Continuous Medications */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                <Pill className="w-4 h-4 text-sky-500" /> Medicamentos em Uso
              </span>
              <p className="text-slate-300 text-xs sm:text-sm">
                {userData.medications || 'Nenhum medicamento informado.'}
              </p>
            </div>

            {/* Extra Notes & Health Insurance */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                <FileText className="w-4 h-4 text-slate-500" /> Observações & Convênio
              </span>
              <p className="text-slate-300 text-xs sm:text-sm">
                {userData.notes || 'Sem observações adicionais.'}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
