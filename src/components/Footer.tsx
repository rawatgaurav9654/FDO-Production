import { Link } from "react-router-dom";
import fdoLogo from "@/assets/fdo-logo.png";

const Footer = () => (
  <footer className="border-t border-border/50 bg-card/50">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <img src={fdoLogo} alt="FDOproduction" className="h-14 w-auto" />
          </div>
          <p className="text-sm text-muted-foreground">Where producers & artists connect, create & cash in.</p>
        </div>
        <div>
          <h4 className="font-display font-semibold text-foreground mb-3">Platform</h4>
          <div className="space-y-2">
            <Link to="/beats" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Browse Beats</Link>
            <Link to="/events" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Events</Link>
            <Link to="/blog" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Blog</Link>
            <Link to="/signup" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Start Selling</Link>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold text-foreground mb-3">Legal</h4>
          <div className="space-y-2">
            <Link to="/terms" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Terms of Service</Link>
            <Link to="/privacy" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link to="/licensing-guide" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Licensing Guide</Link>
            <Link to="/dmca" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">DMCA Policy</Link>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold text-foreground mb-3">Support</h4>
          <div className="space-y-2">
            <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Help Center</a>
            <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </div>
      <div className="mt-12 pt-6 border-t border-border/50 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} FDOproduction. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
