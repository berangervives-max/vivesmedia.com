-- Statistiques des posts LinkedIn et Instagram (écran /cms/posts).
-- Ajouts seulement : aucune donnée existante n'est modifiée. Peut être relancé sans risque.

alter table public.social_posts add column if not exists cle text;            -- li-01, ig-01, st-01 : sujet du programme
alter table public.social_posts add column if not exists externe_id text;     -- identifiant du post sur le réseau
alter table public.social_posts add column if not exists url_publiee text;    -- adresse du post publié
create unique index if not exists social_posts_cle_unique on public.social_posts (cle);
create unique index if not exists social_posts_externe_unique on public.social_posts (externe_id);

-- Un relevé par post et par jour. Les chiffres sont des totaux depuis la publication.
create table if not exists public.social_mesures (
  id               uuid primary key default gen_random_uuid(),
  post_id          uuid not null references public.social_posts(id) on delete cascade,
  releve_le        date not null default current_date,
  vues             integer,
  portee           integer,
  clics            integer,
  reactions        integer,
  commentaires     integer,
  partages         integer,
  enregistrements  integer,
  abonnes          integer,
  visites_profil   integer,
  source           text not null default 'saisie',    -- instagram | export_linkedin | saisie
  created_at       timestamptz not null default now(),
  unique (post_id, releve_le)
);

create table if not exists public.social_abonnes (
  reseau     text not null,
  releve_le  date not null default current_date,
  abonnes    integer not null,
  primary key (reseau, releve_le)
);

-- Total donné par l'export d'un profil LinkedIn, qui ne détaille pas les interactions.
alter table public.social_mesures add column if not exists interactions integer;

-- Accès au compte Instagram. Le jeton est chiffré par le serveur ; aucune règle d'accès :
-- la table n'est lisible que par le serveur, jamais par un navigateur, même connecté.
create table if not exists public.social_connexions (
  reseau        text primary key,
  jeton         text not null,
  expire_le     timestamptz not null,
  renouvele_le  timestamptz not null default now(),
  compte        text not null default '',
  releve_le     timestamptz,
  erreur        text
);
alter table public.social_connexions enable row level security;
revoke all on public.social_connexions from anon, authenticated;

-- Administrateur seul, avec la même règle que la table proposals (proposals.sql).
do $$
declare t text; regle text;
begin
  select qual into strict regle from pg_policies
   where schemaname = 'public' and tablename = 'proposals' and policyname = 'admin all proposals';
  foreach t in array array['social_mesures','social_abonnes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin seul" on public.%I', t);
    execute format('create policy "admin seul" on public.%I for all to authenticated using (%s) with check (%s)', t, regle, regle);
  end loop;
end $$;
