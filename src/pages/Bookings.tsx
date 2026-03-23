import { format } from "date-fns";
import { Ticket, Calendar, Clock, MapPin, Loader2, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useBookings } from "@/hooks/useBookings";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const Bookings = () => {
  const { user, loading: authLoading } = useAuth();
  const { data: bookings = [], isLoading } = useBookings();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/20 text-green-500 border-green-500/30";
      case "pending":
        return "bg-amber-500/20 text-amber-500 border-amber-500/30";
      case "cancelled":
        return "bg-destructive/20 text-destructive border-destructive/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 lg:px-0">
          <div className="flex items-center gap-3 mb-8">
            <Ticket className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">My Bookings</h1>
          </div>

          {bookings.length === 0 ? (
            <div className="text-center py-16">
              <Ticket className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">No Bookings Yet</h2>
              <p className="text-muted-foreground mb-6">
                You haven't booked any tickets yet. Start exploring movies!
              </p>
              <Button onClick={() => navigate("/")}>Browse Movies</Button>
            </div>
          ) : (
            <div className="grid gap-4">
              {bookings.map((booking) => (
                <Card key={booking.id} className="bg-card border-border overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row">
                      {/* Movie Poster */}
                      <div className="w-full md:w-32 h-48 md:h-auto flex-shrink-0">
                        <img
                          src={booking.movies?.poster_url || "/placeholder.svg"}
                          alt={booking.movies?.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Booking Details */}
                      <div className="flex-1 p-4 md:p-6">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-semibold text-foreground mb-2">
                              {booking.movies?.title}
                            </h3>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>{format(new Date(booking.show_date), "dd MMM yyyy")}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                <span>{booking.show_time}</span>
                              </div>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Badge variant="outline" className="border-muted">
                                {booking.seat_numbers.length} {booking.seat_numbers.length === 1 ? "Seat" : "Seats"}
                              </Badge>
                              <Badge variant="outline" className="border-muted">
                                {booking.seat_numbers.join(", ")}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex flex-col items-start md:items-end gap-2">
                            <Badge className={getStatusColor(booking.payment_status)}>
                              {booking.payment_status.charAt(0).toUpperCase() + booking.payment_status.slice(1)}
                            </Badge>
                            <div className="text-lg font-bold text-primary">
                              ₹{booking.total_amount}
                            </div>
                            {booking.booking_reference && (
                              <div className="text-xs text-muted-foreground">
                                Ref: {booking.booking_reference}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Bookings;
