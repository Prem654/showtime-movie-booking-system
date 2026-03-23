import { useState, useMemo, useEffect } from "react";
import { ChevronRight, Loader2, Search, X, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import MovieCard from "./MovieCard";
import { useMovies } from "@/hooks/useMovies";
import { useSearchParams } from "react-router-dom";

const languages = ["All", "Hindi", "English", "Telugu", "Tamil", "Malayalam", "Kannada", "Bengali"];

const MovieListings = () => {
  const { data: movies = [], isLoading, error } = useMovies();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("All");
  const [targetMovieId, setTargetMovieId] = useState<string | null>(null);

  // Check for movie query param from notification click
  useEffect(() => {
    const movieId = searchParams.get("movie");
    if (movieId) {
      setTargetMovieId(movieId);
      // Clear the query param from URL
      searchParams.delete("movie");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleBookingClose = () => {
    setTargetMovieId(null);
  };

  // Separate available and coming soon movies
  const { availableMovies, comingSoonMovies } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const available: typeof movies = [];
    const comingSoon: typeof movies = [];
    
    movies.forEach((movie) => {
      // Check if movie is coming soon (not available or future release date)
      if (!movie.is_available) {
        comingSoon.push(movie);
      } else if (movie.release_date) {
        const releaseDate = new Date(movie.release_date);
        if (releaseDate > today) {
          comingSoon.push(movie);
        } else {
          available.push(movie);
        }
      } else {
        available.push(movie);
      }
    });
    
    return { availableMovies: available, comingSoonMovies: comingSoon };
  }, [movies]);

  const filteredMovies = useMemo(() => {
    let filtered = availableMovies;
    
    // Filter by language
    if (selectedLanguage !== "All") {
      filtered = filtered.filter((movie) => 
        movie.language?.toLowerCase() === selectedLanguage.toLowerCase()
      );
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((movie) => {
        const titleMatch = movie.title.toLowerCase().includes(query);
        const genreMatch = movie.genres.some((genre) =>
          genre.toLowerCase().includes(query)
        );
        return titleMatch || genreMatch;
      });
    }
    
    return filtered;
  }, [availableMovies, searchQuery, selectedLanguage]);

  if (isLoading) {
    return (
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 lg:px-0 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 lg:px-0 text-center">
          <p className="text-destructive">Failed to load movies. Please try again.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4 lg:px-0">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by movie title or genre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 bg-secondary/50 border-border focus:border-primary"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Language Filter Chips */}
        <div className="mb-8">
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-2">
              {languages.map((language) => (
                <Badge
                  key={language}
                  variant={selectedLanguage === language ? "default" : "outline"}
                  className={`cursor-pointer px-4 py-2 text-sm transition-all ${
                    selectedLanguage === language
                      ? "bg-primary text-primary-foreground shadow-glow"
                      : "hover:border-primary hover:text-primary bg-secondary/30"
                  }`}
                  onClick={() => setSelectedLanguage(language)}
                >
                  {language}
                </Badge>
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="invisible" />
          </ScrollArea>
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              {searchQuery ? `Search Results` : "Recommended Movies"}
            </h2>
            <p className="text-muted-foreground mt-1">
              {searchQuery
                ? `Found ${filteredMovies.length} movie${filteredMovies.length !== 1 ? "s" : ""} for "${searchQuery}"`
                : selectedLanguage !== "All"
                ? `Showing ${filteredMovies.length} ${selectedLanguage} movie${filteredMovies.length !== 1 ? "s" : ""}`
                : "Top picks for you based on trending movies"}
            </p>
          </div>
          {!searchQuery && (
            <Button variant="ghost" className="text-primary hover:text-primary/80 gap-1">
              See All
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Movies Grid */}
        {filteredMovies.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              {searchQuery 
                ? `No movies found matching "${searchQuery}"`
                : `No ${selectedLanguage} movies available`}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {searchQuery ? "Try searching by movie title or genre" : "Try selecting a different language"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {filteredMovies.map((movie, index) => (
              <MovieCard 
                key={movie.id} 
                movie={movie} 
                index={index}
                autoOpenBooking={movie.id === targetMovieId}
                onBookingClose={handleBookingClose}
              />
            ))}
          </div>
        )}

        {/* Coming Soon Section */}
        {comingSoonMovies.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                    Coming Soon
                  </h2>
                  <p className="text-muted-foreground mt-1">
                    Upcoming releases you won't want to miss
                  </p>
                </div>
              </div>
              <Button variant="ghost" className="text-primary hover:text-primary/80 gap-1">
                View All
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
              {comingSoonMovies.map((movie, index) => (
                <MovieCard 
                  key={movie.id} 
                  movie={movie} 
                  index={index} 
                  isComingSoon
                  autoOpenBooking={movie.id === targetMovieId}
                  onBookingClose={handleBookingClose}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default MovieListings;
