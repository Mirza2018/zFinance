"use client";

import { useState } from "react";
import { Plus, MoreVertical, Upload } from "lucide-react";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  useGetAllTopicsQuery,
  useAddTopicMutation,
  useUpdateTopicMutation,
  useDeleteTopicMutation,
} from "@/redux/api/adminApi"; // adjust path as needed
import { getImageUrl } from "@/redux/getBaseUrl";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TopicFromApi {
  _id: string;
  title: string;
  icon: string;
  totalLesson: number;
  createdAt: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    " / " +
    d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  );
};

const buildFormData = (title: string, iconFile: File | null): FormData => {
  const fd = new FormData();
  fd.append("data", JSON.stringify({ title }));
  if (iconFile) fd.append("icon", iconFile);
  return fd;
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function Topics() {
  // ── API hooks ──────────────────────────────────────────────────────────────
  const { data: topicsRes, isLoading } = useGetAllTopicsQuery({});
  const [addTopic, { isLoading: isAdding }] = useAddTopicMutation();
  const [updateTopic, { isLoading: isUpdating }] = useUpdateTopicMutation();
  const [deleteTopic] = useDeleteTopicMutation();

  const topics: TopicFromApi[] = topicsRes?.data ?? [];

  // ── UI state ───────────────────────────────────────────────────────────────
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTopic, setEditTopic] = useState<TopicFromApi | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [formTitle, setFormTitle] = useState("");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");

  // ── Helpers ────────────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormTitle("");
    setIconFile(null);
    setIconPreview("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setIconFile(file);
    setIconPreview(file ? URL.createObjectURL(file) : "");
  };

  const openAdd = () => {
    resetForm();
    setAddOpen(true);
  };

  const openEdit = (topic: TopicFromApi) => {
    setEditTopic(topic);
    setFormTitle(topic?.title);
    setIconFile(null);
    setIconPreview(getImageUrl(topic?.icon));
    setEditOpen(true);
  };

  // ── Submit handlers ────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!formTitle.trim()) return toast.error("Please enter a title");
    const fd = buildFormData(formTitle.trim(), iconFile);
    try {
      await addTopic(fd).unwrap();
      toast.success("Topic added successfully");
      setAddOpen(false);
    } catch {
      toast.error("Failed to add topic");
    }
  };

  const handleEdit = async () => {
    if (!editTopic) return;
    if (!formTitle.trim()) return toast.error("Please enter a title");
    const fd = buildFormData(formTitle.trim(), iconFile);
    try {
      await updateTopic({ id: editTopic?._id, data: fd }).unwrap();
      toast.success("Topic updated successfully");
      setEditOpen(false);
      setEditTopic(null);
    } catch {
      toast.error("Failed to update topic");
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteTopic(deleteId).unwrap();
      toast.success("Topic deleted");
    } catch {
      toast.error("Failed to delete topic");
    } finally {
      setDeleteOpen(false);
      setDeleteId(null);
    }
  };

  // ── Shared icon upload field ───────────────────────────────────────────────
  const renderIconUpload = (inputId: string) => (
    <div>
      <p className="font-semibold text-sm pb-2">Icon</p>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <label
        htmlFor={inputId}
        className="border-2 border-dashed border-primary/40 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors"
      >
        {iconPreview ? (
          <img
            src={iconPreview}
            alt="icon preview"
            className="w-14 h-14 object-contain rounded-lg"
          />
        ) : (
          <>
            <Upload size={28} className="text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Drop your icon here</p>
          </>
        )}
      </label>
      {iconPreview && (
        <p className="text-xs text-muted-foreground mt-1 text-center truncate">
          {iconFile?.name ?? "Current icon"}
        </p>
      )}
    </div>
  );

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Topics</h1>
        <Button onClick={openAdd} className="gap-2 rounded-full px-6">
          <Plus size={18} /> Add Topic
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Total Lessons</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-10 text-muted-foreground"
                >
                  Loading topics…
                </TableCell>
              </TableRow>
            ) : topics.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-10 text-muted-foreground"
                >
                  No topics found.
                </TableCell>
              </TableRow>
            ) : (
              topics?.map((topic) => (
                <TableRow key={topic?._id}>
                  <TableCell className="font-medium">{topic?.title}</TableCell>
                  <TableCell>
                    <img
                      src={getImageUrl(topic?.icon)}
                      alt={topic?.title}
                      className="w-9 h-9 object-contain rounded-lg bg-muted p-1"
                    />
                  </TableCell>
                  <TableCell>{topic?.totalLesson} lesson(s)</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(topic?.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical size={18} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(topic)}>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(topic?._id)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Add Topic Modal ── */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Topic</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label className="font-semibold">Title</Label>
              <Input
                placeholder="Enter Title"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
              />
            </div>
            {renderIconUpload("addIconUpload")}
            <Button
              onClick={handleAdd}
              disabled={isAdding}
              className="w-full rounded-full"
            >
              {isAdding ? "Adding…" : "Add"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Edit Topic Modal ── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Topic</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label className="font-semibold">Title</Label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
              />
            </div>
            {renderIconUpload("editIconUpload")}
            <Button
              onClick={handleEdit}
              disabled={isUpdating}
              className="w-full rounded-full"
            >
              {isUpdating ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
