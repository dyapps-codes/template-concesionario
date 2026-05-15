-- Concesionario — catalogo vehiculos + leads + test drives + ventas.

CREATE TABLE IF NOT EXISTS public.vehicles (
  id uuid NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  stock_number text NOT NULL UNIQUE DEFAULT ('V-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  vin text,
  make text NOT NULL,
  model text NOT NULL,
  variant text DEFAULT ''::text,
  year integer NOT NULL,
  kilometers integer NOT NULL DEFAULT 0,
  fuel_type text NOT NULL DEFAULT 'gasoline'::text
    CHECK (fuel_type IN ('gasoline','diesel','hybrid','phev','electric','lpg','cng','other')),
  transmission text NOT NULL DEFAULT 'manual'::text
    CHECK (transmission IN ('manual','automatic','semi-automatic')),
  body_type text DEFAULT 'sedan'::text
    CHECK (body_type IN ('sedan','hatchback','suv','coupe','convertible','wagon','van','pickup','minivan','other')),
  doors integer DEFAULT 5,
  seats integer DEFAULT 5,
  power_hp integer,
  displacement_cc integer,
  color_exterior text DEFAULT ''::text,
  color_interior text DEFAULT ''::text,
  condition text NOT NULL DEFAULT 'used'::text
    CHECK (condition IN ('new','km0','demo','used','classic')),
  price_cents integer NOT NULL DEFAULT 0,
  previous_price_cents integer,
  monthly_finance_cents integer,
  status text NOT NULL DEFAULT 'available'::text
    CHECK (status IN ('available','reserved','sold','coming_soon','withdrawn')),
  headline text DEFAULT ''::text,
  description text DEFAULT ''::text,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url text DEFAULT ''::text,
  warranty_months integer DEFAULT 12,
  itv_until date,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 100,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.leads (
  id uuid NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_number text NOT NULL UNIQUE DEFAULT ('L-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE SET NULL,
  type text NOT NULL DEFAULT 'inquiry'::text
    CHECK (type IN ('inquiry','valuation','test_drive','callback','financing')),
  customer_name text NOT NULL,
  customer_email text DEFAULT ''::text,
  customer_phone text NOT NULL,
  message text DEFAULT ''::text,
  trade_in_make text DEFAULT ''::text,
  trade_in_model text DEFAULT ''::text,
  trade_in_year integer,
  trade_in_km integer,
  status text NOT NULL DEFAULT 'new'::text
    CHECK (status IN ('new','contacted','qualified','negotiating','won','lost')),
  priority text NOT NULL DEFAULT 'normal'::text
    CHECK (priority IN ('low','normal','high','urgent')),
  source text DEFAULT 'website'::text,
  assigned_to_email text DEFAULT ''::text,
  notes text DEFAULT ''::text,
  contacted_at timestamp with time zone,
  closed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.test_drives (
  id uuid NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  test_drive_number text NOT NULL UNIQUE DEFAULT ('TD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE SET NULL,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text DEFAULT ''::text,
  customer_phone text NOT NULL,
  driver_license text DEFAULT ''::text,
  scheduled_at timestamp with time zone NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 30,
  status text NOT NULL DEFAULT 'requested'::text
    CHECK (status IN ('requested','confirmed','completed','cancelled','no_show')),
  notes text DEFAULT ''::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sales (
  id uuid NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_number text NOT NULL UNIQUE DEFAULT ('S-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  vehicle_id uuid REFERENCES public.vehicles(id) ON DELETE SET NULL,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text DEFAULT ''::text,
  customer_phone text NOT NULL,
  customer_document_id text DEFAULT ''::text,
  sale_price_cents integer NOT NULL DEFAULT 0,
  discount_cents integer NOT NULL DEFAULT 0,
  trade_in_value_cents integer NOT NULL DEFAULT 0,
  financed boolean NOT NULL DEFAULT false,
  finance_company text DEFAULT ''::text,
  payment_method text NOT NULL DEFAULT 'transfer'::text,
  notes text DEFAULT ''::text,
  status text NOT NULL DEFAULT 'completed'::text
    CHECK (status IN ('pending','completed','cancelled')),
  sold_at timestamp with time zone NOT NULL DEFAULT now(),
  delivered_at date,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dealership_settings (
  id integer NOT NULL PRIMARY KEY DEFAULT 1,
  dealership_name text NOT NULL DEFAULT 'Garaje Atlas'::text,
  tagline text DEFAULT 'Coches con historia, garantia y kilómetros honestos.'::text,
  hero_eyebrow text DEFAULT 'CONCESIONARIO INDEPENDIENTE'::text,
  contact_email text DEFAULT 'contacto@garajeatlas.es'::text,
  contact_phone text DEFAULT '+34 900 000 000'::text,
  whatsapp text DEFAULT ''::text,
  address text DEFAULT 'Av. del Motor 47, 28045 Madrid'::text,
  opening_hours text DEFAULT 'Lun-Vie 10:00 – 14:00 · 16:00 – 20:00 · Sáb 10:00 – 14:00'::text,
  brands text DEFAULT 'Multimarca'::text,
  warranty_default_months integer NOT NULL DEFAULT 12,
  announcement text DEFAULT 'Garantía 12 meses incluida en todos los vehículos.'::text,
  currency text NOT NULL DEFAULT 'EUR'::text,
  hero_image_url text DEFAULT ''::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CHECK (id = 1)
);

CREATE INDEX IF NOT EXISTS idx_vehicles_status ON public.vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_condition ON public.vehicles(condition);
CREATE INDEX IF NOT EXISTS idx_vehicles_make ON public.vehicles(make);
CREATE INDEX IF NOT EXISTS idx_vehicles_fuel ON public.vehicles(fuel_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_price ON public.vehicles(price_cents);
CREATE INDEX IF NOT EXISTS idx_vehicles_year ON public.vehicles(year);
CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON public.vehicles(is_featured);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_vehicle ON public.leads(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_test_drives_scheduled ON public.test_drives(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_test_drives_status ON public.test_drives(status);

-- Seed
INSERT INTO public.dealership_settings (id) SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM public.dealership_settings WHERE id = 1);

INSERT INTO public.vehicles (
  make, model, variant, year, kilometers, fuel_type, transmission, body_type,
  doors, seats, power_hp, displacement_cc, color_exterior, condition,
  price_cents, previous_price_cents, monthly_finance_cents, status,
  headline, description, features, images, cover_image_url, is_featured, sort_order
) SELECT * FROM (VALUES
  ('Volkswagen','Golf','2.0 TDI Style','2019',62000,'diesel','manual','hatchback',
   5,5,150,1968,'Gris Urano','used',
   1690000,1850000,28900,'available',
   'Compacto premium con consumos contenidos',
   'Unidad muy bien conservada con mantenimientos en oficial. Equipamiento Style: navegación, cámara, faros LED, climatizador bi-zona.',
   '["Navegación", "Cámara trasera", "Faros LED", "Climatizador bi-zona", "Apple CarPlay", "Llantas 17\"" ]'::jsonb,
   '["https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=1200',
   true, 10),

  ('Toyota','Corolla','Touring Sports 1.8 Hybrid','2022',32000,'hybrid','automatic','wagon',
   5,5,122,1798,'Blanco Perla','used',
   2280000,NULL,35900,'available',
   'Familiar híbrido eficiente, listo para ZBE',
   'Etiqueta ECO. Único propietario, libro de revisiones. Asientos en piel sintética, sistema Safety Sense, navegador.',
   '["Híbrido autorrecargable","Etiqueta ECO","Safety Sense","Sensores parking","Tapicería sintética"]'::jsonb,
   '["https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200',
   true, 20),

  ('BMW','Serie 3','320d xDrive M Sport','2021',45000,'diesel','automatic','sedan',
   4,5,190,1995,'Negro Zafiro','used',
   3490000,3690000,54900,'available',
   'M Sport con tracción total y motor 190 CV',
   'Paquete M Sport completo, llantas 19", suspensión deportiva, cuadro digital, cámaras 360. Como nuevo.',
   '["Pack M Sport","Tracción xDrive","Llantas 19\"","Cuadro digital","Cámaras 360","Asientos calefactados"]'::jsonb,
   '["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200',
   true, 30),

  ('Tesla','Model 3','Long Range AWD','2023',18000,'electric','automatic','sedan',
   4,5,498,0,'Pintura Roja Multicapa','used',
   4290000,NULL,68900,'available',
   '100% eléctrico con 580 km de autonomía WLTP',
   'Configuración Long Range AWD. Autopilot incluido, techo panorámico, asientos premium. Conservación impecable.',
   '["Autopilot","580km WLTP","AWD","Techo panorámico","Asientos premium","Acceso supercharger"]'::jsonb,
   '["https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200',
   false, 40),

  ('SEAT','Ibiza','1.0 TSI Style','2020',58000,'gasoline','manual','hatchback',
   5,5,95,999,'Rojo Desire','used',
   1290000,1390000,21900,'available',
   'Utilitario ideal para ciudad',
   'Ibiza con buen mantenimiento. Pantalla 8", sensores parking, Apple CarPlay, climatizador.',
   '["Apple CarPlay","Sensores parking","Climatizador","Bluetooth","Llantas aleación"]'::jsonb,
   '["https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200',
   false, 50),

  ('Renault','Captur','E-Tech 145 Zen','2023',12000,'phev','automatic','suv',
   5,5,160,1598,'Azul Iron','km0',
   2790000,3090000,43900,'available',
   'SUV híbrido enchufable Km0',
   'Captur híbrido enchufable Km0 con etiqueta CERO. Autonomía eléctrica 45km. Equipamiento Zen completo.',
   '["Híbrido enchufable","Etiqueta CERO","45km eléctricos","Pantalla 9.3","Carga rápida"]'::jsonb,
   '["https://images.unsplash.com/photo-1597007030739-6d2e7172ee0a?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1597007030739-6d2e7172ee0a?w=1200',
   false, 60),

  ('Mercedes-Benz','Clase C','C 220d AMG Line','2020',72000,'diesel','automatic','sedan',
   4,5,194,1950,'Plata Iridio','used',
   2890000,NULL,45900,'reserved',
   'Berlina premium AMG Line',
   'Mercedes Clase C con paquete AMG, cuadro digital, asientos calefactables, MBUX, faros LED inteligentes.',
   '["AMG Line","Cuadro digital","MBUX","Faros LED inteligentes","Asientos calefactables","Llantas 18\"" ]'::jsonb,
   '["https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200',
   false, 70),

  ('Citroën','C3','PureTech 110 Shine','2022',24000,'gasoline','manual','hatchback',
   5,5,110,1199,'Blanco Banquise','used',
   1490000,NULL,24900,'available',
   'Confort excepcional para el día a día',
   'C3 Shine bien equipado. Pantalla táctil 7", Apple CarPlay, cámara trasera, climatizador automático.',
   '["Pantalla 7\"","Apple CarPlay","Cámara trasera","Climatizador","Tempomat"]'::jsonb,
   '["https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200"]'::jsonb,
   'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200',
   false, 80)
) AS v(make, model, variant, year, kilometers, fuel_type, transmission, body_type,
        doors, seats, power_hp, displacement_cc, color_exterior, condition,
        price_cents, previous_price_cents, monthly_finance_cents, status,
        headline, description, features, images, cover_image_url, is_featured, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.vehicles);
