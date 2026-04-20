"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { StationSearch } from "./StationSearch";
import { Button } from "@/components/ui/button";
import { Train, Clock, MapPin, Search, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export function LiveStationCard() {
  const [stationQuery, setStationQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [trains, setTrains] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Extract code from "Station Name (CODE)" format if needed
    const codeMatch = stationQuery.match(/\(([^)]+)\)/);
    const code = codeMatch ? codeMatch[1] : stationQuery;

    if (!code || code.length < 2) {
      toast.error("Please select a valid station");
      return;
    }

    setLoading(true);
    try {
      const data = await api.public.getLiveStation(code);
      setTrains(data || []);
      setHasSearched(true);
      toast.success(`Found ${data.length} trains at ${code}`);
    } catch (err) {
      toast.error("Failed to fetch live station data");
      setTrains([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="glass p-6 rounded-[2rem] border-white/20 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Search className="h-24 w-24" />
        </div>
        
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-end relative z-10">
          <div className="flex-1 space-y-2 w-full">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary ml-1 flex items-center gap-2">
              <Sparkles className="h-3 w-3" /> Live Station Status
            </p>
            <StationSearch 
              placeholder="Search Station (e.g. NDLS)" 
              value={stationQuery}
              onChange={setStationQuery}
            />
          </div>
          <Button 
            disabled={loading}
            className="h-12 px-8 rounded-2xl gradient-primary text-white font-black transition-all border-0 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] shrink-0"
          >
            {loading ? "SEARCHING..." : "FETCH LIVE STATUS"}
          </Button>
        </form>
      </div>

      <AnimatePresence mode="wait">
        {hasSearched && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {trains.length > 0 ? (
              trains.slice(0, 9).map((train, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass p-5 rounded-3xl border border-white/10 hover:border-primary/30 transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                        <Train className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase">{train.train_no}</p>
                        <h4 className="text-sm font-bold truncate max-w-[140px] uppercase">{train.train_name}</h4>
                      </div>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] uppercase font-black">
                      On Time
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2 text-zinc-400">
                          <Clock className="h-3 w-3" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Scheduled</span>
                       </div>
                       <span className="text-sm font-black text-white">{train.sch_dep || train.sch_arr}</span>
                    </div>

                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2 text-zinc-400">
                          <MapPin className="h-3 w-3" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Dest</span>
                       </div>
                       <span className="text-sm font-black text-white truncate max-w-[100px]">{train.to_stn_name || "N/A"}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                     <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Platform: {train.platform || "N/A"}</span>
                     <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center space-y-4 glass rounded-[2.5rem] border-dashed border-white/10">
                <Search className="h-12 w-12 mx-auto text-zinc-600" />
                <p className="text-zinc-500 font-bold uppercase tracking-widest text-sm">No live trains found for this station</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
