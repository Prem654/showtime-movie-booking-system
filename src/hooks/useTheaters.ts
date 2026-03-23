import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Theater {
  id: string;
  name: string;
  location: string;
  city: string;
  total_screens: number;
  amenities: string[];
}

export interface Showtime {
  id: string;
  movie_id: string;
  theater_id: string;
  show_date: string;
  show_time: string;
  screen_number: number;
  available_seats: number;
  price: number;
  is_active: boolean;
  theater?: Theater;
}

export const useTheaters = () => {
  return useQuery({
    queryKey: ["theaters"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("theaters")
        .select("*")
        .order("name");
      
      if (error) throw error;
      return data as Theater[];
    },
  });
};

export const useShowtimesForMovie = (movieId: string, date: string) => {
  return useQuery({
    queryKey: ["showtimes", movieId, date],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("showtimes")
        .select(`
          *,
          theater:theaters(*)
        `)
        .eq("movie_id", movieId)
        .eq("show_date", date)
        .eq("is_active", true)
        .order("show_time");
      
      if (error) throw error;
      return data as (Showtime & { theater: Theater })[];
    },
    enabled: !!movieId && !!date,
  });
};

// Group showtimes by theater
export const groupShowtimesByTheater = (showtimes: (Showtime & { theater: Theater })[]) => {
  const grouped = showtimes.reduce((acc, showtime) => {
    const theaterId = showtime.theater_id;
    if (!acc[theaterId]) {
      acc[theaterId] = {
        theater: showtime.theater,
        showtimes: [],
      };
    }
    // Avoid duplicate times by checking if already exists
    const existingTime = acc[theaterId].showtimes.find(
      (s) => s.show_time === showtime.show_time
    );
    if (!existingTime) {
      acc[theaterId].showtimes.push(showtime);
    }
    return acc;
  }, {} as Record<string, { theater: Theater; showtimes: Showtime[] }>);

  return Object.values(grouped);
};
