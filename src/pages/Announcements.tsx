"use client";

import { useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { toast } from "sonner";
import {
  useGetAllAnnouncementsQuery,
  useAddAnnouncementMutation,
  useDeleteAnnouncementMutation,
} from "@/redux/api/adminApi"; // adjust path as needed
import { getImageUrl } from "@/redux/getBaseUrl";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AnnouncementFromApi {
  _id: string;
  icon: string;
  title: string;
  description: string;
  createdAt: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

const Announcements = () => {
  // ── API hooks ──────────────────────────────────────────────────────────────
  const { data: announcementsRes, isLoading } = useGetAllAnnouncementsQuery({});
  const [addAnnouncement, { isLoading: isAdding }] =
    useAddAnnouncementMutation();
  const [deleteAnnouncement] = useDeleteAnnouncementMutation();

  const announcements: AnnouncementFromApi[] = announcementsRes?.data ?? [];

  // ── Form state ─────────────────────────────────────────────────────────────
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");

  // ── Delete state ───────────────────────────────────────────────────────────
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setIconFile(file);
    setIconPreview(file ? URL.createObjectURL(file) : "");
  };

  const handlePublish = async () => {
    if (!title.trim()) return toast.error("Please enter a title");
    if (!description.trim()) return toast.error("Please enter a description");

    const fd = new FormData();
    fd.append(
      "data",
      JSON.stringify({ title: title.trim(), description: description.trim() }),
    );
    if (iconFile) fd.append("icon", iconFile);

    try {
      await addAnnouncement(fd).unwrap();
      toast.success("Announcement published");
      setTitle("");
      setDescription("");
      setIconFile(null);
      setIconPreview("");
    } catch {
      toast.error("Failed to publish announcement");
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAnnouncement(deleteId).unwrap();
      toast.success("Announcement deleted");
    } catch {
      toast.error("Failed to delete announcement");
    } finally {
      setDeleteOpen(false);
      setDeleteId(null);
    }
  };

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Announcements</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── Form ── */}
        <div className="space-y-6">
          {/* Icon upload */}
          <div>
            <input
              id="announcementIcon"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <label
              htmlFor="announcementIcon"
              className="border-2 border-dashed border-primary/40 rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary/60 transition-colors"
            >
              {iconPreview ? (
                <img
                  src={iconPreview}
                  alt="icon preview"
                  className="w-16 h-16 object-contain rounded-lg"
                />
              ) : (
                <>
                  <Upload size={32} className="text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Drop your Icon here
                  </p>
                </>
              )}
            </label>
            {iconFile && (
              <p className="text-xs text-muted-foreground mt-1 text-center truncate">
                {iconFile?.name}
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <p className="font-semibold text-sm mb-2">Tip Title</p>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter Title"
              className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
            />
          </div>

          {/* Description */}
          <div>
            <p className="font-semibold text-sm mb-2">Description</p>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Lorem ipsum dolor sit amet consectetur..."
              className="min-h-[120px] resize-y"
            />
          </div>

          <Button
            className="w-full max-w-xs rounded-full"
            onClick={handlePublish}
            disabled={isAdding}
          >
            {isAdding ? "Publishing…" : "Publish"}
          </Button>
        </div>

        {/* ── List ── */}
        <div className="space-y-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading announcements…
            </p>
          ) : announcements.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No announcements yet.
            </p>
          ) : (
            announcements.map((a) => (
              <div
                key={a?._id}
                className="bg-card border border-border rounded-xl p-4 flex items-start gap-3"
              >
                {/* Icon */}
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 overflow-hidden">
                  {a?.icon ? (
                    <img
                      src={getImageUrl(a?.icon)}
                      alt={a?.title}
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    <span className="text-lg">📋</span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground">
                    {a?.title}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                    {a?.description}
                  </p>
                </div>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(a?._id)}
                  className="text-destructive hover:text-destructive/80 shrink-0"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default Announcements;
