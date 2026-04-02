import { useState } from "react";
import {
  Plus,
  MoreVertical,
  X,
  Upload,
  PlusCircle,
  Trash2,
  ChevronDown,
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

interface Lesson {
  id: string;
  lessonId: string;
  topic: string;
  access: "Free" | "Premium";
  // access: "Free" | "Premium" | "Deluxe";
  title: string;
  screens: number;
  content: string;
}

const topicOptions = ["MONEY & MINDSET", "SAVING", "BUDGET & CONTROL"];
const accessOptions = ["Free", "Premium"] as const;
// const accessOptions = ["Free", "Premium", "Deluxe"] as const;

const initialLessons: Lesson[] = Array.from({ length: 11 }, (_, i) => ({
  id: (i + 1).toString(),
  lessonId: `#L00${i + 1}`,
  topic: "BUDGET & CONTROL",
  access: i < 4 ? "Free" : "Premium",
  title: "What Is Money? Its Role in Our Lives",
  screens: 1,
  content:
    "Lorem ipsum dolor sit amet consectetur. Fringilla a cras vitae orci. Egestas duis id nisl sed ante congue scelerisque. Eleifend facilisis aliquet tempus morbi leo sagittis.",
}));

interface Question {
  id: number;
  title: string;
  description: string;
}

const emptyQuestion = (id: number): Question => ({
  id,
  title: "",
  description: "",
});

interface Screen {
  id: number;
  lessonTitle: string;
  addMore: boolean;
  questions: Question[];
  videoTitle: string;
  videoDescription: string;
}

const emptyScreen = (id: number): Screen => ({
  id,
  lessonTitle: "",
  addMore: false,
  questions: [emptyQuestion(1)],
  videoTitle: "",
  videoDescription: "",
});

export default function ManageLessons() {
  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [topicFilter, setTopicFilter] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  // Form state
  const [formTopic, setFormTopic] = useState("BUDGET & CONTROL");
  const [formAccess, setFormAccess] = useState<"Free" | "Premium" | "Deluxe">(
    "Free",
  );
  const [screens, setScreens] = useState<Screen[]>([emptyScreen(1)]);
  const [activeScreen, setActiveScreen] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = topicFilter
    ? lessons.filter((l) => l.topic === topicFilter)
    : lessons;

  const resetForm = () => {
    setFormTopic("BUDGET & CONTROL");
    setFormAccess("Free");
    setScreens([emptyScreen(1)]);
    setActiveScreen(0);
  };

  const openAdd = () => {
    resetForm();
    setAddOpen(true);
  };

  const openEdit = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setFormTopic(lesson.topic);
    setFormAccess(lesson.access);
    setScreens([
      {
        ...emptyScreen(1),
        lessonTitle: lesson.title,
        questions: [{ id: 1, title: "", description: lesson.content }],
      },
    ]);
    setEditOpen(true);
  };

  const openView = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setViewOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) setLessons(lessons.filter((l) => l.id !== deleteId));
    setDeleteOpen(false);
    setDeleteId(null);
  };

  const handlePublish = () => {
    const s = screens[0];
    const newLesson: Lesson = {
      id: Date.now().toString(),
      lessonId: `#L${String(lessons.length + 1).padStart(3, "0")}`,
      topic: formTopic,
      access: formAccess,
      title: s.lessonTitle || "Untitled Lesson",
      screens: screens.length,
      content: s.questions[0]?.description || "",
    };
    setLessons([...lessons, newLesson]);
    setAddOpen(false);
  };

  const handleSaveEdit = () => {
    if (!selectedLesson) return;
    const s = screens[0];
    setLessons(
      lessons.map((l) =>
        l.id === selectedLesson.id
          ? {
              ...l,
              topic: formTopic,
              access: formAccess,
              title: s.lessonTitle || l.title,
              content: s.questions[0]?.description || l.content,
              screens: screens.length,
            }
          : l,
      ),
    );
    setEditOpen(false);
  };

  const updateScreenField = (
    screenIdx: number,
    field: "lessonTitle" | "addMore" | "videoTitle" | "videoDescription",
    value: string | boolean,
  ) => {
    setScreens(
      screens.map((s, i) => (i === screenIdx ? { ...s, [field]: value } : s)),
    );
  };

  const updateQuestion = (
    screenIdx: number,
    questionIdx: number,
    field: keyof Question,
    value: string,
  ) => {
    setScreens(
      screens.map((s, i) =>
        i === screenIdx
          ? {
              ...s,
              questions: s.questions.map((q, qi) =>
                qi === questionIdx ? { ...q, [field]: value } : q,
              ),
            }
          : s,
      ),
    );
  };

  const addQuestion = (screenIdx: number) => {
    setScreens(
      screens.map((s, i) =>
        i === screenIdx
          ? {
              ...s,
              questions: [
                ...s.questions,
                emptyQuestion(s.questions.length + 1),
              ],
            }
          : s,
      ),
    );
  };

  const removeQuestion = (screenIdx: number, questionIdx: number) => {
    setScreens(
      screens.map((s, i) =>
        i === screenIdx
          ? {
              ...s,
              questions: s.questions.filter((_, qi) => qi !== questionIdx),
            }
          : s,
      ),
    );
  };

  const addScreen = () => {
    setScreens([...screens, emptyScreen(screens.length + 1)]);
  };

  const removeScreen = (screenIdx: number) => {
    setScreens(screens.filter((_, i) => i !== screenIdx));
  };

    const handleFileChange = (e) => {
      const files = e.target.files;
      console.log(files);
    };
  const isPremiumOrDeluxe = formAccess === "Premium" || formAccess === "Deluxe";

  const renderDrawerForm = (isEdit: boolean) => (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header dropdowns */}
      <div className="flex items-center justify-between mb-6">
        <p className="font-semibold text-foreground">Lesson Form</p>
        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-1 text-sm font-medium text-foreground">
                {formTopic} <ChevronDown size={14} />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-44 p-2" align="end">
              {topicOptions.map((t) => (
                <button
                  key={t}
                  onClick={() => setFormTopic(t)}
                  className="block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-muted whitespace-nowrap"
                >
                  {t}
                </button>
              ))}
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-1 text-sm font-medium text-foreground">
                {formAccess} <ChevronDown size={14} />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-32 p-2" align="end">
              {accessOptions.map((a) => (
                <button
                  key={a}
                  onClick={() => setFormAccess(a)}
                  className="block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-muted"
                >
                  {a}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* All Screens stacked */}
      {screens.map((screen, screenIdx) => (
        <div key={screen.id} className="mb-6">
          {/* Screen header with delete */}
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-sm text-foreground">
              Screen {screenIdx + 1}
            </p>
            {screens.length > 1 && (
              <button
                onClick={() => removeScreen(screenIdx)}
                className="text-destructive hover:text-destructive/80"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          {/* Lesson Title */}
          <div className="mb-4">
            <Label className="font-semibold text-sm">Lesson Title</Label>
            <Input
              placeholder="Enter Title"
              value={screen.lessonTitle}
              onChange={(e) =>
                updateScreenField(screenIdx, "lessonTitle", e.target.value)
              }
              className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
            />
          </div>

          {/* First question (always visible) */}
          <div className="mb-4">
            <Label className="font-semibold text-sm">Question Title</Label>
            <Input
              placeholder="Enter Question Title"
              value={screen.questions[0]?.title || ""}
              onChange={(e) =>
                updateQuestion(screenIdx, 0, "title", e.target.value)
              }
              className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
            />
          </div>
          <div className="mb-4">
            <Label className="font-semibold text-sm">Description</Label>
            <div className="mt-1">
              <ReactQuill
                theme="snow"
                value={screen.questions[0]?.description || ""}
                onChange={(val) =>
                  updateQuestion(screenIdx, 0, "description", val)
                }
                modules={quillModules}
                className="[&_.ql-container]:min-h-[150px] [&_.ql-editor]:min-h-[150px]"
                placeholder="Enter description..."
              />
            </div>
          </div>

          {/* Click to add more checkbox */}
          <div className="flex items-center gap-2 mb-4">
            <Checkbox
              checked={screen.addMore}
              onCheckedChange={(v) =>
                updateScreenField(screenIdx, "addMore", !!v)
              }
              className="data-[state=checked]:bg-primary"
            />
            <span className="text-sm">Click to add more</span>
          </div>

          {/* Additional questions (shown when addMore is checked) */}
          {screen.addMore && (
            <>
              {screen.questions.slice(1).map((q, qi) => {
                const actualIdx = qi + 1;
                return (
                  <div
                    key={q.id}
                    className="mb-4 border-l-2 border-primary/20 pl-4"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Label className="font-semibold text-sm">
                        Question Title
                      </Label>
                      <button
                        onClick={() => removeQuestion(screenIdx, actualIdx)}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <Input
                      placeholder="Enter Question Title"
                      value={q.title}
                      onChange={(e) =>
                        updateQuestion(
                          screenIdx,
                          actualIdx,
                          "title",
                          e.target.value,
                        )
                      }
                      className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
                    />
                    <div className="mt-3">
                      <Label className="font-semibold text-sm">
                        Description
                      </Label>
                      <div className="mt-1">
                        <ReactQuill
                          theme="snow"
                          value={q.description}
                          onChange={(val) =>
                            updateQuestion(
                              screenIdx,
                              actualIdx,
                              "description",
                              val,
                            )
                          }
                          modules={quillModules}
                          className="[&_.ql-container]:min-h-[120px] [&_.ql-editor]:min-h-[120px]"
                          placeholder="Enter description..."
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
              <button
                onClick={() => addQuestion(screenIdx)}
                className="flex items-center justify-center gap-2 text-sm text-foreground py-3 mb-4 hover:text-primary transition-colors w-full"
              >
                <PlusCircle size={18} /> Add More Question
              </button>
            </>
          )}

          {/* Video section - only for Premium/Deluxe */}
          {isPremiumOrDeluxe && (
            <>
              <div className="mb-4">
                <Label className="font-semibold text-sm">Video Title</Label>
                <Input
                  placeholder="Enter Video Title"
                  value={screen.videoTitle}
                  onChange={(e) =>
                    updateScreenField(screenIdx, "videoTitle", e.target.value)
                  }
                  className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
                />
              </div>
              <div className="mb-4">
                <Label className="font-semibold text-sm">
                  Video Description
                </Label>
                <Textarea
                  value={screen.videoDescription}
                  onChange={(e) =>
                    updateScreenField(
                      screenIdx,
                      "videoDescription",
                      e.target.value,
                    )
                  }
                  className="border border-border rounded-lg min-h-[100px] resize-y"
                  placeholder="Enter video description..."
                />
              </div>
              <div>
                <input
                  id="fileUpload"
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <label
                  htmlFor="fileUpload"
                  className="border-2 border-dashed border-primary/40 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors mb-4"
                >
                  <Upload size={28} className="text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Browse and choose the files you want to upload from your
                    computer
                  </p>
                </label>
              </div>
            </>
          )}

          {screenIdx < screens.length - 1 && (
            <hr className="border-border mb-4" />
          )}
        </div>
      ))}

      {/* Bottom Buttons */}
      <div className="flex gap-3 mt-auto pt-4">
        {isEdit ? (
          <Button onClick={handleSaveEdit} className="flex-1 rounded-full">
            Save Change
          </Button>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={addScreen}
              className="flex-1 rounded-full"
            >
              Add More Screens
            </Button>
            <Button onClick={handlePublish} className="flex-1 rounded-full">
              Publish
            </Button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">Manage Lessons</h1>
          <Popover>
            <PopoverTrigger asChild>
              <button className="text-muted-foreground hover:text-foreground transition-colors">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-44 p-2" align="start">
              <button
                onClick={() => setTopicFilter(null)}
                className={`block w-full text-left px-3 py-1.5 text-sm rounded ${!topicFilter ? "bg-muted font-medium" : "hover:bg-muted"}`}
              >
                All
              </button>
              {topicOptions.map((t) => (
                <button
                  key={t}
                  onClick={() => setTopicFilter(t)}
                  className={`block w-full text-left px-3 py-1.5 text-sm rounded ${topicFilter === t ? "bg-muted font-medium" : "hover:bg-muted whitespace-nowrap"}`}
                >
                  {t}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
        <Button onClick={openAdd} className="gap-2 rounded-full px-6">
          <Plus size={18} /> Add Lesson
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lesson ID</TableHead>
              <TableHead>Topics</TableHead>
              <TableHead>Access</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Lesson Screen</TableHead>
              <TableHead>Lesson Details</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((lesson) => (
              <TableRow key={lesson.id}>
                <TableCell className="text-muted-foreground">
                  {lesson.lessonId}
                </TableCell>
                <TableCell className="font-medium">{lesson.topic}</TableCell>
                <TableCell className="text-muted-foreground italic">
                  {lesson.access}
                </TableCell>
                <TableCell>{lesson.title}</TableCell>
                <TableCell>{lesson.screens} Screen</TableCell>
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
                        onClick={() => handleDelete(lesson.id)}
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

      {/* Add Lesson Drawer */}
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

      {/* Edit Lesson Drawer */}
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

      {/* View Lesson Details Drawer */}
      <Sheet open={viewOpen} onOpenChange={setViewOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl p-6 overflow-y-auto"
        >
          <SheetHeader className="mb-2">
            <div className="flex items-center justify-between">
              <SheetTitle>Details Lesson</SheetTitle>
              <div className="flex items-center gap-3 text-sm">
                <span className="font-medium">{selectedLesson?.topic}</span>
                <span className="text-muted-foreground">
                  {selectedLesson?.access}
                </span>
              </div>
            </div>
          </SheetHeader>
          {selectedLesson && (
            <div className="space-y-6">
              {/* Screen tabs */}
              <div className="flex items-center gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="flex items-center gap-1 text-sm font-medium">
                      Screen 1{" "}
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                      </svg>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-32 p-2" align="start">
                    {Array.from({ length: selectedLesson.screens }, (_, i) => (
                      <button
                        key={i}
                        className="block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-muted"
                      >
                        Screen {i + 1}
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">
                  1. {selectedLesson.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedLesson.content}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed mt-4">
                  {selectedLesson.content}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">
                  What is BUDGET & CONTROL?
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedLesson.content}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">
                  Check Completed & Remaining Quizzes
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  Lorem ipsum dolor sit amet consectetur. Fringilla a cras vitae
                  orci. Egestas duis id nisl sed ante congue scelerisque.
                  Eleifend facilisis aliquet tempus
                </p>
                {/* Video placeholder */}
                {/* <div className="relative rounded-xl overflow-hidden bg-muted aspect-video flex items-center justify-center mb-4">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20" />
                  <div className="w-14 h-14 rounded-full bg-background/80 flex items-center justify-center">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                  <button className="absolute top-3 right-3 p-2 text-destructive hover:text-destructive/80">
                    <Trash2 size={18} />
                  </button>
                </div> */}
              </div>

              {/* <Button className="w-full rounded-full">Edit</Button> */}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
