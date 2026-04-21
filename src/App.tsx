import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Providers from "@/redux/lib/Providers"; // ← Your Providers
import ProtectedRoute from "@/components/ProtectedRoute";

import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOtp from "./pages/VerifyOtp";
import UpdatePassword from "./pages/UpdatePassword";

import DashboardLayout from "./components/DashboardLayout";
import Overview from "./pages/Overview";
import DashboardUsers from "./pages/DashboardUsers";
import Topics from "./pages/Topics";
import ManageLessons from "./pages/ManageLessons";
import ManageQuiz from "./pages/ManageQuiz";
import Subscription from "./pages/Subscription";
import Earnings from "./pages/Earnings";
import Announcements from "./pages/Announcements";
import Profile from "./pages/settings/Profile";
import ChangePassword from "./pages/settings/ChangePassword";
import AboutUs from "./pages/settings/AboutUs";
import PrivacyPolicy from "./pages/settings/PrivacyPolicy";
import NotFound from "./pages/NotFound";
import { Toaster } from "sonner";

const queryClient = new QueryClient();

const App = () => {
  return (
    <Providers>
      {" "}
      {/* ← Redux + Persist Provider */}
      <QueryClientProvider client={queryClient}>
        <Toaster richColors position={"top-center"} />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/update-password" element={<UpdatePassword />} />

            {/* Protected Dashboard Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />  
              <Route path="overview" element={<Overview />} />
              <Route path="users" element={<DashboardUsers />} />
              <Route path="topics" element={<Topics />} />
              <Route path="lessons" element={<ManageLessons />} />
              <Route path="quizzes" element={<ManageQuiz />} />
              <Route path="subscription" element={<Subscription />} />
              <Route path="earnings" element={<Earnings />} />
              <Route path="announcements" element={<Announcements />} />

              <Route path="settings/profile" element={<Profile />} />
              <Route
                path="settings/change-password"
                element={<ChangePassword />}
              />
              <Route path="settings/about-us" element={<AboutUs />} />
              <Route
                path="settings/privacy-policy"
                element={<PrivacyPolicy />}
              />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </Providers>
  );
};

export default App;
