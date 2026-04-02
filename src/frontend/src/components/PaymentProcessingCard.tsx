import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Type__2 } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function PaymentProcessingCard() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [customerName, setCustomerName] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<Type__2>(
    Type__2.googlePay,
  );
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    if (!actor || !identity) {
      toast.error("Not authenticated");
      return;
    }
    if (!customerName.trim() || !amount) {
      toast.error("Please fill in all fields");
      return;
    }
    const amountCents = Math.round(Number.parseFloat(amount) * 100);
    if (Number.isNaN(amountCents) || amountCents <= 0) {
      toast.error("Invalid amount");
      return;
    }

    setLoading(true);
    try {
      const principal = identity.getPrincipal();
      const txId = await actor.createTransaction(
        customerName,
        BigInt(amountCents),
        paymentMethod,
        principal,
      );
      const result = await actor.processPayment(txId);
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["todaysCount"] });
      queryClient.invalidateQueries({ queryKey: ["weeklyAnalytics"] });
      toast.success(
        `Payment ${result}! Transaction ID: ${txId.substring(0, 8)}`,
      );
      setCustomerName("");
      setAmount("");
    } catch {
      toast.error("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-border shadow-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          Payment Processing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <div className="flex items-center gap-1">
            <span className="text-sm font-bold" style={{ color: "#4285F4" }}>
              G
            </span>
            <span className="text-sm font-semibold text-foreground">Pay</span>
          </div>
          <span className="text-xs text-muted-foreground">Secure Checkout</span>
        </div>

        <div className="space-y-2">
          <Label htmlFor="customer-name" className="text-xs font-medium">
            Customer Name
          </Label>
          <Input
            id="customer-name"
            data-ocid="payment.input"
            placeholder="John Doe"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-8 text-xs"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-amount" className="text-xs font-medium">
            Amount (USD)
          </Label>
          <Input
            id="pay-amount"
            data-ocid="payment.amount.input"
            placeholder="0.00"
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-8 text-xs"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium">Payment Method</Label>
          <Select
            value={paymentMethod}
            onValueChange={(v) => setPaymentMethod(v as Type__2)}
          >
            <SelectTrigger
              data-ocid="payment.method.select"
              className="h-8 text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={Type__2.googlePay}>Google Pay</SelectItem>
              <SelectItem value={Type__2.creditCard}>Credit Card</SelectItem>
              <SelectItem value={Type__2.debitCard}>Debit Card</SelectItem>
              <SelectItem value={Type__2.upi}>UPI</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {amount && (
          <div className="flex justify-between items-center text-xs">
            <span className="text-muted-foreground">Total</span>
            <span className="font-bold text-foreground">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(Number.parseFloat(amount) || 0)}
            </span>
          </div>
        )}

        <button
          type="button"
          data-ocid="payment.primary_button"
          onClick={handlePay}
          disabled={loading}
          className="w-full bg-black text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-gray-900 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <span className="text-base font-bold">G</span>
              <span>Pay with G Pay</span>
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="h-3 w-3" />
          <span>Secure Checkout • SSL Encrypted</span>
        </div>
      </CardContent>
    </Card>
  );
}
