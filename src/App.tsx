import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/update-password" element={<UpdatePassword />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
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
            <Route path="settings/change-password" element={<ChangePassword />} />
            <Route path="settings/about-us" element={<AboutUs />} />
            <Route path="settings/privacy-policy" element={<PrivacyPolicy />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
