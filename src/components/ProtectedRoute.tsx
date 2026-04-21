import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { clearAuth } from "@/redux/slices/authSlice";
import { Loader } from "lucide-react";


interface DecodedToken {
  exp: number;
  role: string;
  // Add other fields from your token if needed (e.g., userId, permissions)
}

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles = ["admin"],
}) => {
  const { accessToken, userInfo } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (!accessToken) {
      setIsAuthorized(false);
      return;
    }

    try {
      const decoded: DecodedToken = jwtDecode(accessToken);
      const currentTime = Date.now() / 1000;

      // 1. Check if token is expired
      if (decoded.exp < currentTime) {
        dispatch(clearAuth());
        navigate("/login", { replace: true });
        setIsAuthorized(false);
        return;
      }

      // 2. Check if user has allowed role
      if (!allowedRoles.includes(decoded.role)) {
        setIsAuthorized(false);
        return;
      }

      // 3. Optional: Sub-admin permission check (if you need it later)
      // Uncomment and modify when you add sub-admin feature
      /*
      if (decoded.role === 'sub-admin') {
        const currentPath = location.pathname.split('/')[2];
        const hasPermission = userInfo?.categoryPermissions?.includes(currentPath) ||
                              currentPath === 'overview' ||
                              currentPath === 'settings';

        if (!hasPermission) {
          navigate('/dashboard', { replace: true });
          setIsAuthorized(false);
          return;
        }
      }
      */

      setIsAuthorized(true);
    } catch (error) {
      console.error("JWT Decode Error:", error);
      dispatch(clearAuth());
      navigate("/login", { replace: true });
      setIsAuthorized(false);
    }
  }, [
    accessToken,
    allowedRoles,
    dispatch,
    navigate,
    userInfo,
    location.pathname,
  ]);

  // Show loading spinner while checking authorization
  if (isAuthorized === null) {
    return (
      <div className="flex items-center justify-center h-screen  bg-gray-50">
        <Loader className="size-20" size="large" />
      </div>
    );
  }

  // Redirect to login if not authorized
  if (isAuthorized === false) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Render children if authorized
  return <>{children}</>;
};

export default ProtectedRoute;
