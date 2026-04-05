-- Kooki — Politiques RLS (Row Level Security)
-- Chaque utilisateur ne voit et ne modifie que ses propres données
-- À exécuter après schema_supabase.sql

-- ── Activer RLS sur toutes les tables ────────────────────────────────────────
ALTER TABLE profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes             ENABLE ROW LEVEL SECURITY;
ALTER TABLE fridge_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;

-- ── profiles ─────────────────────────────────────────────────────────────────
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- Pas de INSERT policy sur profiles : géré par le trigger handle_new_user via supabaseAdmin
-- Pas de DELETE policy : suppression via Supabase Auth (cascade sur auth.users)

-- ── recipes ──────────────────────────────────────────────────────────────────
CREATE POLICY "recipes_select_own" ON recipes
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "recipes_insert_own" ON recipes
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "recipes_update_own" ON recipes
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "recipes_delete_own" ON recipes
  FOR DELETE USING (user_id = auth.uid());

-- ── fridge_items ─────────────────────────────────────────────────────────────
CREATE POLICY "fridge_select_own" ON fridge_items
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "fridge_insert_own" ON fridge_items
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "fridge_update_own" ON fridge_items
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "fridge_delete_own" ON fridge_items
  FOR DELETE USING (user_id = auth.uid());

-- ── shopping_list_items ───────────────────────────────────────────────────────
CREATE POLICY "shopping_select_own" ON shopping_list_items
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "shopping_insert_own" ON shopping_list_items
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "shopping_update_own" ON shopping_list_items
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "shopping_delete_own" ON shopping_list_items
  FOR DELETE USING (user_id = auth.uid());
