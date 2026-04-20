"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { motion } from "framer-motion";
import { 
  MapPin, 
  SeparatorVertical, 
  Calendar as CalendarIcon, 
  ArrowRightLeft,
  Sparkles,
  Ticket,
  Check
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { StationSearch } from "./_components/StationSearch";
import { resolveStation } from "@/lib/search-utils";
import { useMetadata } from "@/hooks/useMetadata";

export default function Home() {
  const router = useRouter();
  const { user, role, loading } = useAuth();
  const { stations, classes, categories, isLoading: metadataLoading } = useMetadata();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedCategory, setSelectedCategory] = useState("GENERAL");

  const [isSwapping, setIsSwapping] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Intelligent Resolution of typos
    const resolvedFrom = resolveStation(from, stations);
    const resolvedTo = resolveStation(to, stations);
    
    const query = new URLSearchParams({ 
      from: resolvedFrom, 
      to: resolvedTo, 
      date, 
      class: selectedClass, 
      category: selectedCategory 
    }).toString();
    router.push(`/search?${query}`);
  };

  // Update: Show dashboard button instead of forced redirect
  useEffect(() => {
    // We don't force redirect anymore so users can see the premium landing page even when logged in
  }, [user, role, loading]);

  const swapCities = () => {
    setIsSwapping(true);
    const temp = from;
    setFrom(to);
    setTo(temp);
    setTimeout(() => setIsSwapping(false), 500);
  };

  if (loading) return null;

  return (
    <main className="relative overflow-hidden bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center pt-20 pb-8 px-6 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image 
            src="https://images.unsplash.com/photo-1515165562839-978bbcf18277?w=1600&q=80" 
            alt="Premium Train Background" 
            fill 
            sizes="100vw"
            className="object-cover object-center brightness-[0.7] dark:brightness-[0.4] scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent z-10" />
        </div>

        <div className="relative z-20 w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-8 pt-6">
          {/* Left Side: Booking Card */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full lg:max-w-[400px]"
          >
            <div className="glass rounded-[2rem] p-5 border-white/20 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-yellow-500 to-primary animate-pulse" />
               
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <Ticket className="h-6 w-6 text-primary" />
                    </div>
                    <h2 className="text-2xl font-black tracking-tight text-white uppercase">Book Ticket</h2>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                     <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Live Updates</span>
                  </div>
               </div>

               <form onSubmit={handleSearch} className="space-y-6">
                  {/* From - To */}
                  <div className="relative space-y-3">
                    <motion.div 
                      animate={isSwapping ? { y: 60, opacity: 0.5, scale: 0.95 } : { y: 0, opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="relative z-20"
                    >
                       <StationSearch 
                         placeholder="From Station"
                         value={from}
                         onChange={setFrom}
                         stations={stations}
                       />
                    </motion.div>
                    
                    <Button 
                     type="button"
                     onClick={swapCities}
                     variant="ghost" 
                     size="icon" 
                     className="absolute right-4 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full glass border-white/20 hover:bg-primary hover:text-white transition-all transform hover:rotate-180"
                    >
                      <ArrowRightLeft className="h-4 w-4" />
                    </Button>

                    <motion.div 
                      animate={isSwapping ? { y: -60, opacity: 0.5, scale: 0.95 } : { y: 0, opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="relative z-10"
                    >
                       <StationSearch 
                         placeholder="To Station"
                         value={to}
                         onChange={setTo}
                         icon={MapPin}
                         stations={stations}
                       />
                    </motion.div>
                  </div>

                  {/* Date & Class */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Journey Date</Label>
                        <div className="relative">
                           <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-60" />
                           <Input 
                             type="date"
                             value={date}
                             onChange={(e) => setDate(e.target.value)}
                             className="h-12 pl-12 rounded-xl bg-white/5 border-white/10 text-white font-bold"
                           />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Class</Label>
                        <Select value={selectedClass} onValueChange={setSelectedClass}>
                           <SelectTrigger className="h-12 rounded-xl bg-white/5 border-white/10 text-white font-bold">
                              <SelectValue />
                           </SelectTrigger>
                           <SelectContent className="glass">
                              {classes.map((c: string) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>

                  {/* Category */}
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Category</Label>
                     <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                         <SelectTrigger className="h-12 rounded-xl bg-white/5 border-white/10 text-white font-bold">
                             <SelectValue />
                         </SelectTrigger>
                         <SelectContent className="glass">
                             {categories.map((c: string) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                         </SelectContent>
                     </Select>
                  </div>

                  {/* Checkboxes */}
                  <div className="grid grid-cols-2 gap-y-4 gap-x-4 pt-2">
                     {[
                       "Person With Disability Concession",
                       "Flexible With Date",
                       "Train with Private Lab",
                       "Railway Pass Concession"
                     ].map((label: string, i: number) => (
                       <div key={i} className="flex items-center space-x-2">
                         <Checkbox id={`check-${i}`} className="rounded border-white/30 data-[state=checked]:bg-primary" />
                         <label htmlFor={`check-${i}`} className="text-[11px] font-medium text-zinc-400 cursor-pointer line-clamp-1">{label}</label>
                       </div>
                     ))}
                  </div>

                  <Button 
                     type={user ? "button" : "submit"} 
                     disabled={!from.trim() || !to.trim()}
                     onClick={() => user && router.push(role === 'admin' ? '/dashboard/admin' : '/dashboard/bookings')}
                     className="w-full h-12 rounded-2xl gradient-primary border-0 text-lg font-black shadow-xl shadow-primary/30 hover:shadow-primary/50 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                  >
                    {user ? "GO TO DASHBOARD" : "SEARCH TRAINS"}
                  </Button>
               </form>
            </div>
          </motion.div>

          {/* Right Side: Welcome Text */}
          <div className="flex-1 text-white space-y-8 hidden lg:block pb-20">
             <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/20"
             >
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium tracking-wide">Official Railway Partner</span>
             </motion.div>
             
             <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-6xl font-black tracking-tighter leading-[0.9]"
             >
                INDIAN RAILWAYS <br />
                <span className="text-primary">SAFETY SECURITY PUNCTUALITY.</span>
             </motion.h1>

             <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="text-lg text-zinc-300 max-w-lg font-medium"
             >
                Journey across the continent with unparalleled comfort. 
                Experience the new standard of Indian travel with Vande Bharat and Rajdhani Luxe.
             </motion.p>
          </div>
        </div>
      </section>


      {/* Features Section */}
      <section className="container mx-auto px-6 py-16">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Ticket, title: "Quick Booking", desc: "Reserve your seats in less than 30 seconds.", img: "https://images.unsplash.com/photo-1515165562839-978bbcf18277?w=800&q=80", action: () => router.push("/search") },
              { icon: Sparkles, title: "Premium Luxe", desc: "Enjoy a world-class interface inspired by luxury travel.", img: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800&q=80", action: () => router.push("/search?class=1AC") },
              { icon: Check, title: "Safe & Secure", desc: "Your data and payments are protected with bank-grade security.", img: "https://images.unsplash.com/photo-1532105956626-9569c03602f6?w=800&q=80", action: () => {} }
            ].map((feature, i) => (
              <motion.div 
                key={i} 
                whileHover={{ y: -10 }}
                onClick={feature.action}
                className="group relative h-80 rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl cursor-pointer"
              >
                  <Image 
                    src={feature.img} 
                    alt={feature.title} 
                    fill 
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110 brightness-[0.4] group-hover:brightness-[0.6]" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                  
                  <div className="absolute inset-0 p-8 flex flex-col justify-end space-y-3">
                    <div className="h-12 w-12 rounded-2xl bg-primary/20 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-primary group-hover:scale-110 transition-all duration-500">
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-black text-white">{feature.title}</h3>
                    <p className="text-zinc-300 text-sm leading-relaxed opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 font-medium">{feature.desc}</p>
                  </div>
              </motion.div>
            ))}
         </div>
      </section>

      {/* Footer Info */}
      <footer className="py-20 px-6 border-t border-white/5 bg-white/[0.02]">
         <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="space-y-4 max-w-md">
               <div className="flex items-center gap-2">
                 <Image src="/logo.png" width={24} height={24} className="h-6 w-6" alt="RailPass" />
                 <span className="text-xl font-black tracking-tight text-gradient">RailPass Connect</span>
               </div>
               <p className="text-sm text-muted-foreground leading-relaxed">
                 The future of Indian Railways travel. Fast, secure, and reliable ticketing for the modern explorer. 
                 Official partner of the Digital India initiative.
               </p>
            </div>
            
            <div className="flex gap-20">
               <div className="space-y-4">
                  <h4 className="font-bold text-sm uppercase tracking-[0.2em] text-primary">Explore</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground font-medium">
                     <li className="hover:text-primary cursor-pointer transition-colors">Trains</li>
                     <li className="hover:text-primary cursor-pointer transition-colors">PNR Status</li>
                     <li className="hover:text-primary cursor-pointer transition-colors">Seat Map</li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h4 className="font-bold text-sm uppercase tracking-[0.2em] text-primary">Support</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground font-medium">
                     <li className="hover:text-primary cursor-pointer transition-colors">Help Center</li>
                     <li className="hover:text-primary cursor-pointer transition-colors">Refund Status</li>
                     <li className="hover:text-primary cursor-pointer transition-colors">Contact Us</li>
                  </ul>
               </div>
            </div>
         </div>
         <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-white/5 text-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            © 2026 RAILPASS CONNECT. ALL RIGHTS RESERVED.
         </div>
      </footer>
    </main>
  );
}
