"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

const FEATURES = [
    { icon: "🎥", label: "HD Video Calls", desc: "1:1 and group calls with clients & team" },
    { icon: "🖥️", label: "Screen Sharing", desc: "Present your work in real time" },
    { icon: "🚪", label: "Virtual Meeting Rooms", desc: "Persistent rooms for every project" },
    { icon: "⏺️", label: "Call Recording", desc: "Auto-transcribed sessions saved to docs" },
];

export default function OfficeView() {
    const panelRef = useRef(null);
    const cardsRef = useRef([]);

    useEffect(() => {
        // CYNTRA System Boot Animations
        gsap.fromTo(panelRef.current,
            { opacity: 0, scale: 0.98, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "power3.out" }
        );

        gsap.fromTo(cardsRef.current,
            { opacity: 0, x: -20 },
            { opacity: 1, x: 0, duration: 0.3, stagger: 0.1, delay: 0.2, ease: "power2.out" }
        );
    }, []);

    return (
        <div className="flex-1 flex flex-col overflow-hidden bg-[#050505]">

            {/* Header (CYNTRA Heavy Typography) */}
            <div className="flex items-center justify-between px-8 flex-shrink-0 bg-[#0A0A0A]"
                style={{ borderBottom: "1px solid rgba(255,69,34,0.3)", height: 70 }}>
                <div className="flex items-center gap-4">
                    <h2 className="text-[20px] font-black uppercase tracking-[0.2em] text-white">
                        SYSTEM <span className="text-[#FF4522]">OFFICE</span>
                    </h2>
                    <span className="text-[10px] font-mono font-bold px-3 py-1 uppercase tracking-widest"
                        style={{ background: "rgba(255,69,34,0.1)", color: "#FF4522", border: "1px solid #FF4522" }}>
                        Offline // Coming Soon
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
                <div ref={panelRef}
                    className="flex flex-col items-center gap-8 max-w-xl w-full relative p-10"
                    style={{ background: "#0A0A0A", border: "1px solid #FF4522", boxShadow: "0 0 40px rgba(255,69,34,0.15)" }}>

                    {/* HUD Corner Accents */}
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#FF4522]"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#FF4522]"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#FF4522]"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#FF4522]"></div>

                    {/* Icon - Terminal Style */}
                    <div className="w-20 h-20 flex items-center justify-center border-2 border-dashed border-[#FF4522] bg-[rgba(255,69,34,0.05)] shadow-[0_0_30px_rgba(255,69,34,0.1)] text-[#FF4522]">
                        <svg viewBox="0 0 28 28" fill="none" className="w-10 h-10">
                            <rect x="2" y="6" width="16" height="12" rx="0" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M18 10l8-4v12l-8-4v-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
                            <rect x="9" y="21" width="2" height="2" fill="currentColor" />
                            <path d="M6 22h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                        </svg>
                    </div>

                    <div className="text-center flex flex-col gap-2">
                        <p className="text-[20px] font-black uppercase tracking-[0.3em] text-white">VIRTUAL OFFICE</p>
                        <p className="text-[12px] font-mono tracking-widest text-[#FF4522] uppercase">
                            COMMS LINK OFFLINE. AWAITING INFRASTRUCTURE.
                        </p>
                    </div>

                    {/* Feature cards - Grid Layout */}
                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                        {FEATURES.map((f, i) => (
                            <div key={i}
                                ref={el => cardsRef.current[i] = el}
                                className="flex flex-col gap-3 p-5 group transition-all"
                                style={{ background: "#050505", border: "1px solid rgba(255,255,255,0.1)" }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = "#FF4522"; e.currentTarget.style.background = "rgba(255,69,34,0.05)"; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "#050505"; }}>
                                <div className="flex items-center gap-2">
                                    <span className="text-[#555] font-mono">[</span>
                                    <span className="text-lg">{f.icon}</span>
                                    <span className="text-[#555] font-mono">]</span>
                                    <p className="text-[12px] font-mono font-bold uppercase tracking-widest text-white ml-2">{f.label}</p>
                                </div>
                                <p className="text-[11px] font-mono leading-relaxed text-gray-400">{f.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Note - System Warning Style */}
                    <div className="flex gap-4 px-5 py-4 w-full items-start"
                        style={{ background: "rgba(255,0,60,0.05)", border: "1px dashed rgba(255,0,60,0.4)" }}>
                        <span className="text-[#FF003C] font-mono font-bold animate-pulse text-sm">!</span>
                        <div className="flex flex-col gap-1">
                            <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#FF003C]">
                                SYSTEM WARNING: REAL-TIME INFRASTRUCTURE PENDING
                            </p>
                            <p className="text-[10px] font-mono uppercase text-[#FF003C] opacity-80">
                                Office sector will be wired up in the next deployment phase.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}