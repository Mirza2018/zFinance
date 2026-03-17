import { useState } from "react";
import { Plus, MoreVertical, Upload } from "lucide-react";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Topic {
  id: string;
  serial: string;
  title: string;
  icon: string;
  totalLessons: number;
  dateTime: string;
}

const initialTopics: Topic[] = [
  { id: "1", serial: "#CM9801", title: "Budgeting", icon: "📊", totalLessons: 4, dateTime: "05 Feb 2019/ 08.30 AM" },
  { id: "2", serial: "#CM9801", title: "Saving", icon: "💾", totalLessons: 4, dateTime: "05 Feb 2019/ 08.30 AM" },
  { id: "3", serial: "#CM9801", title: "Investment", icon: "📈", totalLessons: 4, dateTime: "05 Feb 2019/ 08.30 AM" },
];

export default function Topics() {
  const [topics, setTopics] = useState<Topic[]>(initialTopics);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTopic, setEditTopic] = useState<Topic | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formLessons, setFormLessons] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleAdd = () => {
    if (!formTitle.trim()) return;
    const newTopic: Topic = {
      id: Date.now().toString(),
      serial: `#CM${Math.floor(1000 + Math.random() * 9000)}`,
      title: formTitle,
      icon: "📄",
      totalLessons: parseInt(formLessons) || 0,
      dateTime: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) + "/ " + new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
    };
    setTopics([...topics, newTopic]);
    setFormTitle("");
    setFormLessons("");
    setAddOpen(false);
  };

  const handleEdit = () => {
    if (!editTopic) return;
    setTopics(topics.map(t => t.id === editTopic.id ? { ...t, title: formTitle, totalLessons: parseInt(formLessons) || t.totalLessons } : t));
    setEditOpen(false);
    setEditTopic(null);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) setTopics(topics.filter(t => t.id !== deleteId));
    setDeleteOpen(false);
    setDeleteId(null);
  };

  const openEdit = (topic: Topic) => {
    setEditTopic(topic);
    setFormTitle(topic.title);
    setFormLessons(topic.totalLessons.toString());
    setEditOpen(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Topics</h1>
        <Button
          onClick={() => {
            setFormTitle("");
            setFormLessons("");
            setAddOpen(true);
          }}
          className="gap-2 rounded-full px-6"
        >
          <Plus size={18} /> Add Topic
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serial</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Total Lessons</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topics.map((topic) => (
              <TableRow key={topic.id}>
                <TableCell className="text-muted-foreground">
                  {topic.serial}
                </TableCell>
                <TableCell className="font-medium">{topic.title}</TableCell>
                <TableCell className="text-2xl">{topic.icon}</TableCell>
                <TableCell>{topic.totalLessons} lessons</TableCell>
                <TableCell className="text-muted-foreground">
                  {topic.dateTime}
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
                        onClick={() => handleDelete(topic.id)}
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

      {/* Add Topic Modal */}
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
            <div>
              <Label className="font-semibold">Total Lessons</Label>
              <Input
                placeholder="Enter Lesson Number"
                value={formLessons}
                onChange={(e) => setFormLessons(e.target.value)}
                className="mt-1 border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
              />
            </div>
            {/* <div className="border-2 border-dashed border-primary/40 rounded-lg p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors">
              <Upload size={32} className="text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Drop your Icon here</p>
            </div> */}
            <div>
              <input id="fileUpload" type="file" className="hidden" />

              <label
                htmlFor="fileUpload"
                className="border-2 border-dashed border-primary/40 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors mb-4"
              >
                <Upload size={28} className="text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Drop your Icon here
                </p>
              </label>
            </div>
            <Button onClick={handleAdd} className="w-full rounded-full">
              Add
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Topic Modal */}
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
            <div>
              <Label className="font-semibold">Total Lessons</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {formLessons} Lessons
              </p>
            </div>
            <div>
              <input id="fileUpload" type="file" className="hidden" />

              <label
                htmlFor="fileUpload"
                className="border-2 border-dashed border-primary/40 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors mb-4"
              >
                <Upload size={28} className="text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Drop your Icon here
                </p>
              </label>
            </div>
            <Button onClick={handleEdit} className="w-full rounded-full">
              Save Change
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
