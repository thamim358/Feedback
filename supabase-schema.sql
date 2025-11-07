-- Restaurant Feedback Survey Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- BRANDS TABLE
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RESTAURANTS TABLE
create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references public.brands(id) on delete cascade,
  number text not null,        -- e.g., "14994"
  name text,
  tz text not null default 'Asia/Kolkata',
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(brand_id, number)
);

-- SURVEY DEFINITIONS (versioned)
create table public.surveys (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references public.brands(id) on delete cascade,
  code text not null,          -- e.g., "guest-experience"
  version int not null,
  title jsonb not null,        -- i18n {en:"...", ar:"..."}
  is_active boolean default true,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(brand_id, code, version)
);

-- SURVEY PAGES (questions stored as JSON DSL with branching)
create table public.survey_pages (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid references public.surveys(id) on delete cascade,
  idx int not null,            -- order
  content jsonb not null,      -- array of question nodes
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RESPONSES
create table public.responses (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid references public.surveys(id),
  restaurant_id uuid references public.restaurants(id),
  started_at timestamptz default now(),
  finished_at timestamptz,
  receipt jsonb,               -- number/date/time/total/channel/etc
  language text default 'en',
  validation_code_hash text,
  consent_email text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ANSWERS
create table public.answers (
  id uuid primary key default gen_random_uuid(),
  response_id uuid references public.responses(id) on delete cascade,
  qid text not null,           -- question id from DSL
  value jsonb not null,        -- value(s)
  created_at timestamptz default now()
);

-- VALIDATION CODES (separate table for redemption tracking)
create table public.validation_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  code_hash text not null,
  response_id uuid references public.responses(id) on delete cascade,
  is_redeemed boolean default false,
  redeemed_at timestamptz,
  created_at timestamptz default now(),
  expires_at timestamptz
);

-- PROFILES (users/staff)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  brand_id uuid references public.brands(id) on delete cascade,
  role text check (role in ('owner','manager','analyst')) not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ROW LEVEL SECURITY POLICIES

-- Enable RLS
alter table public.brands enable row level security;
alter table public.restaurants enable row level security;
alter table public.surveys enable row level security;
alter table public.survey_pages enable row level security;
alter table public.responses enable row level security;
alter table public.answers enable row level security;
alter table public.validation_codes enable row level security;
alter table public.profiles enable row level security;

-- Public read access for brands and restaurants (for survey display)
create policy "Public can read active brands"
  on public.brands for select
  using (true);

create policy "Public can read active restaurants"
  on public.restaurants for select
  using (is_active = true);

-- Public read access for active surveys
create policy "Public can read active surveys"
  on public.surveys for select
  using (is_active = true);

create policy "Public can read survey pages"
  on public.survey_pages for select
  using (
    exists (
      select 1 from public.surveys
      where surveys.id = survey_pages.survey_id
      and surveys.is_active = true
    )
  );

-- Public can create responses and answers (anonymous survey submission)
-- IMPORTANT: Allow anonymous users to submit surveys
create policy "Public can create responses"
  on public.responses for insert
  to anon, authenticated
  with check (true);

create policy "Public can update own responses"
  on public.responses for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Public can create answers"
  on public.answers for insert
  to anon, authenticated
  with check (true);

create policy "Public can create validation codes"
  on public.validation_codes for insert
  to anon, authenticated
  with check (true);

create policy "Public can read validation codes"
  on public.validation_codes for select
  using (true);

-- Staff policies (authenticated users)
create policy "Staff can read all responses"
  on public.responses for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
    )
  );

create policy "Staff can read all answers"
  on public.answers for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
    )
  );

-- INDEXES for performance
create index idx_restaurants_number on public.restaurants(number);
create index idx_responses_restaurant on public.responses(restaurant_id);
create index idx_responses_survey on public.responses(survey_id);
create index idx_answers_response on public.answers(response_id);
create index idx_validation_codes_code on public.validation_codes(code);
create index idx_validation_codes_response on public.validation_codes(response_id);

-- SAMPLE DATA (Popeyes brand and restaurant)
insert into public.brands (id, name) values 
  ('550e8400-e29b-41d4-a716-446655440000', 'Popeyes');

-- Multiple restaurant locations
insert into public.restaurants (brand_id, number, name, tz) values 
  ('550e8400-e29b-41d4-a716-446655440000', '14994', 'Khaldoun Mall Plaza', 'Asia/Riyadh'),
  ('550e8400-e29b-41d4-a716-446655440000', '12122', 'Main Street Location', 'Asia/Riyadh');

-- SAMPLE SURVEY DEFINITION
insert into public.surveys (id, brand_id, code, version, title, is_active, published_at) values 
  (
    '660e8400-e29b-41d4-a716-446655440000',
    '550e8400-e29b-41d4-a716-446655440000',
    'guest-experience',
    1,
    '{"en": "Guest Experience Survey", "ar": "استبيان تجربة الضيف"}'::jsonb,
    true,
    now()
  );

-- SAMPLE SURVEY PAGES WITH QUESTIONS (Dynamic Survey Definition)
insert into public.survey_pages (survey_id, idx, content) values 
(
  '660e8400-e29b-41d4-a716-446655440000',
  1,
  '{
    "questions": [
      {
        "id": "order_type",
        "type": "single_choice",
        "required": true,
        "text": {
          "en": "What was your order type?",
          "ar": "ما نوع طلبك؟"
        },
        "options": [
          {"value": "dine_in", "label": {"en": "Dine In", "ar": "تناول الطعام في المطعم"}},
          {"value": "take_out", "label": {"en": "Take Out", "ar": "طلب خارجي"}},
          {"value": "drive_thru", "label": {"en": "Drive Thru", "ar": "سيارة"}},
          {"value": "delivery", "label": {"en": "Delivery", "ar": "توصيل"}}
        ]
      }
    ]
  }'::jsonb
),
(
  '660e8400-e29b-41d4-a716-446655440000',
  2,
  '{
    "questions": [
      {
        "id": "order_placement",
        "type": "single_choice",
        "required": true,
        "text": {
          "en": "How did you place your order?",
          "ar": "كيف قمت بتقديم طلبك؟"
        },
        "options": [
          {"value": "kiosk", "label": {"en": "Self-service kiosk", "ar": "كشك الخدمة الذاتية"}},
          {"value": "counter", "label": {"en": "Front counter", "ar": "المنضدة الأمامية"}},
          {"value": "website", "label": {"en": "Popeyes® website", "ar": "موقع Popeyes®"}}
        ]
      }
    ]
  }'::jsonb
),
(
  '660e8400-e29b-41d4-a716-446655440000',
  3,
  '{
    "questions": [
      {
        "id": "overall_satisfaction",
        "type": "likert_5",
        "required": true,
        "text": {
          "en": "Please rate your overall satisfaction with your Popeyes® experience.",
          "ar": "يرجى تقييم رضاك العام عن تجربتك في Popeyes®."
        },
        "options": [
          {"value": 5, "label": {"en": "Highly Satisfied", "ar": "راضٍ جداً"}},
          {"value": 4, "label": {"en": "Satisfied", "ar": "راضٍ"}},
          {"value": 3, "label": {"en": "Neither Satisfied nor Dissatisfied", "ar": "محايد"}},
          {"value": 2, "label": {"en": "Dissatisfied", "ar": "غير راضٍ"}},
          {"value": 1, "label": {"en": "Highly Dissatisfied", "ar": "غير راضٍ جداً"}}
        ]
      }
    ]
  }'::jsonb
),
(
  '660e8400-e29b-41d4-a716-446655440000',
  4,
  '{
    "questions": [
      {
        "id": "why_not_highly_satisfied",
        "type": "text",
        "required": false,
        "text": {
          "en": "You said you were Satisfied with your Popeyes® experience. Please tell us why you were not Highly Satisfied with your experience.",
          "ar": "لقد ذكرت أنك راضٍ عن تجربتك في Popeyes®. يرجى إخبارنا لماذا لم تكن راضياً جداً عن تجربتك."
        },
        "showIf": {
          "qid": "overall_satisfaction",
          "operator": "lt",
          "value": 5
        }
      }
    ]
  }'::jsonb
),
(
  '660e8400-e29b-41d4-a716-446655440000',
  5,
  '{
    "questions": [
      {
        "id": "taste_rating",
        "type": "likert_5",
        "required": true,
        "text": {
          "en": "Please rate the taste of your food",
          "ar": "يرجى تقييم طعم الطعام"
        }
      },
      {
        "id": "accuracy_rating",
        "type": "likert_5",
        "required": true,
        "text": {
          "en": "Please rate the order accuracy",
          "ar": "يرجى تقييم دقة الطلب"
        }
      },
      {
        "id": "speed_rating",
        "type": "likert_5",
        "required": true,
        "text": {
          "en": "Please rate the speed of service",
          "ar": "يرجى تقييم سرعة الخدمة"
        }
      },
      {
        "id": "staff_friendliness",
        "type": "likert_5",
        "required": true,
        "text": {
          "en": "Please rate staff friendliness",
          "ar": "يرجى تقييم لطف الموظفين"
        }
      },
      {
        "id": "cleanliness_interior",
        "type": "likert_5",
        "required": true,
        "text": {
          "en": "Please rate interior cleanliness",
          "ar": "يرجى تقييم نظافة المطعم الداخلية"
        },
        "showIf": {
          "qid": "order_type",
          "operator": "eq",
          "value": "dine_in"
        }
      },
      {
        "id": "value_rating",
        "type": "likert_5",
        "required": true,
        "text": {
          "en": "Please rate the value for price",
          "ar": "يرجى تقييم القيمة مقابل السعر"
        }
      }
    ]
  }'::jsonb
);
