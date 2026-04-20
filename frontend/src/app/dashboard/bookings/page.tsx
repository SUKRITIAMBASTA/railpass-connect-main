"use client";

import { useState, useEffect, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Ticket, XCircle, Pencil, Download, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ModifyBookingDialog } from "../_components/ModifyBookingDialog";
import { downloadTicket } from "../_components/ticketUtils";
import { useSearchParams } from "next/navigation";
import { BookingForm } from "../_components/BookingForm";

function MyBookingsContent() {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const bookTrainId = searchParams.get("bookTrainId");
  const searchDate = searchParams.get("date");
  const searchFrom = searchParams.get("from");
  const searchTo = searchParams.get("to");

  const [modifyingBooking, setModifyingBooking] = useState<any | null>(null);
  const [bookingTrain, setBookingTrain] = useState<any | null>(null);

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: () => api.bookings.getMy(token!),
    enabled: !!user && !!token,
  });

  // Fetch trains specifically for deep-link booking if needed
  const { data: trains } = useQuery({
    queryKey: ["trains"],
    queryFn: () => api.trains.getAll(token!),
    enabled: !!bookTrainId && !!token,
  });

  // Handle deep-link booking dialog
  useEffect(() => {
    if (bookTrainId && trains && !bookingTrain) {
      const train = trains.find((t: any) => t.id.toString() === bookTrainId);
      if (train) setBookingTrain(train);
    }
  }, [bookTrainId, trains, bookingTrain]);

  const confirmedBookings = bookings?.filter((b: any) => b.status === "confirmed");
  
  const upcomingBookings = confirmedBookings?.filter((b: any) => {
    const travelDate = new Date(b.travelDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return travelDate >= today;
  }).sort((a: any, b: any) => new Date(a.travelDate).getTime() - new Date(b.travelDate).getTime());

  const pastBookings = confirmedBookings?.filter((b: any) => {
    const travelDate = new Date(b.travelDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return travelDate < today;
  }).sort((a: any, b: any) => new Date(b.travelDate).getTime() - new Date(a.travelDate).getTime());

  const cancelBooking = useMutation({
    mutationFn: (id: string) => api.bookings.cancel(id, token!),
    onSuccess: () => {
      toast.success("Booking cancelled successfully");
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["trains"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const renderBookingTable = (data: any[]) => {
    if (!data || data.length === 0) {
      return (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
          <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-lg font-medium text-muted-foreground">No bookings found in this category</p>
        </div>
      );
    }

    return (
      <div className="glass rounded-2xl overflow-hidden border-white/10 shadow-xl">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="font-bold">Train</TableHead>
              <TableHead className="font-bold">Coach</TableHead>
              <TableHead className="font-bold">Passenger</TableHead>
              <TableHead className="font-bold">Travel Date</TableHead>
              <TableHead className="font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((booking: any) => (
              <TableRow key={booking.id} className="border-white/10 hover:bg-white/5 transition-colors">
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-bold text-foreground">{booking.train?.trainName ?? "—"}</span>
                    <span className="text-xs text-primary font-medium">{booking.train?.trainNumber}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">{booking.coach?.coachName ?? "—"}</span>
                    <Badge variant="outline" className="w-fit text-[10px] h-4 bg-primary/5 text-primary border-primary/20 uppercase">
                      {booking.coach?.coachType}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="font-medium text-sm">
                  {booking.passengers && booking.passengers.length > 0 
                    ? `${booking.passengers[0].name} ${booking.passengers.length > 1 ? `(+${booking.passengers.length - 1} more)` : ''}`
                    : booking.passengerName ?? "—"
                  }
                </TableCell>
                <TableCell className="text-sm">{booking.travelDate}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => downloadTicket(booking)} 
                      className="rounded-xl hover:bg-emerald-500/10 hover:text-emerald-500 transition-all"
                      title="Download Ticket"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    {booking.status === "confirmed" && new Date(booking.travelDate) >= new Date().setHours(0,0,0,0) && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setModifyingBooking(booking)} 
                        className="rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
                        title="Modify Booking"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => {
                        if (confirm("Are you sure you want to cancel this booking?")) {
                          cancelBooking.mutate(booking.id);
                        }
                      }} 
                      className="rounded-xl hover:bg-destructive/10 hover:text-destructive transition-all"
                      title="Cancel Booking"
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="gradient-primary rounded-xl p-2.5 shadow-lg shadow-primary/25">
            <Ticket className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Bookings</h1>
            <p className="text-sm text-muted-foreground">Manage your journey history</p>
          </div>
        </div>
        <Button onClick={() => window.location.href = '/search'} className="rounded-xl h-10 px-6 gradient-primary border-0 font-bold shadow-lg shadow-primary/20">
          <Ticket className="mr-2 h-4 w-4" /> Book New Journey
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="bg-white/5 border border-white/10 p-1 rounded-xl mb-6">
            <TabsTrigger value="upcoming" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Upcoming ({upcomingBookings?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="history" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              History ({pastBookings?.length || 0})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="upcoming" className="mt-0">
            {renderBookingTable(upcomingBookings || [])}
          </TabsContent>
          
          <TabsContent value="history" className="mt-0">
            {renderBookingTable(pastBookings || [])}
          </TabsContent>
        </Tabs>
      )}

      {modifyingBooking && (
        <ModifyBookingDialog
          booking={modifyingBooking}
          open={!!modifyingBooking}
          onOpenChange={(open) => !open && setModifyingBooking(null)}
        />
      )}

      {/* Deep-link Booking Dialog */}
      <Dialog open={!!bookingTrain} onOpenChange={(open: boolean) => !open && setBookingTrain(null)}>
        <DialogContent className="glass rounded-2xl border-white/20 sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Book Ticket — {bookingTrain?.trainName}</DialogTitle>
          </DialogHeader>
          {bookingTrain && (
            <BookingForm
              train={bookingTrain}
              token={token!}
              defaultDate={searchDate || new Date().toISOString().split("T")[0]}
              onSuccess={() => {
                setBookingTrain(null);
                queryClient.invalidateQueries({ queryKey: ["bookings"] });
                window.location.href = "/dashboard/bookings";
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function MyBookingsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
      <MyBookingsContent />
    </Suspense>
  );
}
