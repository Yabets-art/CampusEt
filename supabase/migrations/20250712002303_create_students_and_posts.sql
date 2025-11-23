-- Create campuses table
CREATE TABLE IF NOT EXISTS campuses (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  student_count INTEGER DEFAULT 0,
  faculties INTEGER DEFAULT 0,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  profile_image TEXT,
  campus_id INTEGER REFERENCES campuses(id) ON DELETE CASCADE,
  section TEXT,
  bio TEXT,
  interests TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access for campuses" ON campuses FOR SELECT USING (true);
CREATE POLICY "Allow public read access for students" ON students FOR SELECT USING (true);
CREATE POLICY "Allow public read access for posts" ON posts FOR SELECT USING (true);

-- Create policies for authenticated users to insert/update their own data
CREATE POLICY "Users can insert their own student profile" ON students FOR INSERT WITH CHECK (auth.uid()::text = id::text);
CREATE POLICY "Users can update their own student profile" ON students FOR UPDATE USING (auth.uid()::text = id::text);
CREATE POLICY "Users can insert posts" ON posts FOR INSERT WITH CHECK (auth.uid()::text = student_id::text);
CREATE POLICY "Users can update their own posts" ON posts FOR UPDATE USING (auth.uid()::text = student_id::text);
CREATE POLICY "Users can delete their own posts" ON posts FOR DELETE USING (auth.uid()::text = student_id::text);
