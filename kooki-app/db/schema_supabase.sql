-- Kooki SaaS — Schéma PostgreSQL (Supabase)
-- Modèle mono-utilisateur : chaque auth.user possède ses données directement
-- RLS filtré sur user_id = auth.uid() (pas de multi-tenancy)

-- ── Profils ──────────────────────────────────────────────────────────────────
-- Miroir de auth.users, créé automatiquement via trigger à l'inscription

CREATE TABLE IF NOT EXISTS profiles (
  id                      UUID PRIMARY KEY,        -- = auth.users.id
  email                   VARCHAR(255) NOT NULL UNIQUE,
  display_name            VARCHAR(100),
  stripe_customer_id      VARCHAR(255),
  stripe_subscription_id  VARCHAR(255),
  subscription_status     VARCHAR(20)  NOT NULL DEFAULT 'beta',
  -- beta | active | canceled (beta = gratuit pendant le lancement)
  created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Recettes ─────────────────────────────────────────────────────────────────
-- Recettes générées par l'IA (via critères ou frigo)
-- Le champ status suit le même pattern asynchrone que le template CRM IA

CREATE TABLE IF NOT EXISTS recipes (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title           TEXT        NOT NULL DEFAULT '',
  status          VARCHAR(20) NOT NULL DEFAULT 'pending',
  -- pending | processing | done | error
  criteria        JSONB       NOT NULL,
  -- {
  --   type_cuisine: string,       ex: "Italienne"
  --   regime: string,             ex: "Végétarien"
  --   temps_preparation: string,  ex: "30min"
  --   nombre_personnes: string,   ex: "3-4 personnes"
  --   difficulte: string,         ex: "facile"
  --   source: string              "criteria" | "frigo"
  -- }
  content         JSONB,
  -- Pour source=criteria :
  -- {
  --   titre, description, temps_preparation, temps_cuisson,
  --   nombre_personnes, difficulte,
  --   ingredients: [{ nom, quantite, unite }],
  --   etapes: [{ numero, description }],
  --   conseils: string[],
  --   valeurs_nutritionnelles?: { calories, proteines, glucides, lipides }
  -- }
  -- Pour source=frigo :
  -- {
  --   suggestions: [{ titre, description, ..., ingredients_utilises, ingredients_manquants }]
  -- }
  is_favorite     BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recipes_user_id  ON recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_recipes_status   ON recipes(status);
CREATE INDEX IF NOT EXISTS idx_recipes_favorite ON recipes(user_id, is_favorite) WHERE is_favorite = TRUE;
CREATE INDEX IF NOT EXISTS idx_recipes_created  ON recipes(user_id, created_at DESC);

-- ── Frigo virtuel ────────────────────────────────────────────────────────────
-- Ingrédients que l'utilisateur a chez lui

CREATE TABLE IF NOT EXISTS fridge_items (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  nom        TEXT        NOT NULL,
  quantite   NUMERIC(10,2),
  unite      VARCHAR(50),             -- g, kg, L, mL, unité(s), etc.
  categorie  VARCHAR(100),            -- Légumes & Fruits, Viandes & Poissons, etc.
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fridge_user_id   ON fridge_items(user_id);
CREATE INDEX IF NOT EXISTS idx_fridge_categorie ON fridge_items(user_id, categorie);

-- ── Liste de courses ─────────────────────────────────────────────────────────
-- Todo-list de courses, triable manuellement, groupée par catégorie

CREATE TABLE IF NOT EXISTS shopping_list_items (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  nom        TEXT        NOT NULL,
  quantite   TEXT,                    -- texte libre : "2 kg", "1 bouteille", etc.
  categorie  VARCHAR(100),            -- Fruits & Légumes, Boucherie, Épicerie, etc.
  checked    BOOLEAN     NOT NULL DEFAULT FALSE,
  ordre      INTEGER     NOT NULL DEFAULT 0,   -- tri manuel
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shopping_user_id  ON shopping_list_items(user_id);
CREATE INDEX IF NOT EXISTS idx_shopping_checked  ON shopping_list_items(user_id, checked);
CREATE INDEX IF NOT EXISTS idx_shopping_ordre    ON shopping_list_items(user_id, ordre);

-- ── Fonctions & Triggers ─────────────────────────────────────────────────────

-- Fonction générique de mise à jour updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Triggers updated_at
CREATE OR REPLACE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER recipes_updated_at
  BEFORE UPDATE ON recipes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER fridge_items_updated_at
  BEFORE UPDATE ON fridge_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-création du profil à l'inscription
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
