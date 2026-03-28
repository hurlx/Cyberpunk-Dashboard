"use client";
import { useState, useEffect, useRef } from "react";
import { getAccounts, createAccount, setActiveId, deleteAccount } from "@/lib/store";
import gsap from "gsap";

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

export default function AuthScreen({ onAuth }) {
    const [accounts, setAccounts] = useState([]);
    const [mode, setMode] = useState("choose"); // "choose" | "signup"
    const [form, setForm] = useState({ name: "", projectName: "" });
    const [error, setError] = useState("");

    const containerRef = useRef(null);
    const formRef = useRef(null);

    useEffect(() => {
        setAccounts(getAccounts());
        gsap.fromTo(containerRef.current,
            { opacity: 0, scale: 0.95, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "power3.out" }
        );
    }, []);

    const animateSwitch = (cb) => {
        gsap.to(formRef.current, {
            opacity: 0, x: -20, duration: 0.15, ease: "power2.in",
            onComplete: () => {
                cb();
                gsap.fromTo(formRef.current, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" });
            }
        });
    };

    const handleSignup = () => {
        if (!form.name.trim()) { setError("ERR: OPERATIVE_DESIGNATION_REQUIRED"); return; }
        if (!form.projectName.trim()) { setError("ERR: WORKSPACE_ID_REQUIRED"); return; }
        const acc = createAccount(form);
        setAccounts(getAccounts());
        onAuth(acc);
    };

    const handleSelect = (acc) => {
        setActiveId(acc.id);
        onAuth(acc);
    };

    const handleDelete = (e, id) => {
        e.stopPropagation();
        if (!confirm("WARNING: PURGING THIS NODE WILL DESTROY ALL LOCAL DATA. PROCEED?")) return;
        deleteAccount(id);
        setAccounts(getAccounts());
    };

    return (
        <div className="w-screen h-screen flex items-center justify-center bg-[#050505]">
            <div ref={containerRef} className="w-full max-w-md px-6 relative">

                {/* Logo / Header */}
                <div className="flex flex-col items-center mb-10 text-center">
                    <div className="w-16 h-16 flex items-center justify-center mb-4 border-2 border-[#FF4522] bg-[rgba(255,69,34,0.05)] shadow-[0_0_30px_rgba(255,69,34,0.2)]">
                        <span className="text-3xl font-black text-[#FF4522]">C</span>
                    </div>
                    <h1 className="text-[24px] font-black text-white tracking-[0.2em] uppercase">CYNTRA <span className="text-[#FF4522]">OS</span></h1>
                    <p className="text-[10px] font-mono mt-2 text-[#FF4522] uppercase tracking-widest animate-pulse">
                        Awaiting System Authorization...
                    </p>
                </div>

                {/* Panel */}
                <div className="relative p-1 bg-[#0A0A0A]"
                    style={{ border: "1px solid rgba(255,69,34,0.5)", boxShadow: "0 0 40px rgba(255,69,34,0.1)" }}>

                    {/* HUD Corner Accents */}
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#FF4522]"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#FF4522]"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#FF4522]"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#FF4522]"></div>

                    <div ref={formRef} className="p-6">
                        {mode === "choose" ? (
                            /* ── Account chooser ── */
                            <div>
                                {accounts.length > 0 ? (
                                    <>
                                        <div className="flex items-center gap-2 mb-6 border-b border-[rgba(255,69,34,0.3)] pb-2">
                                            <span className="w-2 h-2 bg-[#FF4522] shadow-[0_0_8px_#FF4522]" />
                                            <p className="text-[12px] font-bold tracking-[0.2em] uppercase text-white">
                                                SELECT_OPERATIVE
                                            </p>
                                        </div>
                                        <div className="flex flex-col gap-3 mb-8 max-h-[40vh] overflow-y-auto">
                                            {accounts.map((acc, i) => (
                                                <button key={acc.id} onClick={() => handleSelect(acc)}
                                                    className="flex items-center gap-4 px-4 py-3 text-left w-full group transition-all border bg-[#050505]"
                                                    style={{ borderColor: "rgba(255,255,255,0.1)" }}
                                                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,69,34,0.05)"; e.currentTarget.style.borderColor = "#FF4522"; }}
                                                    onMouseLeave={e => { e.currentTarget.style.background = "#050505"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}>

                                                    <div className="w-10 h-10 flex items-center justify-center font-mono font-black text-[14px] flex-shrink-0 border"
                                                        style={{ background: "transparent", border: `1px solid ${acc.color || "#FF4522"}`, color: acc.color || "#FF4522" }}>
                                                        {acc.initials}
                                                    </div>

                                                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                                                        <p className="text-[13px] font-mono font-bold text-white uppercase tracking-widest truncate">{acc.name}</p>
                                                        <p className="text-[10px] font-mono uppercase tracking-widest truncate text-gray-500">
                                                            NODE: {acc.projectName}
                                                        </p>
                                                    </div>

                                                    <button onClick={e => handleDelete(e, acc.id)}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 border border-[#FF003C] text-[#FF003C] text-[10px] font-mono hover:bg-[#FF003C] hover:text-black"
                                                        title="PURGE DATA">
                                                        [PURGE]
                                                    </button>
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center py-10 mb-6 flex flex-col items-center border border-dashed border-[#FF4522] bg-[rgba(255,69,34,0.02)]">
                                        <span className="text-[#FF4522] font-mono text-4xl mb-4">!</span>
                                        <p className="text-[14px] font-black text-white tracking-widest uppercase mb-2">NO_SYSTEMS_FOUND</p>
                                        <p className="text-[10px] font-mono uppercase tracking-widest text-gray-500">
                                            Initialize primary node to proceed
                                        </p>
                                    </div>
                                )}
                                <button onClick={() => animateSwitch(() => setMode("signup"))}
                                    className="flex items-center justify-center gap-2 w-full py-4 font-black text-[12px] uppercase tracking-[0.2em] transition-all text-[#050505] bg-[#FF4522] border border-[#FF4522]"
                                    style={{ boxShadow: "0 0 20px rgba(255,69,34,0.3)" }}
                                    onMouseEnter={e => { e.currentTarget.style.background = "#FFF"; e.currentTarget.style.borderColor = "#FFF"; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = "#FF4522"; e.currentTarget.style.borderColor = "#FF4522"; }}>
                                    {accounts.length > 0 ? "INIT_NEW_NODE" : "INITIALIZE_SYSTEM"}
                                </button>
                            </div>
                        ) : (
                            /* ── Sign up form ── */
                            <div>
                                <div className="flex items-center justify-between mb-8 border-b border-[rgba(255,69,34,0.3)] pb-2">
                                    <h2 className="text-[12px] font-bold tracking-[0.2em] uppercase text-white">SYSTEM_SETUP</h2>
                                    <button onClick={() => animateSwitch(() => setMode("choose"))}
                                        className="text-[10px] font-mono text-[#FF4522] hover:text-white transition-colors uppercase tracking-widest">
                                        [ ABORT ]
                                    </button>
                                </div>

                                {/* Fields */}
                                <div className="flex flex-col gap-6">
                                    {[
                                        { key: "name", label: "OPERATIVE_DESIGNATION", placeholder: "> ENTER_NAME..." },
                                        { key: "projectName", label: "WORKSPACE_NODE_ID", placeholder: "> ENTER_PROJECT_ID..." },
                                    ].map(({ key, label, placeholder }) => (
                                        <div key={key} className="flex flex-col gap-2">
                                            <label className="text-[10px] font-mono font-bold text-[#FF4522] tracking-widest">
                                                {label}
                                            </label>
                                            <input
                                                autoFocus={key === "name"}
                                                value={form[key]}
                                                onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setError(""); }}
                                                onKeyDown={e => { if (e.key === "Enter") handleSignup(); }}
                                                placeholder={placeholder}
                                                style={INPUT_STYLE}
                                                onFocus={focusOn}
                                                onBlur={focusOff}
                                            />
                                        </div>
                                    ))}
                                </div>

                                {error && (
                                    <div className="mt-6 p-3 border border-[#FF003C] bg-[rgba(255,0,60,0.1)] flex items-start gap-3">
                                        <span className="text-[#FF003C] font-mono font-bold animate-pulse">!</span>
                                        <p className="text-[10px] font-mono text-[#FF003C] tracking-widest uppercase">
                                            {error}
                                        </p>
                                    </div>
                                )}

                                <button onClick={handleSignup}
                                    className="w-full mt-8 py-4 font-black text-[12px] uppercase tracking-[0.2em] transition-all text-[#050505] bg-[#FF4522] border border-[#FF4522]"
                                    style={{ boxShadow: "0 0 20px rgba(255,69,34,0.3)" }}
                                    onMouseEnter={e => { e.currentTarget.style.background = "#FFF"; e.currentTarget.style.borderColor = "#FFF"; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = "#FF4522"; e.currentTarget.style.borderColor = "#FF4522"; }}>
                                    EXECUTE_STARTUP_SEQUENCE
                                </button>

                                <p className="text-[9px] font-mono text-center mt-6 text-gray-500 tracking-widest uppercase">
                                    SYS.NOTE: ALL_DATA_STORED_LOCALLY
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}