"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function InboxView() {
    const sidebarRef = useRef(null);
    const mainRef = useRef(null);
    const listRefs = useRef([]);

    useEffect(() => {
        // System boot animations
        gsap.fromTo(sidebarRef.current,
            { opacity: 0, x: -30 },
            { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }
        );

        gsap.fromTo(mainRef.current,
            { opacity: 0, scale: 0.98, y: 15 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, delay: 0.1, ease: "power3.out" }
        );

        gsap.fromTo(listRefs.current,
            { opacity: 0, x: -10 },
            { opacity: 1, x: 0, duration: 0.2, stagger: 0.05, delay: 0.3, ease: "power2.out" }
        );
    }, []);

    const SystemLog = ({ color, label, children }) => (
        <div className="flex flex-col gap-1 p-3 border-l-2 bg-[#050505]"
            style={{ borderLeftColor: color, borderTop: "1px solid rgba(255,255,255,0.05)", borderRight: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest" style={{ color }}>
                {label}
            </span>
            <p className="text-[11px] font-mono leading-relaxed text-gray-400 uppercase">
                {children}
            </p>
        </div>
    );

    return (
        <div className="flex-1 flex overflow-hidden bg-[#050505]">

            {/* Left channel sidebar */}
            <div ref={sidebarRef} className="flex-shrink-0 flex flex-col overflow-y-auto"
                style={{ width: 260, borderRight: "1px solid rgba(255,69,34,0.2)", background: "#0A0A0A", padding: "24px 16px" }}>

                <div className="mb-8">
                    <p className="text-[12px] font-black tracking-[0.2em] uppercase px-2 mb-4 text-[#FF4522]">
                        [ PUBLIC_COMMS ]
                    </p>
                    <SystemLog color="#FACC15" label="SYS_NOTE:">
                        Channels pending real-time socket integration.
                    </SystemLog>
                </div>

                <div>
                    <p className="text-[12px] font-black tracking-[0.2em] uppercase px-2 mb-4 text-[#00E5FF]">
                        [ ENCRYPTED_DMS ]
                    </p>
                    <SystemLog color="#00E5FF" label="SYS_NOTE:">
                        Direct uplinks await external chat service handshake.
                    </SystemLog>
                </div>
            </div>

            {/* Main area */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-8 flex-shrink-0 bg-[#0A0A0A]"
                    style={{ borderBottom: "1px solid rgba(255,69,34,0.3)", height: 70 }}>
                    <div className="flex items-center gap-4">
                        <h2 className="text-[20px] font-black uppercase tracking-[0.2em] text-white">
                            SYSTEM <span className="text-[#FF4522]">INBOX</span>
                        </h2>
                        <span className="text-[10px] font-mono font-bold px-3 py-1 uppercase tracking-widest bg-[rgba(255,69,34,0.1)] text-[#FF4522] border border-[#FF4522] animate-pulse">
                            STATUS: OFFLINE
                        </span>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
                    <div ref={mainRef} className="flex flex-col items-center gap-8 max-w-lg w-full p-10 relative"
                        style={{ background: "#0A0A0A", border: "1px solid #FF4522", boxShadow: "0 0 40px rgba(255,69,34,0.15)" }}>

                        {/* HUD Corner Accents */}
                        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#FF4522]"></div>
                        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#FF4522]"></div>
                        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#FF4522]"></div>
                        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#FF4522]"></div>

                        {/* Icon */}
                        <div className="relative">
                            <div className="w-20 h-20 flex items-center justify-center border border-dashed border-[#FF4522] bg-[rgba(255,69,34,0.05)] shadow-[0_0_20px_rgba(255,69,34,0.2)]">
                                <svg viewBox="0 0 28 28" fill="none" className="w-10 h-10 text-[#FF4522]">
                                    <path d="M2 17l4.5-9h11L22 17v5H2v-5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                                    <path d="M2 17h7l2 3.5h6L19 17h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                                </svg>
                            </div>
                            <div className="absolute -top-2 -right-2 px-2 py-0.5 border border-[#FF4522] bg-[#050505] text-[#FF4522] text-[10px] font-mono font-bold uppercase">
                                ERR
                            </div>
                        </div>

                        <div className="text-center">
                            <p className="text-[20px] font-black mb-2 uppercase tracking-[0.3em] text-white">COMMS_LINK_OFFLINE</p>
                            <p className="text-[12px] font-mono leading-relaxed text-[#FF4522] uppercase tracking-widest">
                                FRONTEND PROTOCOLS ESTABLISHED.<br />
                                AWAITING DATALINK CONNECTION.
                            </p>
                        </div>

                        {/* Checklist (Terminal Style) */}
                        <div className="w-full flex flex-col gap-2 mt-2">
                            {[
                                { done: true, label: "INITIATE INBOX UI & LAYOUT" },
                                { done: true, label: "DESIGN CHANNEL & DM STRUCTURE" },
                                { done: false, label: "CONNECT REAL-TIME COMMS SERVICE" },
                                { done: false, label: "WIRE MESSAGE SUBSCRIPTIONS" },
                                { done: false, label: "ENABLE TRANSMIT & RECEIVE" },
                            ].map((item, i) => (
                                <div key={i} ref={el => listRefs.current[i] = el}
                                    className="flex items-center gap-4 px-4 py-3 transition-colors border"
                                    style={{
                                        background: item.done ? "rgba(57,255,20,0.05)" : "#050505",
                                        borderColor: item.done ? "rgba(57,255,20,0.2)" : "rgba(255,255,255,0.1)"
                                    }}>
                                    <span className="font-mono text-[14px] font-bold"
                                        style={{ color: item.done ? "#39FF14" : "#555" }}>
                                        {item.done ? "[X]" : "[ ]"}
                                    </span>
                                    <span className="text-[12px] font-mono tracking-widest"
                                        style={{
                                            color: item.done ? "#39FF14" : "rgba(255,255,255,0.4)",
                                            textDecoration: item.done ? "line-through" : "none",
                                            opacity: item.done ? 0.7 : 1
                                        }}>
                                        {item.label}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Warning Box */}
                        <div className="flex gap-3 px-5 py-4 w-full items-start mt-2 border border-dashed border-[#FACC15] bg-[rgba(250,204,21,0.05)]">
                            <span className="text-[#FACC15] font-mono font-bold animate-pulse text-sm">!</span>
                            <div className="flex flex-col gap-1">
                                <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#FACC15]">
                                    OPERATIONAL DIRECTIVE
                                </p>
                                <p className="text-[10px] font-mono uppercase text-[#FACC15] opacity-80 leading-relaxed">
                                    Return to this terminal once backend socket integration is fully deployed.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}