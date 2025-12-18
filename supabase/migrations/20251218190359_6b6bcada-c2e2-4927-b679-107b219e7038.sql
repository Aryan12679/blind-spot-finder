-- Add reflection column to analysis history
ALTER TABLE public.uqe_analysis_history 
ADD COLUMN reflection_text text,
ADD COLUMN reflected_at timestamp with time zone;

-- Add expert contrast columns
ALTER TABLE public.uqe_analysis_history
ADD COLUMN expert_contrast text;