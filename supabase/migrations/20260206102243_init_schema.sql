-- Enable required extensions
create extension if not exists vector;
create extension if not exists pgcrypto;

-- Customer support knowledge base (vector DB)
create table if not exists public.support_docs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  embedding vector(1536),
  created_at timestamptz default now()
);

-- Vector index for fast similarity search
create index if not exists support_docs_embedding_idx
on public.support_docs
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);
