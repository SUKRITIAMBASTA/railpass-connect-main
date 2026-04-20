"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { UserPlus, UserMinus, ShieldAlert, BadgeInfo } from "lucide-react";

interface ModifyBookingDialogProps {
  booking: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ModifyBookingDialog({ booking, open, onOpenChange }: ModifyBookingDialogProps) {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const [passengers, setPassengers] = useState<any[]>([]);
  const [selectedCoachId, setSelectedCoachId] = useState<string>(booking.coach?.id || "");
  const [foodOption, setFoodOption] = useState<string>(booking.foodOption || "NONE");

  // Load initial data
  useEffect(() => {
    if (booking) {
      setPassengers(booking.passengers.map((p: any) => ({ ...p })));
      setSelectedCoachId(booking.coach?.id || "");
      setFoodOption(booking.foodOption || "NONE");
    }
  }, [booking]);

  // Fetch available coaches for the train
  const { data: coaches = [] } = useQuery({
    queryKey: ["coaches", booking?.train?.id],
    queryFn: () => api.coaches.getByTrain(booking.train.id, token!),
    enabled: !!booking && !!token && open,
  });

  const addPassenger = () => {
    if (passengers.length >= 6) {
      toast.error("Maximum 6 passengers allowed per booking");
      return;
    }
    setPassengers([...passengers, { name: "", age: "", gender: "Male", seatPriority: "No Preference" }]);
  };

  const removePassenger = (index: number) => {
    if (passengers.length <= 1) {
      toast.error("At least one passenger is required");
      return;
    }
    setPassengers(passengers.filter((_, i) => i !== index));
  };

  const updatePassenger = (index: number, field: string, value: any) => {
    const newPassengers = [...passengers];
    newPassengers[index][field] = value;
    setPassengers(newPassengers);
  };

  const modifyMutation = useMutation({
    mutationFn: (data: any) => api.bookings.update(booking.id, data, token!),
    onSuccess: () => {
      toast.success("Booking modified successfully!");
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const handleSave = () => {
    // Basic validation
    if (passengers.some(p => !p.name || !p.age)) {
      toast.error("Please fill in all passenger details");
      return;
    }

    modifyMutation.mutate({
      coachId: selectedCoachId,
      foodOption,
      passengers: passengers.map(p => ({
        ...p,
        age: parseInt(p.age.toString())
      })),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto glass border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
             Modify Booking <span className="text-sm font-normal text-muted-foreground opacity-60">PNR: {booking.pnr}</span>
          </DialogTitle>
          <DialogDescription>
             Update passenger details, add members, or change your coach class.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Coach Selection (Upgrade/Downgrade) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
               <ShieldAlert className="h-4 w-4 text-primary" />
               <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Class & Coach</Label>
            </div>
            <Select value={selectedCoachId} onValueChange={setSelectedCoachId}>
              <SelectTrigger className="w-full bg-background/50 border-white/10 h-12">
                <SelectValue placeholder="Select Coach" />
              </SelectTrigger>
              <SelectContent className="glass">
                {coaches.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.coachName} - {c.coachType} (₹{booking.train.fare})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[10px] text-muted-foreground italic pl-1 flex items-center gap-1">
               <BadgeInfo className="h-3 w-3" /> Fare will be recalculated based on coach type and passenger count.
            </p>
          </div>

          {/* Passenger Details */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
               <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Passenger Details</Label>
               <Button variant="ghost" size="sm" onClick={addPassenger} className="h-8 text-primary hover:text-primary hover:bg-primary/10 gap-1 rounded-full">
                 <UserPlus className="h-4 w-4" /> Add Passenger
               </Button>
            </div>
            
            <div className="space-y-4">
              {passengers.map((p, index) => (
                <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-4 relative group">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-1 flex items-center justify-center">
                       <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-[10px] flex items-center justify-center font-bold">
                         {index + 1}
                       </span>
                    </div>
                    <div className="md:col-span-5 space-y-2">
                       <Label className="text-[10px] opacity-50 uppercase">Name</Label>
                       <Input 
                         value={p.name} 
                         onChange={(e) => updatePassenger(index, 'name', e.target.value)}
                         placeholder="Full Name"
                         className="bg-transparent border-white/10 focus:border-primary/50"
                       />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                       <Label className="text-[10px] opacity-50 uppercase">Age</Label>
                       <Input 
                         type="number"
                         value={p.age} 
                         onChange={(e) => updatePassenger(index, 'age', e.target.value)}
                         placeholder="Age"
                         className="bg-transparent border-white/10 focus:border-primary/50"
                       />
                    </div>
                    <div className="md:col-span-3 space-y-2">
                       <Label className="text-[10px] opacity-50 uppercase">Gender</Label>
                       <Select value={p.gender} onValueChange={(v) => updatePassenger(index, 'gender', v)}>
                         <SelectTrigger className="bg-transparent border-white/10">
                           <SelectValue />
                         </SelectTrigger>
                         <SelectContent className="glass">
                           <SelectItem value="Male">Male</SelectItem>
                           <SelectItem value="Female">Female</SelectItem>
                           <SelectItem value="Other">Other</SelectItem>
                         </SelectContent>
                       </Select>
                    </div>
                    <div className="md:col-span-1 flex items-end">
                       {passengers.length > 1 && (
                         <Button 
                           variant="ghost" 
                           size="icon" 
                           onClick={() => removePassenger(index)}
                           className="text-destructive hover:bg-destructive/10 rounded-full"
                         >
                           <UserMinus className="h-4 w-4" />
                         </Button>
                       )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
             <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Other Preferences</Label>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] opacity-50">Catering Preference</Label>
                  <Select value={foodOption} onValueChange={setFoodOption}>
                    <SelectTrigger className="bg-transparent border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass">
                      <SelectItem value="NONE">No Food</SelectItem>
                      <SelectItem value="VEG">Veg Food (₹150)</SelectItem>
                      <SelectItem value="NON_VEG">Non-Veg Food (₹150)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
             </div>
          </div>
        </div>

        <DialogFooter className="mt-6 border-t border-white/10 pt-6">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-full">
            Cancel
          </Button>
          <Button 
             onClick={handleSave} 
             disabled={modifyMutation.isPending}
             className="rounded-full gradient-primary border-0 px-8 shadow-lg shadow-primary/20"
          >
            {modifyMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
