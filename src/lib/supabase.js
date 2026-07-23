import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://agebmwnaiytcjtxewsxm.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFnZWJtd25haXl0Y2p0eGV3c3htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5MTkzNjAsImV4cCI6MjA4NjQ5NTM2MH0.ROGAXyPG01uRwHGfHndTZIn9eMrO6A-ECwl_jcYN_yI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true },
});

// Initial mock data fallback
export const DEFAULT_USER_DATA = {
  id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  tag_id: 'usr_maria_oliveira',
  full_name: 'Maria Oliveira',
  date_of_birth: '1958-05-14',
  blood_type: 'O+',
  photo_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250&h=250',
  city_state: 'Contagem, MG',
  summary_diagnostics: 'Hipertensão Arterial, Diabetes Tipo 2, Portador de Marcapasso.',
  allergies: 'Dipirona, Penicilina, Frutos do Mar',
  medications: 'Losartana 50mg (1x ao dia pela manhã), Metformina 850mg (2x ao dia após refeições).',
  notes: 'Plano de Saúde: Unimed BH (Carteira nº 0023.9912.8821). Doadora de Órgãos. Possui restrição de contraste iodado.',
  contacts: [
    {
      id: 'c1',
      name: 'Carlos Oliveira',
      relationship: 'Filho',
      phone: '(31) 99999-8888',
      is_primary: true
    },
    {
      id: 'c2',
      name: 'Dra. Juliana Santos',
      relationship: 'Médica de Família',
      phone: '(31) 98888-7777',
      is_primary: false
    }
  ]
};

/**
 * Fetch profile data by tag_id or primary ID from Supabase with localStorage fallback
 */
export async function getProfileByTag(tagId = 'usr_maria_oliveira') {
  try {
    const { data: card, error: cardError } = await supabase
      .from('medical_cards')
      .select('*')
      .eq('tag_id', tagId)
      .maybeSingle();

    if (cardError || !card) {
      // Check localStorage or fallback
      const saved = localStorage.getItem(`lifetag_${tagId}`);
      if (saved) return JSON.parse(saved);
      return DEFAULT_USER_DATA;
    }

    // Fetch contacts
    const { data: contacts } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('card_id', card.id)
      .order('is_primary', { ascending: false });

    return {
      ...card,
      contacts: contacts || DEFAULT_USER_DATA.contacts
    };
  } catch (err) {
    console.warn('Supabase fetch notice, using fallback:', err);
    const saved = localStorage.getItem(`lifetag_${tagId}`);
    return saved ? JSON.parse(saved) : DEFAULT_USER_DATA;
  }
}

/**
 * Save / Update medical card and emergency contacts in Supabase
 */
export async function saveProfileData(profileData) {
  try {
    const cardPayload = {
      full_name: profileData.full_name,
      date_of_birth: profileData.date_of_birth,
      blood_type: profileData.blood_type,
      photo_url: profileData.photo_url,
      city_state: profileData.city_state || 'Contagem, MG',
      summary_diagnostics: profileData.summary_diagnostics,
      allergies: profileData.allergies,
      medications: profileData.medications,
      notes: profileData.notes,
      updated_at: new Date().toISOString()
    };

    // Upsert into medical_cards
    const { data: upsertedCard, error: cardErr } = await supabase
      .from('medical_cards')
      .upsert({
        tag_id: profileData.tag_id || 'usr_maria_oliveira',
        ...cardPayload
      }, { onConflict: 'tag_id' })
      .select()
      .single();

    if (cardErr) {
      console.warn('Supabase card save warning:', cardErr.message);
    }

    const cardId = upsertedCard?.id || profileData.id || 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

    // Upsert emergency contacts if available
    if (profileData.contacts && Array.isArray(profileData.contacts)) {
      await supabase.from('emergency_contacts').delete().eq('card_id', cardId);
      
      const contactsToInsert = profileData.contacts.map(c => ({
        card_id: cardId,
        name: c.name,
        relationship: c.relationship,
        phone: c.phone,
        is_primary: !!c.is_primary
      }));

      await supabase.from('emergency_contacts').insert(contactsToInsert);
    }

    // Save to local storage as instant persistent mirror
    localStorage.setItem(`lifetag_${profileData.tag_id || 'usr_maria_oliveira'}`, JSON.stringify(profileData));
    
    return { success: true, card: upsertedCard || profileData };
  } catch (err) {
    console.error('Error saving profile data:', err);
    localStorage.setItem(`lifetag_${profileData.tag_id || 'usr_maria_oliveira'}`, JSON.stringify(profileData));
    return { success: true, isOffline: true };
  }
}
