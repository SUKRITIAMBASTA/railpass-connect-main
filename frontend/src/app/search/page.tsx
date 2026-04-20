"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, Suspense } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { TrainRow } from "../_components/TrainRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  MapPin, 
  Calendar as CalendarIcon, 
  ArrowRightLeft, 
  ArrowLeft,
  Filter,
  Ticket as TicketIcon
} from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BookingForm } from "../dashboard/_components/BookingForm";
import { StationSearch } from "../_components/StationSearch";
import { useMetadata } from "@/hooks/useMetadata";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { resolveStation, extractStationCode } from "@/lib/search-utils";

function SearchResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  const { classes, categories, stations } = useMetadata();
  
  const [bookingTrain, setBookingTrain] = useState<any | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  const fromParam = searchParams.get("from") || "";
  const toParam = searchParams.get("to") || "";
  const dateParam = searchParams.get("date") || "";
  const classParam = searchParams.get("class") || "All Classes";
  const categoryParam = searchParams.get("category") || "GENERAL";

  const [from, setFrom] = useState(fromParam);
  const [to, setTo] = useState(toParam);
  const [date, setDate] = useState(dateParam);
  const [selectedClass, setSelectedClass] = useState(classParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);

  const { data: trains, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["search-trains", fromParam, toParam, dateParam],
    queryFn: () => {
      // Resolve potential typos in manual URL entries
      const resolvedFrom = fromParam.includes("(") ? fromParam : resolveStation(fromParam, stations || []);
      const resolvedTo = toParam.includes("(") ? toParam : resolveStation(toParam, stations || []);
      
      return api.trains.getAll(
        token, 
        dateParam, 
        extractStationCode(resolvedFrom), 
        extractStationCode(resolvedTo)
      );
    },
    retry: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!stations // Wait for metadata to be available for resolution
  });

  const filteredTrains = trains?.filter(t => {
    // Backend now handles Source and Destination. 
    // We only need to filter by class in the frontend for immediate UX.
    const matchesClass = classParam === "All Classes" || 
      t.coaches?.some((c: any) => c.coachType === classParam);
      
    return matchesClass;
  });

  const handleUpdateSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    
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
    setIsFilterOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Search Header */}
      <div className="sticky top-0 z-40 w-full glass-dark border-b border-white/5 pt-16 pb-3 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-6">
           <Button variant="ghost" size="icon" onClick={() => router.push("/")} className="hidden md:flex rounded-full text-zinc-400 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
           </Button>
           
           <form onSubmit={handleUpdateSearch} className="flex-1 flex flex-col md:flex-row items-center gap-3 bg-white/[0.03] p-1.5 rounded-3xl border border-white/10 w-full">
              <div className="flex-1 w-full md:w-auto">
                 <StationSearch 
                   value={from}
                   onChange={setFrom}
                   placeholder="From"
                   className="border-0 bg-transparent focus-within:ring-0"
                 />
              </div>
              <div className="hidden md:flex items-center justify-center opacity-20">
                 <ArrowRightLeft className="h-4 w-4" />
              </div>
              <div className="flex-1 w-full md:w-auto">
                 <StationSearch 
                   value={to}
                   onChange={setTo}
                   placeholder="To"
                   icon={MapPin}
                   className="border-0 bg-transparent focus-within:ring-0"
                 />
              </div>
              <div className="flex-1 min-w-[140px] w-full md:w-auto relative group">
                 <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary group-focus-within:text-white transition-colors" />
                 <Input 
                   type="date"
                   value={date}
                   onChange={(e) => setDate(e.target.value)}
                   className="h-11 pl-11 rounded-2xl bg-white/[0.02] border-white/5 focus-visible:ring-primary/20 font-bold"
                 />
              </div>
              <Button type="submit" className="rounded-2xl h-11 px-8 gradient-primary border-0 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform w-full md:w-auto">
                 Update
              </Button>
           </form>

           <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsFilterOpen(true)}
                className="rounded-2xl h-11 border-white/10 glass gap-2 font-bold text-xs uppercase tracking-widest px-6"
              >
                 <Filter className="h-4 w-4" /> Filters
              </Button>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
           <div className="space-y-2">
              <h1 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3">
                <TicketIcon className="h-6 w-6 text-primary" />
                Available Trains
              </h1>
              <div className="flex items-center flex-wrap gap-3 text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] bg-white/5 px-4 py-1.5 rounded-full border border-white/5 w-fit">
                 <span>{fromParam || "All Sources"}</span>
                 <ArrowRightLeft className="h-3 w-3 opacity-30" />
                 <span>{toParam || "All Destinations"}</span>
                 <span className="opacity-20">|</span>
                 <span className="text-primary">{dateParam || "Latest Date"}</span>
                 <span className="opacity-20">|</span>
                 <span className="text-yellow-500">{classParam}</span>
                 <span className="opacity-20">|</span>
                 <span className="text-emerald-500">{categoryParam}</span>
              </div>
           </div>
           {filteredTrains && (
             <div className="flex flex-col items-end gap-1">
                <Badge className={`py-2 px-5 rounded-2xl text-[10px] font-black uppercase tracking-widest ${
                  filteredTrains.length > 0 
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                  : "bg-red-500/10 text-red-500 border-red-500/20"
                }`}>
                   {filteredTrains.length} TRIPS AVAILABLE
                </Badge>
                <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40">Taxes & fees included</p>
             </div>
           )}
        </div>

        {isLoading || isRefetching ? (
          <div className="space-y-6">
             {[1, 2, 3, 4].map(i => (
               <div key={i} className="h-44 glass-dark rounded-[2.5rem] animate-pulse relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
               </div>
             ))}
          </div>
        ) : filteredTrains && filteredTrains.length > 0 ? (
          <div className="space-y-6">
              {filteredTrains.map((train, i) => (
                <motion.div
                  key={train.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.5,
                    delay: i * 0.08,
                    ease: "easeOut" 
                  }}
                >
                  <TrainRow 
                    train={train} 
                    user={user} 
                    onBook={(t) => setBookingTrain(t)} 
                    searchDate={dateParam}
                    searchFrom={fromParam}
                    searchTo={toParam}
                  />
                </motion.div>
              ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative py-32 flex flex-col items-center justify-center text-center max-w-2xl mx-auto overflow-hidden rounded-[3rem]"
          >
            {/* Ultra Premium Glowing Core */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent border border-white/[0.05] rounded-[3rem] backdrop-blur-3xl z-0" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 blur-[100px] z-0 rounded-full" />
            
            <div className="relative z-10 flex flex-col items-center space-y-10">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                <div className="h-32 w-32 rounded-full border border-white/10 bg-black/40 backdrop-blur-md shadow-2xl flex items-center justify-center relative overflow-hidden group">
                   <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                   {(!fromParam || !toParam) ? (
                     <MapPin className="h-14 w-14 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                   ) : (
                     <Search className="h-14 w-14 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                   )}
                </div>
              </div>
              
              <div className="space-y-4 px-8 max-w-md">
                <h2 className="text-4xl font-black uppercase tracking-tighter bg-gradient-to-r from-white via-white to-white/50 bg-clip-text text-transparent">
                  {(!fromParam || !toParam) ? "Select Your Route" : "No Trains Found"}
                </h2>
                <p className="text-muted-foreground/80 text-sm font-medium leading-relaxed">
                  {(!fromParam || !toParam) 
                    ? "Please enter both Source and Destination stations above to find available trains for your luxury journey."
                    : "We couldn't find any trains matching your exact route. Try adjusting your stations or changing your travel dates."}
                </p>
              </div>
              
              <div className="flex flex-wrap items-center justify-center gap-5 pt-4">
                <Button variant="outline" onClick={() => router.push("/")} className="rounded-full h-14 px-10 border-white/10 bg-white/[0.02] hover:bg-white/[0.05] backdrop-blur-md font-bold uppercase tracking-widest text-[11px] transition-all">
                   Back to Home
                </Button>
                {(!fromParam || !toParam) ? (
                  <Button onClick={() => setIsFilterOpen(true)} className="relative group overflow-hidden rounded-full h-14 px-10 gradient-primary border-0 font-bold uppercase tracking-widest text-[11px] shadow-[0_0_40px_-10px_var(--primary)] transition-all hover:scale-105">
                     <span className="relative z-10 flex items-center gap-2 text-white"><Search className="h-4 w-4"/> Open Search</span>
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  </Button>
                ) : (
                  <>
                    <Button onClick={() => refetch()} className="relative group overflow-hidden rounded-full h-14 px-10 gradient-primary border-0 font-bold uppercase tracking-widest text-[11px] shadow-[0_0_40px_-10px_var(--primary)] transition-all hover:scale-105">
                       <span className="relative z-10 flex items-center gap-2 text-white">Refresh Data</span>
                       <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-1000 animate-[shimmer_2s_infinite]" />
                    </Button>
                    <Button onClick={() => setIsFilterOpen(true)} className="rounded-full h-14 px-10 border border-white/5 bg-white/[0.02] hover:bg-white/[0.08] backdrop-blur-md font-bold uppercase tracking-widest text-[11px] transition-all">
                       Change Route
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Filter Dialog */}
      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DialogContent className="glass rounded-2xl border-white/20 sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Refine Search</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Travel Class</label>
              <div className="grid grid-cols-3 gap-2">
                {classes.map((c: string) => (
                  <Button 
                    key={c}
                    variant={selectedClass === c ? "default" : "outline"}
                    onClick={() => setSelectedClass(c)}
                    className={cn(
                      "h-10 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all",
                      selectedClass === c ? "gradient-primary border-0" : "glass border-white/10 hover:bg-white/10"
                    )}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Booking Category</label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c: string) => (
                  <Button 
                    key={c}
                    variant={selectedCategory === c ? "default" : "outline"}
                    onClick={() => setSelectedCategory(c)}
                    className={cn(
                      "h-10 rounded-xl text-[8px] font-bold uppercase tracking-widest transition-all",
                      selectedCategory === c ? "gradient-primary border-0" : "glass border-white/10 hover:bg-white/10"
                    )}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>

            <Button 
              onClick={() => handleUpdateSearch()}
              className="w-full h-12 rounded-2xl gradient-primary border-0 font-black uppercase tracking-widest shadow-xl shadow-primary/30"
            >
              Apply Filters
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Direct Booking Dialog for Logged-In Users */}
      <Dialog open={!!bookingTrain} onOpenChange={(open: boolean) => !open && setBookingTrain(null)}>
        <DialogContent className="glass rounded-2xl border-white/20 sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white uppercase tracking-tight">Book — {bookingTrain?.trainName}</DialogTitle>
          </DialogHeader>
          {bookingTrain && token && (
            <BookingForm
              train={bookingTrain}
              token={token}
              defaultDate={dateParam || new Date().toISOString().split("T")[0]}
              onSuccess={() => {
                setBookingTrain(null);
                toast.success("Ticket booked successfully!");
                router.push("/dashboard/bookings");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
       <div className="min-h-screen flex items-center justify-center">
          <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
       </div>
    }>
      <SearchResults />
    </Suspense>
  );
}
