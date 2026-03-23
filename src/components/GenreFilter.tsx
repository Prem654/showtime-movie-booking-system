import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const genres = [
  "All",
  "Action",
  "Comedy",
  "Drama",
  "Thriller",
  "Horror",
  "Romance",
  "Sci-Fi",
  "Animation",
  "Adventure",
  "Family",
  "Crime",
];

const GenreFilter = () => {
  const [selectedGenre, setSelectedGenre] = useState("All");

  return (
    <section className="py-6 border-b border-border">
      <div className="container mx-auto px-4 lg:px-0">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-3">
            {genres.map((genre) => (
              <Button
                key={genre}
                variant={selectedGenre === genre ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedGenre(genre)}
                className={`rounded-full transition-all ${
                  selectedGenre === genre
                    ? "shadow-glow"
                    : "border-muted hover:border-primary hover:text-primary"
                }`}
              >
                {genre}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="invisible" />
        </ScrollArea>
      </div>
    </section>
  );
};

export default GenreFilter;
