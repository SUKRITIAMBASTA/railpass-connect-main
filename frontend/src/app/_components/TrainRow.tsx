"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, ArrowRight, Ticket, Star, ChevronRight } from "lucide-react";
import Link from "next/link";

interface TrainRowProps {
  train: any;
  user: any;
  onBook?: (train: any) => void;
  searchDate?: string;
  searchFrom?: string;
  searchTo?: string;
}

export function TrainRow({ train, user, onBook, searchDate, searchFrom, searchTo }: TrainRowProps) {
  const totalAvailable = train.coaches?.reduce((sum: number, c: any) => {
    const avail = c.currentAvailability !== undefined ? c.currentAvailability : c.availableSeats;
    return sum + avail;
  }, 0) || 0;

  return (
    <div className="glass rounded-2xl border-white/10 hover:border-primary/40 transition-all duration-300 p-4 pb-5 flex flex-col md:flex-row gap-5 items-center group relative overflow-hidden">
      {/* Visual Accent */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      {/* Train Info */}
      <div className="flex-1 space-y-2 w-full">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-bold tracking-wider">
            {train.trainNumber}
          </Badge>
          <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{train.trainName}</h3>
          {train.trainName.includes("Rajdhani") || train.trainName.includes("Vande") ? (
            <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 gap-1.5 flex items-center">
              <Star className="w-3 h-3 fill-current" /> Premium
            </Badge>
          ) : null}
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 pt-2">
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-base font-black tracking-tight">{train.departureTime}</p>
              <p className="text-[10px] text-muted-foreground font-medium uppercase">{train.source}</p>
            </div>
            <div className="flex flex-col items-center gap-1 w-24">
              <div className="h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent relative">
                 <div className="absolute inset-0 bg-primary opacity-20 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-center duration-700" />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50 tracking-widest">Express</span>
              <ArrowRight className="w-3 h-3 text-primary animate-pulse" />
            </div>
            <div>
              <p className="text-base font-black tracking-tight">{train.arrivalTime}</p>
              <p className="text-[10px] text-muted-foreground font-medium uppercase">{train.destination}</p>
            </div>
          </div>
          
          <div className="h-10 w-px bg-white/10 hidden sm:block" />
          
          <div className="grid grid-cols-2 sm:flex items-center gap-3">
             {train.coaches?.slice(0, 4).map((coach: any) => (
               <div key={coach.id} className="bg-white/5 rounded-xl px-3 py-2 border border-white/5 flex flex-col items-center min-w-[70px]">
                 <span className="text-[10px] font-extrabold text-muted-foreground uppercase mb-0.5">{coach.coachType}</span>
                 <span className={`text-xs font-black ${(coach.currentAvailability !== undefined ? coach.currentAvailability : coach.availableSeats) > 0 ? "text-emerald-500" : "text-destructive"}`}>
                   {(coach.currentAvailability !== undefined ? coach.currentAvailability : coach.availableSeats) > 0 ? `AVL ${coach.currentAvailability !== undefined ? coach.currentAvailability : coach.availableSeats}` : "WL"}
                 </span>
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* Pricing & CTA */}
      <div className="flex flex-row md:flex-col items-center justify-between md:justify-center gap-4 w-full md:w-auto md:min-w-[180px] bg-white/5 md:bg-transparent p-4 md:p-0 rounded-2xl">
        <div className="text-left md:text-right">
          <div className="flex items-baseline gap-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">From</span>
            <span className="text-xl font-black text-gradient">₹{train.fare}</span>
          </div>
          <p className="text-[9px] font-bold text-muted-foreground uppercase">Instant Booking</p>
        </div>
        
        {user && onBook ? (
          <Button
            size="sm"
            onClick={() => onBook(train)}
            className="rounded-xl h-10 px-6 gradient-primary border-0 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-105 transition-all w-full md:w-auto text-xs font-bold"
          >
            <Ticket className="mr-2 h-3.5 w-3.5" /> 
            Book Now
            <ChevronRight className="ml-1 justify-self-end w-4 h-4 opacity-50" />
          </Button>
        ) : (
          <Button
            asChild
            size="sm"
            className="rounded-xl h-10 px-6 gradient-primary border-0 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-105 transition-all w-full md:w-auto text-xs font-bold"
          >
            <Link href={user 
              ? "/dashboard/bookings" 
              : `/login?callbackUrl=/dashboard/bookings?bookTrainId=${train.id}${searchDate ? `&date=${searchDate}` : ''}${searchFrom ? `&from=${encodeURIComponent(searchFrom)}` : ''}${searchTo ? `&to=${encodeURIComponent(searchTo)}` : ''}`
            }>
              <Ticket className="mr-2 h-3.5 w-3.5" /> 
              {user ? "Book Now" : "Sign in to Book"}
              <ChevronRight className="ml-1 justify-self-end w-4 h-4 opacity-50" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
