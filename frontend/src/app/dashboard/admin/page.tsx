"use client";

import { useState, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Train, Layers, Settings2, Activity } from "lucide-react";
import { api } from "@/lib/api";
import { StationSearch } from "../../_components/StationSearch";

type TrainType = {
  id: string;
  trainNumber: string;
  trainName: string;
  source: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
};

type Coach = {
  id?: string;
  coachName: string;
  coachType: string;
  totalSeats: number;
  availableSeats: number;
};

export default function AdminManagementPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="gradient-primary rounded-xl p-2.5 shadow-lg shadow-primary/25">
            <Settings2 className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Management Hub</h1>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest">Global Train & Resource Control</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-dark rounded-2xl p-6 border-white/5 relative overflow-hidden group">
          <div className="absolute right-[-20px] top-[-20px] h-32 w-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
          <h3 className="text-sm font-bold text-muted-foreground uppercase mb-1">System Health</h3>
          <p className="text-2xl font-black text-emerald-500">OPTIMAL</p>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-muted-foreground/50">
             <Activity className="h-3 w-3" /> LATENCY: 24MS
          </div>
        </div>
        {/* Placeholder for other stats */}
      </div>

      <AdminDashboardContent />
    </div>
  );
}

function AdminDashboardContent() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [editingTrain, setEditingTrain] = useState<any | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showCoachDialog, setShowCoachDialog] = useState<string | null>(null);

  const { data: trains, isLoading } = useQuery({
    queryKey: ["trains"],
    queryFn: () => api.trains.getAll(token!),
    enabled: !!token,
  });

  const deleteTrain = useMutation({
    mutationFn: (id: string) => api.trains.delete(id, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trains"] });
      toast.success("Train decommissioned successfully");
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" /> Fleet Registry
        </h2>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="rounded-xl gradient-primary border-0 font-bold px-6 shadow-lg shadow-primary/20">
              <Plus className="mr-2 h-4 w-4" /> Add New Train
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl glass rounded-2xl border-white/20 p-0 overflow-hidden">
            <div className="p-6 border-b border-white/10 bg-white/5">
              <DialogTitle className="text-2xl font-bold uppercase tracking-tight">Deploy New Fleet Member</DialogTitle>
            </div>
            <div className="p-6">
              <TrainForm onSuccess={() => { setShowAddDialog(false); queryClient.invalidateQueries({ queryKey: ["trains"] }); }} token={token!} />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
           <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <div className="glass-dark rounded-2xl border-white/10 overflow-hidden shadow-2xl">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Identity</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Routing</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Schedule</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4 text-right">Inventory</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trains?.map((train: any) => (
                <TableRow key={train.id} className="border-white/10 hover:bg-white/5 transition-colors group">
                  <TableCell className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-black text-lg text-primary tracking-tight leading-none mb-1">{train.trainNumber}</span>
                      <span className="text-sm font-bold text-white group-hover:text-primary transition-colors">{train.trainName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-3">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black text-muted-foreground uppercase opacity-50">Source</span>
                          <span className="text-xs font-bold">{train.source}</span>
                       </div>
                       <div className="h-px w-6 bg-white/10" />
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black text-muted-foreground uppercase opacity-50">Dest</span>
                          <span className="text-xs font-bold text-emerald-500">{train.destination}</span>
                       </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                     <div className="flex flex-col">
                        <span className="text-sm font-black">{train.departureTime}</span>
                        <span className="text-[10px] font-bold text-muted-foreground/60 uppercase">Departs Daily</span>
                     </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => setShowCoachDialog(train.id)} className="rounded-xl border-white/10 hover:bg-primary/10 hover:text-primary transition-all gap-2 h-10 px-4">
                       <Layers className="h-3.5 w-3.5" />
                       <span className="font-bold text-xs">{train.coaches?.length || 0} Coaches</span>
                    </Button>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                       <Button variant="ghost" size="icon" onClick={() => setEditingTrain(train)} className="rounded-xl hover:bg-primary/10 hover:text-primary h-10 w-10">
                          <Pencil className="h-4 w-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => { if(confirm("Permanently decommission this fleet unit?")) deleteTrain.mutate(train.id) }} className="rounded-xl hover:bg-destructive/10 hover:text-destructive h-10 w-10">
                          <Trash2 className="h-4 w-4" />
                       </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Edit Component remains similar but stylized */}
      <Dialog open={!!editingTrain} onOpenChange={(open: boolean) => !open && setEditingTrain(null)}>
        <DialogContent className="max-w-2xl glass rounded-2xl border-white/20 p-0 overflow-hidden">
           <div className="p-6 border-b border-white/10 bg-white/5">
              <DialogTitle className="text-2xl font-bold uppercase tracking-tight">Modify Registry — {editingTrain?.trainNumber}</DialogTitle>
            </div>
            <div className="p-6">
              {editingTrain && (
                <TrainForm 
                  train={editingTrain} 
                  onSuccess={() => { setEditingTrain(null); queryClient.invalidateQueries({ queryKey: ["trains"] }); }} 
                  token={token!} 
                />
              )}
            </div>
        </DialogContent>
      </Dialog>

      {/* Coach Manager Dialog */}
      <Dialog open={!!showCoachDialog} onOpenChange={(open: boolean) => !open && setShowCoachDialog(null)}>
        <DialogContent className="max-w-xl glass rounded-2xl border-white/20 p-6">
          <DialogHeader><DialogTitle className="text-xl font-black uppercase tracking-tight">Coach Infrastructure</DialogTitle></DialogHeader>
          {showCoachDialog && (
            <CoachManager 
              trainId={showCoachDialog} 
              coaches={trains?.find((t: any) => t.id === showCoachDialog)?.coaches || []} 
              token={token!}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TrainForm({ train, onSuccess, token }: { train?: any; onSuccess: () => void; token: string }) {
  const [form, setForm] = useState({
    trainNumber: train?.trainNumber || "",
    trainName: train?.trainName || "",
    source: train?.source || "",
    destination: train?.destination || "",
    departureTime: train?.departureTime || "",
    arrivalTime: train?.arrivalTime || "",
    fare: train?.fare?.toString() || "",
  });
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form, fare: parseFloat(form.fare) };
    try {
      if (train) {
        await api.trains.update(train.id, payload, token);
        toast.success("Fleet registry updated");
      } else {
        await api.trains.create({ ...payload, coaches: [] }, token);
        toast.success("New fleet unit commissioned");
      }
      onSuccess();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Fleet Number</Label>
          <Input className="h-10 rounded-xl bg-white/5 border-white/10 font-bold" value={form.trainNumber} onChange={(e) => setForm({ ...form, trainNumber: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Fleet Name</Label>
          <Input className="h-10 rounded-xl bg-white/5 border-white/10 font-bold" value={form.trainName} onChange={(e) => setForm({ ...form, trainName: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Source Station</Label>
          <StationSearch value={form.source} onChange={(val) => setForm({ ...form, source: val })} placeholder="NDLS" className="h-10" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Destination Station</Label>
          <StationSearch value={form.destination} onChange={(val) => setForm({ ...form, destination: val })} placeholder="BCT" className="h-10" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Dep. Time</Label>
            <Input type="time" className="h-10 rounded-xl bg-white/5 border-white/10 font-bold" value={form.departureTime} onChange={(e) => setForm({ ...form, departureTime: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Arr. Time</Label>
            <Input type="time" className="h-10 rounded-xl bg-white/5 border-white/10 font-bold" value={form.arrivalTime} onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Base Fare (₹)</Label>
            <Input type="number" step="0.01" className="h-10 rounded-xl bg-white/5 border-white/10 font-bold" value={form.fare} onChange={(e) => setForm({ ...form, fare: e.target.value })} required />
          </div>
      </div>
      <Button type="submit" className="w-full h-12 rounded-xl gradient-primary border-0 font-black uppercase tracking-widest text-xs" disabled={loading}>
        {loading ? "Processing..." : train ? "Push Updates" : "Commission Unit"}
      </Button>
    </form>
  );
}

function CoachManager({ trainId, coaches, token }: { trainId: string; coaches: any[]; token: string }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ coachName: "", coachType: "SL", totalSeats: "72" });

  const addCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.coaches.create(trainId, { ...form, totalSeats: parseInt(form.totalSeats), availableSeats: parseInt(form.totalSeats) }, token);
      toast.success("Inventory expanded");
      setForm({ coachName: "", coachType: "SL", totalSeats: "72" });
      queryClient.invalidateQueries({ queryKey: ["trains"] });
    } catch (e: any) { toast.error(e.message); }
  };

  const deleteCoach = async (id: string) => {
    try {
      await api.coaches.delete(id, token);
      toast.success("Inventory reduced");
      queryClient.invalidateQueries({ queryKey: ["trains"] });
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {coaches.map((c) => (
          <div key={c.id} className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10 group">
             <div className="flex flex-col">
                <span className="font-bold">{c.coachName}</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-primary">{c.coachType}</span>
             </div>
             <div className="flex items-center gap-4">
                <div className="text-right">
                   <div className="text-xs font-bold">{c.totalSeats} Total Seats</div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteCoach(c.id)} className="rounded-lg hover:bg-destructive/10 hover:text-destructive h-8 w-8">
                   <Trash2 className="h-4 w-4" />
                </Button>
             </div>
          </div>
        ))}
      </div>
      <form onSubmit={addCoach} className="space-y-4 pt-4 border-t border-white/10">
         <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Add New Coach Class</h4>
         <div className="grid grid-cols-3 gap-3">
            <Input placeholder="S1" value={form.coachName} onChange={(e) => setForm({ ...form, coachName: e.target.value })} className="h-10 rounded-xl bg-white/5 border-white/10 font-bold" required />
            <Select value={form.coachType} onValueChange={(v) => setForm({ ...form, coachType: v })}>
               <SelectTrigger className="h-10 rounded-xl bg-white/5 border-white/10 font-bold"><SelectValue /></SelectTrigger>
               <SelectContent>
                  <SelectItem value="SL">SL</SelectItem>
                  <SelectItem value="3A">3A</SelectItem>
                  <SelectItem value="2A">2A</SelectItem>
                  <SelectItem value="1AC">1AC</SelectItem>
               </SelectContent>
            </Select>
            <Input type="number" placeholder="72" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} className="h-10 rounded-xl bg-white/5 border-white/10 font-bold" required />
         </div>
         <Button type="submit" className="w-full h-10 rounded-xl gradient-accent border-0 font-bold text-xs uppercase tracking-widest">
            Add Coach Unit
         </Button>
      </form>
    </div>
  );
}
