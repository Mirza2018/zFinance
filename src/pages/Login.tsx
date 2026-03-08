import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import AuthLayout from "@/components/AuthLayout";
import authImg from "@/assets/auth-login.png";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard/overview");
  };

  return (
    <AuthLayout illustration={authImg}>
      <div>
        <h1 className="text-2xl font-bold text-foreground">Login to your Account</h1>
        <p className="text-muted-foreground mt-1">See what is going on with your business</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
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

        <div>
          <label className="text-sm font-semibold text-primary">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-0 top-3 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox id="remember" />
            <label htmlFor="remember" className="text-sm text-muted-foreground">Remember Me</label>
          </div>
          <Link to="/forgot-password" className="text-sm font-semibold text-primary hover:underline">
            Forgot Password ?
          </Link>
        </div>

        <Button type="submit" className="w-full h-12 rounded-full text-base font-semibold tracking-wide">
          Login
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Login;
