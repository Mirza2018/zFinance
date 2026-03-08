import { useState } from "react";
import { Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

  return (
    <div className="flex items-start justify-center pt-8">
      <div className="w-full max-w-lg border border-border rounded-xl p-8 bg-card space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Change Password</h1>

        <div>
          <p className="font-semibold text-sm text-primary mb-2">Old Password</p>
          <div className="relative">
            <Input type={showOld ? "text" : "password"} value={oldPassword} onChange={e => setOldPassword(e.target.value)}
              className="border-0 border-b border-border rounded-none px-0 pr-10 focus-visible:ring-0" />
            <button onClick={() => setShowOld(!showOld)} className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-muted-foreground">
              {showOld ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
        </div>

        <div>
          <p className="font-semibold text-sm text-primary mb-2">New Password</p>
          <div className="relative">
            <Input type={showNew ? "text" : "password"} value={newPassword} onChange={e => setNewPassword(e.target.value)}
              className="border-0 border-b border-border rounded-none px-0 pr-10 focus-visible:ring-0" />
            <button onClick={() => setShowNew(!showNew)} className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-muted-foreground">
              {showNew ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
        </div>

        <div>
          <p className="font-semibold text-sm text-primary mb-2">Re-enter new password</p>
          <div className="relative">
            <Input type={showConfirm ? "text" : "password"} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
              className="border-0 border-b border-border rounded-none px-0 pr-10 focus-visible:ring-0" />
            <button onClick={() => setShowConfirm(!showConfirm)} className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-muted-foreground">
              {showConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full border ${hasMinLength ? "border-green-500 text-green-600 bg-green-50" : "border-border text-muted-foreground"}`}>
              <Check size={12} /> Minimum 8 characters
            </span>
            <span className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full border ${hasUppercase ? "border-green-500 text-green-600 bg-green-50" : "border-border text-muted-foreground"}`}>
              <Check size={12} /> 1 Uppercase
            </span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
            <Check size={12} className={hasSpecial ? "text-green-600" : ""} />
            <span className={hasSpecial ? "text-green-600" : ""}>Attest 1 special character</span>
          </div>
        </div>

        <Button className="w-full" disabled={!hasMinLength || !hasUppercase || !hasSpecial || newPassword !== confirmPassword}>
          Save Change
        </Button>
      </div>
    </div>
  );
};

export default ChangePassword;
