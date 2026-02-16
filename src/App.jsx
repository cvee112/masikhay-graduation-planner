import { useState, useRef, useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";

const MONTHS = ["Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026", "Jul 2026", "Aug 2026"];
const MONTH_STARTS = [0, 1, 2, 3, 4, 5, 6];
const TOTAL_WEEKS = 28; // ~7 months

const CATEGORIES = {
  admin: { label: "Admin & Coordination", color: "#2563eb", bg: "#dbeafe" },
  program: { label: "Program & Content", color: "#7c3aed", bg: "#ede9fe" },
  logistics: { label: "Logistics & Venue", color: "#0891b2", bg: "#cffafe" },
  comms: { label: "Communications", color: "#c2410c", bg: "#fff7ed" },
  final: { label: "Final Preparations", color: "#15803d", bg: "#dcfce7" },
};

const TASKS = [
  // Admin & Coordination
  { id: 1, name: "Meeting with Sir Dylan (ITRU)", category: "admin", startWeek: 2, endWeek: 2, milestone: true, note: "Feb 2026 – ITRU coordination" },
  { id: 2, name: "Form Graduation Committee", category: "admin", startWeek: 1, endWeek: 3, note: "9 members: 5 council + 4 volunteers, Carl as acting head" },
  { id: 3, name: "Budget Planning & Approval", category: "admin", startWeek: 3, endWeek: 7, note: "Collect contributions, sponsors" },
  { id: 4, name: "Coordination with PGH Admin", category: "admin", startWeek: 4, endWeek: 20, note: "Ongoing clearance & approvals" },

  // Program & Content
  { id: 5, name: "Keynote Speaker Selection", category: "program", startWeek: 5, endWeek: 10, note: "Invite & confirm speaker" },
  { id: 6, name: "Program Flow Design", category: "program", startWeek: 8, endWeek: 14, note: "Ceremony order, scripts" },
  { id: 7, name: "Awards & Recognition List", category: "program", startWeek: 23, endWeek: 24, note: "From admin – expect last-minute release ~Aug 1" },
  { id: 8, name: "Speeches & AVP Production", category: "program", startWeek: 12, endWeek: 22, note: "Video editing, testimonials" },
  { id: 19, name: "Pre-Grad Reels", category: "comms", startWeek: 18, endWeek: 24, note: "Highlight reels, behind-the-scenes, intern memories" },

  // Logistics & Venue
  { id: 9, name: "Venue Scouting & Booking", category: "logistics", startWeek: 2, endWeek: 8, note: "Canvassing started Feb 16" },
  { id: 11, name: "Baccalaureate Mass", category: "program", startWeek: 23, endWeek: 24, note: "Coordinate with chaplaincy, venue, liturgy" },
  { id: 12, name: "Photo & Video Team", category: "logistics", startWeek: 10, endWeek: 20, note: "Book photographer/videographer" },

  // Communications
  { id: 13, name: "Graduation Invitations", category: "comms", startWeek: 14, endWeek: 20, note: "Design, print, distribute" },
  { id: 14, name: "Social Media & Announcements", category: "comms", startWeek: 12, endWeek: 24, note: "Countdown posts, teasers" },
  { id: 15, name: "Souvenir Program Design", category: "comms", startWeek: 16, endWeek: 22, note: "Layout, print" },

  // Final Preparations
  { id: 16, name: "Dry Run / Rehearsal", category: "final", startWeek: 22, endWeek: 23, note: "Full walkthrough" },
  { id: 17, name: "Final Venue Setup", category: "final", startWeek: 23, endWeek: 24, note: "Decor, tech, seating" },
  { id: 18, name: "🎓 GRADUATION DAY", category: "final", startWeek: 24, endWeek: 24, milestone: true, note: "Batch Masikhay 2026 – 1st week of August!" },
];

export default function GanttChart() {
  const [hoveredTask, setHoveredTask] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const scrollRef = useRef(null);
  const [filter, setFilter] = useState("all");

  const filteredTasks = filter === "all" ? TASKS : TASKS.filter(t => t.category === filter);

  const handleMouseMove = (e, task) => {
    setHoveredTask(task);
    setTooltipPos({ x: e.clientX, y: e.clientY });
  };

  // Dynamic current week indicator (Feb 1 2026 = week 0)
  const feb1 = new Date(2026, 1, 1);
  const now = new Date();
  const currentWeek = Math.max(0, Math.floor((now - feb1) / (7 * 24 * 60 * 60 * 1000)));

  return (
    <div style={{
      fontFamily: "'IBM Plex Sans', 'SF Pro Display', -apple-system, sans-serif",
      background: "#0a0f1a",
      color: "#e2e8f0",
      minHeight: "100vh",
      padding: "0",
      position: "relative",
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        borderBottom: "1px solid rgba(99,102,241,0.2)",
        padding: "28px 32px 20px",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "4px" }}>
          <h1 style={{
            fontSize: "26px",
            fontWeight: 700,
            letterSpacing: "-0.5px",
            margin: 0,
            background: "linear-gradient(135deg, #818cf8, #6ee7b7)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            Batch Masikhay 2026
          </h1>
          <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>GRADUATION TIMELINE</span>
        </div>
        <p style={{ color: "#94a3b8", fontSize: "13px", margin: "6px 0 16px" }}>
          PGI Graduation Committee · Philippine General Hospital · Target: 1st Week of August 2026
        </p>

        {/* Category Filters */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            onClick={() => setFilter("all")}
            style={{
              padding: "5px 14px",
              borderRadius: "20px",
              border: filter === "all" ? "1.5px solid #818cf8" : "1.5px solid #334155",
              background: filter === "all" ? "rgba(129,140,248,0.15)" : "transparent",
              color: filter === "all" ? "#a5b4fc" : "#94a3b8",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >All Tasks</button>
          {Object.entries(CATEGORIES).map(([key, cat]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={{
                padding: "5px 14px",
                borderRadius: "20px",
                border: `1.5px solid ${filter === key ? cat.color : "#334155"}`,
                background: filter === key ? `${cat.color}22` : "transparent",
                color: filter === key ? cat.color : "#94a3b8",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >{cat.label}</button>
          ))}
        </div>
      </div>

      {/* Chart Area */}
      <div ref={scrollRef} style={{ overflowX: "auto", padding: "0" }}>
        <div style={{ minWidth: "900px" }}>
          {/* Month Headers */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "220px 1fr",
            borderBottom: "1px solid #1e293b",
            position: "sticky",
            top: 0,
            zIndex: 10,
            background: "#0f172a",
          }}>
            <div style={{
              padding: "12px 20px",
              fontSize: "11px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              color: "#64748b",
              borderRight: "1px solid #1e293b",
            }}>Task</div>
            <div style={{ display: "flex", position: "relative" }}>
              {MONTHS.map((m, i) => (
                <div key={m} style={{
                  flex: 1,
                  textAlign: "center",
                  padding: "12px 0",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: i === 6 ? "#6ee7b7" : "#64748b",
                  borderRight: i < MONTHS.length - 1 ? "1px solid #1e293b" : "none",
                  background: i === 6 ? "rgba(110,231,183,0.05)" : "transparent",
                }}>
                  {m}
                  {i === 6 && <span style={{ display: "block", fontSize: "9px", color: "#6ee7b7", marginTop: "2px" }}>🎓 TARGET</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Task Rows */}
          {filteredTasks.map((task, idx) => {
            const cat = CATEGORIES[task.category];
            const barLeft = `${(task.startWeek / TOTAL_WEEKS) * 100}%`;
            const barWidth = `${(Math.max(task.endWeek - task.startWeek + 1, 1) / TOTAL_WEEKS) * 100}%`;
            const isMilestone = task.milestone;
            const isPast = task.endWeek < currentWeek;
            const isActive = task.startWeek <= currentWeek && task.endWeek >= currentWeek;

            return (
              <div
                key={task.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "220px 1fr",
                  borderBottom: "1px solid #111827",
                  background: isActive ? "rgba(99,102,241,0.04)" : idx % 2 === 0 ? "#0a0f1a" : "#0d1322",
                  transition: "background 0.15s",
                }}
                onMouseEnter={() => setHoveredTask(task)}
                onMouseLeave={() => setHoveredTask(null)}
              >
                {/* Task Name */}
                <div style={{
                  padding: "10px 16px",
                  fontSize: "13px",
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? "#e2e8f0" : isPast ? "#475569" : "#cbd5e1",
                  borderRight: "1px solid #1e293b",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}>
                  <span style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: isMilestone ? "2px" : "50%",
                    background: cat.color,
                    flexShrink: 0,
                    transform: isMilestone ? "rotate(45deg)" : "none",
                    boxShadow: isActive ? `0 0 8px ${cat.color}66` : "none",
                  }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{task.name}</span>
                </div>

                {/* Bar Area */}
                <div style={{ position: "relative", padding: "8px 0" }}>
                  {/* Month gridlines */}
                  {MONTHS.map((_, i) => (
                    <div key={i} style={{
                      position: "absolute",
                      left: `${((i * 4) / TOTAL_WEEKS) * 100}%`,
                      top: 0,
                      bottom: 0,
                      width: "1px",
                      background: "#1e293b",
                    }} />
                  ))}

                  {/* Today line */}
                  <div style={{
                    position: "absolute",
                    left: `${(currentWeek / TOTAL_WEEKS) * 100}%`,
                    top: 0,
                    bottom: 0,
                    width: "2px",
                    background: "#f59e0b",
                    opacity: 0.5,
                    zIndex: 2,
                  }} />

                  {/* Task Bar */}
                  {isMilestone ? (
                    <div style={{
                      position: "absolute",
                      left: barLeft,
                      top: "50%",
                      transform: "translate(-50%, -50%) rotate(45deg)",
                      width: "14px",
                      height: "14px",
                      background: cat.color,
                      boxShadow: `0 0 12px ${cat.color}88`,
                      zIndex: 3,
                      borderRadius: "2px",
                    }} />
                  ) : (
                    <div style={{
                      position: "absolute",
                      left: barLeft,
                      width: barWidth,
                      top: "50%",
                      transform: "translateY(-50%)",
                      height: "22px",
                      background: `linear-gradient(90deg, ${cat.color}cc, ${cat.color}88)`,
                      borderRadius: "4px",
                      zIndex: 3,
                      opacity: isPast ? 0.4 : 1,
                      boxShadow: isActive ? `0 0 10px ${cat.color}44` : "none",
                      transition: "all 0.2s",
                    }}>
                      {/* Progress fill for active tasks */}
                      {isActive && (
                        <div style={{
                          position: "absolute",
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: `${((currentWeek - task.startWeek) / (task.endWeek - task.startWeek + 1)) * 100}%`,
                          background: `${cat.color}`,
                          borderRadius: "4px 0 0 4px",
                          opacity: 0.4,
                        }} />
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend & Info */}
      <div style={{
        padding: "20px 32px",
        borderTop: "1px solid #1e293b",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px", fontSize: "12px", color: "#64748b" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "2px", height: "14px", background: "#f59e0b", display: "inline-block" }} />
            Today ({new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })})
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "10px", height: "10px", background: "#6366f1", borderRadius: "2px", transform: "rotate(45deg)", display: "inline-block" }} />
            Milestone
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "24px", height: "10px", background: "linear-gradient(90deg, #6366f1cc, #6366f188)", borderRadius: "3px", display: "inline-block" }} />
            Task Duration
          </span>
        </div>
        <div style={{ fontSize: "11px", color: "#475569" }}>
          {TASKS.length} tasks · {TASKS.filter(t => t.milestone).length} milestones · Feb–Aug timeline
        </div>
      </div>

      {/* Tooltip */}
      {hoveredTask && (
        <div style={{
          position: "fixed",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          background: "#1e293b",
          border: "1px solid #334155",
          borderRadius: "10px",
          padding: "12px 18px",
          zIndex: 100,
          maxWidth: "400px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <span style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: CATEGORIES[hoveredTask.category].color,
            }} />
            <strong style={{ fontSize: "13px", color: "#f1f5f9" }}>{hoveredTask.name}</strong>
          </div>
          <div style={{ fontSize: "12px", color: "#94a3b8" }}>
            {hoveredTask.note}
          </div>
          <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>
            {CATEGORIES[hoveredTask.category].label} · Week {hoveredTask.startWeek}–{hoveredTask.endWeek}
          </div>
        </div>
      )}
      <Analytics />
    </div>
  );
}
