import Header from "@/components/Header";
import HeroCarousel from "@/components/HeroCarousel";
import GenreFilter from "@/components/GenreFilter";
import MovieListings from "@/components/MovieListings";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Main Content with top padding for fixed header */}
      <main className="pt-16 lg:pt-24">
        <HeroCarousel />
        <GenreFilter />
        <MovieListings />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
