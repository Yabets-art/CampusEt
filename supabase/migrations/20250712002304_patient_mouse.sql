/*
  # Create locations table for Campus Finder

  1. New Tables
    - `locations`
      - `id` (bigint, primary key, auto-increment)
      - `name` (text) - Name of the location (e.g., "Computer Science Department")
      - `building` (text) - Building name (e.g., "Engineering Building")
      - `floor` (text) - Floor information (e.g., "2nd Floor", "Ground Floor")
      - `contact` (text) - Contact phone number
      - `hours` (text) - Operating hours (e.g., "Mon-Fri 8AM-5PM")
      - `lat` (decimal 10,7) - Latitude coordinate
      - `lng` (decimal 10,7) - Longitude coordinate
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `locations` table
    - Add policy for public read access (no authentication required)

  3. Sample Data
    - Insert sample campus locations with realistic data
*/

-- Create locations table
CREATE TABLE IF NOT EXISTS locations (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name text NOT NULL,
  building text NOT NULL,
  floor text NOT NULL,
  contact text,
  hours text,
  lat decimal(10,7) NOT NULL,
  lng decimal(10,7) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Allow public read access for locations"
  ON locations
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Insert sample campus locations
INSERT INTO locations (name, building, floor, contact, hours, lat, lng) VALUES
  (
    'Computer Science Department',
    'Engineering Building',
    '3rd Floor',
    '+1 (555) 123-4567',
    'Mon-Fri 8:00 AM - 6:00 PM',
    40.7589, 
    -73.9851
  ),
  (
    'Student Registration Office',
    'Administration Building',
    '1st Floor',
    '+1 (555) 987-6543',
    'Mon-Fri 9:00 AM - 4:00 PM',
    40.7614,
    -73.9776
  ),
  (
    'University Library',
    'Library Building',
    'Ground Floor',
    '+1 (555) 456-7890',
    'Mon-Thu 7:00 AM - 11:00 PM, Fri-Sun 9:00 AM - 9:00 PM',
    40.7505,
    -73.9934
  ),
  (
    'Campus Cafeteria',
    'Student Union Building',
    '2nd Floor',
    '+1 (555) 321-9876',
    'Mon-Fri 7:00 AM - 8:00 PM, Sat-Sun 9:00 AM - 6:00 PM',
    40.7516,
    -73.9888
  ),
  (
    'Health Services Center',
    'Health Building',
    '1st Floor',
    '+1 (555) 555-1234',
    'Mon-Fri 8:00 AM - 5:00 PM',
    40.7601,
    -73.9845
  ),
  (
    'Campus Bookstore',
    'Student Union Building',
    'Ground Floor',
    '+1 (555) 678-9012',
    'Mon-Fri 8:00 AM - 7:00 PM, Sat 10:00 AM - 4:00 PM',
    40.7520,
    -73.9890
  );

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_locations_updated_at
  BEFORE UPDATE ON locations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();