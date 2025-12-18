-- Create table to store UQE analysis history for reflection
CREATE TABLE public.uqe_analysis_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  domain TEXT NOT NULL CHECK (domain IN ('healthcare', 'education', 'agriculture')),
  scenario TEXT NOT NULL,
  question TEXT NOT NULL,
  second_order_question TEXT,
  why_it_matters TEXT,
  risk_if_ignored TEXT,
  reframed_thinking TEXT,
  point_of_no_return TEXT,
  criticality_score INTEGER CHECK (criticality_score >= 1 AND criticality_score <= 5),
  assumptions JSONB,
  key_assumption_index INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.uqe_analysis_history ENABLE ROW LEVEL SECURITY;

-- Create policy for public read/write (session-based, no auth required)
CREATE POLICY "Anyone can insert analysis history"
ON public.uqe_analysis_history
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can read their session history"
ON public.uqe_analysis_history
FOR SELECT
USING (true);

-- Create index for faster session lookups
CREATE INDEX idx_uqe_history_session_id ON public.uqe_analysis_history(session_id);
CREATE INDEX idx_uqe_history_created_at ON public.uqe_analysis_history(created_at DESC);