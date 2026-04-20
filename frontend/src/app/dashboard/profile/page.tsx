"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { User, Mail, Shield, Check, Edit2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function ProfilePage() {
  const { user: authUser, token } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("");

  const { data: userProfile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => api.users.getMe(token!),
    enabled: !!token,
  });

  useEffect(() => {
    if (userProfile?.fullName) {
      setFullName(userProfile.fullName);
    }
  }, [userProfile]);

  const updateProfile = useMutation({
    mutationFn: (data: { fullName: string }) => api.users.updateProfile(data, token!),
    onSuccess: (data) => {
      toast.success("Profile updated successfully");
      setIsEditing(false);
      queryClient.setQueryData(["profile"], data);
    },
    onError: (e: any) => {
      toast.error(e.message || "Failed to update profile");
    }
  });

  const handleSave = () => {
    if (!fullName.trim()) return;
    updateProfile.mutate({ fullName });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="gradient-primary rounded-xl p-2.5 shadow-lg shadow-primary/25">
          <User className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Account Profile</h1>
          <p className="text-sm text-muted-foreground">Manage your personal information</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden border-white/10 shadow-xl">
          <div className="h-32 gradient-bg relative">
             <div className="absolute -bottom-12 left-8 p-1 bg-background rounded-full">
               <div className="h-24 w-24 bg-primary/20 rounded-full flex items-center justify-center border-4 border-background">
                 <User className="h-10 w-10 text-primary" />
               </div>
             </div>
          </div>
          
          <div className="pt-16 pb-8 px-8 space-y-8">
            <div className="flex justify-between items-start border-b border-white/5 pb-6">
              <div className="space-y-4 flex-1">
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Full Name</Label>
                  {isEditing ? (
                    <div className="flex gap-2 max-w-sm">
                      <Input 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-9 bg-background/50"
                        autoFocus
                      />
                      <Button size="sm" onClick={handleSave} disabled={updateProfile.isPending}>
                        {updateProfile.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setIsEditing(false); setFullName(userProfile?.fullName || ""); }}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                       <span className="text-lg font-medium">{userProfile?.fullName || "Not provided"}</span>
                       <button onClick={() => setIsEditing(true)} className="text-muted-foreground hover:text-primary transition-colors">
                         <Edit2 className="h-4 w-4" />
                       </button>
                    </div>
                  )}
                </div>
                
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Email Address</Label>
                  <div className="flex items-center gap-2 text-foreground">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{userProfile?.email}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Account Role</Label>
                  <div className="flex items-center gap-2 text-foreground">
                    <Shield className="h-4 w-4 text-primary" />
                    <span className="capitalize">{userProfile?.roles?.join(", ")?.replace("ROLE_", "").toLowerCase() || "Customer"}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col md:flex-row justify-between items-center gap-4">
               <div>
                 <h4 className="font-semibold text-primary">Need Help?</h4>
                 <p className="text-xs text-muted-foreground mt-1">If you wish to delete your account or change your email address, please contact support.</p>
               </div>
               <Button variant="outline" className="border-primary/20 text-primary hover:bg-primary/10">
                 Contact Support
               </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
