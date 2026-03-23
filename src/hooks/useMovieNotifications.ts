import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "@/hooks/use-toast";

export function useMovieNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["movie-notifications", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("movie_notifications")
        .select("movie_id")
        .eq("user_id", user.id);

      if (error) throw error;
      return data.map((n) => n.movie_id);
    },
    enabled: !!user,
  });

  const subscribeMutation = useMutation({
    mutationFn: async (movieId: string) => {
      if (!user) throw new Error("Must be logged in");
      
      const { error } = await supabase
        .from("movie_notifications")
        .insert({ user_id: user.id, movie_id: movieId });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movie-notifications"] });
      toast({
        title: "Notification Set!",
        description: "We'll notify you when this movie becomes available.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to set notification. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unsubscribeMutation = useMutation({
    mutationFn: async (movieId: string) => {
      if (!user) throw new Error("Must be logged in");
      
      const { error } = await supabase
        .from("movie_notifications")
        .delete()
        .eq("user_id", user.id)
        .eq("movie_id", movieId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movie-notifications"] });
      toast({
        title: "Notification Removed",
        description: "You won't be notified about this movie anymore.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove notification. Please try again.",
        variant: "destructive",
      });
    },
  });

  const isSubscribed = (movieId: string) => notifications.includes(movieId);

  const toggleNotification = (movieId: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to set movie notifications.",
        variant: "destructive",
      });
      return;
    }

    if (isSubscribed(movieId)) {
      unsubscribeMutation.mutate(movieId);
    } else {
      subscribeMutation.mutate(movieId);
    }
  };

  return {
    notifications,
    isLoading,
    isSubscribed,
    toggleNotification,
    isPending: subscribeMutation.isPending || unsubscribeMutation.isPending,
  };
}
