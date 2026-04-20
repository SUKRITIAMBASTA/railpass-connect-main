"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";

export function ModifyForm({ booking, token, onSuccess }: { booking: any; token: string; onSuccess: () => void }) {
  const [passengerName, setPassengerName] = useState(booking.passengerName);
  const [coachId, setCoachId] = useState(booking.coach?.id);
  const [loading, setLoading] = useState(false);

  const coaches = booking.train?.coaches || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.bookings.update(booking.id, {
        passengerName,
        coachId,
      }, token);
      toast.success("Booking modified successfully!");
      onSuccess();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Passenger Name</Label>
        <Input className="rounded-xl bg-background/50" value={passengerName} onChange={(e) => setPassengerName(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label>Coach</Label>
        <Select value={coachId} onValueChange={setCoachId}>
          <SelectTrigger className="rounded-xl bg-background/50"><SelectValue /></SelectTrigger>
          <SelectContent>
            {coaches.map((c: any) => (
              <SelectItem key={c.id} value={c.id}>
                {c.coachName} ({c.coachType}) — {c.availableSeats} seats{c.id === booking.coach?.id ? " (current)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full rounded-xl h-11 gradient-primary border-0 shadow-lg shadow-primary/25" disabled={loading}>
        {loading ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
