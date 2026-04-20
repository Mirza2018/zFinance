import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import AuthLayout from "@/components/AuthLayout";
import authImg from "@/assets/auth-login.png";
import { useUserLoginMutation } from "@/redux/api/authApi";
import { useDispatch } from "react-redux";
import {
  clearAuth,
  setAccessToken,
  setUserInfo,
} from "@/redux/slices/authSlice";
import Cookies from "universal-cookie";
import { toast } from "sonner";

const Login = () => {
  const [userLogin] = useUserLoginMutation();
  const dispatch = useDispatch();
  const cookies = new Cookies();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    setIsLoading(true);
    dispatch(clearAuth());
    const toastId = toast.loading("Logging in...");
    e.preventDefault();
    if (!email || !password) {
      alert("Please fill in all fields");
      return;
    }
    const loginData = {
      email,
      password,
    };

    // console.log(loginData);

    // return;
    try {
      const res = await userLogin(loginData).unwrap();
      dispatch(setAccessToken(res?.data?.accessToken));
      dispatch(setUserInfo(res?.data?.user));
      cookies.set("finance_dashboard_accessToken", res?.data?.accessToken);
      toast.success(res.message || "Login successful", {
        id: toastId,
        duration: 2000,
      });
      navigate("/dashboard/overview");
    } catch (error) {
      toast.error(
        error?.data?.message ||
          error?.error ||
          "An error occurred during Login",
        {
          id: toastId,
          duration: 2000,
        },
      );
    } finally {
      setIsLoading(false);
      // setEmail("");
      // setPassword("");
    }

    // navigate("/dashboard/overview");
  };

  return (
    <AuthLayout illustration={authImg}>
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Login to your Account
        </h1>
        <p className="text-muted-foreground mt-1">
          See what is going on with your business
        </p>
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
            <label htmlFor="remember" className="text-sm text-muted-foreground">
              Remember Me
            </label>
          </div>
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Forgot Password ?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-12 rounded-full text-base font-semibold tracking-wide"
        >
          {isLoading ? "Logging in..." : "Login"}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Login;
