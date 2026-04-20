"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { MockPaymentGateway } from "./MockPaymentGateway";

import { useMetadata } from "@/hooks/useMetadata";

export function BookingForm({ train, token, defaultDate, onSuccess }: { train: any; token: string; defaultDate?: string; onSuccess: () => void }) {
  const { genders, priorities, meals } = useMetadata();
  const [passengers, setPassengers] = useState<any[]>([{ name: "", age: "", gender: "MALE", seatPriority: "NO_PREFERENCE" }]);
  const [coachId, setCoachId] = useState("");
  const [travelDate, setTravelDate] = useState(defaultDate || "");
  
  const [isTatkal, setIsTatkal] = useState(false);
  const [foodOption, setFoodOption] = useState("NONE");
  
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(false);

  const coaches = train.coaches?.filter((c: any) => c.availableSeats > 0) || [];

  const baseFare = parseFloat(train.fare);
  const surgeFare = isTatkal ? baseFare * 1.5 : baseFare;
  
  const selectedMeal = meals.find((m: any) => m.id === foodOption);
  const foodFare = selectedMeal ? parseFloat(selectedMeal.price) : 0;
  const totalFare = surgeFare + foodFare;

  const handleInitializePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowPayment(true);
  };

  const executeBooking = async () => {
    setLoading(true);
    try {
      await api.bookings.create({
        trainId: train.id,
        coachId,
        passengers: passengers.filter(p => p.name.trim() !== ""),
        travelDate,
        isTatkal: isTatkal.toString(),
        foodOption
      }, token);
      toast.success("Ticket booked and payment processed successfully!");
      setShowPayment(false);
      onSuccess();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (showPayment) {
    return <MockPaymentGateway amount={totalFare * passengers.length} onFinalize={executeBooking} onCancel={() => setShowPayment(false)} isLoading={loading} />;
  }

  return (
    <form onSubmit={handleInitializePayment} className="space-y-4">
      {/* Route Summary */}
      <div className="glass rounded-2xl p-4 flex items-center justify-between group">
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">From</span>
          <span className="text-sm font-bold text-white">{train.source}</span>
        </div>
        <div className="flex flex-col items-center px-4">
          <div className="h-px w-12 bg-white/20 relative">
             <ArrowRight className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 text-white/40" />
          </div>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">To</span>
          <span className="text-sm font-bold text-white">{train.destination}</span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Passengers (Up to 6)</Label>
          {passengers.length < 6 && (
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => setPassengers([...passengers, { name: "", age: "", gender: "MALE", seatPriority: "NO_PREFERENCE" }])}
              className="h-8 text-xs rounded-lg"
            >
              + Add Passenger
            </Button>
          )}
        </div>
        {passengers.map((p, idx) => (
          <div key={idx} className="flex flex-col gap-2 p-3 rounded-xl border border-white/10 glass-dark mb-2">
            <div className="flex items-center justify-between h-5">
              <span className="text-xs font-semibold text-primary">Passenger {idx + 1}</span>
              {passengers.length > 1 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setPassengers(passengers.filter((_, i) => i !== idx))} className="h-5 text-[10px] text-destructive hover:bg-destructive/20 rounded px-2">
                  Remove
                </Button>
              )}
            </div>
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-12 md:col-span-5">
                <Input 
                  className="h-8 text-sm rounded-lg bg-background/50" 
                  placeholder="Full Name"
                  value={p.name} 
                  onChange={(e) => {
                    const newP = [...passengers];
                    newP[idx].name = e.target.value;
                    setPassengers(newP);
                  }} 
                  required 
                />
              </div>
              <div className="col-span-4 md:col-span-1">
                <Input 
                  type="number"
                  className="h-8 text-sm rounded-lg bg-background/50 px-1" 
                  placeholder="Age"
                  min="1"
                  max="120"
                  value={p.age} 
                  onChange={(e) => {
                    const newP = [...passengers];
                    newP[idx].age = e.target.value;
                    setPassengers(newP);
                  }} 
                  required 
                />
              </div>
              <div className="col-span-8 md:col-span-2">
                <Select value={p.gender} onValueChange={(val) => {
                  const newP = [...passengers];
                  newP[idx].gender = val;
                  setPassengers(newP);
                }}>
                  <SelectTrigger className="h-8 text-xs rounded-lg bg-background/50"><SelectValue placeholder="Gender" /></SelectTrigger>
                  <SelectContent>
                    {genders.map((g: string) => (
                      <SelectItem key={g} value={g}>{g.charAt(0) + g.slice(1).toLowerCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-12 md:col-span-4">
                <Select value={p.seatPriority} onValueChange={(val) => {
                  const newP = [...passengers];
                  newP[idx].seatPriority = val;
                  setPassengers(newP);
                }}>
                  <SelectTrigger className="h-8 text-xs rounded-lg bg-background/50"><SelectValue placeholder="Priority" /></SelectTrigger>
                  <SelectContent>
                    {priorities.map((pr: string) => (
                      <SelectItem key={pr} value={pr}>{pr.replace(/_/g, " ").toLowerCase().split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Label>Travel Date</Label>
        <Input type="date" className="rounded-xl bg-background/50" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} required min={new Date().toISOString().split("T")[0]} />
      </div>
      <div className="space-y-2">
        <Label>Coach</Label>
        <Select value={coachId} onValueChange={setCoachId} required>
          <SelectTrigger className="rounded-xl bg-background/50"><SelectValue placeholder="Select a coach" /></SelectTrigger>
          <SelectContent>
            {coaches.map((c: any) => (
              <SelectItem key={c.id} value={c.id}>
                {c.coachName} ({c.coachType}) — {c.availableSeats} seats left
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 mt-2">
        <div className="space-y-2 flex flex-col justify-center">
          <Label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={isTatkal} 
              onChange={(e) => setIsTatkal(e.target.checked)} 
              className="rounded text-primary focus:ring-primary h-4 w-4"
            />
            Tatkal Quota (1.5x Fare)
          </Label>
        </div>
        <div className="space-y-2">
          <Label>Food Option</Label>
          <Select value={foodOption} onValueChange={setFoodOption}>
            <SelectTrigger className="rounded-xl bg-background/50"><SelectValue /></SelectTrigger>
            <SelectContent>
              {meals.map((meal: any) => (
                <SelectItem key={meal.id} value={meal.id}>
                  {meal.name} (+ ₹{meal.price})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="bg-primary/5 p-3 rounded-xl flex justify-between items-center my-2 border border-primary/20">
        <div>
          <p className="text-[10px] text-muted-foreground">Base: ₹{baseFare} | Food: ₹{foodFare} | Pax: {passengers.length}</p>
          <p className="text-sm font-bold">Total Fare</p>
        </div>
        <div className="text-xl font-extrabold text-primary">₹{(totalFare * passengers.length).toFixed(2)}</div>
      </div>

      <Button type="submit" className="w-full rounded-xl h-10 gradient-primary border-0 shadow-lg shadow-primary/25 text-base" disabled={!coachId || passengers.some(p => !p.name.trim() || !p.age)}>
        Book Now <ArrowRight className="ml-2 w-4 h-4"/>
      </Button>
    </form>
  );
}
