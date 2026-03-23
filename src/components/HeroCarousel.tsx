import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star, Clock, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useFeaturedMovies, Movie } from "@/hooks/useMovies";
import BookingModal from "./BookingModal";

const HeroCarousel = () => {
  const { data: featuredMovies = [], isLoading } = useFeaturedMovies();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  useEffect(() => {
    if (!isAutoPlaying || featuredMovies.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, featuredMovies.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const nextSlide = () => {
    goToSlide((currentIndex + 1) % featuredMovies.length);
  };

  const prevSlide = () => {
    goToSlide((currentIndex - 1 + featuredMovies.length) % featuredMovies.length);
  };

  if (isLoading) {
    return (
      <section className="relative h-[60vh] md:h-[70vh] lg:h-[80vh] flex items-center justify-center bg-secondary">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </section>
    );
  }

  if (featuredMovies.length === 0) {
    return (
      <section className="relative h-[60vh] md:h-[70vh] lg:h-[80vh] flex items-center justify-center bg-secondary">
        <p className="text-muted-foreground">No featured movies available</p>
      </section>
    );
  }

  const currentMovie = featuredMovies[currentIndex];

  return (
    <>
      <section className="relative h-[60vh] md:h-[70vh] lg:h-[80vh] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={currentMovie.backdrop_url || "/placeholder.svg"}
            alt={currentMovie.title}
            className="w-full h-full object-cover transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 hero-gradient" />
        </div>

        {/* Content */}
        <div className="relative container mx-auto h-full flex items-end pb-16 md:pb-24 px-4 lg:px-0">
          <div className="max-w-2xl animate-slide-in">
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
                Featured
              </Badge>
              <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
                {currentMovie.language}
              </Badge>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4">
              {currentMovie.title}
            </h1>

            <div className="flex items-center gap-4 mb-4 text-sm md:text-base">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-foreground">{currentMovie.rating}</span>
                <span className="text-muted-foreground">({currentMovie.votes} votes)</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{currentMovie.duration}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {currentMovie.genres.map((genre) => (
                <Badge key={genre} variant="outline" className="border-muted text-muted-foreground">
                  {genre}
                </Badge>
              ))}
            </div>

            <p className="text-muted-foreground mb-6 line-clamp-2 md:line-clamp-3">
              {currentMovie.description}
            </p>

            <div className="flex items-center gap-4">
              <Button 
                size="lg" 
                className="gap-2 shadow-glow"
                onClick={() => setSelectedMovie(currentMovie)}
              >
                <Play className="h-5 w-5 fill-current" />
                Book Tickets
              </Button>
              <Button size="lg" variant="outline" className="border-muted-foreground/30 hover:bg-secondary">
                Watch Trailer
              </Button>
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 hover:bg-background/80 transition-colors hidden md:block"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 hover:bg-background/80 transition-colors hidden md:block"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Dots Navigation */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {featuredMovies.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? "w-8 bg-primary"
                  : "w-2 bg-muted-foreground/50 hover:bg-muted-foreground"
              }`}
            />
          ))}
        </div>
      </section>

      {selectedMovie && (
        <BookingModal
          movie={selectedMovie}
          isOpen={!!selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </>
  );
};

export default HeroCarousel;
