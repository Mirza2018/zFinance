"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  CheckCircle2,
  ChevronDown,
  Filter,
  Plus,
  SquarePen,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetAllSubscriptionsQuery,
  useAddSubscriptionMutation,
  useUpdateSubscriptionMutation,
} from "@/redux/api/adminApi"; // adjust path as needed

// ─── Types ────────────────────────────────────────────────────────────────────

interface SubscriptionFromApi {
  _id: string;
  planName: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  isActive: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

const Subscription = () => {
  // ── API hooks ──────────────────────────────────────────────────────────────
  const { data: subsRes, isLoading } = useGetAllSubscriptionsQuery({});
  const [addSubscription, { isLoading: isAdding }] =
    useAddSubscriptionMutation();
  const [updateSubscription, { isLoading: isUpdating }] =
    useUpdateSubscriptionMutation();

  const plans: SubscriptionFromApi[] = subsRes?.data ?? [];

  // ── UI state ───────────────────────────────────────────────────────────────
  const [pricePeriod, setPricePeriod] = useState<
    Record<string, "monthly" | "annual">
  >({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editPlan, setEditPlan] = useState<SubscriptionFromApi | null>(null);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [formPlanName, setFormPlanName] = useState("");
  const [formMonthly, setFormMonthly] = useState("");
  const [formAnnual, setFormAnnual] = useState("");
  const [formFeatures, setFormFeatures] = useState<string[]>([""]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getPeriod = (id: string) => pricePeriod[id] ?? "monthly";

  const resetForm = () => {
    setFormPlanName("");
    setFormMonthly("");
    setFormAnnual("");
    setFormFeatures([""]);
  };

  const openAdd = () => {
    setEditPlan(null);
    resetForm();
    setModalOpen(true);
  };

  const openEdit = (plan: SubscriptionFromApi) => {
    setEditPlan(plan);
    setFormPlanName(plan.planName);
    setFormMonthly(String(plan.monthlyPrice));
    setFormAnnual(String(plan.annualPrice));
    setFormFeatures(plan.features.length ? [...plan.features] : [""]);
    setModalOpen(true);
  };

  const updateFeature = (i: number, value: string) => {
    setFormFeatures((prev) => prev.map((f, idx) => (idx === i ? value : f)));
  };

  const removeFeature = (i: number) => {
    setFormFeatures((prev) => prev.filter((_, idx) => idx !== i));
  };

  // ── Submit handlers ────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!formPlanName.trim()) return toast.error("Please enter a plan name");
    if (!formMonthly || isNaN(Number(formMonthly)))
      return toast.error("Please enter a valid monthly price");
    if (!formAnnual || isNaN(Number(formAnnual)))
      return toast.error("Please enter a valid annual price");

    const payload = {
      planName: formPlanName.trim().toLowerCase(),
      monthlyPrice: parseFloat(formMonthly),
      annualPrice: parseFloat(formAnnual),
      features: formFeatures.filter((f) => f.trim()),
    };

    try {
      if (editPlan) {
        await updateSubscription({ id: editPlan?._id, data: payload }).unwrap();
        toast.success("Subscription updated successfully");
      } else {
        await addSubscription(payload).unwrap();
        toast.success("Subscription plan added successfully");
      }
      setModalOpen(false);
    } catch {
      toast.error(editPlan ? "Failed to update plan" : "Failed to add plan");
    }
  };

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Subscription</h1>
        {/* <Button onClick={openAdd} className="gap-2 rounded-full px-6">
          <Plus size={18} /> Add Plan
        </Button> */}
      </div>

      {/* Plan cards */}
      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading plans…</p>
      ) : plans.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No subscription plans found.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const period = getPeriod(plan?._id);
            const displayPrice =
              period === "monthly" ? plan?.monthlyPrice : plan?.annualPrice;
            const periodLabel = period === "monthly" ? "1 Month" : "12 Months";

            return (
              <div
                key={plan?._id}
                className="bg-card border border-border rounded-xl p-6 relative flex flex-col"
              >
                {/* Card header */}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-foreground capitalize flex-1 text-center">
                    {plan?.planName} Plan
                  </h2>
                  {/* <button
                    onClick={() => openEdit(plan)}
                    className="text-primary hover:text-primary/80"
                  >
                    <SquarePen size={20} />
                  </button> */}
                </div>

                <div className="border-t border-border my-4" />

                {/* Price row */}
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-4xl font-bold text-foreground">
                    ${displayPrice.toFixed(2)}
                  </span>
                  <span className="text-muted-foreground font-medium">
                    /{periodLabel}
                  </span>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="ml-1">
                        <Filter size={16} className="text-muted-foreground" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-32 p-2">
                      <button
                        onClick={() =>
                          setPricePeriod((prev) => ({
                            ...prev,
                            [plan?._id]: "monthly",
                          }))
                        }
                        className={`w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted ${
                          period === "monthly" ? "font-medium bg-muted" : ""
                        }`}
                      >
                        1 Month
                      </button>
                      <button
                        onClick={() =>
                          setPricePeriod((prev) => ({
                            ...prev,
                            [plan?._id]: "annual",
                          }))
                        }
                        className={`w-full text-left px-3 py-1.5 rounded text-sm hover:bg-muted ${
                          period === "annual" ? "font-medium bg-muted" : ""
                        }`}
                      >
                        12 Months
                      </button>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-6 flex-1">
                  {plan?.features.map((f, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle2
                        size={20}
                        className="text-primary mt-0.5 shrink-0"
                      />
                      <span className="text-sm text-foreground">{f}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full rounded-full"
                  onClick={() => openEdit(plan)}
                >
                  Edit
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editPlan ? "Edit Subscription" : "Add Subscription"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* Plan name */}
            <div>
              <p className="font-semibold text-sm mb-1">Plan Name</p>
              <Input
                value={formPlanName}
                onChange={(e) => setFormPlanName(e.target.value)}
                placeholder="e.g. premium"
                className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
              />
            </div>

            {/* Monthly price */}
            <div>
              <p className="font-semibold text-sm mb-1">Monthly Price ($)</p>
              <Input
                value={formMonthly}
                onChange={(e) => setFormMonthly(e.target.value)}
                placeholder="e.g. 9.99"
                type="number"
                min={0}
                step={0.01}
                className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
              />
            </div>

            {/* Annual price */}
            <div>
              <p className="font-semibold text-sm mb-1">Annual Price ($)</p>
              <Input
                value={formAnnual}
                onChange={(e) => setFormAnnual(e.target.value)}
                placeholder="e.g. 99.99"
                type="number"
                min={0}
                step={0.01}
                className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none"
              />
            </div>

            {/* Features */}
            <Collapsible defaultOpen>
              <CollapsibleTrigger className="flex items-center gap-2 font-semibold text-sm">
                <ChevronDown size={16} /> Features
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-2">
                {formFeatures.map((f, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      value={f}
                      onChange={(e) => updateFeature(i, e.target.value)}
                      placeholder="Enter feature"
                      className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 shadow-none flex-1"
                    />
                    {formFeatures.length > 1 && (
                      <button
                        onClick={() => removeFeature(i)}
                        className="text-destructive hover:text-destructive/80 text-xs shrink-0"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => setFormFeatures((prev) => [...prev, ""])}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mt-2"
                >
                  <Plus size={16} /> Add More Feature
                </button>
              </CollapsibleContent>
            </Collapsible>

            <Button
              className="w-full rounded-full"
              onClick={handleSave}
              disabled={isAdding || isUpdating}
            >
              {isAdding || isUpdating
                ? "Saving…"
                : editPlan
                  ? "Save Changes"
                  : "Publish"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Subscription;
