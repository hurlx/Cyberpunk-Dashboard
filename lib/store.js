import { createClient } from "@supabase/supabase-js";

// ── Supabase client ──────────────────────────────────────────
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// ── Table names — ONLY change these 4 for each new copy ──────
const T_ACCOUNTS = "app_accounts";
const T_ISSUES = "app_issues";
const T_TODOS = "app_todos";
const T_DOCUMENTS = "app_documents";

// ── Storage keys (identical to original) ────────────────────
const ACCOUNTS_KEY = "cyntra:accounts";
const ACTIVE_KEY = "cyntra:activeAccountId";
const accountKey = (id, section) => `cyntra:${id}:${section}`;

// ── Safe JSON helpers (identical to original) ────────────────
const read = (key, fallback) => {
    if (typeof window === "undefined") return fallback;
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
};
const write = (key, val) => {
    if (typeof window === "undefined") return;
    try { localStorage.setItem(key, JSON.stringify(val)); } catch { }
};

// ── Background sync helpers (silent, never block the UI) ────
const bgSync = (fn) => { fn().catch(err => console.warn("Supabase sync error:", err)); };

const pushAccount = (account) => bgSync(async () => {
    await supabase.from(T_ACCOUNTS).upsert({
        id: account.id,
        name: account.name,
        project_name: account.projectName,
        initials: account.initials,
        color: account.color,
    });
});

const pushSection = (accountId, section, items) => bgSync(async () => {
    if (section === "issues") {
        await supabase.from(T_ISSUES).delete().eq("account_id", accountId);
        if (items.length > 0) await supabase.from(T_ISSUES).insert(
            items.map(i => ({ id: i.id, account_id: accountId, identifier: i.identifier, title: i.title, description: i.description || "", status: i.status, priority: i.priority, tag: i.tag || "", assignee: i.assignee || "" }))
        );
    }
    if (section === "todos") {
        await supabase.from(T_TODOS).delete().eq("account_id", accountId);
        if (items.length > 0) await supabase.from(T_TODOS).insert(
            items.map(t => ({ id: t.id, account_id: accountId, title: t.title, completed: t.completed, priority: t.priority, due_date: t.dueDate || null }))
        );
    }
    if (section === "documents") {
        await supabase.from(T_DOCUMENTS).delete().eq("account_id", accountId);
        if (items.length > 0) await supabase.from(T_DOCUMENTS).insert(
            items.map(d => ({ id: d.id, account_id: accountId, title: d.title, content: d.content || "", tag: d.tag || "General" }))
        );
    }
});

// ── Account management (identical signatures to original) ───
export const getAccounts = () => read(ACCOUNTS_KEY, []);
export const saveAccounts = (list) => write(ACCOUNTS_KEY, list);
export const getActiveId = () => read(ACTIVE_KEY, null);
export const setActiveId = (id) => write(ACTIVE_KEY, id);

export const getActiveAccount = () => {
    const id = getActiveId();
    return id ? (getAccounts().find(a => a.id === id) || null) : null;
};

export const createAccount = ({ name, projectName }) => {
    const id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36);
    const COLORS = ["#6366f1", "#ec4899", "#22c55e", "#f59e0b", "#a78bfa", "#38bdf8", "#fb7185", "#34d399"];
    const accounts = getAccounts();
    const color = COLORS[accounts.length % COLORS.length];
    const initials = name.trim().split(/\s+/).map(w => w[0]).join("").toUpperCase().slice(0, 2);
    const account = { id, name: name.trim(), projectName: projectName.trim() || name.trim(), initials, color, createdAt: Date.now() };
    saveAccounts([...accounts, account]);
    setActiveId(id);
    pushAccount(account); // ← sync to Supabase silently in background
    return account;
};

export const deleteAccount = (id) => {
    const remaining = getAccounts().filter(a => a.id !== id);
    saveAccounts(remaining);
    ["issues", "todos", "documents"].forEach(s => {
        if (typeof window !== "undefined") localStorage.removeItem(accountKey(id, s));
    });
    const active = getActiveId();
    if (active === id) setActiveId(remaining[0]?.id || null);
    bgSync(() => supabase.from(T_ACCOUNTS).delete().eq("id", id)); // cascades in Supabase
};

// ── Per-account data (identical signatures to original) ─────
export const getSection = (accountId, section) => read(accountKey(accountId, section), []);
export const saveSection = (accountId, section, data) => {
    write(accountKey(accountId, section), data);
    pushSection(accountId, section, data); // ← sync to Supabase silently in background
};