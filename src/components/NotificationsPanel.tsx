import { X } from "lucide-react";

const notifications = [
  {
    text: "The user has renewed their sub..",
    time: "Just now",
    highlight: true,
  },
  { text: "A new user has successfully cr..", time: "Just now" },
  { text: "You have a bug that needs to..", time: "Just now" },
  { text: "You have a bug that needs to..", time: "29 minutes ago" },
  { text: "You have a bug that needs to..", time: "59 minutes ago" },
];

const NotificationsPanel = ({ onClose }: { onClose: () => void }) => (
  <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-xl shadow-lg z-50 p-4">
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-semibold text-foreground">Notifications</h3>
      <button
        onClick={onClose}
        className="text-destructive hover:text-destructive/80"
      >
        <X size={18} />
      </button>
    </div>
    <div className="space-y-3">
      {notifications.map((n, i) => (
        <div
          key={i}
          className={`flex items-start gap-3 p-2 rounded-lg ${n.highlight ? "bg-muted " : ""}`}
        >
          <div className="w-2 h-2 mt-2 rounded-full bg-primary shrink-0" />
          <div
            className={`w-8 h-8 rounded-full bg-muted shrink-0 ${n.highlight ? "bg-white" : ""}  `}
          />
          <div className="min-w-0">
            <p className="text-sm text-foreground truncate">{n.text}</p>
            <p className="text-xs text-success">{n.time}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default NotificationsPanel;
