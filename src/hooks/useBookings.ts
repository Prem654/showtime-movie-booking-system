import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "@/hooks/use-toast";

export interface Booking {
  id: string;
  user_id: string;
  movie_id: string;
  seat_numbers: string[];
  show_date: string;
  show_time: string;
  total_amount: number;
  payment_status: "pending" | "paid" | "cancelled" | "refunded";
  booking_reference: string | null;
  created_at: string;
  movies?: {
    title: string;
    poster_url: string | null;
    language: string | null;
    duration: string | null;
  };
}

export interface CreateBookingData {
  movie_id: string;
  seat_numbers: string[];
  show_date: string;
  show_time: string;
  total_amount: number;
}

export function useBookings() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: async (): Promise<Booking[]> => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          movies (
            title,
            poster_url,
            language,
            duration
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      return (data || []).map(booking => ({
        ...booking,
        total_amount: Number(booking.total_amount) || 0,
        payment_status: booking.payment_status as Booking["payment_status"],
      }));
    },
    enabled: !!user,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (bookingData: CreateBookingData): Promise<Booking> => {
      if (!user) throw new Error("You must be logged in to book tickets");

      const { data, error } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          ...bookingData,
        })
        .select()
        .single();

      if (error) throw error;
      
      return {
        ...data,
        total_amount: Number(data.total_amount) || 0,
        payment_status: data.payment_status as Booking["payment_status"],
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

export function useProcessPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId: string): Promise<Booking> => {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const { data, error } = await supabase
        .from("bookings")
        .update({ payment_status: "paid" as const })
        .eq("id", bookingId)
        .select()
        .single();

      if (error) throw error;

      // Mock email notification - show toast instead
      toast({
        title: "📧 Booking Confirmation Sent!",
        description: "A confirmation email has been sent to your registered email address.",
      });
      
      return {
        ...data,
        total_amount: Number(data.total_amount) || 0,
        payment_status: data.payment_status as Booking["payment_status"],
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}
