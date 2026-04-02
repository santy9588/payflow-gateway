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
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useWeeklyAnalytics } from "../hooks/useQueries";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AnalyticsCard() {
  const { data: weeklyData, isLoading } = useWeeklyAnalytics();

  const chartData = DAYS.map((day, i) => ({
    day,
    amount: weeklyData?.[i] ? Number(weeklyData[i]) / 100 : 0,
  }));

  return (
    <Card className="border-border shadow-card">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold text-foreground">
          Analytics Overview
        </CardTitle>
        <Select defaultValue="weekly">
          <SelectTrigger
            data-ocid="analytics.period.select"
            className="w-24 h-7 text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {isLoading ? (
          <Skeleton
            className="h-40 w-full"
            data-ocid="analytics.loading_state"
          />
        ) : (
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart
              data={chartData}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="oklch(0.75 0.15 170)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor="oklch(0.75 0.15 170)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.92 0.015 240)"
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 10, fill: "oklch(0.55 0.02 250)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "oklch(0.55 0.02 250)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 11,
                  borderRadius: 8,
                  border: "1px solid oklch(0.92 0.015 240)",
                }}
                formatter={(value: number) => [
                  `$${value.toFixed(2)}`,
                  "Volume",
                ]}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="oklch(0.75 0.15 170)"
                strokeWidth={2}
                fill="url(#tealGrad)"
                dot={{ fill: "oklch(0.75 0.15 170)", strokeWidth: 0, r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
