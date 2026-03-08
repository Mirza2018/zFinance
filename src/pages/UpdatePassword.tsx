import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";
import authImg from "@/assets/auth-reset.png";

const UpdatePassword = () => {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  const checks = useMemo(() => ({
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }), [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/login");
  };

  return (
    <AuthLayout illustration={authImg}>
      <div>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-foreground mb-2 hover:text-primary">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-foreground">Reset Password</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="text-sm font-semibold text-primary">Password</label>
          <div className="relative">
            <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input pr-10" required />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-0 top-3 text-muted-foreground hover:text-foreground">
              {showPw ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-primary">Confirm Password</label>
          <div className="relative">
            <input type={showConfirm ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="auth-input pr-10" required />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-0 top-3 text-muted-foreground hover:text-foreground">
              {showConfirm ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {[
            { label: "Minimum 8 characters", ok: checks.minLength },
            { label: "1 Uppercase", ok: checks.uppercase },
            { label: "At least 1 special character", ok: checks.special },
          ].map((c) => (
            <span key={c.label} className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border ${c.ok ? "border-success/30 bg-success/10 text-success" : "border-border bg-muted text-muted-foreground"}`}>
              <Check size={14} /> {c.label}
            </span>
          ))}
        </div>

        <Button type="submit" className="w-full h-12 rounded-full text-base font-semibold tracking-wide" disabled={!checks.minLength || !checks.uppercase || !checks.special || password !== confirm}>
          Reset Password
        </Button>
      </form>
    </AuthLayout>
  );
};

export default UpdatePassword;
