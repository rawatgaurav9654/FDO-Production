import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Search, ShoppingCart, LogOut, User, Music, Shield, Hourglass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import NotificationBell from "@/components/NotificationBell";
import fdoLogo from "@/assets/fdo-logo.png";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavbarProps {
  cartCount?: number;
}

const Navbar = ({ cartCount = 0 }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, signOut, isAdmin, isApprovedProducer, producerApp } = useAuth();

  const links = [
    { href: "/beats", label: "Browse Beats" },
    { href: "/feed", label: "Feed" },
    { href: "/events", label: "Events" },
    { href: "/battle", label: "Live" },
    { href: "/blog", label: "Blog" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const dashboardPath = isAdmin
    ? "/admin"
    : isApprovedProducer
    ? "/dashboard/producer"
    : producerApp
    ? "/producer/pending"
    : "/dashboard/artist";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={fdoLogo} alt="FDOproduction" className="h-14 w-auto" />
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === link.href
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <button className="w-10 h-10 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <NotificationBell />
          <Link to="/cart" className="relative w-10 h-10 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-primary border-0">
                {cartCount}
              </Badge>
            )}
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted transition-colors">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-primary-foreground">
                    {profile?.display_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm font-medium text-foreground max-w-[120px] truncate">
                    {profile?.display_name || user.email?.split("@")[0]}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card border-border">
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate("/admin")} className={`cursor-pointer ${location.pathname.startsWith("/admin") ? "text-primary" : ""}`}>
                    <Shield className="w-4 h-4 mr-2" /> Admin Dashboard
                  </DropdownMenuItem>
                )}
                {isApprovedProducer && (
                  <DropdownMenuItem onClick={() => navigate("/dashboard/producer")} className={`cursor-pointer ${location.pathname.startsWith("/dashboard/producer") ? "text-primary" : ""}`}>
                    <Music className="w-4 h-4 mr-2" /> Producer Dashboard
                  </DropdownMenuItem>
                )}
                {!isApprovedProducer && producerApp && (
                  <DropdownMenuItem onClick={() => navigate("/producer/pending")} className={`cursor-pointer ${location.pathname.startsWith("/producer/pending") ? "text-primary" : ""}`}>
                    <Hourglass className="w-4 h-4 mr-2" /> Application status
                  </DropdownMenuItem>
                )}
                {!isApprovedProducer && !producerApp && !isAdmin && (
                  <DropdownMenuItem onClick={() => navigate("/dashboard/artist")} className={`cursor-pointer ${location.pathname.startsWith("/dashboard/artist") ? "text-primary" : ""}`}>
                    <User className="w-4 h-4 mr-2" /> My Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
                  <LogOut className="w-4 h-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">Sign up free</Button>
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden text-foreground" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="md:hidden glass border-t border-border/50 p-4 space-y-2">
          {links.map((link) => (
            <Link key={link.href} to={link.href} onClick={() => setIsOpen(false)}
              className="block px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-border/50 flex gap-2">
            {user ? (
              <>
                <Link to={dashboardPath} className="flex-1" onClick={() => setIsOpen(false)}>
                  <Button variant="ghost" className="w-full" size="sm">Dashboard</Button>
                </Link>
                <Button variant="ghost" className="flex-1" size="sm" onClick={() => { handleSignOut(); setIsOpen(false); }}>Sign out</Button>
              </>
            ) : (
              <>
                <Link to="/login" className="flex-1" onClick={() => setIsOpen(false)}><Button variant="ghost" className="w-full" size="sm">Log in</Button></Link>
                <Link to="/signup" className="flex-1" onClick={() => setIsOpen(false)}><Button className="w-full bg-gradient-to-r from-primary to-secondary" size="sm">Sign up</Button></Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
