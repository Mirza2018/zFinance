"use client";

import { useState } from "react";
import { Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useUserPasswordChangeMutation } from "@/redux/api/authApi"; // adjust path

const ChangePassword = () => {
  const [changePassword, { isLoading }] = useUserPasswordChangeMutation();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const passwordsMatch =
    newPassword === confirmPassword && confirmPassword !== "";

  const isValid = hasMinLength && hasUppercase && hasSpecial && passwordsMatch;

  const handleSave = async () => {
    if (!oldPassword.trim())
      return toast.error("Please enter your old password");
    if (!isValid) return;

    try {
      await changePassword({ oldPassword, newPassword }).unwrap();
      toast.success("Password changed successfully");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err?.data?.message ?? "Failed to change password");
    }
  };

  const PasswordInput = ({
    label,
    value,
    onChange,
    show,
    onToggle,
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    show: boolean;
    onToggle: () => void;
  }) => (
    <div>
      <p className="font-semibold text-sm text-primary mb-2">{label}</p>
      <div className="relative">
        <Input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="border-0 border-b border-border rounded-none px-0 pr-10 focus-visible:ring-0 shadow-none"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-muted-foreground"
        >
          {show ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex items-start justify-center pt-8">
      <div className="w-full max-w-lg border border-border rounded-xl p-8 bg-card space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Change Password</h1>

        <PasswordInput
          label="Old Password"
          value={oldPassword}
          onChange={setOldPassword}
          show={showOld}
          onToggle={() => setShowOld((v) => !v)}
        />

        <PasswordInput
          label="New Password"
          value={newPassword}
          onChange={setNewPassword}
          show={showNew}
          onToggle={() => setShowNew((v) => !v)}
        />

        <div>
          <p className="font-semibold text-sm text-primary mb-2">
            Re-enter new password
          </p>
          <div className="relative">
            <Input
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="border-0 border-b border-border rounded-none px-0 pr-10 focus-visible:ring-0 shadow-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-muted-foreground"
            >
              {showConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>

          {/* Validation badges */}
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              { ok: hasMinLength, label: "Minimum 8 characters" },
              { ok: hasUppercase, label: "1 Uppercase" },
            ].map(({ ok, label }) => (
              <span
                key={label}
                className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full border transition-colors ${
                  ok
                    ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950"
                    : "border-border text-muted-foreground"
                }`}
              >
                <Check size={12} /> {label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
            <Check size={12} className={hasSpecial ? "text-green-600" : ""} />
            <span className={hasSpecial ? "text-green-600" : ""}>
              At least 1 special character
            </span>
          </div>
          {confirmPassword && !passwordsMatch && (
            <p className="text-xs text-destructive mt-2">
              Passwords do not match
            </p>
          )}
        </div>

        <Button
          className="w-full rounded-full"
          disabled={!isValid || isLoading}
          onClick={handleSave}
        >
          {isLoading ? "Saving…" : "Save Change"}
        </Button>
      </div>
    </div>
  );
};

export default ChangePassword;
