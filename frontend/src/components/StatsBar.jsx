import { motion } from "framer-motion";
import { Users, CheckCircle2, XCircle, Clock } from "lucide-react";

const iconMap = {
  total:    { icon: Users,         color: "#8b5cf6", bg: "rgba(139,92,246,0.15)", glow: "rgba(139,92,246,0.3)" },
  approved: { icon: CheckCircle2,  color: "#10b981", bg: "rgba(16,185,129,0.15)", glow: "rgba(16,185,129,0.3)" },
  rejected: { icon: XCircle,       color: "#ef4444", bg: "rgba(239,68,68,0.15)", glow: "rgba(239,68,68,0.3)"  },
  pending:  { icon: Clock,         color: "#f59e0b", bg: "rgba(245,158,11,0.15)", glow: "rgba(245,158,11,0.3)" },
};

const labels = {
  total: "Total Applications",
  approved: "Approved",
  rejected: "Rejected",
  pending: "Pending Review",
};

export default function StatsBar({ stats }) {
  const cards = ["total", "pending", "approved", "rejected"];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((key, i) => {
        const { icon: Icon, color, bg, glow } = iconMap[key];
        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="saas-card glass rounded-2xl p-6 relative overflow-hidden group"
            style={{ border: "1px solid var(--border)" }}
          >
            {/* Subtle glow background */}
            <div 
              className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-20 transition-opacity duration-300 group-hover:opacity-40"
              style={{ background: color }}
            />
            
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                style={{ background: bg, boxShadow: `0 0 15px ${glow}` }}
              >
                <Icon size={24} style={{ color }} />
              </div>
            </div>
            <div className="relative z-10">
              <p className="text-4xl font-extrabold tracking-tight" style={{ color }}>
                {stats?.[key] ?? 0}
              </p>
              <p className="text-sm mt-1 font-medium tracking-wide uppercase" style={{ color: "var(--text-secondary)" }}>
                {labels[key]}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
