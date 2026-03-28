"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { getSection, saveSection } from "@/lib/store";
import gsap from "gsap";

/* ═══════ CYNTRA CONFIG ═══════ */
const PRIORITIES = ["urgent", "high", "medium", "low"];
const PRIORITY_CFG = {
    urgent: { color: "#FF003C", label: "URGENT" },
    high: { color: "#FF4522", label: "HIGH" },
    medium: { color: "#FACC15", label: "MEDIUM" },
    low: { color: "#555555", label: "LOW" },
};

/* ═══════ SHARED INPUT STYLES (Sharpened) ═══════ */
const INPUT_STYLE = {
    background: "rgba(0,0,0,0.4)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "4px", // Sharper corners for cyberpunk feel
    color: "#FFFFFF",
    fontFamily: "'Space Mono', ui-monospace, SFMono-Regular, monospace",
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

/* ═══════ PRIORITY PICKER ═══════ */
function PriorityPicker({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const cfg = PRIORITY_CFG[value] || PRIORITY_CFG.medium;

    useEffect(() => {
        if (!open) return;
        const close = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, [open]);

    return (
        <div ref={rootRef} className="relative flex-shrink-0">
            <button type="button"
                onMouseDown={(e) => { e.preventDefault(); setOpen(v => !v); }}
                className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-widest border"
                style={{ background: "rgba(0,0,0,0.6)", color: cfg.color, borderColor: cfg.color }}>
                <span className="w-2 h-2" style={{ background: cfg.color, boxShadow: `0 0 8px ${cfg.color}` }} />
                {cfg.label}
            </button>
            {open && (
                <div className="absolute left-0 top-full mt-2 z-[200] min-w-[140px]"
                    style={{ background: "#050505", border: "1px solid rgba(255,255,255,0.2)", boxShadow: "0 10px 30px rgba(0,0,0,0.9)" }}>
                    <div className="flex flex-col">
                        {PRIORITIES.map(p => {
                            const c = PRIORITY_CFG[p];
                            const active = p === value;
                            return (
                                <button key={p} type="button"
                                    onMouseDown={(e) => { e.preventDefault(); onChange(p); setOpen(false); }}
                                    className="flex items-center gap-3 w-full px-4 py-3 text-[10px] font-mono uppercase tracking-widest transition-colors"
                                    style={{
                                        background: active ? "rgba(255,255,255,0.05)" : "transparent",
                                        color: c.color,
                                        borderBottom: "1px solid rgba(255,255,255,0.05)"
                                    }}>
                                    <span className="w-2 h-2" style={{ background: c.color }} />
                                    {c.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ═══════ ADD TASK ROW ═══════ */
function AddRow({ onAdd }) {
    const [text, setText] = useState("");
    const [priority, setPriority] = useState("medium");
    const [dueDate, setDueDate] = useState("");
    const [expanded, setExpanded] = useState(false);

    const submit = () => {
        if (!text.trim()) return;
        onAdd({ title: text.trim(), completed: false, priority, dueDate: dueDate || null });
        setText(""); setDueDate(""); setPriority("medium"); setExpanded(false);
    };

    return (
        <div className="border-b" style={{ borderColor: "rgba(255,69,34,0.2)", background: "rgba(0,0,0,0.2)" }}>
            <div className="flex items-center gap-4 px-6 py-5">
                <div className="w-4 h-4 border-2 border-dashed border-gray-600 flex-shrink-0" />
                <input
                    type="text"
                    value={text}
                    onChange={e => setText(e.target.value)}
                    onFocus={() => setExpanded(true)}
                    onKeyDown={e => { if (e.key === "Enter") submit(); }}
                    placeholder="INITIALIZE NEW TASK..."
                    className="flex-1 bg-transparent text-[13px] font-mono tracking-wider outline-none"
                    style={{ color: text ? "#FFFFFF" : "rgba(255,255,255,0.2)" }}
                />
                {text && (
                    <button type="button"
                        onClick={submit}
                        className="px-6 py-2 text-[11px] font-mono font-bold uppercase tracking-widest text-black bg-[#FF4522] hover:bg-[#FF6B52] transition-colors"
                        style={{ boxShadow: "0 0 15px rgba(255,69,34,0.3)" }}>
                        EXECUTE
                    </button>
                )}
            </div>
            {expanded && (
                <div className="flex items-center gap-4 px-6 pb-5">
                    <div className="w-4 flex-shrink-0" />
                    <PriorityPicker value={priority} onChange={setPriority} />
                    <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
                        className="text-[10px] font-mono uppercase tracking-widest outline-none px-3 py-1.5 border"
                        style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.1)", color: "#FF4522", colorScheme: "dark" }} />
                </div>
            )}
        </div>
    );
}

/* ═══════ EDIT MODAL ═══════ */
function EditModal({ todo, onClose, onSave }) {
    const panelRef = useRef(null);
    const titleRef = useRef(null);
    const [form, setForm] = useState({ ...todo });

    useEffect(() => {
        const t = setTimeout(() => titleRef.current?.focus(), 60);
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        gsap.fromTo(panelRef.current,
            { opacity: 0, scale: 0.98, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "power3.out" });
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: "rgba(5,5,5,0.9)", backdropFilter: "blur(4px)" }}
            onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>

            <div ref={panelRef} className="w-full sm:max-w-md flex flex-col relative"
                style={{ background: "#0A0A0A", border: "1px solid #FF4522", boxShadow: "0 0 40px rgba(255,69,34,0.15)" }}>

                {/* HUD Corner Accents */}
                <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#FF4522]"></div>
                <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#FF4522]"></div>
                <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#FF4522]"></div>
                <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#FF4522]"></div>

                <div className="flex items-center justify-between px-8 py-6 flex-shrink-0 border-b border-[#FF4522]/20">
                    <h3 className="text-[14px] font-mono uppercase tracking-[0.2em] text-white">Modify Parameters</h3>
                    <button type="button" onClick={onClose} className="text-[#FF4522] hover:text-white transition-colors">
                        <svg viewBox="0 0 14 14" fill="none" className="w-4 h-4"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg>
                    </button>
                </div>

                <div className="flex flex-col gap-6 px-8 py-8">
                    <FieldGroup label="Designation">
                        <input
                            ref={titleRef}
                            type="text"
                            value={form.title}
                            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                            style={INPUT_STYLE}
                            onFocus={handleFocusOn} onBlur={handleFocusOff}
                        />
                    </FieldGroup>
                    <div className="grid grid-cols-2 gap-6">
                        <FieldGroup label="Threat Level">
                            <PriorityPicker value={form.priority} onChange={p => setForm(f => ({ ...f, priority: p }))} />
                        </FieldGroup>
                        <FieldGroup label="Timeline">
                            <input type="date" value={form.dueDate || ""}
                                onChange={e => setForm(f => ({ ...f, dueDate: e.target.value || null }))}
                                style={{ ...INPUT_STYLE, padding: "9px 12px", colorScheme: "dark" }}
                                onFocus={handleFocusOn} onBlur={handleFocusOff} />
                        </FieldGroup>
                    </div>
                </div>

                <div className="flex justify-end gap-4 px-8 py-6 flex-shrink-0 bg-[#050505] border-t border-[#FF4522]/20">
                    <button type="button" onClick={onClose} className="text-[11px] font-mono uppercase tracking-widest text-gray-500 hover:text-white">Abort</button>
                    <button type="button" onClick={() => onSave(form)}
                        className="px-8 py-2.5 text-[11px] font-mono font-bold uppercase tracking-widest text-black bg-[#FF4522]">
                        Overwrite
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ═══════ TODO ROW ═══════ */
function TodoRow({ todo, onToggle, onEdit, onDelete, idx }) {
    const ref = useRef(null);
    const pc = PRIORITY_CFG[todo.priority] || PRIORITY_CFG.low;

    useEffect(() => {
        gsap.fromTo(ref.current,
            { opacity: 0, x: -10 },
            { opacity: 1, x: 0, duration: 0.3, delay: idx * 0.04, ease: "power2.out" });
    }, []);

    return (
        <div ref={ref} className="flex items-center gap-4 group border-b border-white/5 transition-colors"
            style={{ minHeight: 60, paddingLeft: 24, paddingRight: 20, background: "#050505" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,69,34,0.05)"}
            onMouseLeave={e => e.currentTarget.style.background = "#050505"}>

            <button type="button" onClick={() => onToggle(todo.id, !todo.completed)}
                className="w-4 h-4 border-2 flex items-center justify-center transition-all"
                style={{ borderColor: todo.completed ? "#39FF14" : "rgba(255,255,255,0.2)", background: todo.completed ? "#39FF14" : "transparent" }}>
                {todo.completed && <svg viewBox="0 0 10 8" fill="none" className="w-2.5 h-2.5"><path d="M1 4l2.5 2.5L9 1" stroke="black" strokeWidth="2.5" /></svg>}
            </button>

            <div className="flex items-center gap-1" title={pc.label}>
                <span className="text-[#555] font-mono text-[12px]">[</span>
                <span className="w-2 h-2" style={{ background: pc.color, boxShadow: `0 0 8px ${pc.color}` }} />
                <span className="text-[#555] font-mono text-[12px]">]</span>
            </div>

            <span className="flex-1 text-[13px] font-mono tracking-wide truncate"
                style={{
                    color: todo.completed ? "rgba(255,255,255,0.2)" : "#FFFFFF",
                    textDecoration: todo.completed ? "line-through" : "none"
                }}>
                {todo.title}
            </span>

            {todo.dueDate && (
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-500 border border-gray-800 px-2 py-1">
                    {todo.dueDate}
                </span>
            )}

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onEdit(todo)} className="p-2 text-gray-500 hover:text-[#FF4522]"><svg viewBox="0 0 14 14" fill="none" className="w-4 h-4"><path d="M9.5 2.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" strokeWidth="1.5" /></svg></button>
                <button onClick={() => onDelete(todo.id)} className="p-2 text-gray-500 hover:text-[#FF003C]"><svg viewBox="0 0 14 14" fill="none" className="w-4 h-4"><path d="M2 4h10M5 4V2h4v2M3 4l.9 8h6.2L11 4" stroke="currentColor" strokeWidth="1.5" /></svg></button>
            </div>
        </div>
    );
}

export default function TodoList() {
    const [todos, setTodos] = useState([]);
    const [editing, setEditing] = useState(null);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        const saved = getSection("todo_tasks");
        if (saved) setTodos(saved);
    }, []);

    const persist = (next) => {
        setTodos(next);
        saveSection("todo_tasks", next);
    };

    const handleAdd = (todo) => persist([{ ...todo, id: Date.now() }, ...todos]);
    const handleToggle = (id, completed) => persist(todos.map(t => t.id === id ? { ...t, completed } : t));
    const handleDelete = (id) => persist(todos.filter(t => t.id !== id));
    const handleSaveEdit = (form) => {
        persist(todos.map(t => t.id === form.id ? form : t));
        setEditing(null);
    };

    const visible = todos.filter(t => {
        if (filter === "active") return !t.completed;
        if (filter === "completed") return t.completed;
        return true;
    });

    return (
        <div className="flex flex-col h-full" style={{ background: "#050505", color: "#FFFFFF" }}>
            <div className="flex items-center justify-between px-8 py-6 border-b border-[#FF4522]/20">
                <h2 className="text-[16px] font-mono font-bold uppercase tracking-[0.3em] text-[#FF4522]">Task Terminal</h2>
                <div className="flex gap-2 bg-black p-1 border border-white/10">
                    {["all", "active", "completed"].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            className="px-3 py-1 text-[9px] font-mono uppercase tracking-widest transition-all"
                            style={{
                                background: filter === f ? "rgba(255,69,34,0.15)" : "transparent",
                                color: filter === f ? "#FF4522" : "rgba(255,255,255,0.3)"
                            }}>
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <AddRow onAdd={handleAdd} />

            <div className="flex-1 overflow-y-auto">
                {visible.length === 0 ? (
                    <div className="flex items-center justify-center py-20">
                        <p className="text-[11px] font-mono uppercase tracking-widest text-gray-700">No operational data found</p>
                    </div>
                ) : (
                    visible.map((todo, i) => (
                        <TodoRow key={todo.id} todo={todo} idx={i}
                            onToggle={handleToggle} onEdit={setEditing} onDelete={handleDelete} />
                    ))
                )}
            </div>

            <div className="flex items-center justify-between px-8 py-4 border-t border-white/5 bg-black/40">
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-600">
                    {todos.filter(t => !t.completed).length} items pending execution
                </span>
            </div>

            {editing && <EditModal todo={editing} onClose={() => setEditing(null)} onSave={handleSaveEdit} />}
        </div>
    );
}