import { Facebook, Twitter, Instagram, Youtube, Smartphone } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border mt-16">
      <div className="container mx-auto px-4 lg:px-0 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Company Info */}
          <div className="col-span-2 md:col-span-1 lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xl">B</span>
              </div>
              <span className="text-xl font-bold text-foreground">
                Book<span className="text-primary">My</span>Show
              </span>
            </div>
            <p className="text-muted-foreground text-sm mb-4 max-w-sm">
              Your one-stop destination for booking movie tickets, events, plays, and more. Experience entertainment like never before.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Movies */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Movies</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Now Showing</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Coming Soon</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Premieres</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Cinemas</a></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Help</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Contact Us</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">FAQs</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Terms of Use</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* App Download */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Get the App</h4>
            <div className="flex flex-col gap-3">
              <a
                href="#"
                className="flex items-center gap-3 p-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
              >
                <Smartphone className="h-6 w-6 text-primary" />
                <div className="text-left">
                  <div className="text-[10px] text-muted-foreground">Download on</div>
                  <div className="text-sm font-medium text-foreground">App Store</div>
                </div>
              </a>
              <a
                href="#"
                className="flex items-center gap-3 p-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
              >
                <Smartphone className="h-6 w-6 text-primary" />
                <div className="text-left">
                  <div className="text-[10px] text-muted-foreground">Get it on</div>
                  <div className="text-sm font-medium text-foreground">Google Play</div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border mt-12 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 BookMyShow Clone. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
