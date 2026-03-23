-- Create theaters table
CREATE TABLE public.theaters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  city TEXT NOT NULL,
  total_screens INTEGER NOT NULL DEFAULT 3,
  amenities TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create showtimes table linking movies, theaters, and times
CREATE TABLE public.showtimes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  theater_id UUID NOT NULL REFERENCES public.theaters(id) ON DELETE CASCADE,
  show_date DATE NOT NULL,
  show_time TEXT NOT NULL,
  screen_number INTEGER NOT NULL DEFAULT 1,
  available_seats INTEGER NOT NULL DEFAULT 100,
  price NUMERIC NOT NULL DEFAULT 250.00,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(movie_id, theater_id, show_date, show_time, screen_number)
);

-- Enable RLS
ALTER TABLE public.theaters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.showtimes ENABLE ROW LEVEL SECURITY;

-- Public read access for theaters
CREATE POLICY "Anyone can view theaters"
  ON public.theaters
  FOR SELECT
  USING (true);

-- Public read access for showtimes
CREATE POLICY "Anyone can view showtimes"
  ON public.showtimes
  FOR SELECT
  USING (true);

-- Add trigger for updated_at on theaters
CREATE TRIGGER update_theaters_updated_at
  BEFORE UPDATE ON public.theaters
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for updated_at on showtimes
CREATE TRIGGER update_showtimes_updated_at
  BEFORE UPDATE ON public.showtimes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add theater_id to bookings
ALTER TABLE public.bookings
  ADD COLUMN theater_id UUID REFERENCES public.theaters(id),
  ADD COLUMN showtime_id UUID REFERENCES public.showtimes(id);