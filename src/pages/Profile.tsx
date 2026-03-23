import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BellOff, Ticket, User, Calendar, Clock, Loader2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMovieNotifications } from "@/hooks/useMovieNotifications";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface SubscribedMovie {
  id: string;
  title: string;
  poster_url: string | null;
  release_date: string | null;
  language: string | null;
}

interface Booking {
  id: string;
  booking_reference: string | null;
  show_date: string;
  show_time: string;
  seat_numbers: string[];
  total_amount: number;
  payment_status: string | null;
  created_at: string;
  movie: {
    title: string;
    poster_url: string | null;
  } | null;
  theater: {
    name: string;
    city: string;
  } | null;
}

interface Profile {
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
}

const Profile = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toggleNotification, isPending } = useMovieNotifications();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscribedMovies, setSubscribedMovies] = useState<SubscribedMovie[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfileData();
    }
  }, [user]);

  const fetchProfileData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name, email, avatar_url")
        .eq("user_id", user.id)
        .maybeSingle();
      
      setProfile(profileData);

      // Fetch subscribed movies
      const { data: notificationsData } = await supabase
        .from("movie_notifications")
        .select("movie_id")
        .eq("user_id", user.id);

      if (notificationsData && notificationsData.length > 0) {
        const movieIds = notificationsData.map(n => n.movie_id);
        const { data: moviesData } = await supabase
          .from("movies")
          .select("id, title, poster_url, release_date, language")
          .in("id", movieIds);
        
        setSubscribedMovies(moviesData || []);
      } else {
        setSubscribedMovies([]);
      }

      // Fetch bookings with movie and theater info
      const { data: bookingsData } = await supabase
        .from("bookings")
        .select(`
          id,
          booking_reference,
          show_date,
          show_time,
          seat_numbers,
          total_amount,
          payment_status,
          created_at,
          movie_id,
          theater_id
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (bookingsData && bookingsData.length > 0) {
        // Fetch movie details
        const movieIds = [...new Set(bookingsData.map(b => b.movie_id))];
        const { data: moviesData } = await supabase
          .from("movies")
          .select("id, title, poster_url")
          .in("id", movieIds);

        // Fetch theater details
        const theaterIds = [...new Set(bookingsData.filter(b => b.theater_id).map(b => b.theater_id!))];
        const { data: theatersData } = theaterIds.length > 0 ? await supabase
          .from("theaters")
          .select("id, name, city")
          .in("id", theaterIds) : { data: [] };

        // Map bookings with movie and theater info
        const enrichedBookings = bookingsData.map(booking => ({
          ...booking,
          movie: moviesData?.find(m => m.id === booking.movie_id) || null,
          theater: theatersData?.find(t => t.id === booking.theater_id) || null,
        }));

        setBookings(enrichedBookings);
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = (movieId: string) => {
    toggleNotification(movieId);
    setSubscribedMovies(prev => prev.filter(m => m.id !== movieId));
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "paid": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "cancelled": return "bg-destructive/10 text-destructive border-destructive/20";
      case "refunded": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-6 gap-2"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>

        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl">
                  {profile?.full_name?.charAt(0) || user.email?.charAt(0)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  {profile?.full_name || "User"}
                </h1>
                <p className="text-muted-foreground">{profile?.email || user.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="subscriptions" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="subscriptions" className="gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="bookings" className="gap-2">
              <Ticket className="h-4 w-4" />
              Bookings
            </TabsTrigger>
          </TabsList>

          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions">
            <Card>
              <CardHeader>
                <CardTitle>Movie Notifications</CardTitle>
                <CardDescription>
                  Movies you want to be notified about when they become available
                </CardDescription>
              </CardHeader>
              <CardContent>
                {subscribedMovies.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No movie notifications set</p>
                    <p className="text-sm mt-1">
                      Subscribe to coming soon movies to get notified when they're available
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {subscribedMovies.map((movie) => (
                      <div
                        key={movie.id}
                        className="flex items-center gap-4 p-4 rounded-lg bg-secondary/30 border border-border"
                      >
                        <img
                          src={movie.poster_url || "/placeholder.svg"}
                          alt={movie.title}
                          className="w-16 h-24 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">
                            {movie.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {movie.language}
                          </p>
                          {movie.release_date && (
                            <div className="flex items-center gap-1.5 text-xs text-primary mt-1">
                              <Calendar className="h-3 w-3" />
                              <span>
                                Releases {format(new Date(movie.release_date), "MMM d, yyyy")}
                              </span>
                            </div>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 shrink-0"
                          onClick={() => handleUnsubscribe(movie.id)}
                          disabled={isPending}
                        >
                          {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <BellOff className="h-4 w-4" />
                              Unsubscribe
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle>Booking History</CardTitle>
                <CardDescription>
                  Your past and upcoming movie bookings
                </CardDescription>
              </CardHeader>
              <CardContent>
                {bookings.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Ticket className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No bookings yet</p>
                    <p className="text-sm mt-1">
                      Book a movie to see your history here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30 border border-border"
                      >
                        <img
                          src={booking.movie?.poster_url || "/placeholder.svg"}
                          alt={booking.movie?.title || "Movie"}
                          className="w-16 h-24 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-foreground">
                              {booking.movie?.title || "Unknown Movie"}
                            </h3>
                            <Badge className={getStatusColor(booking.payment_status)}>
                              {booking.payment_status || "Unknown"}
                            </Badge>
                          </div>
                          
                          {booking.theater && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {booking.theater.name}, {booking.theater.city}
                            </p>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              <span>{format(new Date(booking.show_date), "MMM d, yyyy")}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{booking.show_time}</span>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-4 mt-2">
                            <span className="text-sm">
                              Seats: <span className="font-medium text-foreground">{booking.seat_numbers.join(", ")}</span>
                            </span>
                            <span className="text-sm">
                              Total: <span className="font-medium text-primary">₹{booking.total_amount}</span>
                            </span>
                          </div>
                          
                          {booking.booking_reference && (
                            <p className="text-xs text-muted-foreground mt-2">
                              Ref: {booking.booking_reference}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
