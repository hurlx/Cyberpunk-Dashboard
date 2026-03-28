"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { getSection, saveSection } from "@/lib/store";
import gsap from "gsap";

/* ═══════ CYNTRA CONFIG ═══════ */
const TAGS = ["General", "Product", "Engineering", "Design", "Team", "Finance", "Other"];
const TAG_COLORS = {
    General: "#888888", Product: "#00E5FF", Engineering: "#39FF14",
    Design: "#FF003C", Team: "#FF4522", Finance: "#FFD700", Other: "#B026FF",
};

/* Terminal Input Style */
const INPUT_STYLE = {
    background: "#050505",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#fff",
    fontFamily: "monospace",
    fontSize: 12,
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    outline: "none",
    width: "100%",
    padding: "12px 16px",
    transition: "all 0.2s"
};
const focusOn = (e) => {
    e.currentTarget.style.borderColor = "#FF4522";
    e.currentTarget.style.boxShadow = "0 0 15px rgba(255,69,34,0.1)";
    e.currentTarget.style.background = "rgba(255,69,34,0.02)";
};
const focusOff = (e) => {
    e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
    e.currentTarget.style.boxShadow = "none";
    e.currentTarget.style.background = "#050505";
};

/* ═══════ DOC ROW ═══════ */
const DocRow = ({ doc, idx, onOpen, onDelete }) => {
    return (
        <div className="flex items-center justify-between px-6 py-4 group cursor-pointer transition-all border-b border-[rgba(255,255,255,0.05)] bg-[#0A0A0A]"
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,69,34,0.05)"; e.currentTarget.style.borderColor = "rgba(255,69,34,0.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#0A0A0A"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; }}
            onClick={() => onOpen(doc)}>
            <div className="flex items-center gap-4">
                <span className="text-xl opacity-60 group-hover:opacity-100 group-hover:text-[#FF4522] transition-colors">📄</span>
                <div className="flex flex-col gap-1">
                    <p className="text-[14px] font-bold text-white tracking-wide uppercase">{doc.title}</p>
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                        SYS.AUTHOR: <span className="text-gray-300">{doc.author || "UNKNOWN"}</span> // INIT: {doc.date}
                    </p>
                </div>
            </div>
            <div className="flex items-center gap-6">
                <span className="text-[10px] font-mono font-bold px-2 py-1 uppercase tracking-widest"
                    style={{ background: "transparent", color: TAG_COLORS[doc.tag], border: `1px solid ${TAG_COLORS[doc.tag]}` }}>
                    {doc.tag}
                </span>
                <button onClick={(e) => { e.stopPropagation(); onDelete(doc.id); }}
                    className="opacity-0 group-hover:opacity-100 text-[10px] font-mono text-[#FF003C] hover:text-white hover:bg-[#FF003C] px-2 py-1 transition-all border border-[#FF003C]">
                    [PURGE]
                </button>
            </div>
        </div>
    );
};

/* ═══════ MODAL ═══════ */
const DocModal = ({ doc, onClose, onSave }) => {
    const [title, setTitle] = useState(doc?.title || "");
    const [content, setContent] = useState(doc?.content || "");
    const [tag, setTag] = useState(doc?.tag || "General");
    const [author, setAuthor] = useState(doc?.author || "");

    const modalRef = useRef(null);

    useEffect(() => {
        gsap.fromTo(modalRef.current,
            { opacity: 0, scale: 0.95, y: 10 },
            { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "power3.out" }
        );
    }, []);

    const submit = () => {
        if (!title.trim()) return;
        onSave({ id: doc?.id, title, content, tag, author: author || "Operator", date: doc?.date || new Date().toISOString().split("T")[0] });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div ref={modalRef} className="w-full max-w-2xl bg-[#0A0A0A] flex flex-col relative"
                style={{ border: "1px solid #FF4522", boxShadow: "0 0 40px rgba(255,69,34,0.15)" }}>

                {/* HUD Corners */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#FF4522]"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#FF4522]"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#FF4522]"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#FF4522]"></div>

                <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(255,69,34,0.3)] bg-[#050505]">
                    <h3 className="text-[14px] font-black uppercase tracking-[0.2em] text-[#FF4522]">
                        {doc ? "EDIT_DATACUBE" : "NEW_DATACUBE"}
                    </h3>
                    <button onClick={onClose} className="text-[#555] hover:text-white font-mono text-xl transition-colors">×</button>
                </div>

                <div className="p-6 flex flex-col gap-5">
                    <input autoFocus placeholder="> DATACUBE_TITLE..." value={title} onChange={e => setTitle(e.target.value)}
                        style={INPUT_STYLE} onFocus={focusOn} onBlur={focusOff} />

                    <div className="flex gap-4">
                        <select value={tag} onChange={e => setTag(e.target.value)} style={{ ...INPUT_STYLE, cursor: "pointer", flex: 1 }} onFocus={focusOn} onBlur={focusOff}>
                            {TAGS.map(t => <option key={t} value={t} style={{ background: "#0A0A0A" }}>{t}</option>)}
                        </select>
                        <input placeholder="> OPERATOR_ID..." value={author} onChange={e => setAuthor(e.target.value)}
                            style={{ ...INPUT_STYLE, flex: 1 }} onFocus={focusOn} onBlur={focusOff} />
                    </div>

                    <textarea placeholder="> INITIATE_DATA_INPUT..." value={content} onChange={e => setContent(e.target.value)}
                        style={{ ...INPUT_STYLE, height: 250, resize: "none" }} onFocus={focusOn} onBlur={focusOff} />
                </div>

                <div className="flex items-center justify-end px-6 py-4 border-t border-[rgba(255,255,255,0.05)] bg-[#050505] gap-4">
                    <button onClick={onClose} className="text-[10px] font-mono uppercase tracking-widest text-gray-500 hover:text-white transition-colors">
                        [ABORT]
                    </button>
                    <button onClick={submit} className="text-[11px] font-black uppercase tracking-[0.2em] px-6 py-2 transition-all text-[#050505] bg-[#FF4522] hover:bg-white border border-[#FF4522] hover:border-white"
                        style={{ boxShadow: "0 0 15px rgba(255,69,34,0.4)" }}>
                        TRANSMIT_DATA
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ═══════ MAIN VIEW ═══════ */
export default function DocsView() {
    const [docs, setDocs] = useState([]);
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState(null); // null, "new", or doc obj

    const listRef = useRef(null);

    const loadDocs = useCallback(async () => {
        const d = await getSection("docs");
        setDocs(d || []);
    }, []);

    useEffect(() => { loadDocs(); }, [loadDocs]);

    useEffect(() => {
        if (docs.length > 0 && listRef.current) {
            gsap.fromTo(listRef.current.children,
                { opacity: 0, x: -20 },
                { opacity: 1, x: 0, duration: 0.3, stagger: 0.05, ease: "power2.out" }
            );
        }
    }, [docs, search]);

    const handleSave = async (docData) => {
        let updated;
        if (docData.id) {
            updated = docs.map(d => d.id === docData.id ? { ...d, ...docData } : d);
        } else {
            const newDoc = { ...docData, id: Date.now().toString() };
            updated = [newDoc, ...docs];
        }
        await saveSection("docs", updated);
        setDocs(updated);
        setModal(null);
    };

    const handleDelete = async (id) => {
        const updated = docs.filter(d => d.id !== id);
        await saveSection("docs", updated);
        setDocs(updated);
    };

    const visible = docs.filter(d =>
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.tag.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex-1 flex flex-col overflow-hidden bg-[#050505]">

            {/* Header */}
            <div className="flex items-center justify-between px-8 flex-shrink-0 bg-[#0A0A0A]"
                style={{ borderBottom: "1px solid rgba(255,69,34,0.3)", height: 70 }}>
                <h2 className="text-[20px] font-black uppercase tracking-[0.2em] text-white">
                    SYSTEM <span className="text-[#FF4522]">DOCS</span>
                </h2>
                <button onClick={() => setModal("new")}
                    className="text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 transition-all text-[#050505] bg-[#FF4522] hover:bg-white border border-[#FF4522] hover:border-white flex items-center gap-2"
                    style={{ boxShadow: "0 0 15px rgba(255,69,34,0.4)" }}>
                    <span>+</span> INIT_DATACUBE
                </button>
            </div>

            {/* Sub-header / Search */}
            <div className="px-8 py-4 flex-shrink-0 border-b border-[rgba(255,255,255,0.05)] bg-[#050505]">
                <input
                    placeholder="> SEARCH_DATABANK..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{ ...INPUT_STYLE, background: "#0A0A0A" }}
                    onFocus={focusOn}
                    onBlur={focusOff}
                />
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto" ref={listRef}>
                {docs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <span className="text-[#FF4522] font-mono text-4xl">_</span>
                        <p className="text-[12px] font-mono tracking-widest text-[#555] uppercase">
                            DATABANK_EMPTY. AWAITING INPUT.
                        </p>
                    </div>
                ) : visible.length === 0 ? (
                    <div className="flex items-center justify-center py-20">
                        <p className="text-[12px] font-mono tracking-widest text-[#FF003C] uppercase animate-pulse">
                            ERR: NO_MATCHING_RECORDS_FOUND
                        </p>
                    </div>
                ) : (
                    visible.map((doc, i) => (
                        <DocRow key={doc.id} doc={doc} idx={i} onOpen={setModal} onDelete={handleDelete} />
                    ))
                )}
            </div>

            {/* Footer / Stats */}
            <div className="flex items-center justify-between px-8 flex-shrink-0 bg-[#0A0A0A]"
                style={{ height: 44, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#555]">
                    DATACUBES_INDEXED: {docs.length}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">
                    SYS.STATUS: ONLINE
                </span>
            </div>

            {modal && (
                <DocModal
                    doc={modal === "new" ? null : modal}
                    onClose={() => setModal(null)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
}