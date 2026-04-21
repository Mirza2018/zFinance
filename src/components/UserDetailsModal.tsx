import AllImages from "@/assets/AllImgaes";
import { X, Clock, CalendarDays, Flame } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import picture from "../assets/pic.png";
import { getImageUrl } from "@/redux/getBaseUrl";
const engagementData = [
  { day: "Sun", minutes: 35 },
  { day: "Mon", minutes: 30 },
  { day: "Tue", minutes: 38 },
  { day: "Wed", minutes: 42 },
  { day: "Thu", minutes: 40 },
  { day: "Fri", minutes: 35 },
  { day: "Sat", minutes: 28 },
];

interface Props {
  user: { id: string; name: string; email: string; username: string; date: string; plan: string };
  onClose: () => void;
}

const timeIcon = <img src={AllImages.time } />
const calenderIcon = <img src={AllImages.calender } />
const fireIcon = <img src={AllImages.fire } />

const UserDetailsModal = ({ user, onClose }: Props) => (
  <div
    className="fixed inset-0 bg-foreground/30 flex items-center justify-center z-50 p-4"
    onClick={onClose}
  >
    <div
      className="bg-card rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-6">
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
            {/* <div className="w-20 h-20 rounded-full bg-muted" /> */}
            <img
              src={getImageUrl(user?.profileImage) || "/placeholder.png"}
              className="w-20 h-20 rounded-full bg-muted object-cover"
            />
            <span
              className={`absolute bottom-1 right-1 w-3.5 h-3.5  rounded-full border-2 border-card ${user?.status == "active" ? "bg-success" : "bg-warning"}`}
            />
          </div>
        </div>

        {/* Info rows */}
        <div className="space-y-0 divide-y divide-border">
          {[
            ["Full Name", user?.fullName],
            ["User Name", user?.name],
            ["Email", user?.email],
            [
              "Date",
              user?.createdAt
                ? new Date(user?.createdAt).toLocaleDateString()
                : "",
            ],
            ["Plan", user?.plan],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between py-3">
              <span className="text-sm text-muted-foreground">{label}</span>
              <span
                className={`text-sm font-medium ${label === "Plan" ? "text-primary" : "text-foreground"}`}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Analytics */}
        <div className="mt-6">
          <h3 className="text-base font-semibold text-foreground mb-4">
            User Analytics • {user?.name}
          </h3>
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              {
                icon: timeIcon,
                label: "Time Spent",
                value: "3h 6m",
                sub: "Total engagement this week",
              },
              {
                icon: calenderIcon,
                label: "Active Days",
                value: "6",
                sub: "How often user returns",
              },
              {
                icon: fireIcon,
                label: "Streak",
                value: "5days",
                sub: "Total engagement this week",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="text-center p-3 rounded-xl border border-border"
              >
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mx-auto mb-2">
                  {/* <s.icon size={18} className="text-primary" /> */}
                  {s.icon}
                </div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-lg font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.sub}</p>
              </div>
            ))}
          </div>

          <div className="border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  Daily Engagement
                </h4>
                <p className="text-xs text-muted-foreground">Minutes per day</p>
              </div>
              <span className="text-xs text-muted-foreground">
                Last 7 days ▾
              </span>
            </div>
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={engagementData}>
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
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="minutes"
                  stroke="hsl(210 80% 55%)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default UserDetailsModal;
