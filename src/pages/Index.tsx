import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Upload, DollarSign, Shield, Headphones, TrendingUp, Zap, Music, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import BeatCard from "@/components/BeatCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const DEMO_BEATS = [
  { id: "1", title: "Midnight Eclipse", producer: "ProdByNova", coverArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop", bpm: 140, musicalKey: "Am", genre: "Trap", price: 29.99, plays: 12400 },
  { id: "2", title: "Golden Hour", producer: "SkyBeats", coverArt: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop", bpm: 95, musicalKey: "Cmaj", genre: "R&B", price: 39.99, plays: 8200, isExclusive: true },
  { id: "3", title: "Neon Drip", producer: "808Wizard", coverArt: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop", bpm: 155, musicalKey: "Fm", genre: "Drill", price: 24.99, plays: 19800 },
  { id: "4", title: "Velvet Dreams", producer: "CloudNine", coverArt: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop", bpm: 120, musicalKey: "Dbmaj", genre: "Pop", price: 34.99, plays: 5600 },
];

const FEATURES = [
  { icon: Upload, title: "Upload & Sell", desc: "List your beats with multiple license tiers and start earning instantly." },
  { icon: Headphones, title: "Waveform Previews", desc: "Crystal-clear audio previews with visual waveforms. No guessing." },
  { icon: Shield, title: "Licensing Built In", desc: "Auto-generated contracts protect both producers and artists." },
  { icon: DollarSign, title: "Direct Payouts", desc: "Get paid directly via Stripe. No middleman. No delays." },
  { icon: TrendingUp, title: "Analytics", desc: "Track plays, sales, and revenue with real-time dashboards." },
  { icon: Zap, title: "Instant Delivery", desc: "Buyers get immediate access to stems, WAVs, and license docs." },
];

const TIERS = [
  { name: "Free", price: "0", period: "", features: ["Browse & buy beats", "Wishlist & saved beats", "Order history & downloads", "Direct messaging"], cta: "Get Started", variant: "outline" as const },
  { name: "Pro Producer", price: "19.99", period: "/mo", features: ["Unlimited beat uploads", "Custom storefront", "Advanced analytics", "Discount codes & promos", "Priority support", "Featured placement eligibility"], cta: "Go Pro", variant: "default" as const, highlight: true },
];

const TESTIMONIALS = [
  { name: "DJ Shadow", role: "Producer", text: "FDOproduction changed the game for me. I went from 0 to 200+ sales in 3 months.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face" },
  { name: "Aria Keys", role: "Artist", text: "Finding the right beats used to take hours. Now I find exactly what I need in minutes.", avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=80&h=80&fit=crop&crop=face" },
  { name: "Metro Beats", role: "Producer", text: "The licensing system is bulletproof. I finally feel protected selling online.", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face" },
];

const Index = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative pt-32 pb-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-secondary/3 to-transparent" />
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute top-40 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      <div className="container mx-auto px-4 relative">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Music className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">The future of beat selling</span>
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Where <span className="text-gradient-orange">Producers</span> &{" "}
            <span className="text-gradient-purple">Artists</span> Connect, Create & Cash In
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Upload, sell, and license beats with built-in contracts, waveform previews, and instant payouts. Your music. Your terms. Your empire.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" className="text-base px-8 h-12 bg-gradient-to-r from-primary to-secondary hover:opacity-90 glow-orange">
                Start Selling Free <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/beats">
              <Button variant="outline" size="lg" className="text-base px-8 h-12">Browse Beats</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>

    {/* How It Works */}
    <section className="py-20 bg-card/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">How It Works</h2>
          <p className="text-muted-foreground mt-2">Three steps to your next hit</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {[
            { step: "01", title: "Upload Your Beats", desc: "Drop your fire, set your license tiers, and go live in minutes." },
            { step: "02", title: "Get Discovered", desc: "Artists browse, preview waveforms, and find exactly what they need." },
            { step: "03", title: "Get Paid", desc: "Instant licensing, auto-generated contracts, direct Stripe payouts." },
          ].map((item, i) => (
            <motion.div key={item.step} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
              className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto mb-4">
                <span className="font-display text-2xl font-bold text-gradient-mix">{item.step}</span>
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Featured Beats */}
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold text-foreground">Featured Beats</h2>
            <p className="text-muted-foreground mt-1">Discover what's hot right now</p>
          </div>
          <Link to="/beats"><Button variant="ghost">View all →</Button></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DEMO_BEATS.map((beat, i) => (
            <motion.div key={beat.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to={`/beats/${beat.id}`}><BeatCard {...beat} /></Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="py-20 bg-card/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">Everything You Need</h2>
          <p className="text-muted-foreground mt-2 max-w-lg mx-auto">A complete operating system for your music business</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-6 hover:border-primary/30 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-4 group-hover:from-primary/20 group-hover:to-secondary/20 transition-colors">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Testimonials */}
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">What Creators Say</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-6">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-primary text-primary" />)}
              </div>
              <p className="text-sm text-secondary-foreground mb-4">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Pricing */}
    <section className="py-20 bg-card/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">Simple Pricing</h2>
          <p className="text-muted-foreground mt-2">Start free. Scale when you're ready.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {TIERS.map((tier) => (
            <div key={tier.name} className={`rounded-xl p-8 ${tier.highlight ? "bg-gradient-to-b from-primary/5 to-secondary/5 border-2 border-primary/50 glow-orange" : "glass"}`}>
              <h3 className="font-display text-xl font-bold text-foreground">{tier.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold text-foreground">${tier.price}</span>
                {tier.period && <span className="text-muted-foreground">{tier.period}</span>}
              </div>
              <ul className="mt-6 space-y-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-secondary-foreground">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />{f}
                  </li>
                ))}
              </ul>
              <Link to={tier.highlight ? "/membership" : "/signup"}>
                <Button className={`w-full mt-8 ${tier.highlight ? "bg-gradient-to-r from-primary to-secondary hover:opacity-90" : ""}`} variant={tier.highlight ? "default" : "outline"}>
                  {tier.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-20">
      <div className="container mx-auto px-4 text-center">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">Ready to build your empire?</h2>
        <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Join thousands of producers and artists on FDOproduction.</p>
        <Link to="/signup">
          <Button size="lg" className="text-base px-8 h-12 bg-gradient-to-r from-primary to-secondary hover:opacity-90 glow-orange">
            Create Your Free Account <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>
    </section>

    <Footer />
  </div>
);

export default Index;
