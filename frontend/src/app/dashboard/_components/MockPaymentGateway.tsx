"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function MockPaymentGateway({ 
  amount, 
  onFinalize, 
  onCancel, 
  isLoading 
}: { 
  amount: number; 
  onFinalize: () => void; 
  onCancel: () => void; 
  isLoading: boolean 
}) {
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    // Simulate payment API delay
    setTimeout(() => {
      onFinalize();
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in duration-300">
      <div className="text-center space-y-2">
        <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
          <CreditCard className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-2xl font-bold">Zero-Fee Payment</h3>
        <p className="text-muted-foreground">Complete your booking for <strong className="text-foreground">₹{amount.toFixed(2)}</strong></p>
      </div>

      <div className="glass p-4 rounded-2xl border-primary/20 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Payment Gateway Integration</span>
          <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10">Active Simulation</Badge>
        </div>
        <p className="text-xs text-muted-foreground text-center bg-background/50 p-3 rounded-lg border border-white/5">
          This is a simulated secure integration. Your real account will not be charged. No credit card required.
        </p>

        <Button 
          onClick={handlePay} 
          disabled={processing || isLoading}
          className="w-full rounded-xl h-12 gradient-primary text-white font-bold shadow-xl shadow-primary/30"
        >
          {processing || isLoading ? (
            <><Loader2 className="mr-2 h-5 w-5 animate-spin"/> Processing Secure Payment...</>
          ) : (
            `Pay ₹${amount.toFixed(2)} & Confirm`
          )}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={processing || isLoading} className="w-full text-muted-foreground">
          Cancel & Return
        </Button>
      </div>
    </div>
  );
}
