"use client";

import { useState } from "react";
import {
  Plus,
  Filter,
  MoreVertical,
  ChevronDown,
  Trash2,
  PlusCircle,
} from "lucide-react";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { toast } from "sonner";
import {
  useGetAllQuizzesQuery,
  useAddQuizzeMutation,
  useUpdateQuizzeMutation,
  useDeleteQuizzeMutation,
  useGetAllTopicsQuery,
} from "@/redux/api/adminApi"; // adjust path as needed
import { useGetAllLessonsQuery } from "@/redux/api/adminApi";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Topic {
  _id: string;
  title: string;
  icon: string;
  totalLesson: number;
}
interface LessonRef {
  _id: string;
  title: string;
  plan: string;
  topicId: string;
}

interface QuizOption {
  key: string;
  text: string;
}

interface QuizQuestion {
  order?: number;
  question: string;
  options: QuizOption[];
  correctAnswer: string;
  rightFeedback: string;
  wrongFeedback: string;
  explanation: string;
}

interface QuizFromApi {
  _id: string;
  lessonId: LessonRef;
  title: string;
  order: number;
  isFree: boolean;
  passingScore: number;
  questions: QuizQuestion[];
  createdAt: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const OPTION_KEYS = ["A", "B", "C", "D"];

const emptyQuestion = (): QuizQuestion => ({
  question: "",
  options: OPTION_KEYS.map((key) => ({ key, text: "" })),
  correctAnswer: "",
  rightFeedback: "",
  wrongFeedback: "",
  explanation: "",
});

const capitalize = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

// ─── Component ────────────────────────────────────────────────────────────────

type DrawerMode = "view" | "add" | "edit" | null;

const ManageQuiz = () => {
  // ── API hooks ──────────────────────────────────────────────────────────────
  const [topicFilter, setTopicFilter] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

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

  const { data: quizzesRes, isLoading: quizzesLoading } = useGetAllQuizzesQuery(
    cleanQueryParams(params),
  );
  const { data: lessonsRes, isLoading: lessonsLoading } = useGetAllLessonsQuery(
    {},
  );

  const { data: topicsRes, isLoading: topicsLoading } = useGetAllTopicsQuery(
    {},
  );
  const [addQuizze, { isLoading: isAdding }] = useAddQuizzeMutation();
  const [updateQuizze, { isLoading: isUpdating }] = useUpdateQuizzeMutation();
  const [deleteQuizze, { isLoading: isDeleting }] = useDeleteQuizzeMutation();
  const topics: Topic[] = topicsRes?.data ?? [];
  const quizzes: QuizFromApi[] = quizzesRes?.data ?? [];
  const lessons: LessonRef[] = (lessonsRes?.data ?? []).map((l: any) => ({
    _id: l._id,
    title: l.title,
    plan: l.plan,
    topicId: l.topicId?._id ?? l.topicId,
  }));

  // ── UI state ───────────────────────────────────────────────────────────────

  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<QuizFromApi | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [formLessonId, setFormLessonId] = useState<string>("");
  const [formTitle, setFormTitle] = useState("");
  const [formQuestions, setFormQuestions] = useState<QuizQuestion[]>([
    emptyQuestion(),
  ]);

  // ── Derived ────────────────────────────────────────────────────────────────

  const selectedLesson = lessons.find((l) => l._id === formLessonId);

  // ── Form helpers ───────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormLessonId(lessons[0]?._id ?? "");
    setFormTitle("");
    setFormQuestions([emptyQuestion()]);
  };

  const openAdd = () => {
    resetForm();
    setDrawerMode("add");
  };

  const openView = (q: QuizFromApi) => {
    setSelectedQuiz(q);
    setDrawerMode("view");
  };

  const openEdit = (q: QuizFromApi) => {
    setSelectedQuiz(q);
    setFormLessonId(q.lessonId._id);
    setFormTitle(q.title);
    setFormQuestions(
      q.questions.map((qq) => ({
        question: qq.question,
        options: OPTION_KEYS.map((key) => ({
          key,
          text: qq.options.find((o) => o.key === key)?.text ?? "",
        })),
        correctAnswer: qq.correctAnswer,
        rightFeedback: qq.rightFeedback,
        wrongFeedback: qq.wrongFeedback,
        explanation: qq.explanation,
      })),
    );
    setDrawerMode("edit");
  };

  // ── Question helpers ───────────────────────────────────────────────────────
  const updateQuestion = (
    qIdx: number,
    field: keyof Omit<QuizQuestion, "options" | "order">,
    value: string,
  ) =>
    setFormQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, [field]: value } : q)),
    );

  const updateOption = (qIdx: number, optIdx: number, text: string) =>
    setFormQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? {
              ...q,
              options: q.options.map((o, oi) =>
                oi === optIdx ? { ...o, text } : o,
              ),
            }
          : q,
      ),
    );

  const addQuestion = () =>
    setFormQuestions((prev) => [...prev, emptyQuestion()]);

  const removeQuestion = (qIdx: number) =>
    setFormQuestions((prev) => prev.filter((_, i) => i !== qIdx));

  // ── Build payload ──────────────────────────────────────────────────────────
  const buildPayload = () => ({
    lessonId: formLessonId,
    title: formTitle,
    questions: formQuestions.map((q, i) => ({
      order: i + 1,
      question: q.question,
      options: q.options.filter((o) => o.text.trim()),
      correctAnswer: q.correctAnswer,
      rightFeedback: q.rightFeedback,
      wrongFeedback: q.wrongFeedback,
      explanation: q.explanation,
    })),
  });

  // ── Submit handlers ────────────────────────────────────────────────────────
  const handlePublish = async () => {
    if (!formLessonId) return toast.error("Please select a lesson");
    if (!formTitle.trim()) return toast.error("Please enter a quiz title");
    try {
      await addQuizze(buildPayload()).unwrap();
      toast.success("Quiz published successfully");
      setDrawerMode(null);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to publish quiz");
    }
  };

  const handleSave = async () => {
    if (!selectedQuiz) return;
    try {
      await updateQuizze({
        id: selectedQuiz._id,
        data: buildPayload(),
      }).unwrap();
      toast.success("Quiz updated successfully");
      setDrawerMode(null);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to update quiz");
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteQuizze(deleteId).unwrap();
      toast.success("Quiz deleted");
    } catch (error) {
      toast.error(error?.data?.message || "Failed to delete quiz");
    } finally {
      setDeleteOpen(false);
      setDeleteId(null);
    }
  };

  // ── Shared form ────────────────────────────────────────────────────────────
  const renderForm = (isEdit: boolean) => (
    <div className="mt-6 space-y-6">
      {/* Lesson selector */}
      <div>
        <Label className="font-semibold text-sm">Linked Lesson</Label>
        <Popover>
          <PopoverTrigger asChild>
            <button className="mt-1 w-full flex items-center justify-between border-b border-border pb-2 text-sm">
              {selectedLesson ? (
                <span>
                  {selectedLesson.title}{" "}
                  <span className="text-muted-foreground capitalize">
                    ({selectedLesson.plan})
                  </span>
                </span>
              ) : (
                <span className="text-muted-foreground">
                  {lessonsLoading ? "Loading…" : "Select a lesson"}
                </span>
              )}
              <ChevronDown size={14} />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-2" align="start">
            {lessons.map((l) => (
              <button
                key={l._id}
                onClick={() => setFormLessonId(l._id)}
                className={`w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted ${
                  formLessonId === l._id ? "bg-muted font-medium" : ""
                }`}
              >
                {l.title}{" "}
                <span className="text-muted-foreground capitalize">
                  · {l.plan}
                </span>
              </button>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      {/* Quiz Title */}
      <div>
        <Label className="font-semibold text-sm">Quiz Title</Label>
        <Input
          value={formTitle}
          onChange={(e) => setFormTitle(e.target.value)}
          placeholder="Enter quiz title"
          className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
        />
      </div>

      {/* Questions */}
      {formQuestions.map((q, qIdx) => (
        <div
          key={qIdx}
          className="space-y-4 border border-border rounded-xl p-4"
        >
          {/* Question header */}
          <div className="flex items-center justify-between">
            <p className="font-semibold text-sm">Question {qIdx + 1}</p>
            {formQuestions.length > 1 && (
              <button
                onClick={() => removeQuestion(qIdx)}
                className="text-destructive hover:text-destructive/80"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>

          {/* Question text */}
          <div>
            <Label className="text-xs text-muted-foreground">Question</Label>
            <Input
              value={q.question}
              onChange={(e) => updateQuestion(qIdx, "question", e.target.value)}
              placeholder="Enter question"
              className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none text-sm"
            />
          </div>

          {/* Options */}
          <div>
            <Label className="text-xs text-muted-foreground">Options</Label>
            <div className="mt-1 space-y-1">
              {q.options.map((opt, optIdx) => (
                <div
                  key={opt.key}
                  className="flex items-center gap-2 border-b border-border py-1.5"
                >
                  <span className="text-sm font-medium text-muted-foreground w-5">
                    {opt.key}.
                  </span>
                  <Input
                    value={opt.text}
                    onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                    placeholder={`Option ${opt.key}`}
                    className="border-0 rounded-none px-0 focus-visible:ring-0 shadow-none h-7 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Correct Answer */}
          <div>
            <Label className="text-xs text-muted-foreground">
              Correct Answer (key, e.g. A)
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <button className="mt-1 w-full flex items-center justify-between border-b border-border pb-1.5 text-sm">
                  {q.correctAnswer ? (
                    <span className="font-medium">
                      {q.correctAnswer}.{" "}
                      {q.options.find((o) => o.key === q.correctAnswer)?.text}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      Select correct answer
                    </span>
                  )}
                  <ChevronDown size={13} />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-2" align="start">
                {q.options
                  .filter((o) => o.text.trim())
                  .map((o) => (
                    <button
                      key={o.key}
                      onClick={() =>
                        updateQuestion(qIdx, "correctAnswer", o.key)
                      }
                      className={`w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted ${
                        q.correctAnswer === o.key ? "bg-muted font-medium" : ""
                      }`}
                    >
                      {o.key}. {o.text}
                    </button>
                  ))}
              </PopoverContent>
            </Popover>
          </div>

          {/* Right Feedback */}
          <div>
            <Label className="text-xs text-muted-foreground">
              Why this answer?
            </Label>
            <Textarea
              value={q.rightFeedback}
              onChange={(e) =>
                updateQuestion(qIdx, "rightFeedback", e.target.value)
              }
              placeholder="Message shown when answer is correct…"
              className="mt-1 border border-border rounded-lg min-h-[72px] resize-y text-sm"
            />
          </div>

          {/* Wrong Feedback */}
          <div>
            <Label className="text-xs text-muted-foreground">
              Why this wrong answer?
            </Label>
            <Textarea
              value={q.wrongFeedback}
              onChange={(e) =>
                updateQuestion(qIdx, "wrongFeedback", e.target.value)
              }
              placeholder="Message shown when answer is incorrect…"
              className="mt-1 border border-border rounded-lg min-h-[72px] resize-y text-sm"
            />
          </div>

          {/* Explanation */}
          {/* <div>
            <Label className="text-xs text-muted-foreground">Explanation</Label>
            <Textarea
              value={q.explanation}
              onChange={(e) =>
                updateQuestion(qIdx, "explanation", e.target.value)
              }
              placeholder="Explain the correct answer…"
              className="mt-1 border border-border rounded-lg min-h-[80px] resize-y text-sm"
            />
          </div> */}
        </div>
      ))}

      {/* Add question button */}
      {!isEdit && (
        <button
          onClick={addQuestion}
          className="flex items-center justify-center gap-2 text-sm text-foreground py-2 hover:text-primary transition-colors w-full"
        >
          <PlusCircle size={16} /> Add Another Question
        </button>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 pt-2">
        {isEdit ? (
          <Button
            onClick={handleSave}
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

  const pagination = quizzesRes?.meta;
  const totalPages = pagination?.totalPage || 1;

  console.log(topicFilter);

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">Manage Quiz</h1>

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
                    topicFilter === t?._id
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
        <Button onClick={openAdd} className="gap-2 rounded-full">
          <Plus size={18} /> Add Quiz
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Linked Lesson</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Quiz Title</TableHead>
              <TableHead>Questions</TableHead>
              <TableHead>Quiz Details</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quizzesLoading ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-10 text-muted-foreground"
                >
                  Loading quizzes…
                </TableCell>
              </TableRow>
            ) : quizzes.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-10 text-muted-foreground"
                >
                  No quizzes found.
                </TableCell>
              </TableRow>
            ) : (
              quizzes?.map((q, i) => (
                <TableRow key={q._id}>
                  <TableCell className="text-muted-foreground">
                    # {(pagination?.page - 1) * pagination?.limit + i + 1}
                  </TableCell>
                  <TableCell className="font-medium">
                    {q?.lessonId?.title}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        q?.lessonId?.plan === "free" ? "secondary" : "default"
                      }
                    >
                      {capitalize(q?.lessonId?.plan)}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {q?.title}
                  </TableCell>
                  <TableCell>{q?.questions.length} Question(s)</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      className="rounded-full px-5 text-xs"
                      onClick={() => openView(q)}
                    >
                      View
                    </Button>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1 hover:bg-muted rounded">
                          <MoreVertical size={16} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(q)}>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(q?._id)}
                          className="text-destructive"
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

      {/* ── View Drawer ── */}
      <Sheet
        open={drawerMode === "view"}
        onOpenChange={() => setDrawerMode(null)}
      >
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Quiz Details</SheetTitle>
          </SheetHeader>
          {selectedQuiz && (
            <div className="mt-6 space-y-6">
              {/* Lesson info */}
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">Linked Lesson</p>
                <Badge
                  variant={
                    selectedQuiz.lessonId.plan === "free"
                      ? "secondary"
                      : "default"
                  }
                >
                  {capitalize(selectedQuiz.lessonId.plan)}
                </Badge>
              </div>
              <p className="text-sm border-b border-border pb-2">
                {selectedQuiz.lessonId.title}
              </p>

              {/* Quiz title */}
              <div>
                <p className="font-semibold text-sm mb-1">Quiz Title</p>
                <p className="text-sm text-muted-foreground border-b border-border pb-2">
                  {selectedQuiz.title}
                </p>
              </div>

              {/* Questions */}
              {selectedQuiz.questions.map((q, i) => (
                <div
                  key={i}
                  className="space-y-3 border border-border rounded-xl p-4"
                >
                  <p className="font-semibold text-sm">
                    Q{i + 1}. {q?.question}
                  </p>

                  <div className="space-y-1">
                    {q?.options.map((opt) => (
                      <div
                        key={opt.key}
                        className={`flex items-center gap-2 py-1 px-2 rounded-lg text-sm ${
                          opt.key === q?.correctAnswer
                            ? "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        <span className="font-medium">{opt.key}.</span>
                        {opt.text}
                        {opt.key === q?.correctAnswer && (
                          <span className="ml-auto text-xs">✓ Correct</span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-1">
                    <div>
                      <p className="text-xs font-medium text-green-600 dark:text-green-400">
                        Correct Feedback
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {q?.rightFeedback}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-red-500">
                        Wrong Feedback
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {q?.wrongFeedback}
                      </p>
                    </div>
                    {/* <div>
                      <p className="text-xs font-medium text-blue-500">
                        Explanation
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {q?.explanation}
                      </p>
                    </div> */}
                  </div>
                </div>
              ))}

              <Button
                className="w-full rounded-full"
                onClick={() => {
                  setDrawerMode(null);
                  openEdit(selectedQuiz);
                }}
              >
                Edit
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* ── Add / Edit Drawer ── */}
      <Sheet
        open={drawerMode === "add" || drawerMode === "edit"}
        onOpenChange={() => setDrawerMode(null)}
      >
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {drawerMode === "add" ? "Add Quiz" : "Edit Quiz"}
            </SheetTitle>
          </SheetHeader>
          {renderForm(drawerMode === "edit")}
        </SheetContent>
      </Sheet>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default ManageQuiz;
