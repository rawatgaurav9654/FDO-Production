import { Link } from "react-router-dom";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const POSTS = [
  { slug: "licensing-101", title: "Beat Licensing 101: Everything Artists Need to Know", excerpt: "Understanding the difference between leases, exclusives, and custom licenses — in plain English.", category: "Legal Guides", cover: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=300&fit=crop", date: "Mar 15, 2026", readTime: "6 min" },
  { slug: "top-producers-2026", title: "Top 10 Producers to Watch in 2026", excerpt: "From bedroom beats to Billboard charts — these producers are changing the game.", category: "Producer Spotlights", cover: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&h=300&fit=crop", date: "Mar 10, 2026", readTime: "8 min" },
  { slug: "mixing-tips", title: "5 Mixing Tips Every Producer Should Know", excerpt: "Level up your mixes with these pro techniques that take beats from good to industry-ready.", category: "Tutorials", cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&h=300&fit=crop", date: "Mar 5, 2026", readTime: "5 min" },
  { slug: "music-copyright", title: "Protect Your Music: Copyright Basics for Producers", excerpt: "Don't lose your rights. Here's what every producer needs to know about copyright law.", category: "Legal Guides", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=300&fit=crop", date: "Feb 28, 2026", readTime: "7 min" },
];

const Blog = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4">
        <div className="mb-12">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">Blog</h1>
          <p className="text-muted-foreground mt-1">Industry news, tutorials, and producer spotlights</p>
        </div>

        {/* Featured Post */}
        <Link to={`/blog/${POSTS[0].slug}`} className="block mb-12">
          <div className="glass rounded-xl overflow-hidden group">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="aspect-video md:aspect-auto overflow-hidden">
                <img src={POSTS[0].cover} alt={POSTS[0].title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-8 flex flex-col justify-center">
                <Badge className="w-fit bg-primary/10 text-primary border-primary/20 mb-4">{POSTS[0].category}</Badge>
                <h2 className="font-display text-2xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">{POSTS[0].title}</h2>
                <p className="text-muted-foreground text-sm mb-4">{POSTS[0].excerpt}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{POSTS[0].date}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{POSTS[0].readTime} read</span>
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* Post Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {POSTS.slice(1).map((post) => (
            <Link key={post.slug} to={`/blog/${post.slug}`} className="glass rounded-xl overflow-hidden group">
              <div className="aspect-video overflow-hidden">
                <img src={post.cover} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-5">
                <Badge className="bg-primary/10 text-primary border-primary/20 mb-3 text-xs">{post.category}</Badge>
                <h3 className="font-display font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">{post.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{post.excerpt}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{post.date}</span>
                  <span>{post.readTime} read</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default Blog;
