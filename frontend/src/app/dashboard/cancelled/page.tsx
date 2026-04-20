"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { XCircle, Trash2 } from "lucide-react";
import { api } from "@/lib/api";

export default function CancelledBookingsPage() {
  const { user, token } = useAuth();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: () => api.bookings.getMy(token!),
    enabled: !!user && !!token,
  });

  const cancelledBookings = bookings?.filter((b: any) => b.status === "cancelled");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="gradient-primary rounded-xl p-2.5 shadow-lg shadow-primary/25">
          <XCircle className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cancelled Bookings</h1>
          <p className="text-sm text-muted-foreground">View your past cancellations and refund status</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : cancelledBookings && cancelledBookings.length > 0 ? (
        <div className="glass rounded-2xl overflow-hidden border-white/10 shadow-xl opacity-80">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-bold">Train</TableHead>
                <TableHead className="font-bold">Coach</TableHead>
                <TableHead className="font-bold">Passenger</TableHead>
                <TableHead className="font-bold">Travel Date</TableHead>
                <TableHead className="font-bold">Refund Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cancelledBookings.map((booking: any) => (
                <TableRow key={booking.id} className="border-white/10 hover:bg-white/5 transition-colors">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-muted-foreground line-through">{booking.train?.trainName ?? "—"}</span>
                      <span className="text-xs text-muted-foreground">{booking.train?.trainNumber}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-muted-foreground">{booking.coach?.coachName ?? "—"}</span>
                      <Badge variant="secondary" className="w-fit text-[10px] h-4 uppercase bg-muted/50 text-muted-foreground">
                        {booking.coach?.coachType}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {booking.passengers && booking.passengers.length > 0 
                      ? `${booking.passengers[0].name} ${booking.passengers.length > 1 ? `(+${booking.passengers.length - 1} more)` : ''}`
                      : booking.passengerName ?? "—"
                    }
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{booking.travelDate}</TableCell>
                  <TableCell>
                    <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 hover:bg-rose-500/20 transition-all">
                      Refunded (100%)
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-20 glass rounded-3xl border-dashed border-white/20">
          <Trash2 className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-lg font-medium text-muted-foreground">No cancelled bookings found</p>
        </div>
      )}
    </div>
  );
}
