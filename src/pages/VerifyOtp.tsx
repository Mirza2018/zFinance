import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";
import authImg from "@/assets/auth-verify.png";
import {
  useUserResendVerifyOTPMutation,
  useUserVerifyOTPMutation,
} from "@/redux/api/authApi";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { jwtDecode } from "jwt-decode";
import { toast } from "sonner";
import { clearAuth, setAccessToken } from "@/redux/slices/authSlice";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

const VerifyOtp = () => {
  const [otpVarify] = useUserVerifyOTPMutation();
  const [resendOtp] = useUserResendVerifyOTPMutation();
  // const [resendOtp] = useUserResendVerifyOTPMutation();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("admin......@example.com");
  const token = useSelector((state: RootState) => state.auth.accessToken);

  useEffect(() => {
    if (!token || typeof token !== "string" || token.trim() === "") {
      navigate("/forgot-password");
      return;
    }

    try {
      const decodeToken: any = jwtDecode(token);

      // Optional: You can add more checks here
      // if (!decodeToken.exp || decodeToken.exp * 1000 < Date.now()) {
      //   navigate("/forgot-password");
      // }
      setEmail(decodeToken.email);
    } catch (error: any) {
      // If it's InvalidTokenError or any decode error → redirect
      navigate("/forgot-password");
    }
  }, [token]);

  const [otp, setOtp] = useState<string[]>(Array(4).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const refs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  const navigate = useNavigate();

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto move to next box
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };
  const handleOTPChange = (value: string) => {
    setOtp(value);
  };

  const otpString = otp.join("");
  useEffect(() => {
    if (otpString.length === 4) {
      console.log("OTP as string:", otpString);
      // You can call your verification API here
    }
  }, [otpString]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const toastId = toast.loading("OTP is Verifying..");

    const otpData = {
      otp: otpString,
    };
    try {
      const res = await otpVarify(otpData).unwrap();
      dispatch(clearAuth());
      dispatch(setAccessToken(res?.data?.forgetOtpMatchToken));
      toast.success(res?.message || "OTP verify successful", {
        id: toastId,
        duration: 2000,
      });

      navigate("/update-password");
    } catch (error: any) {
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
    }
  };
  const handleResend = async () => {
    const toastId = toast.loading("OTP is sending..");

    const payload = {
      purpose: "reset-password",
    };
    try {
      const res = await resendOtp(payload).unwrap();
      toast.success(res?.message || "OTP is send to you Email please check", {
        id: toastId,
        duration: 2000,
      });
    } catch (error: any) {
      toast.error(
        error?.data?.message ||
          error?.error ||
          "An error occurred during resend otp",
        {
          id: toastId,
          duration: 2000,
        },
      );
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
        <h1 className="text-2xl font-bold text-foreground">Verify Email</h1>
        <p className="text-muted-foreground mt-1">
          Please enter the otp we have sent you in your email.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="flex gap-4 justify-center">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputRefs.current[i] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-16 h-16 text-center text-2xl font-bold rounded-full border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none transition-colors"
            />
          ))}
          {/* <InputOTP
            value={otp}
            maxLength={4}
            onChange={(e) => handleOTPChange(e)}
          >
            <InputOTPGroup className={cn(" ")}>
              <InputOTPSlot
                className=" w-16 h-16 text-center text-2xl font-bold rounded-full border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none transition-colors"
                index={0}
              />
              <InputOTPSlot
                className=" w-16 h-16 text-center text-2xl font-bold rounded-full border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none transition-colors"
                index={1}
              />
              <InputOTPSlot
                className=" w-16 h-16 text-center text-2xl font-bold rounded-full border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none transition-colors"
                index={2}
              />
              <InputOTPSlot
                className=" w-16 h-16 text-center text-2xl font-bold rounded-full border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none transition-colors"
                index={3}
              />
            </InputOTPGroup>
          </InputOTP> */}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          If you didn't receive a code,{" "}
          <button
            onClick={handleResend}
            type="button"
            className="font-semibold text-primary underline"
          >
            Resend
          </button>
        </p>

        <Button
          type="submit"
          disabled={isLoading || otp.length !== 4}
          className="w-full h-12 rounded-full text-base font-semibold tracking-wide"
        >
          {isLoading ? "Verifying..." : "Verify OTP"}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default VerifyOtp;
