"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { getSection, saveSection } from "@/lib/store";
import gsap from "gsap";

/* ═══════ CYNTRA CONFIG ═══════ */
const STATUSES = ["Todo", "In Progress", "In Review", "Done"];
const PRIORITIES = ["urgent", "high", "medium", "low"];
const TAGS = ["Engineering", "Design", "Product", "Platform", "Docs", "DevOps", "Team", "Other"];

// Updated to high-contrast neon cyberpunk colors
const STATUS_CFG = {
    "Todo": { color: "#888888", bg: "rgba(255,255,255,0.05)", dot: "#555555" },
    "In Progress": { color: "#FF4522", bg: "rgba(255,69,34,0.15)", dot: "#FF4522" }, // CYNTRA Orange
    "In Review": { color: "#00E5FF", bg: "rgba(0,229,255,0.15)", dot: "#00E5FF" }, // Neon Cyan
    "Done": { color: "#39FF14", bg: "rgba(57,255,20,0.1)", dot: "#39FF14" }, // Neon Lime
};

const PRIORITY_CFG = {
    urgent: { color: "#FF003C", label: "URGENT" },
    high: { color: "#FF4522", label: "HIGH" },
    medium: { color: "#FACC15", label: "MEDIUM" },
    low: { color: "#555555", label: "LOW" },
};

// Cyberpunk avatar pool
const AVATAR_POOL = ["#FF4522", "#00E5FF", "#FF0055", "#39FF14", "#B026FF", "#FFDD00"];
const avatarBg = (s) => AVATAR_POOL[(s || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_POOL.length];

/* ═══════ SHARED INPUT STYLES (Sharpened) ═══════ */
const INPUT_STYLE = {
    background: "rgba(0,0,0,0.4)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "4px", // Sharper corners
    color: "#FFFFFF",
    fontFamily: "'Space Mono', ui-monospace, SFMono-Regular, monospace", // Technical font
    fontSize: 12,
    outline: "none",
    padding: "10px 14px",
    width: "100%",
    transition: "all 0.2s ease-out",
};

const handleFocusOn = (e) => {
    e.currentTarget.style.borderColor = "#FF4522";
    e.currentTarget.style.boxShadow = "0 0 10px rgba(255,69,34,0.2)";
};
const handleFocusOff = (e) => {
    e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
    e.currentTarget.style.boxShadow = "none";
};

/* ═══════ FIELD LABEL ═══════ */
function FieldGroup({ label, children }) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{ color: "#FF4522" }}>
                {label}
            </span>
            {children}
        </div>
    );
}

/* ═══════ DROPDOWN ═══════ */
function Dropdown({ value, options, onChange }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        const close = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, [open]);

    const cur = options.find(o => (o.value ?? o) === value);
    const label = cur?.label ?? cur ?? value;
    const dot = cur?.color;

    return (
        <div ref={rootRef} className="relative">
            <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); setOpen(v => !v); }}
                className="flex items-center gap-2 w-full text-[12px] font-mono text-left uppercase tracking-wider transition-all"
                style={{
                    ...INPUT_STYLE,
                    color: dot || "rgba(255,255,255,0.8)",
                    borderColor: open ? "#FF4522" : "rgba(255,255,255,0.1)"
                }}>
                {dot && <span className="w-2 h-2" style={{ background: dot }} />}
                <span className="flex-1 truncate">{label}</span>
                <svg viewBox="0 0 10 10" fill="none" className="w-2.5 h-2.5 flex-shrink-0"
                    style={{ color: "#FF4522", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
                    <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                </svg>
            </button>

            {open && (
                <div className="absolute left-0 top-full mt-2 z-[200] overflow-hidden min-w-full"
                    style={{ background: "#050505", border: "1px solid #FF4522", boxShadow: "0 0 20px rgba(255,69,34,0.15)" }}>
                    <div className="flex flex-col">
                        {options.map(opt => {
                            const v = opt.value ?? opt;
                            const l = opt.label ?? opt;
                            const c = opt.color;
                            const active = v === value;

                            return (
                                <button key={v} type="button"
                                    onMouseDown={(e) => { e.preventDefault(); onChange(v); setOpen(false); }}
                                    className="flex items-center gap-3 w-full px-4 py-3 text-left text-[11px] font-mono uppercase tracking-widest transition-colors"
                                    style={{
                                        background: active ? "rgba(255,69,34,0.15)" : "transparent",
                                        color: active ? (c || "#FF4522") : (c || "rgba(255,255,255,0.5)"),
                                        borderBottom: "1px solid rgba(255,255,255,0.05)"
                                    }}
                                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
                                    {c && <span className="w-2 h-2" style={{ background: c }} />}
                                    <span className="flex-1">{l}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ═══════ STATUS BADGE ═══════ */
function StatusBadge({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const cfg = STATUS_CFG[value] || STATUS_CFG["Todo"];

    useEffect(() => {
        if (!open) return;
        const close = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, [open]);

    return (
        <div ref={rootRef} className="relative flex-shrink-0">
            <button type="button"
                onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(v => !v); }}
                className="px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-widest border"
                style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.color }}>
                {value}
            </button>
            {open && (
                <div className="absolute left-0 top-full mt-2 z-[200] min-w-[160px]"
                    style={{ background: "#050505", border: "1px solid rgba(255,255,255,0.2)", boxShadow: "0 10px 30px rgba(0,0,0,0.9)" }}>
                    <div className="flex flex-col">
                        {STATUSES.map(s => {
                            const c = STATUS_CFG[s];
                            return (
                                <button key={s} type="button"
                                    onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onChange(s); setOpen(false); }}
                                    className="flex items-center gap-3 w-full px-4 py-3 text-[10px] font-mono uppercase tracking-widest transition-colors"
                                    style={{ background: s === value ? c.bg : "transparent", color: c.color, borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                                    onMouseEnter={e => { if (s !== value) e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                                    onMouseLeave={e => { if (s !== value) e.currentTarget.style.background = "transparent"; }}>
                                    <span className="w-2 h-2" style={{ background: c.dot }} />
                                    {s}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ═══════ ISSUE MODAL ═══════ */
function IssueModal({ issue, onClose, onSave, nextIdentifier }) {
    const isEdit = !!issue?.id;
    const panelRef = useRef(null);
    const titleRef = useRef(null);

    const [form, setForm] = useState(() => issue
        ? { ...issue }
        : { title: "", description: "", status: "Todo", priority: "medium", tag: "Engineering", assignee: "" }
    );
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => titleRef.current?.focus(), 60);
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        gsap.fromTo(panelRef.current,
            { opacity: 0, scale: 0.98, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "power3.out" });
        const onKey = (e) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const handleSave = async () => {
        if (!form.title.trim()) return;
        setSaving(true);
        await onSave({ ...form, identifier: issue?.identifier ?? nextIdentifier });
        setSaving(false);
    };

    const statusOptions = STATUSES.map(s => ({ value: s, label: s, color: STATUS_CFG[s].dot }));
    const priorityOptions = PRIORITIES.map(p => ({ value: p, label: PRIORITY_CFG[p].label, color: PRIORITY_CFG[p].color }));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: "rgba(5,5,5,0.9)", backdropFilter: "blur(4px)" }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>

            <div ref={panelRef}
                className="w-full sm:max-w-xl flex flex-col relative"
                style={{ background: "#0A0A0A", border: "1px solid #FF4522", boxShadow: "0 0 40px rgba(255,69,34,0.15)" }}>

                {/* HUD Corner Accents */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#FF4522]"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#FF4522]"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#FF4522]"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#FF4522]"></div>

                {/* Header */}
                <div className="flex items-center justify-between px-8 py-6 flex-shrink-0"
                    style={{ borderBottom: "1px solid rgba(255,69,34,0.2)" }}>
                    <div className="flex items-center gap-4">
                        <span className="px-2 py-1 text-[12px] font-mono font-bold tracking-widest text-black bg-[#FF4522]">
                            {issue?.identifier ?? nextIdentifier}
                        </span>
                        <h3 className="text-[18px] font-mono uppercase tracking-[0.2em] text-white">
                            {isEdit ? "Edit Sector" : "Initialize Task"}
                        </h3>
                    </div>
                    <button type="button" onClick={onClose}
                        className="text-[#FF4522] hover:text-white transition-colors">
                        <svg viewBox="0 0 14 14" fill="none" className="w-5 h-5">
                            <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="flex flex-col gap-6 px-8 py-8">
                    <FieldGroup label="Designation (Title)">
                        <input
                            ref={titleRef}
                            type="text"
                            value={form.title}
                            onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                            onKeyDown={(e) => { if (e.key === "Enter") handleSave(); }}
                            placeholder="Enter task parameters..."
                            style={INPUT_STYLE}
                            onFocus={handleFocusOn}
                            onBlur={handleFocusOff}
                        />
                    </FieldGroup>

                    <FieldGroup label="Log Data (Description)">
                        <textarea
                            value={form.description}
                            onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                            placeholder="Append contextual data..."
                            rows={3}
                            style={{ ...INPUT_STYLE, resize: "none", lineHeight: 1.7 }}
                            onFocus={handleFocusOn}
                            onBlur={handleFocusOff}
                        />
                    </FieldGroup>

                    <div className="grid grid-cols-2 gap-6">
                        <FieldGroup label="Current State">
                            <Dropdown value={form.status} options={statusOptions}
                                onChange={(v) => setForm(f => ({ ...f, status: v }))} />
                        </FieldGroup>

                        <FieldGroup label="Threat Level">
                            <Dropdown value={form.priority} options={priorityOptions}
                                onChange={(v) => setForm(f => ({ ...f, priority: v }))} />
                        </FieldGroup>

                        <FieldGroup label="Classification">
                            <Dropdown value={form.tag} options={TAGS}
                                onChange={(v) => setForm(f => ({ ...f, tag: v }))} />
                        </FieldGroup>

                        <FieldGroup label="Operative">
                            <input
                                type="text"
                                value={form.assignee}
                                onChange={(e) => setForm(f => ({ ...f, assignee: e.target.value }))}
                                placeholder="ID Code..."
                                style={INPUT_STYLE}
                                onFocus={handleFocusOn}
                                onBlur={handleFocusOff}
                            />
                        </FieldGroup>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-4 px-8 py-6 flex-shrink-0 bg-[#050505]"
                    style={{ borderTop: "1px solid rgba(255,69,34,0.2)" }}>
                    <button type="button" onClick={onClose}
                        className="px-6 py-3 text-[12px] font-mono uppercase tracking-widest text-gray-500 hover:text-white transition-colors">
                        Abort
                    </button>
                    <button type="button" onClick={handleSave}
                        disabled={saving || !form.title.trim()}
                        className="px-8 py-3 text-[12px] font-mono font-bold uppercase tracking-widest text-black transition-all"
                        style={{
                            background: form.title.trim() ? "#FF4522" : "#333333",
                            boxShadow: form.title.trim() ? "0 0 20px rgba(255,69,34,0.4)" : "none",
                            cursor: form.title.trim() ? "pointer" : "not-allowed",
                        }}
                        onMouseEnter={e => { if (form.title.trim()) e.currentTarget.style.background = "#FF6B52"; }}
                        onMouseLeave={e => { if (form.title.trim()) e.currentTarget.style.background = "#FF4522"; }}>
                        {saving ? "UPLOADING..." : isEdit ? "OVERWRITE DATA" : "EXECUTE TASK"}
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ═══════ ISSUE ROW ═══════ */
function IssueRow({ issue, onEdit, onDelete, onStatusChange, idx }) {
    const ref = useRef(null);
    const pc = PRIORITY_CFG[issue.priority] || PRIORITY_CFG.low;
    const bg = avatarBg(issue.assignee);

    useEffect(() => {
        gsap.fromTo(ref.current,
            { opacity: 0, x: -20 },
            { opacity: 1, x: 0, duration: 0.3, delay: idx * 0.05, ease: "power2.out" });
    }, []);

    return (
        <div ref={ref}
            className="flex items-center gap-4 group border-b"
            style={{ minHeight: 60, paddingLeft: 24, paddingRight: 24, borderColor: "rgba(255,255,255,0.05)", background: "#050505", transition: "all .2s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,69,34,0.05)"}
            onMouseLeave={e => e.currentTarget.style.background = "#050505"}>

            {/* Priority Bracket */}
            <div className="flex items-center gap-1" title={pc.label}>
                <span className="text-[#555] font-mono">[</span>
                <span className="w-2 h-2" style={{ background: pc.color, boxShadow: `0 0 8px ${pc.color}` }} />
                <span className="text-[#555] font-mono">]</span>
            </div>

            <StatusBadge value={issue.status} onChange={(v) => onStatusChange(issue.id, v)} />

            <span className="text-[12px] font-mono tracking-widest"
                style={{ color: "#FF4522", minWidth: 70 }}>
                {issue.identifier}
            </span>

            <span className="flex-1 text-[14px] font-mono tracking-wide truncate"
                style={{
                    color: issue.status === "Done" ? "rgba(255,255,255,0.2)" : "#FFFFFF",
                    textDecoration: issue.status === "Done" ? "line-through" : "none",
                }}>
                {issue.title}
            </span>

            {issue.tag && (
                <span className="hidden md:block text-[10px] font-mono uppercase tracking-widest px-3 py-1 flex-shrink-0 border border-gray-800 text-gray-400">
                    {issue.tag}
                </span>
            )}

            {issue.assignee ? (
                <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center text-[10px] font-mono font-bold border"
                    title={issue.assignee}
                    style={{ background: "rgba(0,0,0,0.8)", color: bg, borderColor: bg, boxShadow: `0 0 10px ${bg}40` }}>
                    {issue.assignee.slice(0, 2).toUpperCase()}
                </div>
            ) : <div className="w-8 flex-shrink-0" />}

            {/* Actions */}
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button type="button" onClick={() => onEdit(issue)}
                    className="w-8 h-8 flex items-center justify-center transition-colors border border-transparent hover:border-[#FF4522] text-gray-500 hover:text-[#FF4522]">
                    <svg viewBox="0 0 14 14" fill="none" className="w-4 h-4">
                        <path d="M9.5 2.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                    </svg>
                </button>
                <button type="button" onClick={() => onDelete(issue.id)}
                    className="w-8 h-8 flex items-center justify-center transition-colors border border-transparent hover:border-[#FF003C] text-gray-500 hover:text-[#FF003C]">
                    <svg viewBox="0 0 14 14" fill="none" className="w-4 h-4">
                        <path d="M2 4h10M5 4V2h4v2M6 7v4M8 7v4M3 4l.9 8h6.2L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                    </svg>
                </button>
            </div>
        </div>
    );
}

/* ═══════ KANBAN CARD ═══════ */
function KanbanCard({ issue, onEdit, onDelete }) {
    const pc = PRIORITY_CFG[issue.priority] || PRIORITY_CFG.low;
    const bg = avatarBg(issue.assignee);
    return (
        <div className="p-5 group transition-all relative overflow-hidden"
            style={{ background: "#0A0A0A", border: "1px solid rgba(255,255,255,0.1)" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#FF4522"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}>

            {/* Cyber Accent line */}
            <div className="absolute top-0 left-0 w-full h-[2px]" style={{ background: pc.color, opacity: 0.5 }} />

            <div className="flex items-start justify-between gap-3 mb-4 mt-2">
                <p className="text-[13px] font-mono tracking-wide leading-relaxed flex-1"
                    style={{ color: issue.status === "Done" ? "rgba(255,255,255,0.3)" : "#FFFFFF", textDecoration: issue.status === "Done" ? "line-through" : "none" }}>
                    {issue.title}
                </p>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button type="button" onClick={() => onEdit(issue)} className="text-gray-500 hover:text-[#FF4522]"><svg viewBox="0 0 12 12" fill="none" className="w-3.5 h-3.5"><path d="M8 2l2 2-5.5 5.5H2.5V7.5L8 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" /></svg></button>
                    <button type="button" onClick={() => onDelete(issue.id)} className="text-gray-500 hover:text-[#FF003C]"><svg viewBox="0 0 12 12" fill="none" className="w-3.5 h-3.5"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" /></svg></button>
                </div>
            </div>
            <div className="flex items-center justify-between mt-6">
                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#FF4522]">{issue.identifier}</span>
                </div>
                <div className="flex items-center gap-3">
                    {issue.assignee && (
                        <div className="w-6 h-6 flex items-center justify-center text-[9px] font-mono font-bold border" style={{ background: "transparent", color: bg, borderColor: bg }}>
                            {issue.assignee.slice(0, 2).toUpperCase()}
                        </div>
                    )}
                    <div className="flex items-center gap-1" title={pc.label}>
                        <span className="text-[#555] font-mono text-[10px]">[</span>
                        <span className="w-1.5 h-1.5" style={{ background: pc.color }} />
                        <span className="text-[#555] font-mono text-[10px]">]</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ═══════ MAIN TRACKER VIEW ═══════ */
export default function TrackerView({ accountId }) {
    const [issues, setIssues] = useState([]);
    const [view, setView] = useState("list");
    const [modal, setModal] = useState(null);
    const [search, setSearch] = useState("");
    const [fStatus, setFStatus] = useState("All");

    useEffect(() => { setIssues(getSection(accountId, "issues") || []); }, [accountId]);

    const persist = useCallback((list) => {
        setIssues(list);
        saveSection(accountId, "issues", list);
    }, [accountId]);

    const handleSave = (data) => {
        if (data.id) persist(issues.map(i => i.id === data.id ? { ...i, ...data } : i));
        else persist([...issues, { ...data, id: crypto.randomUUID() }]);
        setModal(null);
    };
    const handleStatusChange = (id, status) => persist(issues.map(i => i.id === id ? { ...i, status } : i));
    const handleDelete = (id) => persist(issues.filter(i => i.id !== id));

    const nextId = `CYN-${String(issues.length + 1).padStart(4, "0")}`; // Changed ID Prefix to fit theme
    const visible = issues.filter(i => {
        const ms = fStatus === "All" || i.status === fStatus;
        const mq = !search || i.title.toLowerCase().includes(search.toLowerCase()) || (i.identifier || "").toLowerCase().includes(search.toLowerCase());
        return ms && mq;
    });

    const stats = {
        total: issues.length,
        inProgress: issues.filter(i => i.status === "In Progress").length,
        done: issues.filter(i => i.status === "Done").length,
        urgent: issues.filter(i => i.priority === "urgent").length,
    };
    const assignees = [...new Set(issues.map(i => i.assignee).filter(Boolean))].slice(0, 6);

    return (
        <div className="flex-1 flex flex-col overflow-hidden bg-[#050505]">

            {/* ═══ TOP BAR ═══ */}
            <div className="flex items-center gap-6 px-8 flex-shrink-0 bg-[#0A0A0A]"
                style={{ height: 70, borderBottom: "1px solid rgba(255,69,34,0.3)" }}>

                {/* Left: Title matching CYNTRA heavy typography */}
                <div className="flex items-center gap-4 flex-shrink-0">
                    <h2 className="text-[20px] font-black uppercase tracking-[0.2em] text-white">SYSTEM <span className="text-[#FF4522]">LOGS</span></h2>
                    <span className="text-[12px] font-mono font-bold px-3 py-1 bg-[rgba(255,69,34,0.1)] text-[#FF4522] border border-[#FF4522]">
                        {String(issues.length).padStart(3, '0')}
                    </span>
                </div>

                {/* Center: Search (Terminal Style) */}
                <div className="relative flex-1 max-w-[400px] mx-auto hidden sm:block">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF4522] font-mono font-bold pointer-events-none">$&gt;</span>
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Query logs..."
                        className="w-full text-[12px] font-mono outline-none uppercase tracking-widest transition-all"
                        style={{ height: 40, paddingLeft: 40, paddingRight: 16, background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.1)", color: "#FFF" }}
                        onFocus={e => { e.currentTarget.style.borderColor = "#FF4522"; e.currentTarget.style.boxShadow = "0 0 10px rgba(255,69,34,0.2)"; }}
                        onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.boxShadow = "none"; }}
                    />
                </div>

                {/* Right: view toggle + New Issue */}
                <div className="flex items-center gap-4 ml-auto flex-shrink-0">

                    {/* Technical Switch */}
                    <div className="flex bg-black" style={{ border: "1px solid rgba(255,255,255,0.2)" }}>
                        {[
                            { v: "list", icon: <svg viewBox="0 0 14 12" fill="none" className="w-4 h-4"><path d="M1 2h12M1 6h12M1 10h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" /></svg>, label: "TERMINAL" },
                            { v: "board", icon: <svg viewBox="0 0 14 12" fill="none" className="w-4 h-4"><rect x="1" y="1" width="4.5" height="10" stroke="currentColor" strokeWidth="1.5" /><rect x="7.5" y="1" width="4.5" height="10" stroke="currentColor" strokeWidth="1.5" /></svg>, label: "GRID" },
                        ].map(({ v, icon, label }) => (
                            <button key={v} type="button" onClick={() => setView(v)}
                                className="flex items-center gap-2 px-4 h-10 text-[11px] font-mono font-bold tracking-widest uppercase transition-colors"
                                style={{
                                    background: view === v ? "rgba(255,69,34,0.1)" : "transparent",
                                    color: view === v ? "#FF4522" : "rgba(255,255,255,0.4)",
                                    borderBottom: view === v ? "2px solid #FF4522" : "2px solid transparent"
                                }}>
                                {icon}
                                <span className="hidden lg:block">{label}</span>
                            </button>
                        ))}
                    </div>

                    {/* CYNTRA Neon Button */}
                    <button type="button" onClick={() => setModal("new")}
                        className="flex items-center gap-2 text-[12px] font-mono font-black uppercase tracking-[0.1em] text-black"
                        style={{ height: 40, padding: "0 20px", background: "#FF4522", boxShadow: "0 0 20px rgba(255,69,34,0.3)", border: "1px solid #FF4522" }}
                        onMouseEnter={e => { e.currentTarget.style.background = "#FF6B52"; e.currentTarget.style.boxShadow = "0 0 30px rgba(255,69,34,0.6)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "#FF4522"; e.currentTarget.style.boxShadow = "0 0 20px rgba(255,69,34,0.3)"; }}>
                        <span className="text-xl leading-none -mt-0.5">+</span>
                        INITIALIZE TASK
                    </button>
                </div>
            </div>

            {/* ═══ STATUS STRIP ═══ */}
            {view === "list" && (
                <div className="flex items-center gap-4 px-8 flex-shrink-0 overflow-x-auto bg-[#0A0A0A]"
                    style={{ height: 48, borderBottom: "1px solid rgba(255,69,34,0.2)" }}>
                    {STATUSES.map(s => {
                        const cfg = STATUS_CFG[s];
                        const count = issues.filter(i => i.status === s).length;
                        const active = fStatus === s;
                        return (
                            <button key={s} type="button"
                                onClick={() => setFStatus(active ? "All" : s)}
                                className="flex items-center gap-3 px-2 py-1 transition-all flex-shrink-0"
                                style={{ opacity: fStatus !== "All" && !active ? 0.4 : 1 }}>
                                <span className="w-2 h-2" style={{ background: cfg.dot, boxShadow: `0 0 8px ${cfg.dot}` }} />
                                <span className="text-[11px] font-mono font-bold uppercase tracking-widest" style={{ color: active ? cfg.color : "rgba(255,255,255,0.6)" }}>{s}</span>
                                <span className="text-[10px] font-mono font-bold px-1" style={{ background: "rgba(255,255,255,0.1)", color: "#FFFFFF" }}>{String(count).padStart(2, '0')}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* ═══ CONTENT ═══ */}
            <div className="flex-1 overflow-auto bg-[#050505] p-6">
                {issues.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-6 pb-20">
                        <div className="w-32 h-32 flex items-center justify-center border-2 border-dashed border-[#FF4522] text-[#FF4522] bg-[rgba(255,69,34,0.05)] shadow-[0_0_50px_rgba(255,69,34,0.1)]">
                            <span className="font-mono text-4xl">!</span>
                        </div>
                        <div className="text-center">
                            <h1 className="font-black text-white uppercase tracking-[0.3em] text-2xl mb-2">NO TASKS DETECTED</h1>
                            <p className="text-[12px] font-mono tracking-widest text-[#FF4522]">AWAITING SYSTEM INPUT...</p>
                        </div>
                        <button type="button" onClick={() => setModal("new")}
                            className="px-8 py-4 text-[13px] font-mono font-bold uppercase tracking-[0.2em] text-black transition-all"
                            style={{ background: "#FF4522", boxShadow: "0 0 20px rgba(255,69,34,0.5)" }}>
                            COMMENCE TRACKING
                        </button>
                    </div>
                ) : view === "list" ? (
                    <div className="border border-[rgba(255,255,255,0.1)]">
                        {visible.map((issue, i) => (
                            <IssueRow key={issue.id} issue={issue} idx={i}
                                onEdit={(iss) => setModal(iss)}
                                onDelete={handleDelete}
                                onStatusChange={handleStatusChange} />
                        ))}
                    </div>
                ) : (
                    <div className="flex gap-6 h-full overflow-x-auto pb-4">
                        {STATUSES.map(status => {
                            const col = visible.filter(i => i.status === status);
                            const cfg = STATUS_CFG[status];
                            return (
                                <div key={status} className="flex-shrink-0 flex flex-col bg-[#0A0A0A] border border-[rgba(255,255,255,0.1)] p-4" style={{ width: 320 }}>
                                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[rgba(255,255,255,0.1)]">
                                        <span className="w-2.5 h-2.5" style={{ background: cfg.dot, boxShadow: `0 0 10px ${cfg.dot}` }} />
                                        <span className="text-[14px] font-mono font-bold tracking-widest uppercase text-white">{status}</span>
                                        <span className="text-[10px] font-mono font-bold ml-auto px-2 py-0.5" style={{ background: "rgba(255,255,255,0.1)", color: "#FFFFFF" }}>{String(col.length).padStart(2, '0')}</span>
                                    </div>
                                    <div className="flex flex-col gap-4 flex-1 overflow-y-auto">
                                        {col.map(issue => (
                                            <KanbanCard key={issue.id} issue={issue} onEdit={(iss) => setModal(iss)} onDelete={handleDelete} />
                                        ))}
                                        <button type="button" onClick={() => setModal("new")}
                                            className="flex items-center justify-center py-4 text-[12px] font-mono font-bold tracking-widest uppercase transition-all mt-2"
                                            style={{ border: "1px dashed rgba(255,69,34,0.4)", color: "#FF4522", background: "rgba(255,69,34,0.05)" }}
                                            onMouseEnter={e => { e.currentTarget.style.color = "black"; e.currentTarget.style.background = "#FF4522"; }}
                                            onMouseLeave={e => { e.currentTarget.style.color = "#FF4522"; e.currentTarget.style.background = "rgba(255,69,34,0.05)"; }}>
                                            + ADD TASK
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ═══ BOTTOM BAR ═══ */}
            <div className="flex items-center justify-between px-8 flex-shrink-0 bg-[#0A0A0A]"
                style={{ height: 60, borderTop: "1px solid rgba(255,69,34,0.3)" }}>
                <div className="flex items-center gap-6">
                    <span className="text-[12px] font-mono font-bold tracking-widest text-white uppercase">{String(stats.total).padStart(3, '0')} LOGGED</span>
                    {stats.inProgress > 0 && (
                        <span className="text-[12px] font-mono font-bold tracking-widest uppercase text-[#FF4522]">{String(stats.inProgress).padStart(3, '0')} ACTIVE</span>
                    )}
                    {stats.urgent > 0 && (
                        <span className="text-[12px] font-mono font-bold tracking-widest uppercase text-[#FF003C] animate-pulse">! {String(stats.urgent).padStart(3, '0')} CRITICAL</span>
                    )}
                </div>

                {/* Member avatar stack */}
                {assignees.length > 0 && (
                    <div className="flex items-center gap-4">
                        <span className="text-[10px] font-mono tracking-widest uppercase text-gray-500">OPERATIVES: {assignees.length}</span>
                        <div className="flex">
                            {assignees.map((a, i) => (
                                <div key={a} className="w-8 h-8 flex items-center justify-center text-[10px] font-mono font-bold"
                                    title={a}
                                    style={{ border: "1px solid #000", background: avatarBg(a), color: "#fff", marginLeft: i > 0 ? -10 : 0, position: "relative", zIndex: 10 - i, boxShadow: "0 0 10px rgba(0,0,0,0.8)" }}>
                                    {a.slice(0, 2).toUpperCase()}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal */}
            {modal && (
                <IssueModal
                    issue={modal === "new" ? null : modal}
                    nextIdentifier={nextId}
                    onClose={() => setModal(null)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
}