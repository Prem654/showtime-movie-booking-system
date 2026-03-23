import { useState, useEffect } from "react";
import { Star, Heart, Bell, BellOff, Loader2, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Movie } from "@/hooks/useMovies";
import { useMovieNotifications } from "@/hooks/useMovieNotifications";
import { format } from "date-fns";
import BookingModal from "./BookingModal";

interface MovieCardProps {
  movie: Movie;
  index: number;
  isComingSoon?: boolean;
  autoOpenBooking?: boolean;
  onBookingClose?: () => void;
}

const MovieCard = ({ movie, index, isComingSoon = false, autoOpenBooking = false, onBookingClose }: MovieCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const { isSubscribed, toggleNotification, isPending } = useMovieNotifications();
  
  const notificationActive = isSubscribed(movie.id);

  // Auto-open booking modal when triggered externally
  useEffect(() => {
    if (autoOpenBooking) {
      setShowBookingModal(true);
    }
  }, [autoOpenBooking]);

  const handleBookingClose = () => {
    setShowBookingModal(false);
    onBookingClose?.();
  };

  return (
    <>
      <div
        className="group relative animate-fade-in"
        style={{ animationDelay: `${index * 100}ms` }}
      >
        {/* Card */}
        <div className="relative overflow-hidden rounded-lg bg-card shadow-card transition-all duration-300 group-hover:shadow-glow group-hover:-translate-y-2">
          {/* Poster */}
          <div className="relative aspect-[2/3] overflow-hidden">
            <div
              className={`absolute inset-0 bg-muted animate-pulse ${
                imageLoaded ? "hidden" : "block"
              }`}
            />
            <img
              src={movie.poster_url || "/placeholder.svg"}
              alt={movie.title}
              className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setImageLoaded(true)}
            />

            {/* Overlay Gradient */}
            <div className="absolute inset-0 card-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Unavailable Overlay */}
            {!movie.is_available && (
              <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                <Badge variant="destructive" className="text-sm">Sold Out</Badge>
              </div>
            )}

            {/* Like Button */}
            <button
              onClick={() => setIsLiked(!isLiked)}
              className="absolute top-3 right-3 p-2 rounded-full bg-background/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-background/80"
            >
              <Heart
                className={`h-4 w-4 transition-colors ${
                  isLiked ? "fill-primary text-primary" : "text-foreground"
                }`}
              />
            </button>

            {/* Rating Badge */}
            <div className="absolute top-3 left-3">
              <Badge className="bg-background/80 backdrop-blur-sm text-foreground gap-1">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {movie.rating}
              </Badge>
            </div>

            {/* Book Button or Notify Me - Shows on hover */}
            {isComingSoon ? (
              <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
                <Button 
                  className="w-full gap-2" 
                  size="sm"
                  variant={notificationActive ? "secondary" : "default"}
                  onClick={() => toggleNotification(movie.id)}
                  disabled={isPending}
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : notificationActive ? (
                    <>
                      <BellOff className="h-4 w-4" />
                      Notified
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4" />
                      Notify Me
                    </>
                  )}
                </Button>
              </div>
            ) : movie.is_available ? (
              <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
                <Button 
                  className="w-full" 
                  size="sm"
                  onClick={() => setShowBookingModal(true)}
                >
                  Book Now
                </Button>
              </div>
            ) : null}
          </div>

          {/* Info */}
          <div className="p-4">
            <h3 className="font-semibold text-foreground truncate mb-1 group-hover:text-primary transition-colors">
              {movie.title}
            </h3>

            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
              <span>{movie.language}</span>
              <span>•</span>
              <span>{movie.duration}</span>
            </div>

            {/* Release Date for Coming Soon */}
            {isComingSoon && movie.release_date && (
              <div className="flex items-center gap-1.5 text-xs text-primary mb-2">
                <Calendar className="h-3 w-3" />
                <span>
                  {format(new Date(movie.release_date), "MMM d, yyyy")}
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-1">
              {movie.genres.slice(0, 2).map((genre) => (
                <Badge
                  key={genre}
                  variant="secondary"
                  className="text-[10px] px-2 py-0 bg-secondary/50 text-muted-foreground"
                >
                  {genre}
                </Badge>
              ))}
              {movie.genres.length > 2 && (
                <Badge
                  variant="secondary"
                  className="text-[10px] px-2 py-0 bg-secondary/50 text-muted-foreground"
                >
                  +{movie.genres.length - 2}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {showBookingModal && (
        <BookingModal
          movie={movie}
          isOpen={showBookingModal}
          onClose={handleBookingClose}
        />
      )}
    </>
  );
};

export default MovieCard;
