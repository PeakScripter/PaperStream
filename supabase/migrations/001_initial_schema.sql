-- PaperStream Intelligence Database Schema
-- Run this migration in Supabase SQL Editor

-- Enable pgvector extension for semantic search
CREATE EXTENSION IF NOT EXISTS vector;

-- Users extended profile (extends auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  research_domains TEXT[] DEFAULT '{}',
  keywords TEXT[] DEFAULT '{}',
  interest_vector vector(384), -- Sentence-BERT dimension
  tier TEXT DEFAULT 'community' CHECK (tier IN ('community', 'pro')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Papers cache (from ArXiv)
CREATE TABLE IF NOT EXISTS papers (
  id TEXT PRIMARY KEY, -- ArXiv ID
  title TEXT NOT NULL,
  abstract TEXT,
  authors TEXT[] DEFAULT '{}',
  categories TEXT[] DEFAULT '{}',
  published_at TIMESTAMPTZ,
  pdf_url TEXT,
  arxiv_url TEXT,
  embedding vector(384),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Folders for organization
CREATE TABLE IF NOT EXISTS folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#22d3ee',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User saved papers
CREATE TABLE IF NOT EXISTS saved_papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  paper_id TEXT NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  notes TEXT,
  saved_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, paper_id)
);

-- Public reading lists
CREATE TABLE IF NOT EXISTS reading_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  share_slug TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Papers in reading lists
CREATE TABLE IF NOT EXISTS reading_list_papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_list_id UUID NOT NULL REFERENCES reading_lists(id) ON DELETE CASCADE,
  paper_id TEXT NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  position INTEGER DEFAULT 0,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(reading_list_id, paper_id)
);

-- Interaction tracking for ML
CREATE TABLE IF NOT EXISTS interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  paper_id TEXT NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('view', 'save', 'click', 'share', 'read')),
  reading_time_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====== ROW LEVEL SECURITY ======

-- Enable RLS on all user-data tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_list_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

-- User profiles: users can only read/write their own
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Folders: users can only access their own
CREATE POLICY "Users can manage own folders"
  ON folders FOR ALL
  USING (auth.uid() = user_id);

-- Saved papers: users can only access their own
CREATE POLICY "Users can manage own saved papers"
  ON saved_papers FOR ALL
  USING (auth.uid() = user_id);

-- Reading lists: users can manage own, public lists visible to all
CREATE POLICY "Users can manage own reading lists"
  ON reading_lists FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Public reading lists are visible"
  ON reading_lists FOR SELECT
  USING (is_public = true);

-- Reading list papers: based on reading list access
CREATE POLICY "Users can manage papers in own lists"
  ON reading_list_papers FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM reading_lists 
      WHERE id = reading_list_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Papers in public lists are visible"
  ON reading_list_papers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM reading_lists 
      WHERE id = reading_list_id AND is_public = true
    )
  );

-- Interactions: users can only access their own
CREATE POLICY "Users can manage own interactions"
  ON interactions FOR ALL
  USING (auth.uid() = user_id);

-- Papers table is publicly readable (ArXiv data is public)
-- No RLS needed, or enable with public read policy

-- ====== INDEXES ======

CREATE INDEX IF NOT EXISTS idx_papers_categories ON papers USING GIN (categories);
CREATE INDEX IF NOT EXISTS idx_papers_published_at ON papers (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_papers_embedding ON papers USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS idx_saved_papers_user ON saved_papers (user_id);
CREATE INDEX IF NOT EXISTS idx_interactions_user ON interactions (user_id);
CREATE INDEX IF NOT EXISTS idx_reading_lists_slug ON reading_lists (share_slug) WHERE share_slug IS NOT NULL;

-- ====== FUNCTIONS ======

-- Function to search papers by semantic similarity
CREATE OR REPLACE FUNCTION search_papers_semantic(
  query_embedding vector(384),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 20
)
RETURNS TABLE (
  id TEXT,
  title TEXT,
  abstract TEXT,
  authors TEXT[],
  categories TEXT[],
  published_at TIMESTAMPTZ,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    papers.id,
    papers.title,
    papers.abstract,
    papers.authors,
    papers.categories,
    papers.published_at,
    1 - (papers.embedding <=> query_embedding) AS similarity
  FROM papers
  WHERE 1 - (papers.embedding <=> query_embedding) > match_threshold
  ORDER BY papers.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_papers_updated_at
  BEFORE UPDATE ON papers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_folders_updated_at
  BEFORE UPDATE ON folders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_reading_lists_updated_at
  BEFORE UPDATE ON reading_lists
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
