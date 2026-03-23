import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format, addDays } from "date-fns";
import { Calendar, Clock, Loader2, MapPin, Armchair, Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Movie } from "@/hooks/useMovies";
import { useShowtimesForMovie, groupShowtimesByTheater, Showtime, Theater } from "@/hooks/useTheaters";
import { toast } from "@/hooks/use-toast";
import TicketSelector from "./TicketSelector";
import SeatSelector from "./SeatSelector";

interface BookingModalProps {
  movie: Movie;
  isOpen: boolean;
  onClose: () => void;
}

const BookingModal = ({ movie, isOpen, onClose }: BookingModalProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [step, setStep] = useState<"tickets" | "theater" | "seats">("tickets");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [ticketCount, setTicketCount] = useState(2);
  const [selectedTheater, setSelectedTheater] = useState<Theater | null>(null);
  const [selectedShowtime, setSelectedShowtime] = useState<Showtime | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>("all");

  const dates = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

  const { data: showtimes, isLoading: showtimesLoading } = useShowtimesForMovie(
    movie.id,
    format(selectedDate, "yyyy-MM-dd")
  );

  const groupedShowtimes = showtimes ? groupShowtimesByTheater(showtimes) : [];
  
  // Get unique cities from theaters
  const cities = [...new Set(groupedShowtimes.map(g => g.theater.city))].sort();
  
  // Filter theaters by selected city
  const filteredShowtimes = selectedCity === "all" 
    ? groupedShowtimes 
    : groupedShowtimes.filter(g => g.theater.city === selectedCity);
  
  const ticketPrice = selectedShowtime?.price || movie.price;
  const totalAmount = selectedSeats.length * ticketPrice;

  const handleShowtimeSelect = (theater: Theater, showtime: Showtime) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please sign in to book tickets",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setSelectedTheater(theater);
    setSelectedShowtime(showtime);
    setSelectedSeats([]);
    setStep("seats");
  };

  const handleBackToTheaters = () => {
    setSelectedTheater(null);
    setSelectedShowtime(null);
    setSelectedSeats([]);
    setStep("theater");
  };

  const handleProceedToPayment = () => {
    if (selectedSeats.length !== ticketCount) {
      toast({
        title: "Seat Selection Required",
        description: `Please select exactly ${ticketCount} seat(s)`,
        variant: "destructive",
      });
      return;
    }

    // Navigate to payment page with booking details
    navigate("/payment", {
      state: {
        movie: {
          id: movie.id,
          title: movie.title,
          poster_url: movie.poster_url,
          language: movie.language,
          duration: movie.duration,
        },
        theater: {
          id: selectedTheater?.id,
          name: selectedTheater?.name,
          location: `${selectedTheater?.location}, ${selectedTheater?.city}`,
        },
        showtime: {
          id: selectedShowtime?.id,
          show_time: selectedShowtime?.show_time,
          price: ticketPrice,
        },
        selectedDate: format(selectedDate, "yyyy-MM-dd"),
        selectedSeats,
        totalAmount,
        ticketCount,
      },
    });
    onClose();
  };

  const handleClose = () => {
    setStep("tickets");
    setSelectedDate(new Date());
    setTicketCount(2);
    setSelectedTheater(null);
    setSelectedShowtime(null);
    setSelectedSeats([]);
    setSelectedCity("all");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl text-foreground flex items-center gap-3">
            <img
              src={movie.poster_url || "/placeholder.svg"}
              alt={movie.title}
              className="w-12 h-16 object-cover rounded"
            />
            <div>
              <p>{movie.title}</p>
              <p className="text-sm font-normal text-muted-foreground">
                {movie.language} • {movie.duration}
              </p>
            </div>
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {step === "tickets" && "How many tickets would you like?"}
            {step === "theater" && "Select your preferred theater and showtime"}
            {step === "seats" && `Select ${ticketCount} seat(s)`}
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Ticket Count and Date Selection */}
        {step === "tickets" && (
          <div className="space-y-6 py-4">
            {/* Ticket Count Selection */}
            <div className="bg-secondary/30 rounded-lg p-6 border border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Ticket className="h-6 w-6 text-primary" />
                  <div>
                    <h3 className="font-semibold text-foreground">Number of Tickets</h3>
                    <p className="text-sm text-muted-foreground">Select how many seats you need</p>
                  </div>
                </div>
                <TicketSelector count={ticketCount} onChange={setTicketCount} />
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Select Date
              </h3>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {dates.map((date) => (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`flex-shrink-0 p-3 rounded-lg text-center transition-all ${
                      format(selectedDate, "yyyy-MM-dd") === format(date, "yyyy-MM-dd")
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-foreground hover:bg-secondary/80"
                    }`}
                  >
                    <div className="text-xs uppercase">{format(date, "EEE")}</div>
                    <div className="text-lg font-bold">{format(date, "dd")}</div>
                    <div className="text-xs">{format(date, "MMM")}</div>
                  </button>
                ))}
              </div>
            </div>

            <Button className="w-full" onClick={() => setStep("theater")}>
              Continue to Select Theater
            </Button>
          </div>
        )}

        {/* Step 2: Theater and Showtime Selection */}
        {step === "theater" && (
          <div className="space-y-6 py-4">
            {/* Summary: Tickets and Date */}
            <div className="bg-secondary/30 rounded-lg p-4 border border-border flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-primary" />
                  <span className="text-foreground font-medium">{ticketCount} Ticket(s)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="text-foreground font-medium">{format(selectedDate, "EEE, dd MMM")}</span>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep("tickets")}>
                Change
              </Button>
            </div>

            {/* City Filter */}
            {cities.length > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">Filter by City:</span>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                  <button
                    onClick={() => setSelectedCity("all")}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm transition-all ${
                      selectedCity === "all"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-foreground hover:bg-secondary/80"
                    }`}
                  >
                    All Cities
                  </button>
                  {cities.map((city) => (
                    <button
                      key={city}
                      onClick={() => setSelectedCity(city)}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm transition-all ${
                        selectedCity === city
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-foreground hover:bg-secondary/80"
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Theaters and Showtimes */}
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Theaters Showing {movie.title}
              </h2>

              {showtimesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredShowtimes.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No showtimes available for this date{selectedCity !== "all" ? ` in ${selectedCity}` : ""}.</p>
                  <p className="text-sm mt-2">Try selecting a different date or city.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredShowtimes.map(({ theater, showtimes }) => (
                    <div
                      key={theater.id}
                      className="bg-secondary/30 rounded-lg p-4 border border-border"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-foreground">{theater.name}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {theater.location}, {theater.city}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1 max-w-[200px] justify-end">
                          {theater.amenities?.slice(0, 3).map((amenity) => (
                            <Badge
                              key={amenity}
                              variant="outline"
                              className="text-xs border-primary/30 text-primary"
                            >
                              {amenity}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Showtimes */}
                      <div className="flex flex-wrap gap-2">
                        {showtimes
                          .sort((a, b) => {
                            const timeA = a.show_time.includes("AM") ? 0 : 12;
                            const timeB = b.show_time.includes("AM") ? 0 : 12;
                            const hourA = parseInt(a.show_time) + timeA;
                            const hourB = parseInt(b.show_time) + timeB;
                            return hourA - hourB;
                          })
                          .map((showtime) => (
                            <button
                              key={showtime.id}
                              onClick={() => handleShowtimeSelect(theater, showtime)}
                              disabled={showtime.available_seats < ticketCount}
                              className={`
                                px-4 py-2 rounded-lg border-2 transition-all
                                ${showtime.available_seats < ticketCount
                                  ? "border-muted text-muted-foreground cursor-not-allowed opacity-50"
                                  : "border-green-500 text-green-500 hover:bg-green-500/10"
                                }
                              `}
                            >
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                <span className="font-medium">{showtime.show_time}</span>
                              </div>
                              <div className="flex items-center justify-between gap-2 text-xs mt-1">
                                <span>₹{showtime.price}</span>
                                <span className={`${showtime.available_seats < ticketCount ? "text-muted-foreground" : "text-green-400"}`}>
                                  {showtime.available_seats} seats
                                </span>
                              </div>
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Seat Selection */}
        {step === "seats" && selectedTheater && selectedShowtime && (
          <div className="space-y-6 py-4">
            {/* Selected Theater Info */}
            <div className="bg-secondary/30 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{selectedTheater.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {format(selectedDate, "EEE, dd MMM")} • {selectedShowtime.show_time} • ₹{selectedShowtime.price}/ticket
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={handleBackToTheaters}>
                  Change
                </Button>
              </div>
            </div>

            {/* Seat Selection */}
            <div>
              <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
                <Armchair className="h-4 w-4 text-primary" />
                Select {ticketCount} Seat(s)
              </h3>
              
              <SeatSelector
                maxSeats={ticketCount}
                selectedSeats={selectedSeats}
                onSeatsChange={setSelectedSeats}
              />
            </div>

            {/* Summary */}
            {selectedSeats.length > 0 && (
              <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Selected Seats</span>
                  <span className="text-foreground font-medium">{selectedSeats.sort().join(", ")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price per ticket</span>
                  <span className="text-foreground">₹{ticketPrice}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                  <span className="text-foreground">Total Amount</span>
                  <span className="text-primary">₹{totalAmount}</span>
                </div>
              </div>
            )}

            <Button
              onClick={handleProceedToPayment}
              disabled={selectedSeats.length !== ticketCount}
              className="w-full"
            >
              Proceed to Payment - ₹{totalAmount}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BookingModal;
