import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { 
  Sliders, 
  Save, 
  Copy, 
  Eye, 
  Download, 
  User, 
  Phone, 
  Heart, 
  AlertCircle,
  QrCode as QrIcon
} from 'lucide-react';

export default function ProfileEditor({ userData, onSave, onSwitchToPublicView, onShowToast }) {
  const [formData, setFormData] = useState({ ...userData });
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const canvasRef = useRef(null);

  // Sync form state when props change
  useEffect(() => {
    setFormData({ ...userData });
  }, [userData]);

  // Construct target QR payload URL
  const tagId = formData.tag_id || 'usr_maria_oliveira';
  const qrPayloadUrl = `${window.location.origin}/?tag=${encodeURIComponent(tagId)}`;

  // Generate QR Code image data URL using `qrcode`
  useEffect(() => {
    QRCode.toDataURL(qrPayloadUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H'
    })
      .then(url => setQrDataUrl(url))
      .catch(err => console.error('QR code generation error:', err));
  }, [qrPayloadUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleContactChange = (index, field, value) => {
    setFormData(prev => {
      const contacts = [...(prev.contacts || [])];
      if (!contacts[index]) {
        contacts[index] = { name: '', phone: '', relationship: '', is_primary: index === 0 };
      }
      contacts[index] = { ...contacts[index], [field]: value };
      return { ...prev, contacts };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(formData);
      onShowToast('Ficha atualizada e salva no Supabase com sucesso!', 'success');
    } catch (err) {
      onShowToast('Erro ao salvar no Supabase.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrPayloadUrl);
    onShowToast('Link da Tag copiado para a área de transferência!', 'info');
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `LifeTag-QR-${tagId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('QR Code baixado com sucesso!', 'success');
  };

  const contact1 = formData.contacts?.[0] || { name: '', phone: '', relationship: '' };
  const contact2 = formData.contacts?.[1] || { name: '', phone: '', relationship: '' };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
          <div>
            <h2 className="font-heading font-bold text-xl text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-rose-500" />
              Gerenciar Ficha Médica e Gerar QR Code
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm">
              Preencha os dados de saúde da pessoa e gere o QR Code impresso para a pulseira, adesivo ou cartão.
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSaving}
            className="bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-rose-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Salvando...' : 'Salvar & Atualizar QR'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Fields (Left 7 Columns) */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
            {/* Personal Info Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                <User className="w-4 h-4 text-rose-500" /> Dados Pessoais do Titular
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name || ''}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="Ex: Maria Oliveira"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth || ''}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Tipo Sanguíneo
                  </label>
                  <select
                    name="blood_type"
                    value={formData.blood_type || 'O+'}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                  >
                    <option value="O+">O Positivo (O+)</option>
                    <option value="O-">O Negativo (O-)</option>
                    <option value="A+">A Positivo (A+)</option>
                    <option value="A-">A Negativo (A-)</option>
                    <option value="B+">B Positivo (B+)</option>
                    <option value="B-">B Negativo (B-)</option>
                    <option value="AB+">AB Positivo (AB+)</option>
                    <option value="AB-">AB Negativo (AB-)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    URL da Foto de Perfil
                  </label>
                  <input
                    type="text"
                    name="photo_url"
                    value={formData.photo_url || ''}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>

            {/* Emergency Contacts Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-emerald-400" /> Contatos Próximos de Emergência (ICE)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Contato 1 (Nome e Parentesco)
                  </label>
                  <input
                    type="text"
                    value={contact1.name || ''}
                    onChange={(e) => handleContactChange(0, 'name', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="Ex: Carlos Oliveira (Filho)"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Telefone / WhatsApp 1
                  </label>
                  <input
                    type="text"
                    value={contact1.phone || ''}
                    onChange={(e) => handleContactChange(0, 'phone', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="(31) 99999-8888"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Contato 2 (Nome e Parentesco/Cargo)
                  </label>
                  <input
                    type="text"
                    value={contact2.name || ''}
                    onChange={(e) => handleContactChange(1, 'name', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="Ex: Dra. Juliana Santos (Médica)"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Telefone 2
                  </label>
                  <input
                    type="text"
                    value={contact2.phone || ''}
                    onChange={(e) => handleContactChange(1, 'phone', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="(31) 98888-7777"
                  />
                </div>
              </div>
            </div>

            {/* Medical Info Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" /> Condições Médicas & Alergias
              </h3>
              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Diagnósticos Rápidos / Resumo de Saúde
                  </label>
                  <input
                    type="text"
                    name="summary_diagnostics"
                    value={formData.summary_diagnostics || ''}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="Ex: Hipertensão Arterial, Diabetes Tipo 2"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Alergias Conhecidas (Separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    name="allergies"
                    value={formData.allergies || ''}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="Ex: Dipirona, Penicilina, Frutos do Mar"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Medicamentos em Uso Contínuo
                  </label>
                  <input
                    type="text"
                    name="medications"
                    value={formData.medications || ''}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all"
                    placeholder="Ex: Losartana 50mg, Metformina 850mg"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 font-medium mb-1">
                    Observações / Plano de Saúde / Detalhes de Convênio
                  </label>
                  <textarea
                    name="notes"
                    rows="3"
                    value={formData.notes || ''}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition-all resize-none"
                    placeholder="Ex: Plano Unimed BH, Doadora de Órgãos..."
                  ></textarea>
                </div>
              </div>
            </div>
          </form>

          {/* QR Code Preview & Interactive Badge Box (Right 5 Columns) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-start space-y-4 bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20 flex items-center gap-1.5">
              <QrIcon className="w-3.5 h-3.5" /> Tag QR do Usuário (LifeTag)
            </span>

            <p className="text-xs text-slate-400">
              Este QR Code contém a chave de acesso direta para a ficha de emergência do titular.
            </p>

            {/* Rendered QR Code Container */}
            <div className="bg-white p-4 rounded-2xl shadow-2xl border-4 border-slate-800 flex items-center justify-center my-2 transition-transform hover:scale-105">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Code LifeTag" className="w-48 h-48 object-contain" />
              ) : (
                <div className="w-48 h-48 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                  Gerando QR Code...
                </div>
              )}
            </div>

            <div className="w-full text-left bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1">
              <span className="text-slate-500 font-medium block">URL de Emergência da Tag:</span>
              <span className="text-rose-400 font-mono break-all text-[11px] block">
                {qrPayloadUrl}
              </span>
            </div>

            <div className="flex flex-col w-full gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2.5 rounded-xl transition-all border border-slate-700 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Copy className="w-4 h-4" />
                <span>Copiar Link da Tag</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadQR}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2.5 rounded-xl transition-all border border-slate-700 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Baixar Imagem do QR Code</span>
              </button>

              <button
                type="button"
                onClick={onSwitchToPublicView}
                className="w-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Eye className="w-4 h-4" />
                <span>Testar Visão do Socorrista</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
