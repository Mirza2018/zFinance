import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

interface StatCardProps {
  icon:ReactNode ;
  label: string;
  value: string;
}

const StatCard = ({ icon: Icon, label, value }: StatCardProps) => (
  <div className="stat-card w-96">
    <div className="stat-icon">
      {/* <Icon size={24} /> */}
      {Icon}
    </div>
    <div>
      <p className="text-sm ">{label}</p>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  </div>
);

export default StatCard;
