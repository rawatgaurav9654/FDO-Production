import { BarChart3, DollarSign, Music, TrendingUp, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";

const stats = [
  { label: "Total Revenue", value: "$2,847", icon: DollarSign, change: "+12.5%" },
  { label: "Total Sales", value: "89", icon: BarChart3, change: "+8.2%" },
  { label: "Active Beats", value: "24", icon: Music, change: "+3" },
  { label: "Total Plays", value: "45.2K", icon: TrendingUp, change: "+22.1%" },
];

const recentSales = [
  { beat: "Midnight Eclipse", buyer: "ArtistX", license: "WAV Lease", amount: 49.99, date: "2 hours ago" },
  { beat: "Neon Drip", buyer: "RapKing", license: "MP3 Lease", amount: 29.99, date: "5 hours ago" },
  { beat: "Dark Matter", buyer: "SingerJ", license: "Exclusive", amount: 499.99, date: "1 day ago" },
  { beat: "Golden Hour", buyer: "MelodyX", license: "Premium", amount: 99.99, date: "2 days ago" },
];

const ProducerDashboard = () => (
  <DashboardLayout role="producer">
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, ProdByNova</p>
      </div>
      <Link to="/dashboard/producer/upload">
        <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
          <Upload className="w-4 h-4 mr-2" /> Upload Beat
        </Button>
      </Link>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((s) => (
        <div key={s.label} className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">{s.label}</span>
            <s.icon className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-foreground">{s.value}</span>
            <span className="text-xs text-green-400">{s.change}</span>
          </div>
        </div>
      ))}
    </div>

    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border">
        <h2 className="font-display text-lg font-semibold text-foreground">Recent Sales</h2>
      </div>
      <div className="divide-y divide-border">
        {recentSales.map((sale, i) => (
          <div key={i} className="p-5 flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">{sale.beat}</p>
              <p className="text-sm text-muted-foreground">{sale.buyer} · {sale.license}</p>
            </div>
            <div className="text-right">
              <p className="font-display font-semibold text-foreground">${sale.amount}</p>
              <p className="text-xs text-muted-foreground">{sale.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </DashboardLayout>
);

export default ProducerDashboard;
