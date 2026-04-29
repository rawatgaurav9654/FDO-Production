import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Music, BarChart3, CreditCard, FileText, Heart, Download, ShoppingBag, Users, Shield, Settings, LogOut, ChevronLeft, ChevronRight, MessageSquare, Tag, Upload, Megaphone, Calendar, Flag, Headphones, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import AIChatPanel from "@/components/AIChatPanel";
import { useAuth } from "@/contexts/AuthContext";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: "producer" | "buyer" | "admin";
}

const NAV_ITEMS = {
  producer: [
    { href: "/dashboard/producer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/producer/beats", label: "My Beats", icon: Music },
    { href: "/dashboard/producer/upload", label: "Upload Beat", icon: Upload },
    { href: "/dashboard/producer/licenses", label: "License Manager", icon: FileText },
    { href: "/dashboard/producer/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/dashboard/producer/payouts", label: "Payouts", icon: CreditCard },
    { href: "/dashboard/producer/messages", label: "Messages", icon: MessageSquare },
    { href: "/dashboard/producer/streams", label: "Streams", icon: Calendar },
    { href: "/dashboard/producer/collab", label: "Collab Rooms", icon: Users },
    { href: "/dashboard/producer/sessions", label: "Sessions", icon: Headphones },
    { href: "/dashboard/producer/split-sheet", label: "Split Sheets", icon: FileText },
    { href: "/dashboard/producer/disputes", label: "Disputes", icon: Flag },
    { href: "/dashboard/producer/promos", label: "Promo Tools", icon: Megaphone },
    { href: "/dashboard/producer/settings", label: "Settings", icon: Settings },
  ],
  buyer: [
    { href: "/dashboard/artist", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/artist/purchases", label: "My Purchases", icon: Download },
    { href: "/dashboard/artist/wishlist", label: "Saved Beats", icon: Heart },
    { href: "/dashboard/artist/orders", label: "Order History", icon: ShoppingBag },
    { href: "/dashboard/artist/messages", label: "Messages", icon: MessageSquare },
    { href: "/dashboard/artist/settings", label: "Settings", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin?tab=members", label: "Members", icon: Users },
    { href: "/admin?tab=beats", label: "Beats", icon: Music },
    { href: "/admin?tab=disputes", label: "Disputes", icon: Flag },
    { href: "/admin?tab=dmca", label: "DMCA", icon: Shield },
    { href: "/admin?tab=battles", label: "Beat Battles", icon: Megaphone },
    { href: "/admin?tab=blog-ai", label: "Blog AI", icon: Sparkles },
    { href: "/admin?tab=events", label: "Events", icon: Calendar },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ],
};

const DashboardLayout = ({ children, role }: DashboardLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const items = NAV_ITEMS[role];
  const isProducer = location.pathname.startsWith("/dashboard/producer");
  const isArtist = location.pathname.startsWith("/dashboard/artist");
  // Only admins get a switcher between the two dashboards. Regular users have one home.
  const showSwitcher = isAdmin && role !== "admin";

  return (
    <div className="min-h-screen bg-background flex">
      <aside className={`fixed left-0 top-0 h-full bg-card border-r border-border transition-all duration-300 z-40 flex flex-col ${collapsed ? "w-16" : "w-60"}`}>
        <div className="p-4 flex items-center justify-between border-b border-border">
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <span className="font-display font-bold text-primary-foreground text-xs">FDO</span>
              </div>
              <span className="font-display font-bold text-foreground text-sm">FDO<span className="text-primary">prod</span></span>
            </Link>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="text-muted-foreground hover:text-foreground p-1">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {showSwitcher && !collapsed && (
          <div className="px-2 pt-2 pb-1">
            <div className="flex rounded-lg bg-muted p-0.5">
              <button
                onClick={() => navigate("/dashboard/producer")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors ${isProducer ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Music className="w-3.5 h-3.5" /> Producer
              </button>
              <button
                onClick={() => navigate("/dashboard/artist")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors ${isArtist ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Headphones className="w-3.5 h-3.5" /> Artist
              </button>
            </div>
          </div>
        )}
        {showSwitcher && collapsed && (
          <div className="px-1 pt-2 pb-1 flex flex-col items-center gap-1">
            <button
              onClick={() => navigate("/dashboard/producer")}
              className={`p-1.5 rounded-md transition-colors ${isProducer ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              title="Producer"
            >
              <Music className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate("/dashboard/artist")}
              className={`p-1.5 rounded-md transition-colors ${isArtist ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              title="Artist"
            >
              <Headphones className="w-4 h-4" />
            </button>
          </div>
        )}

        <nav className="p-2 space-y-0.5 flex-1 overflow-y-auto">
          {items.map((item) => {
            const isActive = item.href.includes("?")
              ? location.pathname + location.search === item.href
              : location.pathname === item.href;
            return (
              <Link key={item.href} to={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
          {role !== "admin" && (
            <button
              onClick={() => setAiOpen(true)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-primary hover:bg-primary/10 w-full"
            >
              <Sparkles className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{role === "producer" ? "AI Assistant" : "AI Songwriter"}</span>}
            </button>
          )}
        </nav>

        <div className="p-2 border-t border-border">
          <Link to="/">
            <Button variant="ghost" className={`w-full ${collapsed ? "px-2" : ""} justify-start text-muted-foreground`}>
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="ml-3">Log out</span>}
            </Button>
          </Link>
        </div>
      </aside>

      <main className={`flex-1 transition-all duration-300 ${collapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-6 md:p-8">{children}</div>
      </main>

      {role !== "admin" && (
        <AIChatPanel
          open={aiOpen}
          onOpenChange={setAiOpen}
          role={role === "producer" ? "producer" : "artist"}
        />
      )}
    </div>
  );
};

export default DashboardLayout;
