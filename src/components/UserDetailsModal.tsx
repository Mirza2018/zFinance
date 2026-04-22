"use client";

import { X } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import AllImages from "@/assets/AllImgaes"; // adjust path
import { getImageUrl } from "@/redux/getBaseUrl"; // adjust path

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserDetailsData {
  profile: {
    profileImage: string;
    fullName: string;
    name: string;
    email: string;
    joinDate: string;
    plan: string;
  };
  analytics: {
    timeSpent: { formatted: string };
    activeDays: number;
    streak: number;
  };
  dailyEngagement: { day: string; date: string; minutes: number }[];
}

interface Props {
  user: UserDetailsData;
  onClose: () => void;
}

// ─── Static icon elements ─────────────────────────────────────────────────────
const timeIcon = <img src={AllImages?.time} alt="time" />;
const calenderIcon = <img src={AllImages?.calender} alt="calendar" />;
const fireIcon = <img src={AllImages?.fire} alt="streak" />;

// ─── Component ────────────────────────────────────────────────────────────────

const UserDetailsModal = ({ user, onClose }: Props) => {
  const { profile, analytics, dailyEngagement } = user;

  const stats = [
    {
      icon: timeIcon,
      label: "Time Spent",
      value: analytics?.timeSpent.formatted,
      sub: "Total engagement this week",
    },
    {
      icon: calenderIcon,
      label: "Active Days",
      value: String(analytics?.activeDays),
      sub: "How often user returns",
    },
    {
      icon: fireIcon,
      label: "Streak",
      value: `${analytics?.streak} days`,
      sub: "Consecutive active days",
    },
  ];

  const infoRows = [
    ["Full Name", profile?.fullName || profile?.name],
    ["Username", profile?.name],
    ["Email", profile?.email],
    ["Joined", new Date(profile?.joinDate).toLocaleDateString()],
    ["Plan", profile?.plan],
  ];

  return (
    <div
      className="fixed inset-0 bg-foreground/30 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">
              User Details
            </h2>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X size={20} />
            </button>
          </div>

          {/* Avatar */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-muted overflow-hidden">
                {profile?.profileImage ? (
                  <img
                    src={getImageUrl(profile?.profileImage)}
                    alt={profile?.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary">
                    {(profile?.fullName || profile?.name).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Info rows */}
          <div className="space-y-0 divide-y divide-border">
            {infoRows?.map(([label, value]) => (
              <div key={label} className="flex justify-between py-3">
                <span className="text-sm text-muted-foreground">{label}</span>
                <span
                  className={`text-sm font-medium capitalize ${
                    label === "Plan" ? "text-primary" : "text-foreground"
                  }`}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* Analytics */}
          <div className="mt-6">
            <h3 className="text-base font-semibold text-foreground mb-4">
              User Analytics • {profile?.name}
            </h3>

            {/* Stat cards */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {stats?.map((s) => (
                <div
                  key={s?.label}
                  className="text-center p-3 rounded-xl border border-border"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mx-auto mb-2">
                    {s?.icon}
                  </div>
                  <p className="text-xs text-muted-foreground">{s?.label}</p>
                  <p className="text-lg font-bold text-foreground">{s?.value}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                    {s?.sub}
                  </p>
                </div>
              ))}
            </div>

            {/* Engagement chart */}
            <div className="border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-sm font-semibold text-foreground">
                    Daily Engagement
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Minutes per day
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  Last 7 days
                </span>
              </div>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={dailyEngagement}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(214 20% 90%)"
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(215 10% 50%)"
                  />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(215 10% 50%)" />
                  <Tooltip
                    formatter={(v: number) => [`${v} min`, "Engagement"]}
                    labelFormatter={(label) => {
                      const point = dailyEngagement.find(
                        (d) => d.day === label,
                      );
                      return point ? `${label} (${point.date})` : label;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="minutes"
                    stroke="hsl(210 80% 55%)"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailsModal;
