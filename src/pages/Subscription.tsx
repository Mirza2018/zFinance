import { useState } from "react";
import { Trash2, Filter, Plus, ChevronDown, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";

interface Plan {
  id: number;
  name: string;
  price1: number;
  price12: number;
  features: string[];
}

const initialPlans: Plan[] = [
  { id: 1, name: "Premium Plan", price1: 4.99, price12: 54.99, features: ["Access to all Free features", "6 additional lessons", "Video-based learning modules", "Advanced quizzes", "Ad-free experience"] },
  { id: 2, name: "Deluxe Plan", price1: 6.99, price12: 64.99, features: ["AI-generated quizzes", "Open-ended questions", "AI-powered feedback (identifying mistakes and suggesting improvements)", "Personalized progress evaluation"] },
];

const Subscription = () => {
  const [plans, setPlans] = useState(initialPlans);
  const [pricePeriod, setPricePeriod] = useState<Record<number, "1" | "12">>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editPlan, setEditPlan] = useState<Plan | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Form
  const [formName, setFormName] = useState("");
  const [formPrice1, setFormPrice1] = useState("");
  const [formPrice12, setFormPrice12] = useState("");
  const [formFeatures, setFormFeatures] = useState<string[]>([""]);

  const getPeriod = (id: number) => pricePeriod[id] || "1";

  const openAdd = () => {
    setEditPlan(null); setFormName(""); setFormPrice1(""); setFormPrice12(""); setFormFeatures([""]);
    setModalOpen(true);
  };

  const openEdit = (plan: Plan) => {
    setEditPlan(plan); setFormName(plan.name);
    setFormPrice1(String(plan.price1)); setFormPrice12(String(plan.price12));
    setFormFeatures([...plan.features]);
    setModalOpen(true);
  };

  const handleSave = () => {
    const features = formFeatures.filter(f => f.trim());
    if (editPlan) {
      setPlans(prev => prev.map(p => p.id === editPlan.id ? { ...p, name: formName, price1: parseFloat(formPrice1) || 0, price12: parseFloat(formPrice12) || 0, features } : p));
    } else {
      setPlans(prev => [...prev, { id: Date.now(), name: formName, price1: parseFloat(formPrice1) || 0, price12: parseFloat(formPrice12) || 0, features }]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: number) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId !== null) setPlans(prev => prev.filter(p => p.id !== deleteId));
    setDeleteOpen(false);
    setDeleteId(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Subscription</h1>
        <Button onClick={openAdd} className="gap-2"><Plus size={18} /> Add Plan</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map(plan => (
          <div key={plan.id} className="bg-card border border-border rounded-xl p-6 relative">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground text-center flex-1">{plan.name}</h2>
              <button onClick={() => handleDelete(plan.id)} className="text-destructive hover:text-destructive/80">
                <Trash2 size={20} />
              </button>
            </div>
            <div className="border-t border-border my-4" />
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-4xl font-bold text-foreground">
                ${getPeriod(plan.id) === "1" ? plan.price1.toFixed(2) : plan.price12.toFixed(2)}
              </span>
              <span className="text-muted-foreground font-medium">/{getPeriod(plan.id) === "1" ? "1 Month" : "12 Month"}</span>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="ml-1"><Filter size={16} className="text-muted-foreground" /></button>
                </PopoverTrigger>
                <PopoverContent className="w-32 p-2">
                  <button onClick={() => setPricePeriod(prev => ({ ...prev, [plan.id]: "1" }))} className="w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted">1 Month</button>
                  <button onClick={() => setPricePeriod(prev => ({ ...prev, [plan.id]: "12" }))} className="w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted">12 Month</button>
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-3 mb-6">
              {plan.features.map((f, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 size={20} className="text-primary mt-0.5 shrink-0" />
                  <span className="text-sm text-foreground">{f}</span>
                </div>
              ))}
            </div>
            <Button className="w-full" onClick={() => openEdit(plan)}>Edit</Button>
          </div>
        ))}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editPlan ? "Edit Subscription" : "Add Subscription"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 mt-2">
            <div>
              <p className="font-semibold text-sm mb-1">Plan Name</p>
              <Input value={formName} onChange={e => setFormName(e.target.value)} placeholder="Enter Name"
                className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0" />
            </div>
            <div>
              <p className="font-semibold text-sm mb-1">Plan Price, 1 Month</p>
              <Input value={formPrice1} onChange={e => setFormPrice1(e.target.value)} placeholder="Enter 1 Month Price"
                className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0" />
            </div>
            <div>
              <p className="font-semibold text-sm mb-1">Plan Price, 12 Month</p>
              <Input value={formPrice12} onChange={e => setFormPrice12(e.target.value)} placeholder="Enter 12 Month Price"
                className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0" />
            </div>
            <Collapsible defaultOpen>
              <CollapsibleTrigger className="flex items-center gap-2 font-semibold text-sm">
                <ChevronDown size={16} /> Feature
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-2">
                {formFeatures.map((f, i) => (
                  <Input key={i} value={f} onChange={e => { const n = [...formFeatures]; n[i] = e.target.value; setFormFeatures(n); }}
                    placeholder="Enter Feature" className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0" />
                ))}
                <button onClick={() => setFormFeatures(prev => [...prev, ""])} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mt-2">
                  <Plus size={16} /> Add More Feature
                </button>
              </CollapsibleContent>
            </Collapsible>
            <Button className="w-full" onClick={handleSave}>{editPlan ? "Save Change" : "Publish"}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={confirmDelete} />
    </div>
  );
};

export default Subscription;
