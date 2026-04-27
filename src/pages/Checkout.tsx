import { useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, Lock, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const ORDER_ITEMS = [
  { title: "Midnight Eclipse", producer: "ProdByNova", license: "WAV Lease", price: 49.99 },
  { title: "Golden Hour", producer: "SkyBeats", license: "Premium Lease", price: 99.99 },
];

const Checkout = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const total = ORDER_ITEMS.reduce((sum, i) => sum + i.price, 0);

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-20">
          <div className="container mx-auto px-4 max-w-lg text-center">
            <div className="glass rounded-xl p-12">
              <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <h1 className="font-display text-2xl font-bold text-foreground mb-2">Order Confirmed!</h1>
              <p className="text-muted-foreground mb-6">Your beats and license agreements are ready for download.</p>
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-6">Demo Mode — No real charge</Badge>
              <div className="space-y-3 text-left glass rounded-lg p-4 mt-6">
                {ORDER_ITEMS.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-foreground">{item.title} <span className="text-muted-foreground">({item.license})</span></span>
                    <span className="text-foreground">${item.price}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-8">
                <Link to="/dashboard/artist" className="flex-1"><Button className="w-full">Go to Downloads</Button></Link>
                <Link to="/beats" className="flex-1"><Button variant="outline" className="w-full">Browse More</Button></Link>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="font-display text-3xl font-bold text-foreground mb-8">Checkout</h1>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="glass rounded-xl p-6">
                <h2 className="font-display text-lg font-semibold text-foreground mb-4">Contact</h2>
                <Input placeholder="Email for license delivery" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-muted border-border" />
              </div>

              <div className="glass rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-semibold text-foreground">Payment</h2>
                  <Badge className="bg-primary/10 text-primary border-primary/20">Demo Mode</Badge>
                </div>
                <div className="space-y-4">
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="4242 4242 4242 4242" className="pl-10 bg-muted border-border" disabled />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="MM / YY" className="bg-muted border-border" disabled />
                    <Input placeholder="CVC" className="bg-muted border-border" disabled />
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Stripe integration coming soon — orders are currently demo mode
                  </p>
                </div>
              </div>

              <Button onClick={() => setSubmitted(true)} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 h-12 text-base">
                Complete Order — ${total.toFixed(2)}
              </Button>
            </div>

            <div className="glass rounded-xl p-6 h-fit">
              <h2 className="font-display text-lg font-semibold text-foreground mb-4">Order Summary</h2>
              <div className="space-y-4">
                {ORDER_ITEMS.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <div>
                      <p className="text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.producer} · {item.license}</p>
                    </div>
                    <span className="font-medium text-foreground">${item.price}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-3 flex justify-between font-display font-bold text-foreground">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Checkout;
