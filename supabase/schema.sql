-- ========================================================
-- LIFETAG QR CODE SYSTEM - SUPABASE POSTGRESQL DATABASE SCHEMA
-- ========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Medical Cards Table
CREATE TABLE IF NOT EXISTS public.medical_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tag_id TEXT UNIQUE NOT NULL DEFAULT ('usr_' || substr(md5(random()::text), 1, 9)),
    full_name TEXT NOT NULL,
    date_of_birth DATE,
    blood_type TEXT DEFAULT 'O+',
    photo_url TEXT,
    city_state TEXT DEFAULT 'Contagem, MG',
    summary_diagnostics TEXT,
    allergies TEXT,
    medications TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Emergency Contacts Table (ICE)
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    card_id UUID REFERENCES public.medical_cards(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    relationship TEXT,
    phone TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Row Level Security (RLS) Configuration
ALTER TABLE public.medical_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;

-- Allow public read access to medical cards (Emergency rescuer view)
CREATE POLICY "Public Rescuer Access for Cards"
    ON public.medical_cards FOR SELECT
    USING (true);

-- Allow public insert/update for demo and user editing
CREATE POLICY "Public Insert Cards"
    ON public.medical_cards FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Public Update Cards"
    ON public.medical_cards FOR UPDATE
    USING (true);

-- Allow public read/write access to emergency contacts
CREATE POLICY "Public Access for Contacts"
    ON public.emergency_contacts FOR ALL
    USING (true);

-- 4. Seed Initial Data (Maria Oliveira)
INSERT INTO public.medical_cards (
    id,
    tag_id,
    full_name,
    date_of_birth,
    blood_type,
    photo_url,
    city_state,
    summary_diagnostics,
    allergies,
    medications,
    notes
) VALUES (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'usr_maria_oliveira',
    'Maria Oliveira',
    '1958-05-14',
    'O+',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250&h=250',
    'Contagem, MG',
    'Hipertensão Arterial, Diabetes Tipo 2, Portador de Marcapasso.',
    'Dipirona, Penicilina, Frutos do Mar',
    'Losartana 50mg (1x ao dia pela manhã), Metformina 850mg (2x ao dia após refeições).',
    'Plano de Saúde: Unimed BH (Carteira nº 0023.9912.8821). Doadora de Órgãos. Possui restrição de contraste iodado.'
) ON CONFLICT (tag_id) DO NOTHING;

INSERT INTO public.emergency_contacts (
    card_id,
    name,
    relationship,
    phone,
    is_primary
) VALUES 
(
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Carlos Oliveira',
    'Filho',
    '(31) 99999-8888',
    TRUE
),
(
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Dra. Juliana Santos',
    'Médica de Família',
    '(31) 98888-7777',
    FALSE
);
