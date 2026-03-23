import { Search, Menu, MapPin, ChevronDown, User, LogOut, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import NotificationBell from "./NotificationBell";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, signOut, loading } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="container mx-auto">
        <div className="flex items-center justify-between h-16 px-4 lg:px-0">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">B</span>
            </div>
            <span className="text-xl font-bold text-foreground hidden sm:block">
              Book<span className="text-primary">My</span>Show
            </span>
          </Link>

          {/* Search Bar - Hidden on mobile */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search for Movies, Events, Plays, Sports..."
                className="pl-10 bg-secondary border-none focus-visible:ring-1 focus-visible:ring-primary"
              />
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Location Selector */}
            <button className="hidden sm:flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors">
              <MapPin className="h-4 w-4 text-primary" />
              <span>Mumbai</span>
              <ChevronDown className="h-4 w-4" />
            </button>

            {/* Auth Section */}
            {!loading && (
              <>
                {user ? (
                  <div className="flex items-center gap-2">
                    <NotificationBell />
                    <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {getInitials(user.email || "U")}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end">
                      <div className="flex items-center justify-start gap-2 p-2">
                        <div className="flex flex-col space-y-1 leading-none">
                          <p className="font-medium text-sm">{user.email}</p>
                        </div>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate("/bookings")}>
                        <Ticket className="mr-2 h-4 w-4" />
                        My Bookings
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/profile")}>
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleSignOut}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                      </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ) : (
                  <Button size="sm" className="hidden sm:flex" onClick={() => navigate("/auth")}>
                    Sign In
                  </Button>
                )}
              </>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 py-2 text-sm">
          <a href="#" className="text-foreground hover:text-primary transition-colors font-medium">
            Movies
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            Stream
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            Events
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            Plays
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            Sports
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            Activities
          </a>
        </nav>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-10 bg-secondary border-none"
              />
            </div>
            <nav className="flex flex-col gap-3">
              <a href="#" className="text-foreground hover:text-primary transition-colors font-medium">
                Movies
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Stream
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Events
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Plays
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Sports
              </a>
            </nav>
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
              <button className="flex items-center gap-1 text-sm text-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Mumbai</span>
              </button>
              {!user && (
                <Button size="sm" className="ml-auto" onClick={() => navigate("/auth")}>
                  Sign In
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
