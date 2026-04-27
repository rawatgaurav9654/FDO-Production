import { Download, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";

const PURCHASES = [
  { id: "1", title: "Midnight Eclipse", producer: "ProdByNova", license: "WAV Lease", price: 49.99, date: "Mar 15, 2026", coverArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop" },
  { id: "2", title: "Golden Hour", producer: "SkyBeats", license: "Premium Lease", price: 99.99, date: "Mar 10, 2026", coverArt: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=100&h=100&fit=crop" },
  { id: "3", title: "Neon Drip", producer: "808Wizard", license: "MP3 Lease", price: 24.99, date: "Feb 28, 2026", coverArt: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=100&h=100&fit=crop" },
];

const ArtistDashboard = () => (
  <DashboardLayout role="buyer">
    <h1 className="font-display text-3xl font-bold text-foreground mb-2">My Purchases</h1>
    <p className="text-muted-foreground mb-8">Download your beats and license agreements</p>

    <div className="space-y-4">
      {PURCHASES.map((item) => (
        <div key={item.id} className="glass rounded-xl p-5 flex items-center gap-4">
          <img src={item.coverArt} alt={item.title} className="w-16 h-16 rounded-lg object-cover" />
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-semibold text-foreground">{item.title}</h3>
            <p className="text-sm text-muted-foreground">{item.producer}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge className="bg-muted text-muted-foreground border-0 text-xs">{item.license}</Badge>
              <span className="text-xs text-muted-foreground">{item.date}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-1" /> Beat</Button>
            <Button variant="outline" size="sm"><FileText className="w-4 h-4 mr-1" /> License</Button>
          </div>
        </div>
      ))}
    </div>
  </DashboardLayout>
);

export default ArtistDashboard;
