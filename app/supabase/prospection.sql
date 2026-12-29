-- Prospection : fiches complètes, envois soumis au feu vert, interrupteur général.
-- Additif : aucune colonne existante n'est renommée ni supprimée. Aucune donnée de prospect ici (dépôt public).

alter table public.site_clients
  add column if not exists ville             text,
  add column if not exists code_postal       text,
  add column if not exists site_web          text,
  add column if not exists siren             text,
  add column if not exists dirigeant         text,
  add column if not exists fonction          text,
  add column if not exists origine           text check (origine in ('site','prospection','recommandation')),
  add column if not exists contacte_pour     text check (contacte_pour in ('emploi','vives_media','les_deux')),
  add column if not exists potentiel         smallint check (potentiel between 1 and 3),
  add column if not exists prochaine_action  text,
  add column if not exists prochaine_action_le date,
  add column if not exists dernier_contact_le  date,
  add column if not exists constat           text,        -- ce qui a été vérifié sur l'entreprise
  add column if not exists verifie_le        date,        -- date de cette vérification
  add column if not exists source_contact    text,        -- d'où vient l'adresse (à dire au destinataire)
  add column if not exists repondu_le        timestamptz, -- une réponse bloque toute relance
  add column if not exists ne_pas_contacter  boolean not null default false;

-- Interrupteur général. Une seule ligne, éteint par défaut.
create table if not exists public.prospection_reglages (
  id            smallint primary key default 1 check (id = 1),
  envois_actifs boolean  not null default false,
  max_par_jour  smallint not null default 3 check (max_par_jour between 1 and 20),
  delai_relance_jours smallint not null default 7 check (delai_relance_jours between 3 and 60)
);
insert into public.prospection_reglages (id) values (1) on conflict do nothing;

create table if not exists public.prospection_envois (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.site_clients(id) on delete cascade,
  etape         text not null check (etape in ('premier','relance')),
  destinataire  text not null,
  objet         text not null,
  texte         text not null,
  date_prevue   date,
  statut        text not null default 'a_valider'
                check (statut in ('a_valider','valide','en_cours','envoye','annule','erreur')),
  feu_vert_le   timestamptz,           -- posé quand l'administrateur valide CE texte pour CE destinataire
  reponses_verifiees_le timestamptz,   -- relance : boîte de réception contrôlée, pas de réponse
  envoye_le     timestamptz,
  resend_id     text,
  erreur        text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (client_id, etape),           -- un premier email et une seule relance
  check (statut <> 'valide' or (feu_vert_le is not null and date_prevue is not null))
);
create index if not exists prospection_envois_dus on public.prospection_envois (statut, date_prevue);

-- Changer le destinataire, l'objet, le texte ou la date annule le feu vert.
create or replace function public.prospection_envois_garde() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if old.statut = 'envoye' and (new.destinataire, new.objet, new.texte) is distinct from (old.destinataire, old.objet, old.texte) then
    raise exception 'Email déjà envoyé : il ne peut plus être modifié';
  end if;
  if old.feu_vert_le is not null and new.statut in ('valide','a_valider')
     and (new.destinataire, new.objet, new.texte, new.date_prevue)
         is distinct from (old.destinataire, old.objet, old.texte, old.date_prevue) then
    new.feu_vert_le := null;
    new.statut := 'a_valider';
  end if;
  return new;
end $$;
drop trigger if exists trg_prospection_envois_garde on public.prospection_envois;
create trigger trg_prospection_envois_garde before update on public.prospection_envois
  for each row execute function public.prospection_envois_garde();

-- Anciennes fiches sorties de la liste, consultables et restaurables.
create table if not exists public.site_clients_archive (
  like public.site_clients including defaults,
  archive_le    timestamptz not null default now(),
  archive_motif text,
  primary key (id)
);

-- Accès : administrateur seul, avec la même règle que la table proposals (proposals.sql).
do $$
declare t text; regle text;
begin
  select qual into strict regle from pg_policies
   where schemaname = 'public' and tablename = 'proposals' and policyname = 'admin all proposals';
  foreach t in array array['prospection_reglages','prospection_envois','site_clients_archive'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin seul" on public.%I', t);
    execute format('create policy "admin seul" on public.%I for all to authenticated using (%s) with check (%s)', t, regle, regle);
  end loop;
end $$;
