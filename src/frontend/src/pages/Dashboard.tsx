import { Badge } from "@/components/ui/badge";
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
import {
  Activity,
  CheckCircle2,
  Clock,
  Shield,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Type, Type__2 } from "../backend";
import AnalyticsCard from "../components/AnalyticsCard";
import PaymentProcessingCard from "../components/PaymentProcessingCard";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllTransactions,
  useTodaysCount,
  useWeeklyAnalytics,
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
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: Type }) {
  const config = {
    [Type.success]: {
      label: "Success",
      className: "bg-green-100 text-green-700 border-green-200",
    },
    [Type.pending]: {
      label: "Pending",
      className: "bg-amber-100 text-amber-700 border-amber-200",
    },
    [Type.processing]: {
      label: "Processing",
      className: "bg-blue-100 text-blue-700 border-blue-200",
    },
    [Type.failed]: {
      label: "Failed",
      className: "bg-red-100 text-red-700 border-red-200",
    },
  };
  const c = config[status];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${c.className}`}
    >
      {c.label}
    </span>
  );
}

function PaymentMethodLabel({ method }: { method: Type__2 }) {
  const labels: Record<Type__2, string> = {
    [Type__2.googlePay]: "Google Pay",
    [Type__2.creditCard]: "Credit Card",
    [Type__2.debitCard]: "Debit Card",
    [Type__2.upi]: "UPI",
  };
  return (
    <span className="text-xs text-muted-foreground">{labels[method]}</span>
  );
}

export default function Dashboard() {
  const { data: transactions, isLoading: txLoading } = useAllTransactions();
  const { data: todaysCount } = useTodaysCount();
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [seeded, setSeeded] = useState(false);

  // Seed demo data if empty
  useEffect(() => {
    if (!actor || !identity || seeded) return;
    if (transactions !== undefined && transactions.length === 0) {
      setSeeded(true);
      const principal = identity.getPrincipal();
      const demoData = [
        {
          name: "Alice Johnson",
          amount: BigInt(24999),
          method: Type__2.googlePay,
        },
        {
          name: "Bob Martinez",
          amount: BigInt(15500),
          method: Type__2.creditCard,
        },
        {
          name: "Carol Smith",
          amount: BigInt(8750),
          method: Type__2.googlePay,
        },
        {
          name: "David Chen",
          amount: BigInt(32100),
          method: Type__2.debitCard,
        },
        { name: "Eva Williams", amount: BigInt(5200), method: Type__2.upi },
      ];
      Promise.all(
        demoData.map((d) =>
          actor.createTransaction(d.name, d.amount, d.method, principal),
        ),
      )
        .then(() => {
          toast.success("Demo transactions loaded");
        })
        .catch(console.error);
    }
  }, [actor, identity, transactions, seeded]);

  const successTxs =
    transactions?.filter((t) => t.status === Type.success) ?? [];
  const pendingTxs =
    transactions?.filter((t) => t.status === Type.pending) ?? [];
  const currentBalance = successTxs.reduce(
    (acc, t) => acc + Number(t.amount),
    0,
  );
  const todayVolume =
    transactions
      ?.filter((t) => {
        const d = new Date(Number(t.timestamp) / 1_000_000);
        const today = new Date();
        return d.toDateString() === today.toDateString();
      })
      .reduce((acc, t) => acc + Number(t.amount), 0) ?? 0;

  const filteredTx =
    transactions?.filter((t) =>
      statusFilter === "all" ? true : t.status === statusFilter,
    ) ?? [];

  const kpiCards = [
    {
      title: "Current Balance",
      value: formatAmount(BigInt(Math.round(currentBalance))),
      subtitle: "Total successful",
      icon: Wallet,
      color: "text-teal",
      bg: "bg-teal/10",
      ocid: "kpi.balance.card",
    },
    {
      title: "Today's Transactions",
      value: String(todaysCount ?? 0),
      subtitle: formatAmount(BigInt(Math.round(todayVolume))),
      icon: TrendingUp,
      color: "text-blue-accent",
      bg: "bg-blue-accent/10",
      ocid: "kpi.today.card",
    },
    {
      title: "Real-time Status",
      value: "Live",
      subtitle: "Gateway active",
      icon: Activity,
      color: "text-success",
      bg: "bg-success/10",
      ocid: "kpi.status.card",
    },
    {
      title: "Pending Payouts",
      value: String(pendingTxs.length),
      subtitle: formatAmount(
        BigInt(
          Math.round(pendingTxs.reduce((a, t) => a + Number(t.amount), 0)),
        ),
      ),
      icon: Clock,
      color: "text-warning",
      bg: "bg-warning/10",
      ocid: "kpi.pending.card",
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          Welcome back!
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Here's your payment gateway overview.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.title}
              data-ocid={card.ocid}
              className="border-border shadow-card"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {card.title}
                    </p>
                    {txLoading ? (
                      <Skeleton className="h-7 w-24 mt-2" />
                    ) : (
                      <p className="text-xl font-bold text-foreground mt-1">
                        {card.value}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {card.subtitle}
                    </p>
                  </div>
                  <div className={`p-2.5 rounded-xl ${card.bg}`}>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Status Strip */}
      <Card className="border-border shadow-card">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-6">
            <span className="text-sm font-semibold text-foreground">
              System Status
            </span>
            {[
              { label: "API Connected", icon: CheckCircle2 },
              { label: "Webhooks Active", icon: Zap },
              { label: "Gateway Live", icon: Shield },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs font-medium text-foreground">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        {/* Recent Transactions Table */}
        <Card className="border-border shadow-card">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-foreground">
              Recent Transactions
            </CardTitle>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                data-ocid="transactions.filter.select"
                className="w-36 h-8 text-xs"
              >
                <SelectValue placeholder="Filter" />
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
            {txLoading ? (
              <div className="p-4 space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs font-semibold text-muted-foreground px-4">
                      ID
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTx.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-8 text-muted-foreground text-sm"
                        data-ocid="transactions.empty_state"
                      >
                        No transactions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTx.slice(0, 10).map((tx, i) => (
                      <TableRow
                        key={tx.id}
                        data-ocid={`transactions.item.${i + 1}`}
                        className="border-border"
                      >
                        <TableCell className="px-4 text-xs font-mono text-muted-foreground">
                          {tx.id.substring(0, 8)}...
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
                        <TableCell>
                          <PaymentMethodLabel method={tx.paymentMethod} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={tx.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <PaymentProcessingCard />
          <AnalyticsCard />
        </div>
      </div>
    </div>
  );
}
