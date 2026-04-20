"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CalendarDays, Train, Download, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { downloadTicket } from "../_components/ticketUtils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ModifyBookingDialog } from "../_components/ModifyBookingDialog";
import { useState } from "react";

export default function UpcomingJourneysPage() {
  const { user, token } = useAuth();
  const [editingBooking, setEditingBooking] = useState<any>(null);

  // Use dedicated /bookings/upcoming endpoint — backend handles the filtering
  const { data: upcomingBookings = [], isLoading } = useQuery({
    queryKey: ["bookings", "upcoming", user?.id],
    queryFn: () => api.bookings.getUpcoming(token!),
    enabled: !!user && !!token,
  });

  const queryClient = useQueryClient();
  const cancelBooking = useMutation({
    mutationFn: (id: string) => api.bookings.cancel(id, token!),
    onSuccess: () => {
      toast.success("Booking cancelled successfully");
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (e: any) => toast.error(e.message),
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="gradient-primary rounded-xl p-2.5 shadow-lg shadow-primary/25">
          <CalendarDays className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Upcoming Journeys</h1>
          <p className="text-sm text-muted-foreground">Your travel plans ahead</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : upcomingBookings.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcomingBookings.map((booking: any) => {
            const travelDate = new Date(booking.travelDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const diffTime = Math.abs(travelDate.getTime() - today.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            return (
              <div key={booking.id} className="glass rounded-2xl p-5 border-white/10 relative overflow-hidden group hover:border-primary/30 transition-all duration-300">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary/80" />
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">{booking.train?.trainNumber}</span>
                    <h3 className="text-lg font-bold leading-tight">{booking.train?.trainName}</h3>
                  </div>
                  <Badge className="bg-primary/20 text-primary border-0 shadow-none font-bold">
                    {diffDays === 0 ? "Today" : `In ${diffDays} Days`}
                  </Badge>
                </div>
                
                <div className="bg-background/40 p-3 rounded-lg mb-4 space-y-2 text-sm text-muted-foreground">
                   <div className="flex justify-between">
                     <span>From:</span>
                     <span className="text-foreground font-medium">{booking.train?.source}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>To:</span>
                     <span className="text-foreground font-medium">{booking.train?.destination}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Date:</span>
                     <span className="text-foreground font-medium">{booking.travelDate}</span>
                   </div>
                   <div className="flex justify-between pt-1 border-t border-white/5">
                     <span>Coach:</span>
                     <span className="text-foreground font-medium">{booking.coach?.coachName} ({booking.coach?.coachType})</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Fare:</span>
                     <span className="text-primary font-bold">₹{booking.totalFare}</span>
                   </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1 text-[10px] h-7 rounded-lg border-primary/20 hover:bg-primary/5" 
                    onClick={() => downloadTicket(booking)}
                  >
                    <Download className="mr-1 h-3 w-3" /> Ticket
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 text-[10px] h-7 rounded-lg border-primary/20 hover:bg-primary/5" 
                    onClick={() => setEditingBooking(booking)}
                  >
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 text-[10px] h-7 rounded-lg border-destructive/20 text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      if (confirm("Cancel this journey?")) cancelBooking.mutate(booking.id);
                    }}
                  >
                    <XCircle className="mr-1 h-3 w-3" /> Cancel
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 glass rounded-3xl border-dashed border-white/20">
          <Train className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-lg font-medium text-muted-foreground">No upcoming journeys</p>
          <Button variant="link" className="text-primary mt-2" onClick={() => window.location.href='/dashboard/search'}>
            Plan your next trip
          </Button>
        </div>
      )}

      {editingBooking && (
        <ModifyBookingDialog
          booking={editingBooking}
          open={!!editingBooking}
          onOpenChange={(open) => !open && setEditingBooking(null)}
        />
      )}
    </div>
  );
}
