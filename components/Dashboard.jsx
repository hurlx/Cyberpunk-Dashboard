"use client";
import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import TrackerView from "./Trackerview";
import PlannerView from "./Plannerview";
import DocumentsView from "./Documentsview";
import InboxView from "./Inboxview";
import OfficeView from "./Officeview";
import { getAccounts, setActiveId } from "@/lib/store";

/* ═══════ NAV ═══════ */
const NAV = [
    {
        id: "inbox", label: "COMMS_INBOX", key: "1",
        icon: (active) => (
            <svg viewBox="0 0 20 20" fill="none" className="w-[18px] h-[18px]">
                <path d="M2 13l4-8h8l4 8v4H2v-4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                <path d="M2 13h5l1.5 2.5h3L13 13h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            </svg>
        ),
    },
    {
        id: "planner", label: "SYS_PLANNER", key: "2",
        icon: (active) => (
            <svg viewBox="0 0 20 20" fill="none" className="w-[18px] h-[18px]">
                <rect x="2" y="2" width="7" height="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M13 4h5M13 10h5M3 14h14M3 17h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            </svg>
        ),
    },
    {
        id: "tracker", label: "LOG_TRACKER", key: "3",
        icon: (active) => (
            <svg viewBox="0 0 20 20" fill="none" className="w-[18px] h-[18px]">
                <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M6.5 10l3 3L14.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            </svg>
        ),
    },
    {
        id: "documents", label: "DATABANK", key: "4",
        icon: (active) => (
            <svg viewBox="0 0 20 20" fill="none" className="w-[18px] h-[18px]">
                <path d="M4 2h9.5L17 5.5V18H4V2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
                <path d="M13.5 2v3.5H17M7 9h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            </svg>
        ),
    },
    {
        id: "office", label: "VR_OFFICE", key: "5",
        icon: (active) => (
            <svg viewBox="0 0 20 20" fill="none" className="w-[18px] h-[18px]">
                <rect x="1.5" y="5" width="12" height="10" stroke="currentColor" strokeWidth="1.5" />
                <path d="M13.5 9l6-3v8l-6-3V9z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
            </svg>
        ),
    },
];

/* ═══════ ACCOUNT SWITCHER ═══════ */
function AccountSwitcher({ current, onSwitch, onAddAccount, onClose }) {
    const ref = useRef(null);
    const accounts = getAccounts();

    useEffect(() => {
        gsap.fromTo(ref.current,
            { opacity: 0, y: 10, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: "power3.out" }
        );
        const close = (e) => { if (!ref.current?.contains(e.target)) onClose(); };
        setTimeout(() => document.addEventListener("mousedown", close), 60);
        return () => document.removeEventListener("mousedown", close);
    }, [onClose]);

    return (
        <div ref={ref}
            className="absolute bottom-[76px] left-0 right-[-1px] z-50 bg-[#0A0A0A]"
            style={{ border: "1px solid #FF4522", boxShadow: "0 0 30px rgba(255,69,34,0.15)" }}>
            <div className="p-2">
                <p className="text-[10px] font-mono font-bold px-2 py-2 tracking-[0.2em] uppercase text-[#FF4522]">
                    [ SYS_NODES ]
                </p>
                {accounts.map(acc => {
                    const isActive = acc.id === current?.id;
                    return (
                        <button key={acc.id} type="button" onClick={() => onSwitch(acc)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-left transition-all border"
                            style={{
                                background: isActive ? "rgba(255,69,34,0.1)" : "transparent",
                                borderColor: isActive ? "rgba(255,69,34,0.3)" : "transparent"
                            }}
                            onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                            onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>

                            <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center font-bold text-[12px] font-mono border"
                                style={{ background: "transparent", color: acc.color || "#FF4522", borderColor: acc.color || "#FF4522" }}>
                                {acc.initials}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-mono font-bold uppercase truncate tracking-widest text-white">{acc.name}</p>
                                <p className="text-[10px] font-mono uppercase truncate text-gray-500">{acc.projectName}</p>
                            </div>
                            {isActive && <div className="w-2 h-2 flex-shrink-0 bg-[#39FF14] shadow-[0_0_8px_#39FF14]" />}
                        </button>
                    );
                })}
            </div>
            <div className="p-2 border-t border-[rgba(255,69,34,0.3)] bg-[#050505]">
                <button type="button" onClick={onAddAccount}
                    className="flex items-center gap-3 w-full px-3 py-2 text-left transition-all text-gray-400 hover:text-[#FF4522] hover:bg-[rgba(255,69,34,0.05)] border border-transparent hover:border-[#FF4522]">
                    <span className="text-lg leading-none mb-1">+</span>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest">INIT_NEW_NODE</span>
                </button>
            </div>
        </div>
    );
}

/* ═══════ SIDEBAR ═══════ */
function Sidebar({ account, activeView, onSwitch, onSignOut, collapsed, onToggleCollapse }) {
    const [showSwitcher, setShowSwitcher] = useState(false);

    const handleSwitch = (acc) => { setActiveId(acc.id); setShowSwitcher(false); onSwitch(acc); };

    return (
        <div className="relative flex flex-col h-full flex-shrink-0 bg-[#050505]"
            style={{ width: collapsed ? 60 : 240, borderRight: "1px solid rgba(255,69,34,0.3)", transition: "width .2s ease-in-out" }}>

            {/* ─ Workspace header */}
            <div className="flex items-center gap-3 px-4 py-6 flex-shrink-0 bg-[#0A0A0A] border-b border-[rgba(255,69,34,0.2)]">
                <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center font-black text-[14px] text-black bg-[#FF4522]" style={{ minWidth: 32 }}>
                    {account.initials}
                </div>
                {!collapsed && (
                    <>
                        <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-mono font-bold uppercase tracking-widest text-white truncate">{account.projectName}</p>
                            <p className="text-[10px] font-mono text-[#FF4522] uppercase tracking-widest">PRIMARY_NODE</p>
                        </div>
                        <button type="button" onClick={onToggleCollapse}
                            className="text-gray-500 hover:text-white transition-colors font-mono text-sm px-1">
                            [<span className="text-[#FF4522]">-</span>]
                        </button>
                    </>
                )}
                {collapsed && (
                    <button type="button" onClick={onToggleCollapse}
                        className="absolute -right-3 top-6 w-6 h-6 bg-[#050505] border border-[#FF4522] text-[#FF4522] flex items-center justify-center z-10 font-mono text-xs hover:bg-[#FF4522] hover:text-black transition-colors">
                        &gt;
                    </button>
                )}
            </div>

            {/* ─ Nav items */}
            <nav className="flex flex-col gap-1 px-3 py-6 flex-1 overflow-y-auto">
                {NAV.map(item => {
                    const active = activeView === item.id;
                    return (
                        <button key={item.id} type="button" onClick={() => onSwitch(item.id)}
                            title={collapsed ? `${item.label} [${item.key}]` : ""}
                            className="flex items-center gap-4 px-3 py-3 w-full text-left transition-all border"
                            style={{
                                background: active ? "rgba(255,69,34,0.1)" : "transparent",
                                borderColor: active ? "#FF4522" : "transparent",
                                color: active ? "#FF4522" : "rgba(255,255,255,0.4)"
                            }}
                            onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.color = "rgba(255,255,255,0.8)"; } }}
                            onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; } }}>

                            <span className="flex-shrink-0">{item.icon(active)}</span>

                            {!collapsed && (
                                <>
                                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest flex-1 truncate">{item.label}</span>
                                    <kbd className="text-[10px] font-mono px-1.5 border border-gray-700 text-gray-500 bg-black">
                                        {item.key}
                                    </kbd>
                                </>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* ─ Profile */}
            <div className="p-4 mt-auto relative flex-shrink-0 bg-[#0A0A0A] border-t border-[rgba(255,69,34,0.2)]">
                <button type="button" onClick={() => setShowSwitcher(v => !v)}
                    className="flex items-center gap-3 w-full transition-all group">
                    <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center text-[10px] font-mono font-bold text-[#FF4522] border border-[#FF4522] bg-[rgba(255,69,34,0.05)]">
                        {account.initials}
                    </div>
                    {!collapsed && (
                        <>
                            <div className="flex-1 min-w-0 text-left">
                                <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-white truncate">{account.name}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <div className="w-1.5 h-1.5 bg-[#39FF14] shadow-[0_0_5px_#39FF14]" />
                                    <span className="text-[9px] font-mono uppercase text-[#39FF14] tracking-widest">SYS.OP ONLINE</span>
                                </div>
                            </div>
                            <span className="text-[#FF4522] font-mono opacity-50 group-hover:opacity-100 transition-opacity">
                                {showSwitcher ? "v" : "^"}
                            </span>
                        </>
                    )}
                </button>
                {showSwitcher && (
                    <AccountSwitcher current={account} onSwitch={handleSwitch}
                        onAddAccount={() => { setShowSwitcher(false); onSignOut(); }}
                        onClose={() => setShowSwitcher(false)} />
                )}
            </div>
        </div>
    );
}

/* ═══════ MOBILE TOP BAR ═══════ */
function MobileTopBar({ account, activeLabel }) {
    return (
        <div className="flex-shrink-0 flex items-center justify-between px-5 bg-[#050505]"
            style={{ height: 60, borderBottom: "1px solid #FF4522" }}>
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center font-black text-[12px] text-black bg-[#FF4522]">
                    {account.initials}
                </div>
                <span className="text-[12px] font-mono font-bold uppercase tracking-widest text-white">{account.projectName}</span>
            </div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FF4522]">{activeLabel}</span>
        </div>
    );
}

/* ═══════ MOBILE BOTTOM NAV ═══════ */
function MobileBottomNav({ activeView, onSwitch }) {
    return (
        <div className="flex-shrink-0 safe-bottom bg-[#0A0A0A]"
            style={{ borderTop: "1px solid rgba(255,69,34,0.3)" }}>
            <div className="flex items-stretch justify-around px-2 py-2">
                {NAV.map(item => {
                    const active = activeView === item.id;
                    return (
                        <button key={item.id} type="button" onClick={() => onSwitch(item.id)}
                            className="flex flex-col items-center gap-1.5 px-2 py-3 flex-1 transition-all border border-transparent"
                            style={{
                                color: active ? "#FF4522" : "rgba(255,255,255,0.4)",
                                borderColor: active ? "#FF4522" : "transparent",
                                background: active ? "rgba(255,69,34,0.05)" : "transparent"
                            }}>
                            {item.icon(active)}
                            <span className="text-[9px] font-mono font-bold tracking-widest">{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/* ═══════ DASHBOARD SHELL ═══════ */
export default function Dashboard({ account, onSignOut }) {
    const [activeView, setActiveView] = useState("tracker");
    const [collapsed, setCollapsed] = useState(false);
    const [currentAccount, setCurrentAccount] = useState(account);
    const [isMobile, setIsMobile] = useState(false);

    const shellRef = useRef(null);
    const contentRef = useRef(null);

    // Detect mobile
    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth < 768);
        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, []);

    // Entrance animation
    useEffect(() => {
        gsap.fromTo(shellRef.current,
            { opacity: 0, scale: 0.98, y: 15 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "power3.out" }
        );
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
        const h = (e) => {
            if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
            const nav = NAV.find(n => n.key === e.key);
            if (nav) switchView(nav.id);
        };
        window.addEventListener("keydown", h);
        return () => window.removeEventListener("keydown", h);
    }, [activeView]);

    const switchView = (id) => {
        if (id === activeView) return;
        gsap.to(contentRef.current, {
            opacity: 0, x: 10, duration: 0.15, ease: "power2.in",
            onComplete: () => {
                setActiveView(id);
                gsap.fromTo(contentRef.current, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" });
            }
        });
    };

    const activeLabel = NAV.find(n => n.id === activeView)?.label || "";

    const renderView = () => {
        const p = { accountId: currentAccount.id };
        switch (activeView) {
            case "inbox": return <InboxView {...p} />;
            case "planner": return <PlannerView {...p} />;
            case "tracker": return <TrackerView {...p} />;
            case "documents": return <DocumentsView {...p} />;
            case "office": return <OfficeView {...p} />;
            default: return <TrackerView {...p} />;
        }
    };

    return (
        <div className="w-screen h-screen flex items-center justify-center bg-[#050505]"
            style={{ padding: isMobile ? 0 : 20 }}>

            <div ref={shellRef} className="flex flex-col overflow-hidden relative"
                style={{
                    width: "100%",
                    maxWidth: isMobile ? "100%" : 1440,
                    height: isMobile ? "100%" : "min(900px,calc(100vh - 40px))",
                    background: "#050505",
                    border: isMobile ? "none" : "1px solid #FF4522",
                    boxShadow: isMobile ? "none" : "0 0 50px rgba(255,69,34,0.15)",
                }}>

                {/* HUD Corner Accents (Desktop only) */}
                {!isMobile && (
                    <>
                        <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#FF4522] pointer-events-none z-50"></div>
                        <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#FF4522] pointer-events-none z-50"></div>
                        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#FF4522] pointer-events-none z-50"></div>
                        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#FF4522] pointer-events-none z-50"></div>
                    </>
                )}

                {/* System Chrome — Desktop only */}
                {!isMobile && (
                    <div className="flex items-center px-6 flex-shrink-0 bg-[#0A0A0A] border-b border-[#FF4522]" style={{ height: 48 }}>
                        <div className="flex items-center gap-4">
                            <span className="text-[#FF4522] font-black tracking-[0.2em] text-[13px] uppercase">CYNTRA_OS //</span>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-[#39FF14] animate-pulse" />
                                <span className="text-[#39FF14] font-mono text-[10px] tracking-widest uppercase">SYS.UPLINK_SECURE</span>
                            </div>
                        </div>

                        <div className="ml-auto flex items-center gap-4">
                            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                                MODULE: <span className="text-white">{activeLabel}</span>
                            </span>
                            <span className="text-[10px] font-mono text-[#FF4522] border border-[#FF4522] px-2 py-0.5 bg-[rgba(255,69,34,0.1)]">
                                HOTKEYS [ 1 - 5 ]
                            </span>
                        </div>
                    </div>
                )}

                {/* Mobile top bar */}
                {isMobile && <MobileTopBar account={currentAccount} activeLabel={activeLabel} />}

                {/* Body */}
                <div className="flex flex-1 overflow-hidden">
                    {!isMobile && (
                        <Sidebar
                            account={currentAccount}
                            activeView={activeView}
                            onSwitch={switchView}
                            onSignOut={onSignOut}
                            collapsed={collapsed}
                            onToggleCollapse={() => setCollapsed(v => !v)}
                        />
                    )}

                    {/* Content */}
                    <div ref={contentRef} className="flex-1 flex flex-col overflow-hidden bg-[#050505]">
                        {renderView()}
                    </div>
                </div>

                {/* Mobile bottom nav */}
                {isMobile && <MobileBottomNav activeView={activeView} onSwitch={switchView} />}
            </div>
        </div>
    );
}