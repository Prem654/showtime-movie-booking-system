import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Movie {
  id: string;
  title: string;
  description: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  rating: number;
  votes: string | null;
  duration: string | null;
  language: string | null;
  release_date: string | null;
  genres: string[];
  is_available: boolean;
  price: number;
  available_seats: number;
}

export function useMovies() {
  return useQuery({
    queryKey: ["movies"],
    queryFn: async (): Promise<Movie[]> => {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .order("rating", { ascending: false });

      if (error) throw error;
      
      return (data || []).map(movie => ({
        ...movie,
        rating: Number(movie.rating) || 0,
        price: Number(movie.price) || 250,
        genres: movie.genres || [],
      }));
    },
  });
}

export function useFeaturedMovies() {
  return useQuery({
    queryKey: ["featured-movies"],
    queryFn: async (): Promise<Movie[]> => {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .not("backdrop_url", "is", null)
        .eq("is_available", true)
        .order("rating", { ascending: false })
        .limit(3);

      if (error) throw error;
      
      return (data || []).map(movie => ({
        ...movie,
        rating: Number(movie.rating) || 0,
        price: Number(movie.price) || 250,
        genres: movie.genres || [],
      }));
    },
  });
}

export function useMovie(id: string) {
  return useQuery({
    queryKey: ["movie", id],
    queryFn: async (): Promise<Movie | null> => {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      
      if (!data) return null;
      
      return {
        ...data,
        rating: Number(data.rating) || 0,
        price: Number(data.price) || 250,
        genres: data.genres || [],
      };
    },
    enabled: !!id,
  });
}
