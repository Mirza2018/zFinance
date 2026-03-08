import { useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";

interface Announcement {
  id: number;
  title: string;
  description: string;
}

const initialAnnouncements: Announcement[] = [
  { id: 1, title: "Daily Tip", description: "Start with the 50/30/20 rule : 50% needs, 30% wants, 20% savings. It's the foundation of smart budgeting" },
  { id: 2, title: "Daily Tip", description: "Start with the 50/30/20 rule : 50% needs, 30% wants, 20% savings. It's the foundation of smart budgeting" },
  { id: 3, title: "Daily Tip", description: "Start with the 50/30/20 rule : 50% needs, 30% wants, 20% savings. It's the foundation of smart budgeting" },
  { id: 4, title: "Daily Tip", description: "Start with the 50/30/20 rule : 50% needs, 30% wants, 20% savings. It's the foundation of smart budgeting" },
  { id: 5, title: "Daily Tip", description: "Start with the 50/30/20 rule : 50% needs, 30% wants, 20% savings. It's the foundation of smart budgeting" },
];

const Announcements = () => {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handlePublish = () => {
    if (!title.trim()) return;
    setAnnouncements(prev => [...prev, { id: Date.now(), title, description }]);
    setTitle(""); setDescription("");
  };

  const handleDelete = (id: number) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId !== null) setAnnouncements(prev => prev.filter(a => a.id !== deleteId));
    setDeleteOpen(false);
    setDeleteId(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Announcements</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="space-y-6">
          <div className="border-2 border-dashed border-primary/40 rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary/60 transition-colors">
            <Upload size={32} className="text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Drop your Icon here</p>
          </div>
          <div>
            <p className="font-semibold text-sm mb-2">Tip Title</p>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter Title"
              className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0" />
          </div>
          <div>
            <p className="font-semibold text-sm mb-2">Description</p>
            <Textarea value={description} onChange={e => setDescription(e.target.value)}
              placeholder="Lorem ipsum dolor sit amet consectetur..."
              className="min-h-[120px] resize-y" />
          </div>
          <Button className="w-full max-w-xs" onClick={handlePublish}>Publish</Button>
        </div>

        {/* List */}
        <div className="space-y-4">
          {announcements.map(a => (
            <div key={a.id} className="bg-card border border-border rounded-xl p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 text-lg">📋</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">{a.title}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{a.description}</p>
              </div>
              <button onClick={() => handleDelete(a.id)} className="text-destructive hover:text-destructive/80 shrink-0">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <DeleteConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={confirmDelete} />
    </div>
  );
};

export default Announcements;
