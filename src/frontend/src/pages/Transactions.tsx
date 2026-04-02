import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Type, Type__2 } from "../backend";
import {
  useAllTransactions,
  useDeleteTransaction,
  useIsAdmin,
} from "../hooks/useQueries";

function formatAmount(amount: bigint): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount) / 100);
}

function formatDate(timestamp: bigint): string {
  return new Date(Number(timestamp) / 1_000_000).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: Type }) {
  const config = {
    [Type.success]: "bg-green-100 text-green-700 border-green-200",
    [Type.pending]: "bg-amber-100 text-amber-700 border-amber-200",
    [Type.processing]: "bg-blue-100 text-blue-700 border-blue-200",
    [Type.failed]: "bg-red-100 text-red-700 border-red-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${config[status]}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

const methodLabels: Record<Type__2, string> = {
  [Type__2.googlePay]: "Google Pay",
  [Type__2.creditCard]: "Credit Card",
  [Type__2.debitCard]: "Debit Card",
  [Type__2.upi]: "UPI",
};

export default function Transactions() {
  const { data: transactions, isLoading, refetch } = useAllTransactions();
  const { data: isAdmin } = useIsAdmin();
  const deleteMutation = useDeleteTransaction();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered =
    transactions?.filter((t) =>
      statusFilter === "all" ? true : t.status === statusFilter,
    ) ?? [];

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this transaction?")) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Transaction deleted");
    } catch {
      toast.error("Failed to delete transaction");
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Transactions
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage and review all payment transactions.
          </p>
        </div>
        <Button
          data-ocid="transactions.refresh.button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="gap-2"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      <Card className="border-border shadow-card">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">
            All Transactions ({filtered.length})
          </CardTitle>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger
              data-ocid="transactions.status.select"
              className="w-40 h-8 text-xs"
            >
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value={Type.success}>Success</SelectItem>
              <SelectItem value={Type.pending}>Pending</SelectItem>
              <SelectItem value={Type.processing}>Processing</SelectItem>
              <SelectItem value={Type.failed}>Failed</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-xs font-semibold text-muted-foreground px-4">
                    Transaction ID
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Customer
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Date/Time
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Method
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Status
                  </TableHead>
                  {isAdmin && (
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={isAdmin ? 7 : 6}
                      className="text-center py-10 text-muted-foreground"
                      data-ocid="transactions.empty_state"
                    >
                      No transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((tx, i) => (
                    <TableRow
                      key={tx.id}
                      data-ocid={`transactions.item.${i + 1}`}
                      className="border-border"
                    >
                      <TableCell className="px-4 text-xs font-mono text-muted-foreground">
                        {tx.id.substring(0, 12)}...
                      </TableCell>
                      <TableCell className="text-xs font-medium text-foreground">
                        {tx.customerName}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-foreground">
                        {formatAmount(tx.amount)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(tx.timestamp)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {methodLabels[tx.paymentMethod]}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={tx.status} />
                      </TableCell>
                      {isAdmin && (
                        <TableCell>
                          <Button
                            data-ocid={`transactions.delete_button.${i + 1}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(tx.id)}
                            className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
