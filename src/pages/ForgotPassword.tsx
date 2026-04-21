import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";
import authImg from "@/assets/auth-forgot.png";
import { useUserForgotPasswordMutation } from "@/redux/api/authApi";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { toast } from "sonner";
import { clearAuth, setAccessToken } from "@/redux/slices/authSlice";
import { jwtDecode } from "jwt-decode";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  const [forgotPassword] = useUserForgotPasswordMutation();
  // const router = useRouter();
  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const toastId = toast.loading("OTP is sending..");

    try {
      const res = await forgotPassword({ email }).unwrap();

      dispatch(clearAuth());
      dispatch(setAccessToken(res?.data?.forgetToken));
      toast.success(res?.message || "OTP is send to you Email please check", {
        id: toastId,
        duration: 2000,
      });
      navigate("/verify-otp");
      // setIsLoading(false);
    } catch (error: any) {
      if (error?.data?.message === "otp-exist. Check your email.") {
        if (!token || typeof token !== "string") {
          toast.error("Please wait two minutes and try again.", {
            id: toastId,
            duration: 2000,
          });
          return;
        }

        let decodedToken: any;

        try {
          decodedToken = jwtDecode(token);
        } catch {
          toast.error("Invalid token. Please try again.", {
            id: toastId,
            duration: 2000,
          });
          return;
        }

        if (decodedToken?.email === data.email) {
          toast.success("OTP is sent to your email. Please check.", {
            id: toastId,
            duration: 2000,
          });

          navigate("/verify-otp");
        } else {
          toast.error("Please wait two minutes and try again.", {
            id: toastId,
            duration: 2000,
          });
        }

        return;
      }
      toast.error(
        error?.data?.message ||
          error?.error ||
          "An error occurred during Login",
        {
          id: toastId,
          duration: 2000,
        },
      );

      // navigate("/verify-otp");
    }
  };

  return (
    <AuthLayout illustration={authImg}>
      <div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-foreground mb-2 hover:text-primary"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-foreground">Forgot Password</h1>
        <p className="text-muted-foreground mt-1">
          Please enter your email address to reset your password.
        </p>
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

        <Button
          type="submit"
          className="w-full h-12 rounded-full text-base font-semibold tracking-wide"
        >
          
          {isLoading ? "OTP is sending..." : "Send OTP"}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
