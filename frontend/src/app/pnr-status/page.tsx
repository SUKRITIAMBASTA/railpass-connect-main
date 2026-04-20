"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ticket, Search, Info, Train, User, Calendar, MapPin, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function PnrStatusPage() {
  const [pnr, setPnr] = useState("");
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<any | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pnr.length !== 10) {
      toast.error("Please enter a valid 10-digit PNR number");
      return;
    }

    setLoading(true);
    setBooking(null);
    try {
      const resp = await api.public.getPnrStatus(pnr);
      
      // Data Adapter for External API
      if (resp.external) {
        const ext = resp.details;
        const normalized = {
          pnr: resp.pnr,
          status: ext.Status || "LATEST STATUS",
          travelDate: ext.Doj || "N/A",
          totalFare: "N/A",
          status_date: ext.StatusDate,
          isExternal: true,
          train: {
            trainNumber: ext.TrainNo,
            trainName: ext.TrainName,
            source: ext.From,
            destination: ext.To,
            departureTime: ext.DepartureTime || "--:--",
            arrivalTime: ext.ArrivalTime || "--:--",
          },
          passengers: ext.PassengerStatus?.map((p: any) => ({
            name: `Passenger ${p.Number}`,
            age: "--",
            gender: "--",
            seatPriority: `${p.BookingStatusDetails} / ${p.CurrentStatusDetails}`,
            status: p.CurrentStatusDetails
          }))
        };
        setBooking(normalized);
      } else {
        setBooking(resp);
      }
      
      toast.success(resp.external ? "Live IRCTC Status Retrieved!" : "Internal Booking Found!");
    } catch (error: any) {
      toast.error("PNR not found or invalid. Please check and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 md:p-8 bg-background flex flex-col items-center">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-2">
            <Ticket className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">PNR Status Enquiry</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Enter your 10-digit PNR number to get the latest status of your booking and journey details.
          </p>
        </div>

        {/* Search Card */}
        <div className="glass p-7 rounded-[2rem] border-white/20 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Search className="h-32 w-32" />
          </div>
          
          <form onSubmit={handleSearch} className="relative z-10 flex flex-col md:flex-row items-end gap-6">
            <div className="flex-1 space-y-3">
              <Label htmlFor="pnr" className="text-sm font-bold uppercase tracking-widest text-muted-foreground pl-1">
                Enter PNR Number
              </Label>
              <Input
                id="pnr"
                placeholder="e.g. 1295123456"
                value={pnr}
                onChange={(e) => setPnr(e.target.value)}
                maxLength={10}
                className="h-12 rounded-2xl text-xl font-bold tracking-[0.2em] bg-white/5 border-white/10 focus:border-primary px-6"
              />
            </div>
            <Button 
                type="submit" 
                size="lg" 
                disabled={loading}
                className="h-12 px-10 rounded-2xl text-lg font-bold gradient-primary shadow-lg shadow-primary/25 border-0 hover:scale-[1.02] transition-transform"
            >
              {loading ? "SEARCHING..." : "CHECK STATUS"}
            </Button>
          </form>
        </div>

        {/* Results Section */}
        {booking && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
            <div className="flex items-center gap-3 px-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <h2 className="text-xl font-bold tracking-tight">Booking Details for PNR: <span className="text-primary">{booking.pnr}</span></h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Journey Info */}
              <div className="glass p-6 rounded-[2rem] border-white/10 space-y-5">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <Train className="h-5 w-5 text-blue-500" />
                     </div>
                     <div>
                       <p className="text-xs font-bold text-muted-foreground uppercase">{booking.train?.trainNumber}</p>
                       <p className="text-lg font-bold uppercase">{booking.train?.trainName}</p>
                     </div>
                   </div>
                   <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 uppercase font-black px-3">
                     {booking.status}
                   </Badge>
                </div>

                <div className="flex items-center gap-6 py-4">
                  <div className="flex-1">
                    <p className="text-2xl font-black">{booking.train?.departureTime}</p>
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                       <MapPin className="h-3 w-3" /> {booking.train?.source}
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1 opacity-20">
                     <span className="text-[10px] font-bold">EXPRESS</span>
                     <div className="h-px w-20 bg-white" />
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-2xl font-black">{booking.train?.arrivalTime}</p>
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground justify-end">
                       {booking.train?.destination} <MapPin className="h-3 w-3" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Travel Date</p>
                    <div className="flex items-center gap-2 font-bold">
                       <Calendar className="h-4 w-4 text-primary" /> {booking.travelDate}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Class / Quota</p>
                    <p className="font-bold">{booking.coach?.coachType} / {booking.isTatkal ? "TATKAL" : "GENERAL"}</p>
                  </div>
                </div>
              </div>

              {/* Passenger Info */}
              <div className="glass p-6 rounded-[2rem] border-white/10 space-y-5">
                <div className="flex items-center gap-3 pb-2 border-b border-white/5">
                  <User className="h-5 w-5 text-primary" />
                  <h3 className="font-bold uppercase tracking-wider text-sm">Passenger Details</h3>
                </div>
                
                <div className="space-y-4">
                  {booking.passengers?.map((p: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                       <div className="flex flex-col">
                         <span className="font-bold text-sm">{p.name} ({p.age}, {p.gender})</span>
                         <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">{p.seatPriority}</span>
                       </div>
                       <Badge variant="outline" className="text-[10px] bg-emerald-500/5 text-emerald-500 border-emerald-500/10">
                         CONFIRMED
                       </Badge>
                    </div>
                  ))}
                </div>

                <div className="pt-4 space-y-2">
                   <div className="flex items-center justify-between text-sm">
                     <span className="text-muted-foreground">Total Fare (Paid)</span>
                     <span className="font-black text-lg">₹{booking.totalFare}</span>
                   </div>
                   <div className="flex items-center gap-2 p-3 bg-emerald-500/10 rounded-xl">
                      <Info className="h-4 w-4 text-emerald-500" />
                      <p className="text-[10px] text-emerald-500 font-bold uppercase">
                        Current Status: Charting not done. Enjoy your journey!
                      </p>
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Box */}
        {!booking && !loading && (
          <div className="bg-primary/5 p-6 rounded-[1.5rem] border border-primary/10 flex items-start gap-4">
            <Info className="h-6 w-6 text-primary shrink-0" />
            <div className="space-y-1">
              <p className="font-bold text-primary">Need help?</p>
              <p className="text-sm text-muted-foreground">
                Your PNR number is a 10-digit code found on the top left of your ticket. 
                Keep it safe and do not share it with unauthorized individuals.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
