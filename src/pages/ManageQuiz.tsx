import { useState } from "react";
import {
  Plus,
  Filter,
  MoreVertical,
  X,
  ChevronDown,
  Trash2,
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
import { Badge } from "@/components/ui/badge";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";

const topics = ["BUDGET & CONTROL", "SAVING", "MONEY & MINDSET"];
const lessons = ["Lesson 1", "Lesson 2", "Lesson 3", "Lesson 4"];
const accessOptions = ["Free", "Premium"];
// const accessOptions = ["Free", "Premium", "Deluxe"];

interface QuizScreen {
  title: string;
  options: string[];
  correctAnswer: string;
}

interface Quiz {
  id: string;
  topic: string;
  linkedLesson: string;
  screens: number;
  access: string;
  title: string;
  options: string[];
  correctAnswer: string;
}

const initialQuizzes: Quiz[] = [
  {
    id: "#L001",
    topic: "BUDGET & CONTROL",
    linkedLesson: "Lesson 1",
    screens: 1,
    access: "Free",
    title: "Which of the following is the BEST way to track?",
    options: [
      "Rely on memory at the end of the month",
      "Keep a daily record of all income and spending",
      "Only track big expenses like rent or bills",
      "Track expenses once every 3 months",
    ],
    correctAnswer: "B. Keep a daily record of all income and spending",
  },
  {
    id: "#L002",
    topic: "BUDGET & CONTROL",
    linkedLesson: "Lesson 2",
    screens: 4,
    access: "Free",
    title: "What is a budget?",
    options: [
      "A plan for spending",
      "A savings account",
      "A type of investment",
      "A loan",
    ],
    correctAnswer: "A. A plan for spending",
  },
  {
    id: "#L003",
    topic: "BUDGET & CONTROL",
    linkedLesson: "Lesson 3",
    screens: 5,
    access: "Free",
    title: "What is the 50/30/20 rule?",
    options: [
      "50% needs, 30% wants, 20% savings",
      "50% savings, 30% needs, 20% wants",
      "50% wants, 30% savings, 20% needs",
      "None of the above",
    ],
    correctAnswer: "A. 50% needs, 30% wants, 20% savings",
  },
  {
    id: "#L004",
    topic: "BUDGET & CONTROL",
    linkedLesson: "Lesson 4",
    screens: 6,
    access: "Free",
    title: "Why is BUDGET & CONTROL important?",
    options: [
      "To track spending",
      "To save money",
      "To reduce debt",
      "All of the above",
    ],
    correctAnswer: "D. All of the above",
  },
  {
    id: "#L005",
    topic: "BUDGET & CONTROL",
    linkedLesson: "Lesson 5",
    screens: 6,
    access: "Premium",
    title: "What is zero-based BUDGET & CONTROL?",
    options: [
      "Every dollar has a job",
      "Start from zero savings",
      "No spending allowed",
      "Budget resets monthly",
    ],
    correctAnswer: "A. Every dollar has a job",
  },
  {
    id: "#L006",
    topic: "BUDGET & CONTROL",
    linkedLesson: "Lesson 6",
    screens: 6,
    access: "Premium",
    title: "What is an emergency fund?",
    options: [
      "3-6 months of expenses",
      "A credit card",
      "A retirement fund",
      "Insurance",
    ],
    correctAnswer: "A. 3-6 months of expenses",
  },
];

const emptyScreen = (): QuizScreen => ({
  title: "",
  options: ["", "", "", ""],
  correctAnswer: "",
});

type DrawerMode = "view" | "add" | "edit" | null;

const ManageQuiz = () => {
  const [quizzes, setQuizzes] = useState(initialQuizzes);
  const [topicFilter, setTopicFilter] = useState<string | null>(null);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  const [formTopic, setFormTopic] = useState("BUDGET & CONTROL");
  const [formAccess, setFormAccess] = useState("Free");
  const [formLesson, setFormLesson] = useState("");
  const [formScreens, setFormScreens] = useState<QuizScreen[]>([emptyScreen()]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = topicFilter
    ? quizzes.filter((q) => q.topic === topicFilter)
    : quizzes;

  const openAdd = () => {
    setFormTopic("BUDGET & CONTROL");
    setFormAccess("Free");
    setFormLesson("");
    setFormScreens([emptyScreen()]);
    setDrawerMode("add");
  };

  const openView = (q: Quiz) => {
    setSelectedQuiz(q);
    setDrawerMode("view");
  };

  const openEdit = (q: Quiz) => {
    setSelectedQuiz(q);
    setFormTopic(q.topic);
    setFormAccess(q.access);
    setFormLesson(q.linkedLesson);
    setFormScreens([
      {
        title: q.title,
        options: [...q.options],
        correctAnswer: q.correctAnswer,
      },
    ]);
    setDrawerMode("edit");
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) setQuizzes((prev) => prev.filter((q) => q.id !== deleteId));
    setDeleteOpen(false);
    setDeleteId(null);
  };

  const updateScreen = (index: number, updates: Partial<QuizScreen>) => {
    setFormScreens((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...updates } : s)),
    );
  };

  const addScreen = () => setFormScreens((prev) => [...prev, emptyScreen()]);

  const removeScreen = (index: number) => {
    setFormScreens((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePublish = () => {
    formScreens.forEach((screen, idx) => {
      const newQuiz: Quiz = {
        id: `#L${String(quizzes.length + 1 + idx).padStart(3, "0")}`,
        topic: formTopic,
        linkedLesson: formLesson,
        screens: formScreens.length,
        access: formAccess,
        title: screen.title,
        options: screen.options,
        correctAnswer: screen.correctAnswer,
      };
      setQuizzes((prev) => [...prev, newQuiz]);
    });
    setDrawerMode(null);
  };

  const handleSave = () => {
    if (!selectedQuiz || formScreens.length === 0) return;
    const screen = formScreens[0];
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === selectedQuiz.id
          ? {
              ...q,
              topic: formTopic,
              access: formAccess,
              linkedLesson: formLesson,
              title: screen.title,
              options: screen.options,
              correctAnswer: screen.correctAnswer,
            }
          : q,
      ),
    );
    setDrawerMode(null);
  };

  const labels = ["A", "B", "C", "D"];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">Manage Quiz</h1>
          <Popover>
            <PopoverTrigger asChild>
              <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                <Filter size={18} className="text-muted-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-40 p-2" align="start">
              {topics.map((t) => (
                <button
                  key={t}
                  onClick={() => setTopicFilter(topicFilter === t ? null : t)}
                  className={`w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted whitespace-nowrap ${topicFilter === t ? "font-semibold text-primary" : ""}`}
                >
                  {t}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
        <Button onClick={openAdd} className="gap-2 rounded-full">
          <Plus size={18} /> Add Quiz
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quiz ID</TableHead>
              <TableHead>Topics</TableHead>
              <TableHead>Linked Lesson</TableHead>
              <TableHead>Quiz Screen</TableHead>
              <TableHead>Access</TableHead>
              <TableHead>Quiz Details</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((q) => (
              <TableRow key={q.id}>
                <TableCell className="font-medium">{q.id}</TableCell>
                <TableCell className="font-semibold">{q.topic}</TableCell>
                <TableCell>{q.linkedLesson}</TableCell>
                <TableCell>{q.screens} Screen</TableCell>
                <TableCell>{q.access}</TableCell>
                <TableCell>
                  <Badge
                    className="bg-primary text-primary-foreground cursor-pointer hover:bg-primary/90"
                    onClick={() => openView(q)}
                  >
                    View
                  </Badge>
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
                        onClick={() => handleDelete(q.id)}
                        className="text-destructive"
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* View Details Drawer */}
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
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm text-muted-foreground">
                  Linked Lesson
                </p>
                <div className="flex gap-3">
                  <span className="text-sm font-medium">
                    {selectedQuiz.topic} ▾
                  </span>
                  <span className="text-sm font-medium">
                    {selectedQuiz.access} ▾
                  </span>
                </div>
              </div>
              <div className="border-b border-border pb-2">
                <p className="text-sm">{selectedQuiz.linkedLesson}</p>
              </div>
              <div>
                <p className="font-semibold text-sm mb-2">Quiz Title</p>
                <p className="text-sm text-muted-foreground border-b border-border pb-2">
                  {selectedQuiz.title}
                </p>
              </div>
              <div>
                <p className="font-semibold text-sm mb-3">Option</p>
                {selectedQuiz.options.map((opt, i) => (
                  <div key={i} className="border-b border-border py-2">
                    <p className="text-sm text-muted-foreground">
                      {labels[i]}. {opt}
                    </p>
                  </div>
                ))}
              </div>
              <div>
                <p className="font-semibold text-sm mb-2">Correct Answer</p>
                <p className="text-sm text-muted-foreground border-b border-border pb-2">
                  {selectedQuiz.correctAnswer}
                </p>
              </div>
              <Button
                className="w-full"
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

      {/* Add / Edit Drawer */}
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
          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-sm">Linked Lesson</p>
              <div className="flex gap-3">
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-sm font-medium flex items-center gap-1">
                      {formTopic} <ChevronDown size={14} />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-44 p-2">
                    {topics.map((t) => (
                      <button
                        key={t}
                        onClick={() => setFormTopic(t)}
                        className="w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted whitespace-nowrap"
                      >
                        {t}
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-sm font-medium flex items-center gap-1">
                      {formAccess} <ChevronDown size={14} />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-36 p-2">
                    {accessOptions.map((a) => (
                      <button
                        key={a}
                        onClick={() => setFormAccess(a)}
                        className="w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted"
                      >
                        {a}
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="w-full text-left border-b border-border pb-2 text-sm">
                    {formLesson || (
                      <span className="text-muted-foreground">Select</span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-40 p-2">
                  {lessons.map((l) => (
                    <button
                      key={l}
                      onClick={() => setFormLesson(l)}
                      className={`w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted ${formLesson === l ? "font-semibold" : ""}`}
                    >
                      {formLesson === l && "✓ "}
                      {l}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>
            </div>

            {formScreens.map((screen, screenIdx) => (
              <div key={screenIdx} className="space-y-6">
                {screenIdx > 0 && (
                  <div className="border-t border-border pt-4 flex items-center justify-between">
                    <p className="font-semibold text-sm text-muted-foreground">
                      Screen {screenIdx + 1}
                    </p>
                    <button
                      onClick={() => removeScreen(screenIdx)}
                      className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors text-destructive"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}

                <div>
                  <p className="font-semibold text-sm mb-2">Quiz Title</p>
                  <Input
                    value={screen.title}
                    onChange={(e) =>
                      updateScreen(screenIdx, { title: e.target.value })
                    }
                    placeholder="Enter Title"
                    className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0"
                  />
                </div>

                <div>
                  <p className="font-semibold text-sm mb-3">Option</p>
                  {screen.options.map((opt, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 border-b border-border py-2"
                    >
                      <span className="text-sm font-medium text-muted-foreground">
                        {labels[i]}.
                      </span>
                      <Input
                        value={opt}
                        onChange={(e) => {
                          const newOpts = [...screen.options];
                          newOpts[i] = e.target.value;
                          updateScreen(screenIdx, { options: newOpts });
                        }}
                        className="border-0 rounded-none px-0 focus-visible:ring-0 h-8"
                        placeholder=""
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Correct Answer</p>
                  <Input
                    value={screen.correctAnswer}
                    onChange={(e) =>
                      updateScreen(screenIdx, { correctAnswer: e.target.value })
                    }
                    placeholder="B."
                    className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0"
                  />
                </div>
              </div>
            ))}

            <div className="flex gap-3 pt-4">
              {drawerMode === "add" && (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={addScreen}
                >
                  Add More Screens
                </Button>
              )}
              <Button
                className="flex-1"
                onClick={drawerMode === "add" ? handlePublish : handleSave}
              >
                {drawerMode === "add" ? "Publish" : "Save Change"}
              </Button>
            </div>
          </div>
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
