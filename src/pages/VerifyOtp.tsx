import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";
import authImg from "@/assets/auth-verify.png";

const VerifyOtp = () => {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];
  const navigate = useNavigate();

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 3) refs[index + 1].current?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      refs[index - 1].current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/update-password");
  };

  return (
    <AuthLayout illustration={authImg}>
      <div>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-foreground mb-2 hover:text-primary">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-foreground">Verify Email</h1>
        <p className="text-muted-foreground mt-1">Please enter the otp we have sent you in your email.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="flex gap-4 justify-center">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={refs[i]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-16 h-16 text-center text-2xl font-bold rounded-full border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none transition-colors"
            />
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          If you didn't receive a code, <button type="button" className="font-semibold text-primary underline">Resend</button>
        </p>

        <Button type="submit" className="w-full h-12 rounded-full text-base font-semibold tracking-wide">
          Verify Email
        </Button>
      </form>
    </AuthLayout>
  );
};

export default VerifyOtp;
