"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useSelector, useDispatch } from "react-redux";

import {
  useUserGetProfileQuery,
  useUserUpdateProfileMutation,
} from "@/redux/api/authApi"; // adjust path
import { getImageUrl } from "@/redux/getBaseUrl";
import { setUserInfo } from "@/redux/slices/authSlice";

const Profile = () => {
  const dispatch = useDispatch();
  const userInfo = useSelector((state: any) => state.auth?.userInfo);

  // Fetch fresh profile (skip if we already have it from Redux)
  const { data: profileRes } = useUserGetProfileQuery({});
  const [updateProfile, { isLoading: isSaving }] =
    useUserUpdateProfileMutation();

  // Derive profile — prefer fresh API data, fall back to Redux cache
  const profile = profileRes?.data ?? userInfo;

  // ── Edit state ─────────────────────────────────────────────────────────────
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  // Populate form whenever profile loads
  useEffect(() => {
    if (profile) {
      setName(profile.fullName ?? "");
      setPhone(profile.phone ?? "");
      setCountryCode(profile.countryCode ?? "");
      setImagePreview(
        profile.profileImage ? getImageUrl(profile.profileImage) : "",
      );
    }
  }, [profile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    const fd = new FormData();
    const body: Record<string, string> = { fullName:name };
    if (phone) body.phone = phone;
    if (countryCode) body.countryCode = countryCode;
    fd.append("data", JSON.stringify(body));
    if (imageFile) fd.append("profileImage", imageFile);

    try {
      const res = await updateProfile(fd).unwrap();
      dispatch(setUserInfo(res.data));
      toast.success("Profile updated successfully");
      setEditing(false);
      setImageFile(null);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const avatarSrc = imagePreview || "/placeholder-avatar.png";

  // ── View mode ──────────────────────────────────────────────────────────────
  if (!editing) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-foreground">
            Personal Information
          </h1>
          <Button onClick={() => setEditing(true)}>Edit Profile</Button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Avatar card */}
          <div className="border border-border rounded-xl p-8 flex flex-col items-center gap-3 w-full md:w-64">
            <div className="w-28 h-28 rounded-full bg-muted overflow-hidden">
              <img
                src={avatarSrc}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm text-muted-foreground">Profile</p>
            <p className="text-lg font-bold text-foreground">
              {profile?.fullName ?? "—"}
            </p>
          </div>

          {/* Info fields */}
          <div className="flex-1 space-y-5">
            <div>
              <p className="font-semibold text-foreground mb-2">Name</p>
              <Input
                value={profile?.fullName ?? ""}
                readOnly
                className="bg-muted/30"
              />
            </div>
            <div>
              <p className="font-semibold text-foreground mb-2">Email</p>
              <Input
                value={profile?.email ?? ""}
                readOnly
                className="bg-muted/30"
              />
            </div>
            <div>
              <p className="font-semibold text-foreground mb-2">Phone Number</p>
              <div className="flex gap-3">
                <div className="flex items-center gap-2 border border-border rounded-md px-3 py-2 bg-muted/30 min-w-[100px]">
                  <span className="text-sm">{profile?.countryCode || "—"}</span>
                </div>
                <Input
                  value={profile?.phone ?? ""}
                  readOnly
                  className="bg-muted/30 flex-1"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Edit mode ──────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setEditing(false)}
          className="hover:bg-muted rounded-lg p-1 transition-colors"
        >
          <ArrowLeft size={24} className="text-foreground" />
        </button>
        <h1 className="text-2xl font-bold text-foreground">Edit Information</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Avatar with upload */}
        <div className="border border-border rounded-xl p-8 flex flex-col items-center gap-3 w-full md:w-64">
          <div className="relative w-28 h-28">
            <div className="w-28 h-28 rounded-full bg-muted overflow-hidden">
              <img
                src={avatarSrc}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors">
              <Camera size={16} className="text-primary-foreground" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>
          <p className="text-sm text-muted-foreground">Profile</p>
          <p className="text-lg font-bold text-foreground">
            {name || profile?.name}
          </p>
        </div>

        {/* Editable fields */}
        <div className="flex-1 space-y-5">
          <div>
            <p className="font-semibold text-foreground mb-2">Name</p>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <p className="font-semibold text-foreground mb-2">Email</p>
            <Input
              value={profile?.email ?? ""}
              readOnly
              className="bg-muted/30"
            />
          </div>
          <div>
            <p className="font-semibold text-foreground mb-2">Phone Number</p>
            <div className="flex gap-3">
              <div className="flex items-center gap-2 border border-border rounded-md px-3 py-2 min-w-[100px]">
                <Input
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  placeholder="+1"
                  className="border-0 p-0 h-auto w-16 focus-visible:ring-0 shadow-none"
                />
              </div>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="flex-1"
              />
            </div>
          </div>
          <Button
            className="w-full max-w-xs rounded-full"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
