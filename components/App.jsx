"use client";
import { useState, useEffect } from "react";
import { getActiveAccount, setActiveId } from "@/lib/store";
import AuthScreen from "./Authscreen";
import Dashboard from "./Dashboard";

export default function App() {
    const [account, setAccount] = useState(null);
    const [ready, setReady] = useState(false);

    /* Hydrate from localStorage only on client */
    useEffect(() => {
        const acc = getActiveAccount();
        if (acc) setAccount(acc);
        setReady(true);
    }, []);

    if (!ready) {
        /* Prevent flash of wrong state */
        return (
            <div className="w-screen h-screen flex items-center justify-center" style={{ background: "#080808" }}>
                <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
                    style={{ borderColor: "rgba(99,102,241,0.5)", borderTopColor: "transparent" }} />
            </div>
        );
    }

    if (!account) {
        return (
            <AuthScreen
                onAuth={(acc) => setAccount(acc)}
            />
        );
    }

    return (
        <Dashboard
            account={account}
            onSignOut={() => {
                setActiveId(null);
                setAccount(null);
            }}
        />
    );
}