"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { UserButton, useUser } from "@clerk/nextjs";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Database,
  ExternalLink,
  Heart,
  Home,
  Leaf,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  csvCell,
  isNYCZip,
  searchPrograms,
  type Program,
  type Category,
} from "@/lib/catalog";
type PublicProgram = Omit<Program, "raw">;
type Answer = {
  answer: string;
  mode: string;
  notice?: string;
  citations: { title: string; url: string }[];
};
const iconFor = (c: string) =>
  c === "Food"
    ? Leaf
    : c === "Healthcare"
      ? Heart
      : c === "Housing"
        ? Home
        : Compass;
function Account() {
  const { isSignedIn } = useUser();
  return isSignedIn ? (
    <UserButton />
  ) : (
    <Link className="account" href="/sign-in">
      Sign in <ArrowUpRight size={15} />
    </Link>
  );
}
export function LivingApp({
  programs,
  snapshot,
  authEnabled,
}: {
  programs: PublicProgram[];
  snapshot: string;
  authEnabled: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [view, setView] = useState<"discover" | "analytics" | "saved">(
    "discover",
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All programs");
  const [zip, setZip] = useState("");
  const [zipError, setZipError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<PublicProgram | null>(null);
  useEffect(() => {
    try {
      const value = JSON.parse(
        localStorage.getItem("living-nyc-saved") || "[]",
      );
      if (Array.isArray(value))
        setSaved(
          value.filter(
            (x): x is string =>
              typeof x === "string" && programs.some((p) => p.id === x),
          ),
        );
    } catch {}
    setLoaded(true);
  }, [programs]);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem("living-nyc-saved", JSON.stringify(saved));
      } catch {}
  }, [saved, loaded]);
  useEffect(() => {
    const id = params.get("program");
    setSelected(id ? programs.find((p) => p.id === id) || null : null);
    if (params.get("view") === "analytics") setView("analytics");
  }, [params, programs]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  const collection = params.get("collection")?.split(",").slice(0, 30) || [];
  const filtered = useMemo(
    () =>
      searchPrograms(programs, query, category).filter(
        (p) =>
          (view !== "saved" || saved.includes(p.id)) &&
          (!collection.length || collection.includes(p.id)),
      ),
    [programs, query, category, view, saved, collection.join(",")],
  );
  function open(p: PublicProgram) {
    const url = new URL(window.location.href);
    url.searchParams.set("program", p.id);
    router.push(url.pathname + url.search, { scroll: false });
  }
  function close() {
    const url = new URL(window.location.href);
    url.searchParams.delete("program");
    router.replace(url.pathname + url.search, { scroll: false });
  }
  function save(id: string) {
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }
  async function share(p?: PublicProgram) {
    const url = new URL(window.location.origin);
    if (p) url.searchParams.set("program", p.id);
    else {
      if (!saved.length) {
        setNotice("Save a few programs to create a collection.");
        return;
      }
      url.searchParams.set("collection", saved.slice(0, 30).join(","));
    }
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice(
        "Public resource link copied. Your conversations are not included.",
      );
    } catch {
      setNotice("Copy this public link: " + url.href);
    }
  }
  function switchView(next: typeof view) {
    setView(next);
    const url = new URL(window.location.href);
    url.searchParams.delete("view");
    if (next === "analytics") url.searchParams.set("view", "analytics");
    router.replace(url.pathname + url.search, { scroll: false });
  }
  function submitZip(e: React.FormEvent) {
    e.preventDefault();
    setZipError(
      zip && !isNYCZip(zip) ? "Enter a five-digit NYC ZIP code." : "",
    );
    if (zip && isNYCZip(zip))
      setNotice(
        "NYC context selected. These program records do not establish ZIP-specific eligibility.",
      );
  }
  function exportCsv() {
    const fields = [
      "id",
      "name",
      "category",
      "agency",
      "population",
      "updated",
      "source",
    ];
    const csv = [
      fields.map(csvCell).join(","),
      ...filtered.map((p) =>
        fields
          .map((k) => csvCell(String(p[k as keyof PublicProgram] || "")))
          .join(","),
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `living-nyc-${snapshot}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/" className="brand" aria-label="Living NYC home">
          <span className="brand-symbol">
            l<span>↗</span>
          </span>
          <span>
            living<span className="brand-nyc">nyc</span>
            <small>GOOD THINGS, DISCOVERED.</small>
          </span>
        </Link>
        <span className="nav-label">YOUR NEIGHBORHOOD, UNLOCKED</span>
        <nav aria-label="Main navigation">
          {[
            { key: "discover", label: "Discover", icon: Compass },
            { key: "analytics", label: "Explore the data", icon: Database },
            { key: "saved", label: "Your collection", icon: Bookmark },
          ].map((n) => (
            <button
              key={n.key}
              className={view === n.key ? "nav-item active" : "nav-item"}
              onClick={() => switchView(n.key as typeof view)}
            >
              <n.icon size={19} />
              {n.label}
              {n.key === "saved" && (
                <span className="nav-count">{saved.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="mini-icon">
            <MessageCircle size={20} />
          </span>
          <h3>More than a listing.</h3>
          <p>
            Real NYC programs.
            <br />A conversation away.
          </p>
          <span className="tiny-line" />
        </div>
        <div className="sidebar-bottom">
          <ShieldCheck size={15} />
          <span>Public data. Private questions.</span>
        </div>
      </aside>
      <div className="main-wrap">
        <header className="topbar">
          <div className="breadcrumb">
            YOUR CITY <ChevronRight size={12} /> <span>New York, NY</span>
            <span className="live-dot" />
          </div>
          <div className="header-right">
            <span className="independent">Independent civic project</span>
            {authEnabled ? (
              <Account />
            ) : (
              <Link className="account" href="/sign-in">
                Sign in <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
        </header>
        <main id="main-content">
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow">
                <span /> A LITTLE DISCOVERY GOES A LONG WAY
              </div>
              <h1>
                {view === "analytics" ? (
                  <>
                    Behind every card,
                    <br />
                    <em>real public data.</em>
                  </>
                ) : view === "saved" ? (
                  <>
                    Good finds.
                    <br />
                    <em>All in one place.</em>
                  </>
                ) : (
                  <>
                    Your city has more
                    <br />
                    <em>to offer than you think.</em>
                  </>
                )}
              </h1>
              <p>
                {view === "analytics"
                  ? "Look closer at the records, sources, and gaps behind the programs you discover."
                  : view === "saved"
                    ? "Keep useful programs close. Share the resources, keep your questions private."
                    : "Discover overlooked programs, benefits, and support. Find something that speaks to your needs. Then, talk to it."}
              </p>
            </div>
            <div className="hero-art" aria-hidden="true">
              <span className="orbit orbit-one" />
              <span className="orbit orbit-two" />
              <span className="art-spark">✳</span>
              <div className="art-bubble">
                <span className="bubble-icon">
                  <AudioLines size={25} />
                </span>
                <span>
                  Hi, neighbor.<small>Let’s find your next good thing.</small>
                </span>
                <span className="bubble-dot" />
              </div>
              <div className="art-tag">
                <span>✦</span> PUBLIC DATA, HUMAN CONVERSATIONS
              </div>
              <span className="art-cross">+</span>
            </div>
          </section>
          <div className="search-section">
            <div className="search-box">
              <Search size={21} />
              <input
                aria-label="Search programs"
                placeholder="What could you use a little help with?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  className="icon-button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                >
                  <X size={16} />
                </button>
              )}
              <span className="search-hint">Try “food” or “dental”</span>
            </div>
            <form className="zip-box" onSubmit={submitZip}>
              <MapPin size={18} />
              <input
                aria-label="NYC ZIP code"
                placeholder="Your ZIP"
                inputMode="numeric"
                maxLength={5}
                value={zip}
                onChange={(e) => {
                  setZip(e.target.value.replace(/\D/g, ""));
                  setZipError("");
                }}
              />
              <button aria-label="Set ZIP code" type="submit">
                <ArrowRight size={17} />
              </button>
            </form>
          </div>
          {zipError && (
            <p className="error" role="alert">
              {zipError}
            </p>
          )}
          <div className="filter-row" aria-label="Program categories">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                className={category === c ? "chip selected" : "chip"}
                onClick={() => setCategory(c)}
              >
                {c === "All programs" && <Sparkles size={13} />} {c}
              </button>
            ))}
          </div>
          <div className="results-heading">
            <div>
              <h2>
                {view === "analytics"
                  ? "A closer look"
                  : view === "saved"
                    ? "Your saved programs"
                    : collection.length
                      ? "A collection shared with you"
                      : "A few doors worth opening"}
              </h2>
              <p>
                {filtered.length} programs · NYC source snapshot {snapshot}
                {zip && isNYCZip(zip) ? " · ZIP context only" : ""}
              </p>
            </div>
            {view === "analytics" ? (
              <button className="text-button" onClick={exportCsv}>
                <ArrowDownToLine size={16} /> Export CSV
              </button>
            ) : view === "saved" ? (
              <button className="text-button" onClick={() => share()}>
                <Share2 size={16} /> Share collection
              </button>
            ) : (
              <span className="source-badge">
                <span /> FROM NYC OPEN DATA
              </span>
            )}
          </div>
          {collection.length > 0 && (
            <div className="collection-banner">
              Viewing a shared public collection.{" "}
              <Link href="/">Browse all programs →</Link>
            </div>
          )}
          {view === "analytics" ? (
            <Analytics list={filtered} total={programs.length} open={open} />
          ) : (
            <div className="card-grid">
              {filtered.map((p, i) => {
                const Icon = iconFor(p.category);
                return (
                  <article
                    className={`program-card tone-${p.category.toLowerCase()}`}
                    key={p.id}
                  >
                    <div className="card-top">
                      <span className="program-icon">
                        <Icon size={23} />
                      </span>
                      <button
                        className={
                          "save-button " +
                          (saved.includes(p.id) ? "is-saved" : "")
                        }
                        aria-label={`${saved.includes(p.id) ? "Unsave" : "Save"} ${p.name}`}
                        aria-pressed={saved.includes(p.id)}
                        onClick={() => save(p.id)}
                      >
                        <Bookmark
                          size={19}
                          fill={saved.includes(p.id) ? "currentColor" : "none"}
                        />
                      </button>
                    </div>
                    <div className="card-category">
                      {p.category}
                      {i < 3 && view === "discover" && (
                        <span className="discovery-label">WORTH A LOOK</span>
                      )}
                    </div>
                    <h3>
                      <button onClick={() => open(p)}>{p.name}</button>
                    </h3>
                    <p className="card-title">{p.title}</p>
                    <p className="card-description">{p.description}</p>
                    <div className="card-meta">
                      <span>
                        <MapPin size={12} /> NYC program
                      </span>
                      <span>Requirements apply</span>
                    </div>
                    <button className="talk-button" onClick={() => open(p)}>
                      <MessageCircle size={16} /> Talk to this program{" "}
                      <ArrowUpRight size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
          {!filtered.length && (
            <div className="empty-state">
              <Search size={30} />
              <h3>
                {view === "saved"
                  ? "Your collection starts with a good find."
                  : "No matching programs in this snapshot."}
              </h3>
              <p>
                {view === "saved"
                  ? "Use the bookmark on any program card. Saved items stay in this browser."
                  : "Try a broader keyword or another category. Missing records do not mean services are unavailable."}
              </p>
              <button
                className="text-button"
                onClick={() => {
                  setQuery("");
                  setCategory("All programs");
                  switchView("discover");
                }}
              >
                Explore programs <ArrowRight size={15} />
              </button>
            </div>
          )}
          <footer>
            <div>
              <span className="footer-mark">✳</span> A city of possibilities. A
              little easier to navigate.
            </div>
            <p>
              Independent of NYC government. Source data may lag current rules.
              No eligibility or availability guarantees.
            </p>
            <p>
              Saved programs stay on this device.{" "}
              <Link href="/privacy">Privacy & data</Link> ·{" "}
              <a
                href="https://data.cityofnewyork.us/d/kvhd-5fmu"
                target="_blank"
                rel="noreferrer"
              >
                Source dataset <ArrowUpRight size={11} />
              </a>
            </p>
          </footer>
        </main>
      </div>
      {notice && (
        <div className="toast" role="status">
          <Check size={16} />
          {notice}
        </div>
      )}
      {selected && (
        <ProgramDialog
          key={selected.id}
          program={selected}
          close={close}
          saved={saved.includes(selected.id)}
          save={() => save(selected.id)}
          share={() => share(selected)}
        />
      )}
    </div>
  );
}
function Analytics({
  list,
  total,
  open,
}: {
  list: PublicProgram[];
  total: number;
  open: (p: PublicProgram) => void;
}) {
  const complete = list.filter(
    (p) => p.eligibility && p.documents && p.apply,
  ).length;
  return (
    <section className="analytics">
      <div className="stat-grid">
        <div>
          <span>IN THIS VIEW</span>
          <strong>
            {list.length}
            <small> / {total}</small>
          </strong>
          <p>Program records, not service capacity</p>
        </div>
        <div>
          <span>KEY FIELDS PRESENT</span>
          <strong>
            {list.length ? Math.round((complete / list.length) * 100) : 0}
            <small>%</small>
          </strong>
          <p>Eligibility, documents & application</p>
        </div>
        <div>
          <span>SOURCE</span>
          <strong>
            NYC <small>Open Data</small>
          </strong>
          <p>Versioned local snapshot · English</p>
        </div>
      </div>
      <div className="analytics-columns">
        <section className="panel">
          <h3>Programs by category</h3>
          {CATEGORIES.slice(1).map((c) => {
            const count = list.filter((p) => p.category === c).length;
            return (
              <div className="bar-row" key={c}>
                <span>{c}</span>
                <div>
                  <span
                    style={{
                      width: `${list.length ? (count / list.length) * 100 : 0}%`,
                    }}
                  />
                </div>
                <b>{count}</b>
              </div>
            );
          })}
        </section>
        <section className="panel">
          <h3>What this dataset can tell you</h3>
          <p>
            Published program descriptions, eligibility text, application
            routes, and source dates.
          </p>
          <h4>What it cannot establish</h4>
          <p>
            Live enrollment, ZIP-specific coverage, provider capacity, clinical
            quality, or individual eligibility. Completeness is not accuracy.
          </p>
        </section>
      </div>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Filtered NYC program records</caption>
          <thead>
            <tr>
              <th>Program / drilldown</th>
              <th>Category</th>
              <th>Source updated</th>
              <th>Missing key fields</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>
                  <button onClick={() => open(p)}>
                    {p.name}
                    <ArrowUpRight size={13} />
                  </button>
                  <small>{p.id}</small>
                </td>
                <td>{p.category}</td>
                <td>{p.updated || "Unknown"}</td>
                <td>
                  {[
                    !p.eligibility && "Eligibility",
                    !p.documents && "Documents",
                    !p.apply && "Application",
                  ]
                    .filter(Boolean)
                    .join(", ") || "None"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function ProgramDialog({
  program: p,
  close,
  saved,
  save,
  share,
}: {
  program: PublicProgram;
  close: () => void;
  saved: boolean;
  save: () => void;
  share: () => void;
}) {
  const [tab, setTab] = useState<"chat" | "details" | "source">("chat");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<
    {
      role: string;
      text: string;
      mode?: string;
      notice?: string;
      citations?: Answer["citations"];
    }[]
  >([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [raw, setRaw] = useState<Record<string, string> | null>(null);
  const [rawError, setRawError] = useState("");
  const [speech, setSpeech] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState("1");
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    setSpeechAvailable("speechSynthesis" in window);
    return () => {
      abort.current?.abort();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, busy]);
  async function ask(q = question) {
    if (!q.trim() || busy) return;
    setQuestion("");
    setError("");
    setMessages((m) => [...m, { role: "you", text: q }]);
    setBusy(true);
    abort.current = new AbortController();
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId: p.id, question: q }),
        signal: abort.current.signal,
      });
      const a = await r.json();
      if (!r.ok) throw new Error(a.error || "Unable to answer.");
      setMessages((m) => [
        ...m,
        {
          role: "guide",
          text: a.answer,
          mode: a.mode,
          notice: a.notice,
          citations: a.citations,
        },
      ]);
    } catch (e) {
      if (e instanceof Error && e.name !== "AbortError") setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function speak(text: string) {
    if (!speechAvailable) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = Number(speed);
    u.lang = "en-US";
    u.onend = () => {
      setSpeech(false);
      setPaused(false);
    };
    u.onerror = () => {
      setSpeech(false);
      setError("Voice playback is unavailable. The full answer remains above.");
    };
    setSpeech(true);
    setPaused(false);
    window.speechSynthesis.speak(u);
  }
  useEffect(() => {
    if (tab !== "source" || raw) return;
    const controller = new AbortController();
    fetch("/api/programs?id=" + encodeURIComponent(p.id), {
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((v) => setRaw(v.raw))
      .catch((e) => {
        if (e.name !== "AbortError")
          setRawError(
            "Unable to load source record. Use the source dataset link.",
          );
      });
    return () => controller.abort();
  }, [tab, p.id, raw]);
  return (
    <dialog
      ref={dialog}
      className="program-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      aria-labelledby="program-heading"
    >
      <div className="dialog-inner">
        <header className="dialog-header">
          <span className="dialog-symbol">
            <AudioLines size={24} />
          </span>
          <div>
            <span className="eyebrow">{p.category} · NYC PUBLIC PROGRAM</span>
            <h2 id="program-heading">{p.name}</h2>
          </div>
          <button
            className="icon-button"
            onClick={close}
            aria-label="Close program"
          >
            <X />
          </button>
        </header>
        <p className="dialog-intro">{p.title}</p>
        <div className="dialog-actions">
          <button className="text-button" onClick={save}>
            <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save program"}
          </button>
          <button className="text-button" onClick={share}>
            <Share2 size={15} />
            Share
          </button>
          <a
            className="text-button"
            href={p.url}
            target="_blank"
            rel="noreferrer"
          >
            Official information <ExternalLink size={14} />
          </a>
        </div>
        <div className="dialog-tabs" role="tablist" aria-label="Program views">
          {(["chat", "details", "source"] as const).map((t) => (
            <button
              role="tab"
              aria-selected={tab === t}
              key={t}
              onClick={() => setTab(t)}
            >
              {t === "chat"
                ? "Talk to the guide"
                : t === "details"
                  ? "Program details"
                  : "Source record"}
            </button>
          ))}
        </div>
        {tab === "chat" ? (
          <>
            <div className="chat-area">
              <div className="guide-disclosure">
                <ShieldCheck size={16} />
                <span>
                  Independent guide, not agency staff. Source-only answers work
                  without AI setup. Don’t share personal identifiers.
                </span>
              </div>
              <div className="chat-message guide">
                <span className="message-label">YOUR PROGRAM GUIDE</span>
                <p>{p.description}</p>
                <p className="muted">
                  What would you like to understand about this program?
                </p>
                {speechAvailable && (
                  <button
                    className="listen"
                    onClick={() => speak(p.description)}
                  >
                    <Volume2 size={14} /> Listen
                  </button>
                )}
              </div>
              {!messages.length && (
                <div className="suggested">
                  {[
                    "What does this offer?",
                    "Who may qualify?",
                    "What documents do I need?",
                    "How do I apply?",
                  ].map((q) => (
                    <button key={q} onClick={() => ask(q)}>
                      {q}
                      <ArrowUpRight size={13} />
                    </button>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div className={"chat-message " + m.role} key={i}>
                  <span className="message-label">
                    {m.role === "you"
                      ? "YOU"
                      : m.mode === "ai"
                        ? "AI EXPLANATION"
                        : "SOURCE EXTRACT · NOT AI"}
                  </span>
                  <p>{m.text}</p>
                  {m.notice && <small>{m.notice}</small>}
                  {m.citations && (
                    <div className="citations">
                      {m.citations.map((c, j) => (
                        <a
                          key={j}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          [{j + 1}] {c.title}
                          <ArrowUpRight size={11} />
                        </a>
                      ))}
                    </div>
                  )}
                  {m.role === "guide" && speechAvailable && (
                    <button className="listen" onClick={() => speak(m.text)}>
                      <Volume2 size={14} /> Listen
                    </button>
                  )}
                </div>
              ))}
              {busy && (
                <p className="thinking" role="status">
                  Looking at this program’s source…
                </p>
              )}
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <div ref={bottom} />
            </div>
            {speech && (
              <div className="speech-controls">
                <AudioLines size={17} />
                <span>Reading aloud</span>
                <select
                  aria-label="Playback speed"
                  value={speed}
                  onChange={(e) => {
                    setSpeed(e.target.value);
                    window.speechSynthesis.cancel();
                    setSpeech(false);
                  }}
                >
                  <option value="0.8">0.8×</option>
                  <option value="1">1×</option>
                  <option value="1.2">1.2×</option>
                </select>
                <button
                  aria-label={paused ? "Resume speech" : "Pause speech"}
                  onClick={() => {
                    if (paused) window.speechSynthesis.resume();
                    else window.speechSynthesis.pause();
                    setPaused(!paused);
                  }}
                >
                  {paused ? <Play size={15} /> : <Pause size={15} />}
                </button>
                <button
                  aria-label="Stop speech"
                  onClick={() => {
                    window.speechSynthesis.cancel();
                    setSpeech(false);
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            )}
            <form
              className="chat-form"
              onSubmit={(e) => {
                e.preventDefault();
                ask();
              }}
            >
              <label className="sr-only" htmlFor="question">
                Question about {p.name}
              </label>
              <input
                id="question"
                placeholder="Ask this program a question…"
                maxLength={1200}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button
                aria-label="Send question"
                disabled={busy || !question.trim()}
              >
                <Send size={18} />
              </button>
            </form>
            <p className="chat-footnote">
              Source updated {p.updated || "unknown"} · Requirements may have
              changed. No approval decisions.
            </p>
          </>
        ) : tab === "details" ? (
          <div className="details-area">
            {Object.entries({
              "About this program": p.description,
              "Administered by": p.agency,
              "Population listed": p.population,
              "Published eligibility": p.eligibility,
              Documents: p.documents,
              "How to apply": p.apply,
              "Important details": p.details,
              "Getting help": p.help,
            }).map(([title, value]) => (
              <section key={title}>
                <h3>{title}</h3>
                <p>
                  {value ||
                    "Not supplied in this snapshot. Confirm with the program."}
                </p>
              </section>
            ))}
          </div>
        ) : (
          <div className="details-area">
            <h3>Trace the evidence</h3>
            <p>
              Dataset: kvhd-5fmu · Record: {p.id}
              <br />
              Source record updated: {p.updated || "unknown"}
              <br />
              Snapshot: 2026-10-26
            </p>
            <a href={p.source} target="_blank" rel="noreferrer">
              Open NYC Open Data <ExternalLink size={14} />
            </a>
            <p>
              Original fields below are displayed as text, never executed as
              HTML.
            </p>
            {rawError ? (
              <p role="alert">{rawError}</p>
            ) : raw ? (
              <pre>{JSON.stringify(raw, null, 2)}</pre>
            ) : (
              <p role="status">Loading original record…</p>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
