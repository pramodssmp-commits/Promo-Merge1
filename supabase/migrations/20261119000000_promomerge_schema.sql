-- ==============================================================================
-- PromoMerge: Community Work Platform - Database Schema & Row Level Security
-- ==============================================================================

-- 1. PROFILES & ROLES
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  role text not null check (role in ('worker', 'provider', 'moderator')),
  full_name text not null,
  email text not null,
  phone text,
  bio text,
  organization_name text,
  avatar_url text,
  location text,
  skills text[] default array[]::text[],
  rating numeric(3,2) default 5.0,
  completed_jobs_count integer default 0,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. LISTINGS (OPPORTUNITIES)
create table if not exists public.listings (
  id text primary key,
  provider_id uuid references public.profiles(id) on delete cascade not null,
  provider_name text not null,
  provider_org_type text not null check (provider_org_type in ('local_business', 'event_organizer', 'venue', 'authorized_institution')),
  category text not null check (category in ('retail_promotion', 'event_operations', 'production_crew', 'civic_public', 'tech_event')),
  title text not null,
  description text not null,
  typical_shift_summary text not null,
  neighborhood text not null,
  city text not null,
  meeting_location_public text not null,
  meeting_location_private text not null, -- Hidden from unaccepted workers
  start_date date not null,
  end_date date not null,
  work_days_count integer default 1 not null,
  shift_hours text not null,
  breaks_description text not null,
  duration_hours_per_day numeric(4,1) not null,
  total_headcount integer not null check (total_headcount > 0),
  payment_amount numeric(10,2) not null check (payment_amount >= 0),
  payment_currency text default '₹' not null,
  payment_basis text not null check (payment_basis in ('per_worker_shift', 'per_worker_day', 'per_worker_hour', 'team_total_shift')),
  pay_rate_display text not null,
  total_team_cost_display text,
  expected_outcomes text[] default array[]::text[],
  assessment_method text not null,
  materials_provided text[] default array[]::text[],
  attire_clothing_notes text not null,
  travel_accessibility_notes text not null,
  safety_notes text not null,
  cancellation_terms text not null,
  provider_contact_method text not null,
  organizer_permission_confirmed boolean default false not null,
  organizer_permission_details text not null,
  status text default 'draft' check (status in ('draft', 'published', 'paused', 'closed')),
  is_demo boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 3. LISTING ROLES
create table if not exists public.listing_roles (
  id text primary key,
  listing_id text references public.listings(id) on delete cascade not null,
  role_title text not null,
  responsibilities text[] not null,
  headcount_needed integer not null check (headcount_needed > 0),
  headcount_filled integer default 0 not null check (headcount_filled >= 0),
  eligibility_criteria text[] default array[]::text[],
  required_skills text[] default array[]::text[],
  proof_requirements text[] not null,
  role_pay_rate_display text
);

-- 4. APPLICATIONS
create table if not exists public.applications (
  id text primary key,
  listing_id text references public.listings(id) on delete cascade not null,
  role_id text references public.listing_roles(id) on delete cascade not null,
  worker_id uuid references public.profiles(id) on delete cascade not null,
  worker_name text not null,
  worker_email text not null,
  worker_phone text,
  worker_bio text,
  introduction text not null,
  relevant_experience text not null,
  availability_confirmed boolean default true not null,
  status text default 'submitted' check (status in ('submitted', 'accepted', 'not_selected', 'ready_to_start', 'report_submitted', 'completed', 'correction_requested')),
  provider_notes text,
  applied_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 5. WORK REPORTS
create table if not exists public.work_reports (
  id text primary key,
  application_id text references public.applications(id) on delete cascade not null unique,
  listing_id text references public.listings(id) on delete cascade not null,
  role_id text references public.listing_roles(id) on delete cascade not null,
  worker_id uuid references public.profiles(id) on delete cascade not null,
  worker_name text not null,
  outcomes_achieved text not null,
  work_summary text not null,
  quantitative_metrics jsonb default '[]'::jsonb not null,
  attendee_feedback_summary text not null, -- No personal names or phone numbers allowed
  evidence_files jsonb default '[]'::jsonb not null,
  consent_acknowledged boolean default false not null check (consent_acknowledged = true),
  review_status text default 'pending' check (review_status in ('pending', 'approved', 'correction_needed')),
  provider_review_feedback text,
  submitted_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  reviewed_at timestamptz
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_roles enable row level security;
alter table public.applications enable row level security;
alter table public.work_reports enable row level security;

-- PROFILES POLICIES
-- Anyone authenticated can view public profiles
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

-- Users can only update their own profile
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- LISTINGS POLICIES
-- Anyone can see published or paused listings (public discovery)
create policy "Published listings are viewable by everyone"
  on public.listings for select
  to authenticated
  using (
    status in ('published', 'paused', 'closed')
    or auth.uid() = provider_id
  );

-- Only providers can create listings
create policy "Providers can insert their own listings"
  on public.listings for insert
  to authenticated
  with check (
    auth.uid() = provider_id
    and exists (select 1 from public.profiles where id = auth.uid() and role in ('provider', 'moderator'))
  );

-- Providers can only update listings they own
create policy "Providers can update their own listings"
  on public.listings for update
  to authenticated
  using (auth.uid() = provider_id);

-- LISTING ROLES POLICIES
create policy "Listing roles are viewable along with listings"
  on public.listing_roles for select
  to authenticated
  using (true);

create policy "Providers can manage their listing roles"
  on public.listing_roles for all
  to authenticated
  using (
    exists (
      select 1 from public.listings
      where listings.id = listing_roles.listing_id
      and listings.provider_id = auth.uid()
    )
  );

-- APPLICATIONS POLICIES
-- Workers can view their own applications
-- Providers can view applications for listings they own
create policy "Workers and Providers can view relevant applications"
  on public.applications for select
  to authenticated
  using (
    auth.uid() = worker_id
    or exists (
      select 1 from public.listings
      where listings.id = applications.listing_id
      and listings.provider_id = auth.uid()
    )
  );

-- Workers can insert their own application
create policy "Workers can apply to roles"
  on public.applications for insert
  to authenticated
  with check (
    auth.uid() = worker_id
    and exists (select 1 from public.profiles where id = auth.uid() and role in ('worker', 'moderator'))
  );

-- Providers can update status of applications for their own listings
-- Workers can update if report submitted
create policy "Providers can update application status for their listings"
  on public.applications for update
  to authenticated
  using (
    exists (
      select 1 from public.listings
      where listings.id = applications.listing_id
      and listings.provider_id = auth.uid()
    )
    or auth.uid() = worker_id
  );

-- WORK REPORTS POLICIES
-- Workers can view their own reports
-- Providers can view reports for listings they own
create policy "Workers and Providers can view work reports"
  on public.work_reports for select
  to authenticated
  using (
    auth.uid() = worker_id
    or exists (
      select 1 from public.listings
      where listings.id = work_reports.listing_id
      and listings.provider_id = auth.uid()
    )
  );

-- Workers can insert/resubmit their work report for accepted applications
create policy "Workers can submit reports for their accepted applications"
  on public.work_reports for insert
  to authenticated
  with check (
    auth.uid() = worker_id
    and exists (
      select 1 from public.applications
      where applications.id = work_reports.application_id
      and applications.worker_id = auth.uid()
      and applications.status in ('accepted', 'ready_to_start', 'correction_requested')
    )
  );

create policy "Workers can update their pending work reports"
  on public.work_reports for update
  to authenticated
  using (
    auth.uid() = worker_id
    or exists (
      select 1 from public.listings
      where listings.id = work_reports.listing_id
      and listings.provider_id = auth.uid()
    )
  );
