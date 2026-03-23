import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("Starting movie availability update job...");

    // Get all movies
    const { data: movies, error: fetchError } = await supabase
      .from("movies")
      .select("id, title, available_seats, is_available");

    if (fetchError) {
      console.error("Error fetching movies:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${movies?.length || 0} movies to process`);

    const updates = [];
    const notificationsToSend: { movieId: string; movieTitle: string }[] = [];

    for (const movie of movies || []) {
      // Simulate seat availability changes
      // In a real app, this would be based on actual bookings
      const newAvailableSeats = Math.max(0, movie.available_seats - Math.floor(Math.random() * 5));
      const isAvailable = newAvailableSeats > 0;

      // Check if movie just became available (was unavailable, now available)
      const justBecameAvailable = !movie.is_available && isAvailable;

      if (movie.is_available !== isAvailable || movie.available_seats !== newAvailableSeats) {
        const { error: updateError } = await supabase
          .from("movies")
          .update({ 
            available_seats: newAvailableSeats,
            is_available: isAvailable,
            updated_at: new Date().toISOString()
          })
          .eq("id", movie.id);

        if (updateError) {
          console.error(`Error updating movie ${movie.id}:`, updateError);
        } else {
          updates.push({
            id: movie.id,
            title: movie.title,
            previousSeats: movie.available_seats,
            newSeats: newAvailableSeats,
            isAvailable,
          });
          console.log(`Updated ${movie.title}: ${movie.available_seats} -> ${newAvailableSeats} seats`);

          // If movie just became available, queue notifications
          if (justBecameAvailable) {
            notificationsToSend.push({ movieId: movie.id, movieTitle: movie.title });
          }
        }
      }
    }

    // Send in-app notifications to subscribed users
    for (const { movieId, movieTitle } of notificationsToSend) {
      console.log(`Sending notifications for movie: ${movieTitle}`);

      // Get all users subscribed to this movie
      const { data: subscriptions, error: subError } = await supabase
        .from("movie_notifications")
        .select("user_id")
        .eq("movie_id", movieId);

      if (subError) {
        console.error(`Error fetching subscriptions for ${movieId}:`, subError);
        continue;
      }

      if (subscriptions && subscriptions.length > 0) {
        console.log(`Found ${subscriptions.length} subscribers for ${movieTitle}`);

        // Create in-app notifications for each subscriber
        const notificationInserts = subscriptions.map((sub) => ({
          user_id: sub.user_id,
          movie_id: movieId,
          title: "🎬 Movie Now Available!",
          message: `"${movieTitle}" is now available for booking. Book your tickets now!`,
        }));

        const { error: insertError } = await supabase
          .from("user_notifications")
          .insert(notificationInserts);

        if (insertError) {
          console.error(`Error creating notifications for ${movieTitle}:`, insertError);
        } else {
          console.log(`Created ${notificationInserts.length} notifications for ${movieTitle}`);

          // Remove the subscriptions since we've notified them
          const { error: deleteError } = await supabase
            .from("movie_notifications")
            .delete()
            .eq("movie_id", movieId);

          if (deleteError) {
            console.error(`Error removing subscriptions for ${movieId}:`, deleteError);
          }
        }
      }
    }

    console.log(`Movie availability update complete. ${updates.length} movies updated.`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Updated ${updates.length} movies`,
        updates,
        notificationsSent: notificationsToSend.length,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in update-movie-availability:", errorMessage);
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
