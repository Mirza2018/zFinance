"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import StatCard from "@/components/StatCard";
import AllImages from "@/assets/AllImgaes"; // adjust path
import { getImageUrl } from "@/redux/getBaseUrl";
import {
  useGetOverviewQuery,
  useGetMonthlyStatsQuery,
  useGetSubscriptionRatioQuery,
} from "@/redux/api/adminApi"; // adjust path

// ─── Year selector ────────────────────────────────────────────────────────────

const YearSelector = ({
  value,
  onChange,
  options,
}: {
  value: number;
  onChange: (y: number) => void;
  options: number[];
}) => (
  <Popover>
    <PopoverTrigger asChild>
      <button className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        {value} <ChevronDown size={14} />
      </button>
    </PopoverTrigger>
    <PopoverContent className="w-28 p-2" align="end">
      {options.map((y) => (
        <button
          key={y}
          onClick={() => onChange(y)}
          className={`block w-full text-left px-3 py-1.5 text-sm rounded ${
            value === y ? "bg-muted font-medium" : "hover:bg-muted"
          }`}
        >
          {y}
        </button>
      ))}
    </PopoverContent>
  </Popover>
);

// ─── Component ────────────────────────────────────────────────────────────────

const Overview = () => {
  const currentYear = new Date().getFullYear();
  const yearOptions = [currentYear - 1, currentYear, currentYear + 1];

  const [revenueYear, setRevenueYear] = useState(currentYear);
  const [subscriptionYear, setSubscriptionYear] = useState(currentYear);

  // API data
  const { data: overviewRes } = useGetOverviewQuery({});
  const { data: monthlyRes } = useGetMonthlyStatsQuery({ year: revenueYear });
  const { data: subscriptionRes } = useGetSubscriptionRatioQuery({
    year: subscriptionYear,
  });

  const overview = overviewRes?.data;
  const monthlyData = monthlyRes?.data ?? [];
  const subRatio = subscriptionRes?.data;

  const subPct = subRatio?.subscriptionPercentage ?? 0;
  // SVG circle math: r=40, circumference ≈ 251.2
  const circumference = 2 * Math.PI * 40;
  const dashArray = `${(subPct / 100) * circumference} ${circumference}`;

  const usersIcon = <img src={AllImages?.users} alt="users" />;
  const subscriptionIcon = <img src={AllImages?.subscribe} alt="subscribe" />;
  const earningsIcon = <img src={AllImages?.earning} alt="earnings" />;

  return (
    <div className="space-y-6">
      {/* ── Stat cards ── */}
      <div className="flex gap-4 flex-wrap">
        <StatCard
          icon={usersIcon}
          label="Total Users"
          value={overview ? String(overview?.totalUsers) : "—"}
        />
        <StatCard
          icon={subscriptionIcon}
          label="Subscription Users"
          value={overview ? String(overview?.totalSubscriptionUsers) : "—"}
        />
        <StatCard
          icon={earningsIcon}
          label="Total Earnings"
          value={overview ? `$${overview?.totalEarnings.toFixed(2)}` : "—"}
        />
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Line chart */}
        <div className="xl:col-span-2 bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Total Revenue
              </h2>
              <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />{" "}
                  Users
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />{" "}
                  Earnings
                </span>
              </div>
            </div>
            <YearSelector
              value={revenueYear}
              onChange={setRevenueYear}
              options={yearOptions}
            />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12 }}
                stroke="hsl(215 10% 50%)"
              />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(215 10% 50%)" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="users"
                stroke="hsl(210 80% 55%)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="earnings"
                stroke="hsl(142 60% 50%)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Donut — subscription ratio */}
        <div className="bg-card rounded-xl border border-border p-5 flex flex-col">
          <div className="flex justify-end">
            <YearSelector
              value={subscriptionYear}
              onChange={setSubscriptionYear}
              options={yearOptions}
            />
          </div>
          <div className="flex flex-col justify-center items-center flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-6 mt-2">
              Subscription Users
            </h3>
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <defs>
                  <linearGradient
                    id="pieGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="hsl(210 80% 55%)" />
                    <stop offset="100%" stopColor="hsl(260 70% 60%)" />
                  </linearGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="hsl(210 20% 93%)"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="url(#pieGradient)"
                  strokeWidth="10"
                  strokeDasharray={dashArray}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-foreground">
                {subPct}%
              </span>
            </div>
            {subRatio && (
              <p className="text-sm text-muted-foreground mt-4 text-center">
                {subRatio.subscribedUsers} of {subRatio.totalUsers} users
                subscribed
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Recent users table ── */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["#", "User", "Email", "Joined"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-sm font-semibold text-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(overview?.recentUsers ?? []).map(
                (
                  u: {
                    name: string;
                    email: string;
                    profileImage: string;
                    createdAt: string;
                  },
                  i: number,
                ) => (
                  <tr
                    key={i}
                    className="border-b border-border last:border-0 hover:bg-muted/50"
                  >
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {i + 1}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-muted overflow-hidden shrink-0">
                          {u?.profileImage ? (
                            <img
                              src={getImageUrl(u?.profileImage)}
                              alt={u?.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                              {u?.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <span className="text-foreground">{u?.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {u?.email}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {new Date(u?.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Overview;
