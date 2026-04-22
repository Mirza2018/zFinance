"use client";

import { useState } from "react";
import { MoreVertical, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import UserDetailsModal from "@/components/UserDetailsModal";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { toast } from "sonner";
import { getImageUrl } from "@/redux/getBaseUrl"; // keep your existing import
import {
  useGetAllUsersQuery,
  useLazyGetUserDetailsQuery,
  useDeleteUserMutation,
} from "@/redux/api/adminApi"; // adjust path

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserFromApi {
  _id: string;
  fullName: string;
  name: string;
  email: string;
  profileImage: string;
  plan: string;
  status: string;
  createdAt: string;
}

const usersPlan = [
  { name: "Premium", value: "premium" },
  { name: "Deluxe", value: "deluxe" },
  { name: "Free", value: "free" },
];

function cleanQueryParams(obj: Record<string, any>): Record<string, any> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v != null && v !== ""),
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

const DashboardUsers = () => {
  // ── Filters / pagination state ─────────────────────────────────────────────
  const [filterOpen, setFilterOpen] = useState(false);
  const [userFilter, setUserFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState("15");

  // ── Action state ───────────────────────────────────────────────────────────
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // ── API hooks ──────────────────────────────────────────────────────────────
  const { data, isLoading } = useGetAllUsersQuery(
    cleanQueryParams({
      page: currentPage,
      limit: rowsPerPage,
      searchTerm: searchTerm || undefined,
      plan: userFilter || undefined,
    }),
  );

  const [getUserDetails, { isFetching: isLoadingDetails }] =
    useLazyGetUserDetailsQuery();
  const [deleteUser] = useDeleteUserMutation();

  const usersData: UserFromApi[] = data?.data ?? [];
  const pagination = data?.meta;
  const totalPages = pagination?.totalPage ?? 1;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleView = async (userId: string) => {
    setMenuOpen(null);
    try {
      const res = await getUserDetails(userId).unwrap();
      setSelectedUser(res.data);
    } catch {
      toast.error("Failed to load user details");
    }
  };

  const handleDelete = (id: string) => {
    setMenuOpen(null);
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteUser(deleteId).unwrap();
      toast.success("User deleted successfully");
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setDeleteOpen(false);
      setDeleteId(null);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-foreground">All Users</h1>

          {/* Plan filter */}
          <Popover open={filterOpen} onOpenChange={setFilterOpen}>
            <PopoverTrigger asChild>
              <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                <Filter size={18} className="text-muted-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-44 p-2" align="start">
              <button
                onClick={() => {
                  setUserFilter(null);
                  setCurrentPage(1);
                  setFilterOpen(false);
                }}
                className={`w-full text-left px-3 py-1.5 rounded text-sm ${!userFilter ? "bg-muted font-medium" : "hover:bg-muted"}`}
              >
                All Users
              </button>
              {usersPlan.map((t) => (
                <button
                  key={t.value}
                  onClick={() => {
                    setUserFilter(t.value);
                    setCurrentPage(1);
                    setFilterOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded text-sm ${userFilter === t.value ? "bg-muted font-medium" : "hover:bg-muted"}`}
                >
                  {t.name}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto pb-20">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {[
                  "#",
                  "User",
                  "Email",
                  "Username",
                  "Date & Time",
                  "Plan",
                  "Action",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-sm font-semibold text-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-sm text-muted-foreground"
                  >
                    Loading users…
                  </td>
                </tr>
              ) : usersData.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-sm text-muted-foreground"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                usersData.map((u, i) => (
                  <tr
                    key={u?._id}
                    className="border-b border-border last:border-0 hover:bg-muted/50"
                  >
                    {/* Serial */}
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {pagination
                        ? (pagination.page - 1) * pagination.limit + i + 1
                        : i + 1}
                    </td>

                    {/* User */}
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-muted overflow-hidden shrink-0">
                          {u?.profileImage ? (
                            <img
                              src={getImageUrl(u?.profileImage)}
                              alt={u?.fullName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                              {(u?.fullName || u?.name).charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <span className="text-foreground capitalize">
                          {u?.fullName || u?.name}
                        </span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {u?.email}
                    </td>

                    {/* Username */}
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {u?.name}
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {new Date(u?.createdAt).toLocaleString()}
                    </td>

                    {/* Plan */}
                    <td className="px-4 py-3 text-sm capitalize text-muted-foreground">
                      {u?.plan}
                    </td>

                    {/* Action */}
                    <td className="px-4 py-3 text-sm relative">
                      <button
                        onClick={() =>
                          setMenuOpen(menuOpen === u?._id ? null : u?._id)
                        }
                        className="p-1 rounded hover:bg-muted"
                      >
                        <MoreVertical
                          size={16}
                          className="text-muted-foreground"
                        />
                      </button>
                      {menuOpen === u?._id && (
                        <div className="absolute right-4 top-10 bg-card border border-border rounded-lg shadow-lg z-50 py-1 w-28">
                          <button
                            onClick={() => handleView(u?._id)}
                            disabled={isLoadingDetails}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-muted text-foreground disabled:opacity-50"
                          >
                            {isLoadingDetails ? "Loading…" : "View"}
                          </button>
                          <button
                            onClick={() => handleDelete(u?._id)}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-muted text-destructive"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end gap-4 p-4 border-t border-border">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page</span>
          <Select
            value={rowsPerPage}
            onValueChange={(v) => {
              setRowsPerPage(v);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[70px] h-8 text-white bg-primary">
              {rowsPerPage}
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="15">15</SelectItem>
              <SelectItem value="20">20</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span className="text-sm text-muted-foreground">
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-transparent"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            {"<<"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-transparent"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            {"<"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-transparent"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            {">"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-transparent"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            {">>"}
          </Button>
        </div>
      </div>

      {/* Modals */}
      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default DashboardUsers;
