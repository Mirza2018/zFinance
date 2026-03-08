import { useState } from "react";
import { MoreVertical, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import UserDetailsModal from "@/components/UserDetailsModal";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import picture from "../assets/pic.png";

const allUsers = Array.from({ length: 80 }, (_, i) => ({
  id: `#CM980${i + 1}`,
  name: "Natali Craig",
  email: "Tanvirahmed76@gmail.com",
  username: "tanver.ahmead.santo.1/",
  date: "Just now",
  plan: i % 3 === 0 ? "Premium" : i % 3 === 1 ? "Free" : "Deluxe",
}));

const ITEMS_PER_PAGE = 15;

const DashboardUsers = () => {
  const [users, setUsers] = useState(allUsers);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterPlan, setFilterPlan] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<typeof allUsers[0] | null>(null);
  const [menuOpen, setMenuOpen] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) setUsers(prev => prev.filter(u => u.id !== deleteId));
    setDeleteOpen(false);
    setDeleteId(null);
  };

  const filtered = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesPlan = !filterPlan || u.plan === filterPlan;
    return matchesSearch && matchesPlan;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-foreground">All Users</h1>
          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="p-2 rounded-lg hover:bg-muted text-muted-foreground"
            >
              <Filter size={18} />
            </button>
            {filterOpen && (
              <div className="absolute left-0 top-10 bg-card border border-border rounded-lg shadow-lg z-50 py-1 w-40">
                {[null, "Free", "Premium", "Deluxe"].map((p) => (
                  <button
                    key={p ?? "all"}
                    onClick={() => {
                      setFilterPlan(p);
                      setFilterOpen(false);
                      setPage(1);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-muted ${filterPlan === p ? "text-primary font-medium" : "text-foreground"}`}
                  >
                    {p ?? "All Users"}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="relative w-full sm:w-64">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {[
                  "Serial",
                  "User",
                  "Email",
                  "User Name",
                  "Date & Time",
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
              {paginated.map((u, i) => (
                <tr
                  key={i}
                  className="border-b border-border last:border-0 hover:bg-muted/50"
                >
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.id}
                  </td>
                  <td className="px-4 py-3 text-sm flex items-center gap-2">
                    {/* <div className="w-7 h-7 rounded-full bg-muted shrink-0" /> */}
                    <img
                      src={picture}
                      alt=""
                      className="size-7 aspect-square rounded-full bg-muted"
                    />
                    <span className="text-foreground">{u.name}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.email}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.username}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.date}
                  </td>
                  <td className="px-4 py-3 text-sm relative">
                    <button
                      onClick={() => setMenuOpen(menuOpen === i ? null : i)}
                      className="p-1 rounded hover:bg-muted"
                    >
                      <MoreVertical
                        size={16}
                        className="text-muted-foreground"
                      />
                    </button>
                    {menuOpen === i && (
                      <div className="absolute right-4 top-10 bg-card border border-border rounded-lg shadow-lg z-50 py-1 w-28">
                        <button
                          onClick={() => {
                            setSelectedUser(u);
                            setMenuOpen(null);
                          }}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-muted text-foreground"
                        >
                          View
                        </button>
                        <button
                          onClick={() => {
                            handleDelete(u.id);
                            setMenuOpen(null);
                          }}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-muted text-destructive"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end gap-1">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="p-2 rounded-lg hover:bg-muted disabled:opacity-30"
        >
          <ChevronLeft size={18} />
        </button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(
          (p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-medium ${page === p ? "bg-primary text-primary-foreground" : "hover:bg-muted text-foreground"}`}
            >
              {p}
            </button>
          ),
        )}
        <button
          onClick={() => setPage(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="p-2 rounded-lg hover:bg-muted disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
      </div>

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
