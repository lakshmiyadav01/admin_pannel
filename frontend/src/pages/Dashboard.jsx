import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, LogOut, RefreshCw, CheckCircle2, XCircle, Zap, ChevronDown,
  FileText, MessageSquare
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import StatsBar from "../components/StatsBar";
import ApplicationTable from "../components/ApplicationTable";
import {
  fetchApplications,
  approveOne,
  rejectOne,
  bulkApprove,
  bulkReject,
  autoApprove,
  deleteOne,
} from "../api";

const FILTERS = ["all", "pending", "approved", "rejected"];

export default function Dashboard() {
  const { logout } = useAuth();
  const [data, setData]           = useState([]);
  const [stats, setStats]         = useState(null);
  const [search, setSearch]       = useState("");
  const [filter, setFilter]       = useState("all");
  const [selected, setSelected]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bulkOpen, setBulkOpen]   = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data: d, stats: s } = await fetchApplications({
        ...(filter !== "all" ? { status: filter } : {}),
        ...(search ? { search } : {}),
      });
      setData(d);
      setStats(s);
      setSelected([]);
    } catch (err) {
      toast.error(err.message || "Failed to load data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const t = setTimeout(() => load(), search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const handleApprove = async (id) => {
    try {
      await approveOne(id);
      toast.success("Application approved ✅");
      load(true);
    } catch { toast.error("Failed to approve"); }
  };

  const handleReject = async (id) => {
    try {
      await rejectOne(id);
      toast.success("Application rejected");
      load(true);
    } catch { toast.error("Failed to reject"); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteOne(id);
      toast.success("Deleted successfully");
      load(true);
    } catch { toast.error("Failed to delete"); }
  };

  const handleBulkApprove = async () => {
    if (!selected.length) return toast.error("Select at least one row");
    try {
      const { count } = await bulkApprove(selected);
      toast.success(`${count} application(s) approved ✅`);
      setBulkOpen(false);
      load(true);
    } catch { toast.error("Bulk approve failed"); }
  };

  const handleBulkReject = async () => {
    if (!selected.length) return toast.error("Select at least one row");
    try {
      const { count } = await bulkReject(selected);
      toast.success(`${count} application(s) rejected`);
      setBulkOpen(false);
      load(true);
    } catch { toast.error("Bulk reject failed"); }
  };

  const handleAutoApprove = async () => {
    try {
      const { count } = await autoApprove();
      toast.success(`⚡ Auto-approved ${count} pending application(s)!`);
      load(true);
    } catch { toast.error("Auto approve failed"); }
  };

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      transition={{ duration: 0.6 }}
      className="min-h-screen" 
      style={{ background: "var(--bg-primary)" }}
    >
      <div className="bg-mesh" />

      {/* ── Topbar ────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-50 px-6 py-4 flex items-center justify-between"
        style={{
          background: "rgba(10,10,15,0.85)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)" }}
          >
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold gradient-text leading-none">SSSAM Admin</h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
              Certificate Management
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleAutoApprove}
            className="btn-action flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold"
            style={{
              background: "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(6,182,212,0.2))",
              border: "1px solid rgba(16,185,129,0.3)",
              color: "#10b981",
              boxShadow: "0 0 15px rgba(16,185,129,0.15)"
            }}
          >
            <Zap size={15} />
            Auto Approve All
          </button>

          <button
            onClick={() => load(true)}
            className="btn-action w-10 h-10 flex items-center justify-center rounded-xl"
            style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}
            title="Refresh Data"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          </button>

          <button
            onClick={logout}
            className="btn-action flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-500 hover:text-red-400 transition-colors"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </header>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <StatsBar stats={stats} />

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          {/* Search */}
          <div className="relative flex-1 min-w-56">
            <Search
              size={15}
              className="absolute left-4 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-secondary)" }}
            />
            <input
              type="text"
              placeholder="Search by name, email, course, phone, or ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="saas-input w-full pl-11 pr-4 py-3 rounded-xl text-sm"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
                outline: "none",
              }}
            />
          </div>

          {/* Filter tabs */}
          <div
            className="flex items-center rounded-xl p-1 gap-1"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)" }}
          >
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all duration-200"
                style={{
                  background: filter === f ? "var(--accent)" : "transparent",
                  color: filter === f ? "#fff" : "var(--text-secondary)",
                  boxShadow: filter === f ? "0 0 15px var(--accent-glow)" : "none",
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Bulk actions dropdown */}
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={selected.length === 0}
              onClick={() => setBulkOpen((v) => !v)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
              style={{
                background: selected.length ? "rgba(139,92,246,0.15)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${selected.length ? "rgba(139,92,246,0.4)" : "var(--border)"}`,
                color: selected.length ? "#a78bfa" : "var(--text-secondary)",
                cursor: selected.length ? "pointer" : "not-allowed",
              }}
            >
              Bulk Actions ({selected.length})
              <ChevronDown size={14} className={`transition-transform ${bulkOpen ? "rotate-180" : ""}`} />
            </motion.button>

            <AnimatePresence>
              {bulkOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 top-12 z-50 rounded-xl overflow-hidden"
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
                    minWidth: 160,
                  }}
                >
                  <button
                    onClick={handleBulkApprove}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors text-left"
                    style={{ color: "#10b981" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(16,185,129,0.1)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <CheckCircle2 size={14} /> Approve Selected
                  </button>
                  <button
                    onClick={handleBulkReject}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors text-left"
                    style={{ color: "#ef4444", borderTop: "1px solid var(--border)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.1)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <XCircle size={14} /> Reject Selected
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Selection info bar */}
        <AnimatePresence>
          {selected.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 px-4 py-3 rounded-xl text-sm flex items-center justify-between"
              style={{
                background: "rgba(139,92,246,0.1)",
                border: "1px solid rgba(139,92,246,0.3)",
                color: "#a78bfa",
              }}
            >
              <span>
                <strong>{selected.length}</strong> row(s) selected
              </span>
              <button
                onClick={() => setSelected([])}
                className="text-xs underline"
                style={{ color: "var(--text-secondary)" }}
              >
                Clear
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Table */}
        <ApplicationTable
          data={data}
          selected={selected}
          onToggleSelect={toggleSelect}
          onToggleAll={setSelected}
          onApprove={handleApprove}
          onReject={handleReject}
          onDelete={handleDelete}
          loading={loading}
          expandedId={expandedId}
          onToggleExpand={toggleExpand}
        />

        <p className="text-center text-xs mt-8 opacity-50 tracking-wide uppercase font-semibold" style={{ color: "var(--text-secondary)" }}>
          Showing {data.length} of {stats?.total || 0} application(s)
        </p>
      </main>
    </motion.div>
  );
}
