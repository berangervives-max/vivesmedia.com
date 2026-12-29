-- Clients, devis, factures et commandes : administrateur seul, avec la même règle que
-- la table proposals (proposals.sql). Appliqué en production le 29/12/2026.
-- La règle « devis_public_insert » (formulaire du site) n'est pas modifiée.
do $$
declare t text; regle text;
begin
  select qual into strict regle from pg_policies
   where schemaname = 'public' and tablename = 'proposals' and policyname = 'admin all proposals';
  foreach t in array array['site_clients','devis','factures','commandes'] loop
    execute format('alter policy %I on public.%I to authenticated using (%s) with check (%s)', 'admin_all_' || t, t, regle, regle);
  end loop;
end $$;
