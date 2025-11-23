-- Add section column to students table (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'students' AND column_name = 'section') THEN
        ALTER TABLE public.students ADD COLUMN section TEXT;
    END IF;
END $$;

-- Update the index for better performance
create index students_section_idx on public.students using btree (section);
