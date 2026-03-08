import { useState } from "react";
import { Users, CreditCard, DollarSign, ChevronDown } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import StatCard from "@/components/StatCard";
import picture from "../assets/pic.png";
import AllImages from "@/assets/AllImgaes";

const revenueData = [
  { month: "Jan", users: 800, earnings: 400 },
  { month: "Feb", users: 600, earnings: 500 },
  { month: "Mar", users: 1200, earnings: 700 },
  { month: "Apr", users: 900, earnings: 600 },
  { month: "May", users: 1400, earnings: 800 },
  { month: "Jun", users: 2500, earnings: 753 },
  { month: "Jul", users: 1800, earnings: 900 },
  { month: "Aug", users: 1500, earnings: 1100 },
  { month: "Sep", users: 1700, earnings: 657 },
  { month: "Oct", users: 1600, earnings: 1300 },
  { month: "Nov", users: 1400, earnings: 1000 },
  { month: "Dec", users: 1300, earnings: 900 },
];
const usersIcon = <img src={ AllImages?.users} />
const subscriptionIcon = <img src={ AllImages?.subscribe} />
const earningsIcon = <img src={ AllImages?.earning} />

const recentUsers = Array.from({ length: 8 }, (_, i) => ({
  id: `#CM980${i + 1}`,
  name: "Natali Craig",
  email: "Tanvirahmed76@gmail.com",
  username: "tanver.ahmead.santo.1/",
  date: "05 Feb 2019/ 08.30 AM",
}));

const Overview = () => {
  const currentYear = new Date().getFullYear();
  const yearOptions = [currentYear - 1, currentYear, currentYear + 1];
  const [revenueYear, setRevenueYear] = useState(currentYear);
  const [subscriptionYear, setSubscriptionYear] = useState(currentYear);

  const YearSelector = ({
    value,
    onChange,
  }: {
    value: number;
    onChange: (y: number) => void;
  }) => (
    <Popover>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          {value} <ChevronDown size={14} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-28 p-2" align="end">
        {yearOptions.map((y) => (
          <button
            key={y}
            onClick={() => onChange(y)}
            className={`block w-full text-left px-3 py-1.5 text-sm rounded ${value === y ? "bg-muted font-medium" : "hover:bg-muted"}`}
          >
            {y}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="flex gap-4">
        <StatCard icon={usersIcon} label="Total Users" value="7,265" />
        <StatCard
          icon={subscriptionIcon}
          label="Subscription Users"
          value="265"
        />
        <StatCard icon={earningsIcon} label="Total Earnings" value="$ 7,265" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Total Revenue
              </h2>
              <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-chart-blue" />{" "}
                  Users
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-chart-green" />{" "}
                  Total Earnings
                </span>
              </div>
            </div>
            <YearSelector value={revenueYear} onChange={setRevenueYear} />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={revenueData}>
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

        {/* Donut-like subscription card */}
        <div className="bg-card rounded-xl border border-border p-5 flex flex-col ">
          <div className="flex justify-end">
            <YearSelector
              value={subscriptionYear}
              onChange={setSubscriptionYear}
            />
          </div>
          <div className="flex flex-col justify-center items-center">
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
                  strokeDasharray={`${84 * 2.51} ${100 * 2.51}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-foreground">
                84%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent users table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["Serial", "User", "Email", "Username", "Date"].map((h) => (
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
              {recentUsers.map((u, i) => (
                <tr
                  key={i}
                  className="border-b border-border last:border-0 hover:bg-muted/50"
                >
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.id}
                  </td>
                  <td className="px-4 py-3 text-sm flex items-center gap-2">
                    {/* <div className="size-7 aspect-square rounded-full bg-muted" /> */}
                    <img
                      src={picture}
                      alt=""
                      className="size-7 aspect-square rounded-full bg-muted"
                    />
                    <span className="text-foreground">{u.name}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.email}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.username}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Overview;
