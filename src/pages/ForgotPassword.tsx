import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";
import authImg from "@/assets/auth-forgot.png";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/verify-otp");
  };

  return (
    <AuthLayout illustration={authImg}>
      <div>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-foreground mb-2 hover:text-primary">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-foreground">Forgot Password</h1>
        <p className="text-muted-foreground mt-1">Please enter your email address to reset your password.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <label className="text-sm font-semibold text-primary">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
            required
          />
        </div>

        <Button type="submit" className="w-full h-12 rounded-full text-base font-semibold tracking-wide">
          Send OTP
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
