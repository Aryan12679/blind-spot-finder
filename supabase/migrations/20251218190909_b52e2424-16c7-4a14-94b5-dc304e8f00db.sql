-- Add blind spot category to analysis history
ALTER TABLE public.uqe_analysis_history 
ADD COLUMN blind_spot_category text;