"use client";

import { useState } from "react";
import {
  Plus,
  MoreVertical,
  Upload,
  PlusCircle,
  Trash2,
  ChevronDown,
  Filter,
} from "lucide-react";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "sonner"; // or your preferred toast lib
import {
  useGetAllTopicsQuery,
  useGetAllLessonsQuery,
  useAddLessonsMutation,
  useUpdateLessonsMutation,
  useDeleteLessonsMutation,
} from "@/redux/api/adminApi"; // adjust import path as needed
import { getImageUrl } from "@/redux/getBaseUrl";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ align: [] }],
    [
      { list: "ordered" },
      { list: "bullet" },
      { indent: "-1" },
      { indent: "+1" },
    ],
    ["link", "video"],
    ["code-block", "clean"],
  ],
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface Topic {
  _id: string;
  title: string;
  icon: string;
  totalLesson: number;
}

interface LessonFromApi {
  _id: string;
  orderNumber: number;
  topicId: Topic;
  plan: "free" | "premium" | "deluxe";
  title: string;
  sections: string[];
  faqs: { title: string; description: string }[];
  videoTitle?: string;
  videoDescription?: string;
  video?: string;
  createdAt: string;
}

interface FAQ {
  id: number;
  title: string;
  description: string;
}

interface Section {
  id: number;
  content: string; // rich text string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const emptyFaq = (id: number): FAQ => ({ id, title: "", description: "" });
const emptySection = (id: number): Section => ({ id, content: "" });

const capitalize = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

const planBadgeVariant = (plan: string) => {
  if (plan === "free") return "secondary";
  if (plan === "premium") return "default";
  return "outline"; // deluxe
};

// Build FormData the way the API expects:
// - field "data" = JSON string of the payload
// - field "video" = File (only for premium/deluxe)
const buildFormData = (
  payload: Record<string, unknown>,
  videoFile: File | null,
): FormData => {
  const fd = new FormData();
  fd.append("data", JSON.stringify(payload));
  if (videoFile) fd.append("video", videoFile);
  return fd;
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function ManageLessons() {
  const [topicFilter, setTopicFilter] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  // ── API hooks ──────────────────────────────────────────────────────────────
  const { data: topicsRes, isLoading: topicsLoading } = useGetAllTopicsQuery(
    {},
  );

  function cleanQueryParams(obj: Record<string, any>): Record<string, any> {
    return Object.fromEntries(
      Object.entries(obj).filter(([, value]) => value != null && value !== ""),
    );
  }

  const params = {
    // page: currentPage,
    // limit: rowsPerPage,
    // ...(searchQuery && { searchTerm: searchQuery }),
    // ...(selectedStatus !== "all" && { status: selectedStatus }),
    ...(topicFilter !== "all" && { topicId: topicFilter }),
  };
  const { data: lessonsRes, isLoading: lessonsLoading } = useGetAllLessonsQuery(
    cleanQueryParams(params),
  );
  const [addLessons, { isLoading: isAdding }] = useAddLessonsMutation();
  const [updateLessons, { isLoading: isUpdating }] = useUpdateLessonsMutation();
  const [deleteLessons, { isLoading: isDeleting }] = useDeleteLessonsMutation();

  const topics: Topic[] = topicsRes?.data ?? [];
  const lessons: LessonFromApi[] = lessonsRes?.data ?? [];

  // ── UI state ───────────────────────────────────────────────────────────────

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<LessonFromApi | null>(
    null,
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewScreenIdx] = useState(0); // for the view drawer screen selector (future)

  // ── Form state ─────────────────────────────────────────────────────────────
  const [formTopicId, setFormTopicId] = useState<string>("");
  const [formPlan, setFormPlan] = useState<"free" | "premium" | "deluxe">(
    "free",
  );
  const [formTitle, setFormTitle] = useState("");
  const [sections, setSections] = useState<Section[]>([emptySection(1)]);
  const [faqs, setFaqs] = useState<FAQ[]>([emptyFaq(1)]);
  const [showExtraFaqs, setShowExtraFaqs] = useState(false);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoFileName, setVideoFileName] = useState("");

  const isPremiumOrDeluxe = formPlan === "premium" || formPlan === "deluxe";

  // ── Filtered lessons ───────────────────────────────────────────────────────
  const filtered = topicFilter
    ? lessons.filter((l) => l.topicId._id === topicFilter)
    : lessons;

  // ── Form helpers ───────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormTopicId(topics[0]?._id ?? "");
    setFormPlan("free");
    setFormTitle("");
    setSections([emptySection(1)]);
    setFaqs([emptyFaq(1)]);
    setShowExtraFaqs(false);
    setVideoTitle("");
    setVideoDescription("");
    setVideoFile(null);
    setVideoFileName("");
  };

  const openAdd = () => {
    resetForm();
    setAddOpen(true);
  };

  const openEdit = (lesson: LessonFromApi) => {
    setSelectedLesson(lesson);
    setFormTopicId(lesson.topicId._id);
    setFormPlan(lesson.plan);
    setFormTitle(lesson.title);
    setSections(
      lesson?.sections.length > 0
        ? lesson?.sections.map((s, i) => ({ id: i + 1, content: s }))
        : [emptySection(1)],
    );
    setFaqs(
      lesson?.faqs.length > 0
        ? lesson?.faqs.map((f, i) => ({
            id: i + 1,
            title: f.title,
            description: f.description,
          }))
        : [emptyFaq(1)],
    );
    setShowExtraFaqs(lesson?.faqs.length > 1);
    setVideoTitle(lesson?.videoTitle ?? "");
    setVideoDescription(lesson?.videoDescription ?? "");
    setVideoFile(null);
    setVideoFileName("");
    setEditOpen(true);
  };

  const openView = (lesson: LessonFromApi) => {
    setSelectedLesson(lesson);
    setViewOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteLessons(deleteId).unwrap();
      toast.success("Lesson deleted successfully");
    } catch {
      toast.error("Failed to delete lesson");
    } finally {
      setDeleteOpen(false);
      setDeleteId(null);
    }
  };

  // ── Build payload ──────────────────────────────────────────────────────────
  const buildPayload = () => {
    const base: Record<string, unknown> = {
      topicId: formTopicId,
      plan: formPlan,
      title: formTitle,
      sections: sections.map((s) => s.content).filter(Boolean),
      faqs: faqs
        .filter((f) => f.title || f.description)
        .map(({ title, description }) => ({ title, description })),
    };
    if (isPremiumOrDeluxe) {
      base.videoTitle = videoTitle;
      base.videoDescription = videoDescription;
    }
    return base;
  };

  // ── Submit handlers ────────────────────────────────────────────────────────
  const handlePublish = async () => {
    if (!formTopicId) return toast.error("Please select a topic");
    if (!formTitle.trim()) return toast.error("Please enter a lesson title");

    const fd = buildFormData(
      buildPayload(),
      isPremiumOrDeluxe ? videoFile : null,
    );
    try {
      await addLessons(fd).unwrap();
      toast.success("Lesson published successfully");
      setAddOpen(false);
    } catch {
      toast.error("Failed to publish lesson");
    }
  };

  const handleSaveEdit = async () => {
    if (!selectedLesson) return;
    if (!formTopicId) return toast.error("Please select a topic");
    if (!formTitle.trim()) return toast.error("Please enter a lesson title");

    const fd = buildFormData(
      buildPayload(),
      isPremiumOrDeluxe ? videoFile : null,
    );
    try {
      await updateLessons({ id: selectedLesson._id, data: fd }).unwrap();
      toast.success("Lesson updated successfully");
      setEditOpen(false);
    } catch {
      toast.error("Failed to update lesson");
    }
  };

  // ── Section helpers ────────────────────────────────────────────────────────
  const updateSection = (idx: number, content: string) =>
    setSections((prev) =>
      prev[idx]?.content === content
        ? prev
        : prev.map((s, i) => (i === idx ? { ...s, content } : s)),
    );

  const addSection = () =>
    setSections([...sections, emptySection(sections.length + 1)]);

  const removeSection = (idx: number) =>
    setSections(sections.filter((_, i) => i !== idx));

  // ── FAQ helpers ────────────────────────────────────────────────────────────
  const updateFaq = (
    idx: number,
    field: keyof Omit<FAQ, "id">,
    value: string,
  ) =>
    setFaqs((prev) =>
      prev[idx]?.[field] === value
        ? prev
        : prev.map((f, i) => (i === idx ? { ...f, [field]: value } : f)),
    );

  const addFaq = () => setFaqs([...faqs, emptyFaq(faqs.length + 1)]);

  const removeFaq = (idx: number) => setFaqs(faqs.filter((_, i) => i !== idx));

  // ── File handler ───────────────────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setVideoFile(file);
    setVideoFileName(file?.name ?? "");
  };

  // ── Shared drawer form ─────────────────────────────────────────────────────
  const renderDrawerForm = (isEdit: boolean) => (
    <div className="flex flex-col gap-6">
      {/* ── Header: Topic + Plan selectors ── */}
      <div className="flex items-center justify-between">
        <p className="font-semibold text-foreground">Lesson Form</p>
        <div className="flex items-center gap-3">
          {/* Topic selector */}
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-1 text-sm font-medium text-foreground">
                {topics?.find((t) =>t?._id === formTopicId)?.title ??
                  "Select Topic"}
                <ChevronDown size={14} />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-2" align="end">
              {topicsLoading ? (
                <p className="text-xs px-3 py-2 text-muted-foreground">
                  Loading…
                </p>
              ) : (
                topics?.map((t) => (
                  <button
                    key={t?._id}
                    onClick={() => setFormTopicId(t?._id)}
                    className={`block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-muted whitespace-nowrap ${
                      formTopicId ===t?._id ? "bg-muted font-medium" : ""
                    }`}
                  >
                    {t?.title}
                  </button>
                ))
              )}
            </PopoverContent>
          </Popover>

          {/* Plan selector */}
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-1 text-sm font-medium text-foreground capitalize">
                {formPlan} <ChevronDown size={14} />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-32 p-2" align="end">
              {(["free", "premium", "deluxe"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setFormPlan(p)}
                  className={`block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-muted capitalize ${
                    formPlan === p ? "bg-muted font-medium" : ""
                  }`}
                >
                  {p}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* ── Lesson Title ── */}
      <div>
        <Label className="font-semibold text-sm">Lesson Title</Label>
        <Input
          placeholder="Enter Title"
          value={formTitle}
          onChange={(e) => setFormTitle(e.target.value)}
          className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
        />
      </div>

      {/* ── Sections ── */}
      {sections.map((section, idx) => (
        <div key={section.id}>
          <div className="flex items-center justify-between mb-2">
            <Label className="font-semibold text-sm">Section {idx + 1}</Label>
            {sections.length > 1 && (
              <button
                onClick={() => removeSection(idx)}
                className="text-destructive hover:text-destructive/80"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
          <ReactQuill
            theme="snow"
            value={section.content}
            onChange={(val) => updateSection(idx, val)}
            modules={quillModules}
            className="[&_.ql-container]:min-h-[150px] [&_.ql-editor]:min-h-[150px]"
            placeholder="Enter section content…"
          />
        </div>
      ))}

      {/* Add more sections (only for Add mode) */}
      {!isEdit && (
        <button
          onClick={addSection}
          className="flex items-center justify-center gap-2 text-sm text-foreground py-2 hover:text-primary transition-colors"
        >
          <PlusCircle size={16} /> Add Section
        </button>
      )}

      {/* ── FAQs ── */}
      <div>
        <Label className="font-semibold text-sm">FAQ</Label>

        {/* First FAQ is always visible */}
        <div className="mt-2 space-y-2">
          <Input
            placeholder="FAQ Question"
            value={faqs[0]?.title ?? ""}
            onChange={(e) => updateFaq(0, "title", e.target.value)}
            className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none text-sm"
          />
          <Textarea
            placeholder="FAQ Answer"
            value={faqs[0]?.description ?? ""}
            onChange={(e) => updateFaq(0, "description", e.target.value)}
            className="border border-border rounded-lg min-h-[80px] resize-y text-sm"
          />
        </div>

        {/* "Click to add more" checkbox */}
        <div className="flex items-center gap-2 mt-3 mb-2">
          <Checkbox
            checked={showExtraFaqs}
            onCheckedChange={(v) => setShowExtraFaqs(!!v)}
            className="data-[state=checked]:bg-primary"
          />
          <span className="text-sm">Click to add more FAQs</span>
        </div>

        {/* Additional FAQs */}
        {showExtraFaqs && (
          <div className="space-y-4">
            {faqs.slice(1).map((faq, qi) => {
              const actualIdx = qi + 1;
              return (
                <div
                  key={faq?.id}
                  className="border-l-2 border-primary/20 pl-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Label className="font-semibold text-sm">
                      FAQ {actualIdx + 1}
                    </Label>
                    <button
                      onClick={() => removeFaq(actualIdx)}
                      className="text-destructive hover:text-destructive/80"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <Input
                    placeholder="FAQ Question"
                    value={faq?.title}
                    onChange={(e) =>
                      updateFaq(actualIdx, "title", e.target.value)
                    }
                    className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none text-sm"
                  />
                  <Textarea
                    placeholder="FAQ Answer"
                    value={faq?.description}
                    onChange={(e) =>
                      updateFaq(actualIdx, "description", e.target.value)
                    }
                    className="border border-border rounded-lg min-h-[80px] resize-y text-sm"
                  />
                </div>
              );
            })}
            <button
              onClick={addFaq}
              className="flex items-center justify-center gap-2 text-sm text-foreground py-2 hover:text-primary transition-colors w-full"
            >
              <PlusCircle size={16} /> Add More FAQ
            </button>
          </div>
        )}
      </div>

      {/* ── Video section (Premium / Deluxe only) ── */}
      {isPremiumOrDeluxe && (
        <div className="space-y-4">
          <div>
            <Label className="font-semibold text-sm">Video Title</Label>
            <Input
              placeholder="Enter Video Title"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
            />
          </div>
          <div>
            <Label className="font-semibold text-sm">Video Description</Label>
            <Textarea
              value={videoDescription}
              onChange={(e) => setVideoDescription(e.target.value)}
              className="mt-1 border border-border rounded-lg min-h-[100px] resize-y"
              placeholder="Enter video description…"
            />
          </div>

          {/* File upload */}
          <div>
            <input
              id="videoFileUpload"
              type="file"
              accept="video/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <label
              htmlFor="videoFileUpload"
              className="border-2 border-dashed border-primary/40 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <Upload size={28} className="text-muted-foreground" />
              {videoFileName ? (
                <p className="text-sm text-primary font-medium truncate max-w-full px-2">
                  {videoFileName}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground text-center">
                  Browse and choose the video file you want to upload
                </p>
              )}
            </label>
          </div>
        </div>
      )}

      {/* ── Action buttons ── */}
      <div className="flex gap-3 pt-2">
        {isEdit ? (
          <Button
            onClick={handleSaveEdit}
            disabled={isUpdating}
            className="flex-1 rounded-full"
          >
            {isUpdating ? "Saving…" : "Save Changes"}
          </Button>
        ) : (
          <Button
            onClick={handlePublish}
            disabled={isAdding}
            className="flex-1 rounded-full"
          >
            {isAdding ? "Publishing…" : "Publish"}
          </Button>
        )}
      </div>
    </div>
  );

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">Manage Lessons</h1>

          {/* Topic filter */}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                onClick={() => setOpen(true)}
                className="p-1.5 hover:bg-muted rounded-lg transition-colors"
              >
                <Filter size={18} className="text-muted-foreground" />
              </button>
            </PopoverTrigger>

            <PopoverContent className="w-56 p-2" align="start">
              <button
                onClick={() => {
                  setTopicFilter(null);
                  setOpen(false); // 👈 close popover
                }}
                className={`w-full text-left px-3 py-1.5 rounded text-sm ${
                  !topicFilter ? "bg-muted font-medium" : "hover:bg-muted"
                }`}
              >
                All Topics
              </button>

              {topics?.map((t) => (
                <button
                  key={t?._id}
                  onClick={() => {
                    setTopicFilter(t?._id);
                    setOpen(false); // 👈 close popover
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded text-sm truncate ${
                    topicFilter ===t?._id
                      ? "bg-muted font-medium"
                      : "hover:bg-muted"
                  }`}
                >
                  {t?.title}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>

        <Button onClick={openAdd} className="gap-2 rounded-full px-6">
          <Plus size={18} /> Add Lesson
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Topics</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Sections</TableHead>
              <TableHead>Lesson Details</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lessonsLoading ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-10 text-muted-foreground"
                >
                  Loading lessons…
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-10 text-muted-foreground"
                >
                  No lessons found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((lesson) => (
                <TableRow key={lesson?._id}>
                  <TableCell className="text-muted-foreground">
                    #{lesson?.orderNumber}
                  </TableCell>
                  <TableCell className="font-medium">
                    {lesson?.topicId.title}
                  </TableCell>
                  <TableCell>
                    <Badge variant={planBadgeVariant(lesson?.plan)}>
                      {capitalize(lesson?.plan)}
                    </Badge>
                  </TableCell>
                  <TableCell>{lesson?.title}</TableCell>
                  <TableCell>{lesson?.sections?.length} Section(s)</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      className="rounded-full px-5 text-xs"
                      onClick={() => openView(lesson)}
                    >
                      View
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical size={18} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(lesson)}>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(lesson?._id)}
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

      {/* ── Add Lesson Drawer ── */}
      <Sheet open={addOpen} onOpenChange={setAddOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl p-6 overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Add Lesson</SheetTitle>
          </SheetHeader>
          {renderDrawerForm(false)}
        </SheetContent>
      </Sheet>

      {/* ── Edit Lesson Drawer ── */}
      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl p-6 overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Edit Lesson</SheetTitle>
          </SheetHeader>
          {renderDrawerForm(true)}
        </SheetContent>
      </Sheet>

      {/* ── View Lesson Drawer ── */}
      <Sheet open={viewOpen} onOpenChange={setViewOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl p-6 overflow-y-auto"
        >
          {selectedLesson && (
            <>
              <SheetHeader className="mb-4">
                <div className="flex items-center justify-between">
                  <SheetTitle>Lesson Details</SheetTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {selectedLesson.topicId.title}
                    </span>
                    <Badge variant={planBadgeVariant(selectedLesson.plan)}>
                      {capitalize(selectedLesson.plan)}
                    </Badge>
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-6">
                {/* Title */}
                <h3 className="text-lg font-semibold">
                  {selectedLesson.orderNumber}. {selectedLesson.title}
                </h3>

                {/* Sections */}
                {selectedLesson.sections.map((section, i) => (
                  <div key={i}>
                    <div
                      className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: section }}
                    />
                  </div>
                ))}

                {/* FAQs */}
                {selectedLesson.faqs.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm">FAQs</h4>
                    {selectedLesson.faqs.map((faq, i) => (
                      <div
                        key={i}
                        className="border border-border rounded-lg p-3"
                      >
                        <p className="text-sm font-medium">{faq?.title}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {faq?.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Video (Premium / Deluxe) */}
                {selectedLesson.video && (
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">
                      {selectedLesson.videoTitle}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedLesson.videoDescription}
                    </p>
                    <video
                      controls
                      className="w-full rounded-xl"
                      src={getImageUrl(selectedLesson?.video)}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* ── Delete Confirm ── */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
