"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Fuse from "fuse.js";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Search } from "lucide-react";
import { cn } from "@/lib/utils";

import { useMetadata } from "@/hooks/useMetadata";

interface StationSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  icon?: any;
  stations?: { name: string; code: string }[];
}

export function StationSearch({ 
  value, 
  onChange, 
  placeholder, 
  className, 
  icon: Icon = MapPin,
  stations: stationsProp
}: StationSearchProps) {
  const { stations: metadataStations } = useMetadata();
  const stations = stationsProp || metadataStations;
  
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize Fuse index once stations are loaded
  const fuse = useMemo(() => {
    return new Fuse(stations, {
      keys: [
        { name: "name", weight: 0.7 },
        { name: "code", weight: 1.0 } // Exact code match is highly relevant
      ],
      threshold: 0.35, // Balanced typo tolerance
      distance: 100,
      includeScore: true
    });
  }, [stations]);

  const suggestions = useMemo(() => {
    if (!value.trim()) return stations;
    
    // Extract a possible code if the user pasted "Station Name (CODE)"
    const match = value.match(/\(([^)]+)\)/);
    const query = match ? match[1] : value;
    
    const results = fuse.search(query);
    
    // Sort logic: if there is an exact code match (case insensitive), boost it to the very top
    const normalizedQuery = query.toLowerCase().trim();
    const sorted = results.sort((a, b) => {
      const aCode = a.item.code.toLowerCase();
      const bCode = b.item.code.toLowerCase();
      
      if (aCode === normalizedQuery) return -1;
      if (bCode === normalizedQuery) return 1;
      return (a.score || 0) - (b.score || 0);
    });

    return sorted.map(r => r.item);
  }, [value, stations, fuse]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    setIsOpen(true);
  };

  const handleSelect = (station: { name: string; code: string }) => {
    onChange(`${station.name} (${station.code})`);
    setIsOpen(false);
  };

  return (
    <div className={cn("relative w-full", className)} ref={containerRef}>
      <div className="relative group">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary opacity-60 group-focus-within:opacity-100 transition-opacity z-10" />
        <Input 
          placeholder={placeholder}
          value={value}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          className="h-12 pl-12 rounded-2xl bg-white/5 border-white/10 text-white font-bold text-lg placeholder:text-zinc-500 focus-visible:ring-primary/20 transition-all"
        />
      </div>

      <AnimatePresence>
        {isOpen && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full left-0 right-0 mt-2 z-50 glass-dark rounded-2xl border border-white/20 shadow-2xl overflow-hidden max-h-[300px] overflow-y-auto"
          >
            <div className="p-2 space-y-1">
              {suggestions.map((s) => (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => handleSelect(s)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/10 transition-colors group text-left"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white group-hover:text-primary transition-colors">{s.name}</span>
                    <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-black">{s.code} Junction</span>
                  </div>
                  <Badge variant="outline" className="bg-primary/20 text-primary border-primary/40 text-[10px] font-black h-6">
                    {s.code}
                  </Badge>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Badge({ children, className, variant = "outline" }: { children: React.ReactNode; className?: string; variant?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
      className
    )}>
      {children}
    </span>
  );
}
