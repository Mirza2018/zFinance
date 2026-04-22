"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useGetEarningsQuery } from "@/redux/api/adminApi"; // adjust path
import { getImageUrl } from "@/redux/getBaseUrl";
// adjust path

// ─── Types ────────────────────────────────────────────────────────────────────

interface EarningUser {
  _id: string;
  name: string;
  email: string;
  profileImage: string;
}

interface Earning {
  _id: string;
  subscriptionPlanName: string;
  durationInMonths: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  discountCode?: string;
  stripePaymentIntentId: string;
  purchaseDate: string;
  status: string;
  user: EarningUser;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }) +
  " / " +
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

const capitalize = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

// ─── Component ────────────────────────────────────────────────────────────────

const Earnings = () => {
  const { data: earningsRes, isLoading } = useGetEarningsQuery({});

  const earnings: Earning[] = earningsRes?.data?.result ?? [];
  const meta = earningsRes?.data?.meta;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Earnings</h1>
        {meta && (
          <p className="text-sm text-muted-foreground">
            Total transactions:{" "}
            <span className="font-semibold text-foreground">{meta.total}</span>
          </p>
        )}
      </div>

      <div className="bg-card rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Original</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Final Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Transaction ID</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="text-center py-10 text-muted-foreground"
                >
                  Loading earnings…
                </TableCell>
              </TableRow>
            ) : earnings.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="text-center py-10 text-muted-foreground"
                >
                  No earnings found.
                </TableCell>
              </TableRow>
            ) : (
              earnings?.map((row, i) => (
                <TableRow key={row?._id}>
                  {/* Serial */}
                  <TableCell className="text-muted-foreground">
                    {i + 1}
                  </TableCell>

                  {/* User */}
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-muted overflow-hidden shrink-0">
                        {row?.user?.profileImage ? (
                          <img
                            src={getImageUrl(row?.user.profileImage)}
                            alt={row?.user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                            {row?.user?.name?.charAt(0).toUpperCase() ?? "?"}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {row?.user?.name ?? "—"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {row?.user?.email ?? ""}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Plan */}
                  <TableCell>
                    <Badge
                      variant={
                        row?.subscriptionPlanName === "premium"
                          ? "default"
                          : "outline"
                      }
                    >
                      {capitalize(row?.subscriptionPlanName)}
                    </Badge>
                  </TableCell>

                  {/* Duration */}
                  <TableCell className="text-muted-foreground">
                    {row?.durationInMonths} Month
                    {row?.durationInMonths > 1 ? "s" : ""}
                  </TableCell>

                  {/* Original amount */}
                  <TableCell className="text-muted-foreground line-through">
                    ${row?.originalAmount.toFixed(2)}
                  </TableCell>

                  {/* Discount */}
                  <TableCell>
                    {row?.discountAmount > 0 ? (
                      <span className="text-green-600 text-sm font-medium">
                        −${row?.discountAmount.toFixed(2)}
                        {row?.discountCode && (
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({row?.discountCode})
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  {/* Final amount */}
                  <TableCell className="font-semibold text-foreground">
                    ${row?.finalAmount.toFixed(2)}
                  </TableCell>

                  {/* Date */}
                  <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                    {formatDate(row?.purchaseDate)}
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Badge
                      variant={
                        row?.status === "success" ? "default" : "secondary"
                      }
                      className={
                        row?.status === "success"
                          ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 border-0"
                          : ""
                      }
                    >
                      {capitalize(row?.status)}
                    </Badge>
                  </TableCell>

                  {/* Transaction ID */}
                  <TableCell className="text-xs text-muted-foreground font-mono truncate max-w-[140px]">
                    {row?.stripePaymentIntentId}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default Earnings;
