export interface Movie {
  id: number;
  title: string;
  poster: string;
  rating: number;
  votes: string;
  genres: string[];
  language: string;
  releaseDate: string;
  duration: string;
  isFeatured?: boolean;
  backdrop?: string;
  description?: string;
}

export const movies: Movie[] = [
  {
    id: 1,
    title: "Pushpa 2: The Rule",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=800&fit=crop",
    rating: 9.1,
    votes: "1.2M",
    genres: ["Action", "Drama", "Thriller"],
    language: "Telugu",
    releaseDate: "Dec 5, 2024",
    duration: "3h 20m",
    isFeatured: true,
    description: "The rise of a coolie in the world of red sandalwood smuggling continues with more intense action and drama."
  },
  {
    id: 2,
    title: "Mufasa: The Lion King",
    poster: "https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1920&h=800&fit=crop",
    rating: 8.7,
    votes: "890K",
    genres: ["Animation", "Adventure", "Family"],
    language: "English",
    releaseDate: "Dec 20, 2024",
    duration: "2h 10m",
    isFeatured: true,
    description: "Discover the legendary origin story of Mufasa, from orphaned cub to King of the Pride Lands."
  },
  {
    id: 3,
    title: "Baby John",
    poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop",
    rating: 8.2,
    votes: "450K",
    genres: ["Action", "Thriller"],
    language: "Hindi",
    releaseDate: "Dec 25, 2024",
    duration: "2h 35m"
  },
  {
    id: 4,
    title: "Marco",
    poster: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop",
    rating: 8.9,
    votes: "320K",
    genres: ["Action", "Crime", "Drama"],
    language: "Malayalam",
    releaseDate: "Dec 20, 2024",
    duration: "2h 45m"
  },
  {
    id: 5,
    title: "Kraven the Hunter",
    poster: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1920&h=800&fit=crop",
    rating: 7.8,
    votes: "560K",
    genres: ["Action", "Sci-Fi", "Thriller"],
    language: "English",
    releaseDate: "Dec 13, 2024",
    duration: "2h 7m",
    isFeatured: true,
    description: "The untold story of how one of Spider-Man's most iconic villains came to be."
  },
  {
    id: 6,
    title: "Viduthalai Part 2",
    poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=600&fit=crop",
    rating: 9.0,
    votes: "280K",
    genres: ["Drama", "Thriller"],
    language: "Tamil",
    releaseDate: "Dec 20, 2024",
    duration: "2h 50m"
  },
  {
    id: 7,
    title: "Max",
    poster: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=400&h=600&fit=crop",
    rating: 8.4,
    votes: "180K",
    genres: ["Action", "Thriller"],
    language: "Kannada",
    releaseDate: "Dec 25, 2024",
    duration: "2h 30m"
  },
  {
    id: 8,
    title: "UI",
    poster: "https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=400&h=600&fit=crop",
    rating: 7.9,
    votes: "95K",
    genres: ["Sci-Fi", "Thriller", "Drama"],
    language: "Kannada",
    releaseDate: "Dec 20, 2024",
    duration: "2h 25m"
  }
];

export const featuredMovies = movies.filter(movie => movie.isFeatured);
