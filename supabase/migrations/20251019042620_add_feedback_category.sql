-- Add category column to feedback table
ALTER TABLE public.feedback 
ADD COLUMN category TEXT CHECK (category IN ('product', 'services', 'brand_perception'));

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS feedback_category_idx ON public.feedback (category);