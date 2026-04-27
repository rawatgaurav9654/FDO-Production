import { Link } from "react-router-dom";
import { Trash2, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const CART_ITEMS = [
  { id: "1", title: "Midnight Eclipse", producer: "ProdByNova", license: "WAV Lease", price: 49.99, coverArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop" },
  { id: "2", title: "Golden Hour", producer: "SkyBeats", license: "Premium Lease", price: 99.99, coverArt: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=100&h=100&fit=crop" },
];

const Cart = () => {
  const subtotal = CART_ITEMS.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar cartCount={CART_ITEMS.length} />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="font-display text-3xl font-bold text-foreground mb-8">Your Cart</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {CART_ITEMS.map((item) => (
                <div key={item.id} className="glass rounded-xl p-4 flex items-center gap-4">
                  <img src={item.coverArt} alt={item.title} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold text-foreground truncate">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.producer}</p>
                    <Badge className="mt-1 bg-muted text-muted-foreground border-0 text-xs">{item.license}</Badge>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <span className="font-display font-bold text-foreground">${item.price}</span>
                    <button className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {CART_ITEMS.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-muted-foreground mb-4">Your cart is empty</p>
                  <Link to="/beats"><Button>Browse Beats</Button></Link>
                </div>
              )}
            </div>

            <div className="glass rounded-xl p-6 h-fit">
              <h2 className="font-display text-lg font-semibold text-foreground mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal ({CART_ITEMS.length} items)</span>
                  <span className="text-foreground">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Platform fee</span>
                  <span className="text-foreground">$0.00</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between font-display font-bold text-foreground">
                  <span>Total</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
              </div>
              <Link to="/checkout">
                <Button className="w-full mt-6 bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                  Proceed to Checkout
                </Button>
              </Link>
              <p className="text-xs text-muted-foreground text-center mt-3">License agreements generated on purchase</p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Cart;
