import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, XCircle, Trash2, Calendar, Mail, BookOpen, Phone,
  Hash, MapPin, Clock, Award
} from "lucide-react";
import { format } from "date-fns";

const statusConfig = {
  Pending:  { label: "Pending",  cls: "badge-pending"  },
  Approved: { label: "Approved", cls: "badge-approved" },
  Rejected: { label: "Rejected", cls: "badge-rejected" },
};

export default function ApplicationTable({
  data,
  selected,
  onToggleSelect,
  onToggleAll,
  onApprove,
  onReject,
  onDelete,
  loading,
  expandedId,
  onToggleExpand,
}) {
  const allSelected = data.length > 0 && selected.length === data.length;

  if (!loading && data.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass rounded-2xl p-16 text-center"
      >
        <div className="text-5xl mb-4">📭</div>
        <p className="text-lg font-semibold" style={{ color: "var(--text-secondary)" }}>
          No applications found
        </p>
      </motion.div>
    );
  }

  return (
    <div className="glass rounded-2xl overflow-hidden shadow-2xl relative" style={{ border: "1px solid var(--border)" }}>
      {/* Table header */}
      <div
        className="grid items-center px-5 py-4 text-xs font-bold uppercase tracking-widest sticky top-0 z-20 backdrop-blur-md"
        style={{
          color: "var(--text-secondary)",
          background: "rgba(10,10,15,0.85)",
          borderBottom: "1px solid var(--border)",
          gridTemplateColumns: "40px 60px 1fr 1fr 100px 90px 100px 130px",
          gap: "12px",
        }}
      >
        <input
          type="checkbox"
          checked={allSelected}
          onChange={() => onToggleAll(allSelected ? [] : data.map((d) => d._id))}
          className="w-4 h-4 accent-violet-500 cursor-pointer"
        />
        <span className="opacity-70">ID</span>
        <span className="opacity-70">Applicant</span>
        <span className="opacity-70">Course</span>
        <span className="opacity-70">Type</span>
        <span className="opacity-70">Duration</span>
        <span className="opacity-70">Status</span>
        <span className="text-right opacity-70">Actions</span>
      </div>

      {/* Rows */}
      {data.length === 0 ? (
        <div className="p-10 text-center" style={{ color: "var(--text-secondary)" }}>
          {loading ? "Loading..." : "No applications found"}
        </div>
      ) : (
        <motion.div 
          className="flex flex-col"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
          }}
        >
          {data.map((item) => {
            const isSelected = selected.includes(item._id);
            const isExpanded = expandedId === item._id;
            const cfg = statusConfig[item.status] || statusConfig.Pending;
            const date = item.createdAt ? format(new Date(item.createdAt), "MMM d, yyyy") : "—";

            return (
              <motion.div
                key={item._id}
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0 }
                }}
                className="border-t transition-colors"
                style={{ borderColor: "var(--border)" }}
              >
                {/* Main row */}
                <div
                  className="saas-row grid items-center px-5 py-4 cursor-pointer relative"
                  style={{
                    gridTemplateColumns: "40px 60px 1fr 1fr 100px 90px 100px 130px",
                    gap: "12px",
                    background: isSelected
                      ? "rgba(139,92,246,0.06)"
                      : isExpanded
                      ? "rgba(255,255,255,0.02)"
                      : "transparent",
                  }}
                  onClick={() => onToggleExpand(item._id)}
                >
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(item._id)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-4 h-4 accent-violet-500 cursor-pointer"
                  />

                  {/* Application ID */}
                  <span className="text-xs font-mono" style={{ color: "var(--accent-2)" }}>
                    {item.applicationId || "—"}
                  </span>

                  {/* Name + Email */}
                  <div>
                    <p className="font-semibold text-sm">{item.fullName}</p>
                    <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
                      <Mail size={10} /> {item.email || "—"}
                    </p>
                  </div>

                  {/* Course */}
                  <div className="flex items-center gap-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                    <BookOpen size={13} />
                    {item.course}
                  </div>

                  {/* Certificate Type */}
                  <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                    {item.certificateType || "—"}
                  </span>

                  {/* Duration */}
                  <span className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--accent-2)" }}>
                    <Clock size={12} />
                    {item.duration || "N/A"}
                  </span>

                  {/* Status badge */}
                  <span className={`${cfg.cls} inline-flex items-center justify-center px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide uppercase w-fit min-w-[80px]`}>
                    {cfg.label}
                  </span>

                  {/* Actions */}
                  <div
                    className="flex items-center justify-end gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.status !== "Approved" && (
                      <button
                        onClick={() => onApprove(item._id)}
                        className="btn-action w-9 h-9 flex items-center justify-center rounded-xl"
                        style={{ background: "rgba(16,185,129,0.15)", color: "#10b981", boxShadow: "0 0 10px rgba(16,185,129,0.15)" }}
                        title="Approve"
                      >
                        <CheckCircle2 size={18} />
                      </button>
                    )}
                    {item.status !== "Rejected" && (
                      <button
                        onClick={() => onReject(item._id)}
                        className="btn-action w-9 h-9 flex items-center justify-center rounded-xl"
                        style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", boxShadow: "0 0 10px rgba(239,68,68,0.15)" }}
                        title="Reject"
                      >
                        <XCircle size={18} />
                      </button>
                    )}
                    <button
                      onClick={() => onDelete(item._id)}
                      className="btn-action w-9 h-9 flex items-center justify-center rounded-xl"
                      style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Expanded detail panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="px-5 pb-4 overflow-hidden"
                      style={{ background: "rgba(255,255,255,0.02)" }}
                    >
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-5 mt-2" style={{ borderTop: "1px solid var(--border)" }}>
                        <DetailItem icon={<Phone size={14} />}  label="Phone" value={item.phoneNumber} />
                        <DetailItem icon={<Calendar size={14} />} label="DOB" value={item.dateOfBirth ? format(new Date(item.dateOfBirth), "MMM d, yyyy") : "—"} />
                        <DetailItem icon={<MapPin size={14} />}  label="Address" value={item.address} />
                        <DetailItem icon={<Clock size={14} />}   label="Duration" value={item.duration} />
                        <DetailItem icon={<Calendar size={14} />} label="Applied On" value={date} />
                        <DetailItem icon={<Award size={14} />}   label="Cert No." value={item.certificateNumber || "Not issued"} />
                        <DetailItem icon={<Calendar size={14} />} label="Issue Date" value={item.issueDate ? format(new Date(item.issueDate), "MMM d, yyyy") : "—"} />
                        <DetailItem icon={<Hash size={14} />}    label="Remarks" value={item.remarks || "None"} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Refreshing data...</p>
        </div>
      )}
    </div>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div 
        className="mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center" 
        style={{ background: "rgba(255,255,255,0.04)", color: "var(--accent-2)" }}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold tracking-wide uppercase" style={{ color: "var(--text-secondary)" }}>{label}</p>
        <p className="text-sm mt-1 font-medium text-white">{value || "—"}</p>
      </div>
    </div>
  );
}
