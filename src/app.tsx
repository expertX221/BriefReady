import { Arrange, Board, Tiles, Insights } from "./board";
import { StudioCards } from "./studio";
import { Spectrum } from "./visual";
import { Scene } from "./defer";
import { Intro, Logo } from "./intro";
import { FaqModal } from "./clientAuth";
import { Listen } from "./voice";
import { motion, MotionConfig } from "framer-motion";
import { Meter } from "./depth";
import { Tour, firstVisit } from "./tour";
import { Vault } from "./vault";
import { Live } from "./live";
import { Assistant } from "./assistant";
import {
  Suggestions,
  Diff,
  prefs,
  impacts,
  options,
  speech,
  dictate,
  risksFor,
} from "./suggest";
import { review, compose, validFact } from "./engine";
import {answerFor, itemKey} from "./engine";
import { Workbench } from "./workbench";
import { useAutosave } from "./archive";
import React, { useState as use, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ScanText,
  Layers,
  ShieldAlert,
  MessagesSquare,
  Calculator,
  Files,
  History,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Check,
  FileCheck2,
  ChevronRight,
  Lock,
  Download,
  Share2,
  Sun,
  Moon,
  Undo2,
  Copy,
  Upload,
  Menu,
  X,
  CheckCircle2,
  CircleHelp,
  AlertTriangle,
  CircleDashed,
  GitBranch,
  FileText,
  Sparkles,
  Trash2,
  Send,
  ArrowLeft,
} from "lucide-react";
import {
  analyze,
  detect,
  extra,
  questions,
  required,
  ranked,
  score,
  groups,
  verify,
  rules,
} from "./engine";
import type { Finding, Answers } from "./engine";
import { read, word, save, questionnaire, compare } from "./io";
const sample = `Hi Sai,

We're launching an online store for UrbanThread. We need a modern website with search, filters, checkout and an admin dashboard. Razorpay is required. We might add Stripe later. We don't need a mobile app.

Our team will provide the copy and photos. Budget is ₹1,50,000. Management has approved a maximum budget of ₹2,00,000.

Launch by 15 March 2027. Internal testing by 1 March 2027. Support at least 1,000 concurrent users.

Please include unlimited revisions and free maintenance after launch. We will approve when all checkout tests pass.`;
const examples: Record<string, string> = {
  UrbanThread: sample,
  "Quick website": "Build a modern website quickly",
  "Studio identity":
    "Create a logo and brand identity. Deliver PNG and SVG. Budget ₹40,000. We need unlimited revisions.",
  "Learning app":
    "Build a mobile app for Android and iOS. Add login and search. No login needed. Launch by 1 May 2027. Launch by 4 May 2027.",
  "Tamil & Hindi": "वेबसाइट जल्दी. बजट ₹80,000. செயலி விரைவில்.",
};
const tabs = [
  "Overview",
  "Analyse",
  "Requirements",
  "Risk radar",
  "Clarifications",
  "Estimate",
  "Documents",
  "History",
];
const icons = [
  LayoutDashboard,
  ScanText,
  Layers,
  ShieldAlert,
  MessagesSquare,
  Calculator,
  Files,
  History,
];
const states = ["Confirmed", "Unclear", "Missing", "Conflict", "Unknown"];
const signs = [
  CheckCircle2,
  CircleHelp,
  CircleDashed,
  AlertTriangle,
  CircleHelp,
];
const docs = [
  "Project brief",
  "Client questions",
  "Checklist",
  "Risk report",
  "Proposal",
  "Statement of work",
  "Requirements specification",
  "Estimate",
  "Client reply",
  "Proposed items",
];
const initial = (s = sample, name = "UrbanThread", type = detect(s)) => ({
  s,
  name,
  type,
  id: crypto.randomUUID() as string,
  client:"",lane:"Intake",plan:[] as {id:string,title:string,date:string,dep:string,done:boolean}[],stages:{} as Answers,positions:{} as Record<string,{x:number,y:number}>,profile:{} as {photo?:string,accent?:string},
  links: [] as string[],
  answers: {} as Answers,
  over: {} as Answers,
  edits: {} as Answers,
  checks: {} as Record<string, boolean>,
  hours: {} as Record<string, number>,
  custom: [] as string[],
  weights: [4, 3, 2],
  ...prefs(),
  rate: 0,
  capacity: 0,
  currency: "₹",
  brand: "BriefReady",
  notes: "",
});
type Project = ReturnType<typeof initial>;
import {Hub,tools4} from "./hub4";
import { Desk, Portal } from "./review";
import { recover } from "./secure";
let recovered: ReturnType<typeof recover>;
function shared() {
  if (recovered?.p) return recovered.p;
  if (location.hash === "#empty") return initial("", "New project", "General");
  try {
    const [s, n, t] = JSON.parse(decodeURIComponent(location.hash.slice(1)));
    if (
      typeof s === "string" &&
      s.trim() &&
      s.length <= 60000 &&
      typeof n === "string" &&
      Object.hasOwn(extra, t)
    )
      return initial(s, n, t);
  } catch {}
  return initial();
}
const label = (x: Finding) => x.k + " · " + (x.q || x.status);
export default function App({clientUser,signOut,entry}:{clientUser:{name:string,email:string},signOut:()=>void,entry?:number}) {
  React.useMemo(()=>{recovered=recover()},[])
  const [faqOpen,setFaqOpen]=use(false);
  const [query, Query] = use(""),
    [preview, Preview] = use(false),
    [packet, Packet] = use(false);
  const [tour, TourOpen] = use(false),
    [home, Home] = use(
      () =>
        entry===undefined && !recovered && !location.search &&
        (location.hash === "#home" || (!location.hash && firstVisit())),
    ),
    [still, Still] = use(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [globe, Globe] = use(true),
    [stack, StackView] = use(true),
    [editing, EditLayout] = use(false),
    [layoutReset, ResetLayout] = use(0);
  const [bot, Bot] = use(false),
    [scanned, Scanned] = use(false);
  const [p, set] = use<Project>(shared),
    [page, Page] = use<number>(
      recovered?.page ?? (location.hash === "#empty" ? 1 : 0),
    ),
    [undo, U] = use<Project[]>([]),
    [versions, V] = use<Project[]>(recovered?.versions || []),
    [dark, Dark] = use(true),
    [menu, MenuOpen] = use(false),
    [msg, M] = use(""),
    [busy, Busy] = use(""),
    [filter, F] = use("All"),
    [focus, H] = use(""),
    [doc, Doc] = use(docs[0]),
    [graph, G] = use(false),
    [field, Field] = use(""),
    [ans, Ans] = use(""),
    [rule, R] = use(""),
    [model, Model] = use<string[]>([]),
    [draft, S] = use<string>(recovered?.draft ?? p.s),
    [name, N] = use<string>(recovered?.name ?? p.name),
    [type, T] = use<string>(recovered?.type ?? "Auto"),
    [pick, Pick] = use(0),
    [search, Search] = use("");
  const [hub,HubTab]=use(location.hash.startsWith("#notes=")||new URLSearchParams(location.search).has("notes")?"Live notes":location.search.includes("recover=")?"Cloud":"")
  const [desk, DeskTab] = use(""),
    [lost, Lost] = use(false),
    [long, Long] = use(false);
  React.useEffect(() => {
    try {
      sessionStorage.setItem(
        "br.recover3",
        JSON.stringify({
          p,
          page,
          draft,
          name,
          type,
          versions: versions.slice(0, 4),
        }),
      );
      Lost(false);
    } catch {
      Lost(true);
    }
  }, [p, page, draft, name, type, versions]);
  React.useEffect(() => Long(false), [filter, page, search]);
  const auto = useAutosave(p);
  const timer = React.useRef(0);
  const [tone, Tone] = use("Friendly"),
    [palette, Palette] = use(false);
  React.useEffect(() => {
    function key(e: KeyboardEvent) {
      if (home) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        Query("");
        Palette((v) => !v);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [home]);
  function note(s: string) {
    M(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => M(""), 4000);
  }
  function update(v: Partial<Project>) {
    U((a) => [p, ...a].slice(0, 80));
    const events: string[] = [];
    if (!v.id) {
      for (const kind of ["over", "answers", "decisions"] as const)
        if (v[kind])
          for (let [k, val] of Object.entries(v[kind]!))
            if (p[kind][k] !== val)
              events.push(
                new Date().toLocaleString() +
                  " · " +
                  kind +
                  " · " +
                  k +
                  " · " +
                  (p[kind][k] ||
                    (kind === "over"
                      ? base.find((x) => x.key === k)?.status
                      : "—")) +
                  " → " +
                  (val || "cleared") +
                  " · " +
                  p.name,
              );
    }
    set({
      ...p,
      ...(v.id
        ? {
            plan:[],client:"",lane:"Intake",stages:{},positions:{},profile:{},session: undefined,
            approvedHours: undefined,
            baseline: undefined,
            proposal: undefined,
            changeLog: [],
            responses: [],
          }
        : {}),
      ...v,
      ...(events.length ? { audit: [...events, ...p.audit] } : {}),
    });
  }
  function revert() {
    if (undo.length) {
      set(undo[0]);
      U(undo.slice(1));
      H("");
      Model([]);
      Scanned(false);
      go(0);
      note("Previous state restored");
    }
  }
  function go(i: number) {
    EditLayout(false);
    Page(i);
    MenuOpen(false);
    window.scrollTo(0, 0);
    F("All");
    Search("");
    G(false);
    Field("");
    if (i === 1 && page !== 1) {
      S(p.s);
      N(p.name);
      T(p.type);
    }
  }
  function start() {
    go(1);
    S("");
    N("");
    T("Auto");
  }
  async function restore(file: File, trusted=false) {
    try {
      if (file.size > 3000000) throw Error();
      const v = JSON.parse(await file.text());
      const str = (x: any) => typeof x === "string" && x.length <= 100000;
      const num = (x: any) => Number.isFinite(x) && x >= 0 && x <= 1000000000;
      if (
        !str(v.s) ||
        !v.s.trim() ||
        v.s.length > 60000 ||
        !str(v.type) ||
        !Object.hasOwn(extra, v.type) ||
        !str(v.name) ||
        !str(v.brand) ||
        !str(v.id) ||
        !str(v.currency) ||
        !num(v.rate) ||
        !num(v.capacity) ||
        v.capacity < 0 ||
        !Array.isArray(v.custom) ||
        !v.custom.every(str) ||
        !Array.isArray(v.weights) ||
        v.weights.length !== 3 ||
        !v.weights.every(num)
      )
        throw Error();
      const valid = (obj: any, test: (x: any) => boolean) =>
        obj &&
        typeof obj === "object" &&
        !Array.isArray(obj) &&
        Object.values(obj).every(test);
      if (
        (v.links!=null && (!Array.isArray(v.links)||!v.links.every(str))) ||
        (v.client!==undefined&&!str(v.client))||(v.lane!==undefined&&!str(v.lane))||
        (v.profile!==undefined&&(!valid(v.profile,(s:any)=>typeof s==="string"&&s.length<=210000)||(v.profile.photo&&!/^data:image\/(jpeg|png);base64,/.test(v.profile.photo))||(v.profile.accent&&!/^#[0-9a-f]{6}$/i.test(v.profile.accent))))||
        (v.stages!==undefined&&!valid(v.stages,str))||
        (v.positions!==undefined&&!valid(v.positions,(z:any)=>z&&Number.isFinite(z.x)&&Number.isFinite(z.y)))||
        (v.plan!==undefined&&(!Array.isArray(v.plan)||!v.plan.every((m:any)=>m&&str(m.id)&&str(m.title)&&str(m.date)&&str(m.dep)&&typeof m.done==="boolean")))||
        !valid(v.answers, str) ||
        !valid(v.edits, str) ||
        !valid(v.over, (x) => ["Confirmed", "Unclear"].includes(x)) ||
        !valid(v.checks, (x) => typeof x === "boolean") ||
        !valid(v.hours, num)
      )
        throw Error();
      snapshot();
      if (
        v.decisions &&
        (!valid(v.decisions, str) ||
          !valid(v.wording, str) ||
          !valid(v.ranges, num) ||
          !Array.isArray(v.audit) ||
          !v.audit.every(str))
      )
        throw Error();
      if (v.approvedHours != null && !num(v.approvedHours)) throw Error();
      if (
        v.changeLog &&
        (!Array.isArray(v.changeLog) || !v.changeLog.every(str))
      )
        throw Error();
      if ((v.baseline && !str(v.baseline)) || (v.proposal && !str(v.proposal)))
        throw Error();
      if (
        v.responses &&
        (!Array.isArray(v.responses) ||
          !v.responses.every(
            (r: any) =>
              str(r.name) &&
              num(r.at / 100000) &&
              Array.isArray(r.lines) &&
              r.lines.every(str) &&
              Array.isArray(r.rows) &&
              r.rows.every((x: any) => str(x.comment) && str(x.decision)),
          ))
      )
        throw Error();
      update({
        ...prefs(),
        ...v,
        links: v.links || [],
        session: trusted && v.session && /^[a-f0-9]{48}$/.test(v.session.id) && /^[a-f0-9]{48}$/.test(v.session.owner) && str(v.session.secret) && Array.isArray(v.session.lines) && v.session.lines.every(str) ? v.session : undefined,
        baseline: v.baseline || "",
        proposal: v.proposal || "",
        changeLog: v.changeLog || [],
        responses: v.responses || [],
      } as Partial<Project>);
      S(v.s);
      N(v.name);
      T(v.type);
      Model([]);
      Scanned(false);
      H("");
      go(0);
      note("Project restored");
      return true;
    } catch {
      note("Choose a valid BriefReady project file.");
      return false;
    }
  }
  function snapshot() {
    V((a) => [p, ...a].slice(0, 25));
    Pick(0);
  }
  function run() {
    if (!draft.trim() || draft.length > 60000)
      return note("Enter between 1 and 60,000 characters.");
    const t = type === "Auto" ? detect(draft) : type;
    if (draft !== p.s || p.type !== t) {
      snapshot();
      update(initial(draft, name.trim() || "Untitled project", t));
      H("");
      Model([]);
      Scanned(false);
    } else update({ name: name.trim() || p.name });
    go(0);
    note("Analysis ready");
  }
  const base = useMemo(() => analyze(p.s, p.type), [p.s, p.type]);
  const a = useMemo(() => review(p.s, base, p.over), [p.s, base, p.over]);
  const before = score(base, {}, p.type),
    now = score(a, p.answers, p.type),
    open = ranked(a, p.answers, p.weights);
  const risks = a.filter((x) => x.risk && !answerFor(p.answers,x)),
    settled = a.filter((x) => validFact(p.s, x) && !answerFor(p.answers,x)),
    current = a.find((x) => x.key === focus);
  const tasks = [
    ...new Set([
      ...settled
        .filter((x) =>
          [
            "Deliverable",
            "Scope",
            "Payments",
            "Availability",
            "Reservation",
            "Allocation",
            "Receipts",
            "Notifications",
          ].includes(x.k),
        )
        .map((x) => x.q),
      ...p.custom,
    ]),
  ];
  const hours = tasks.reduce((s, t) => s + (Number(p.hours[t]) || 0), 0),
    money = (v: number) =>
      p.currency + v.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  const ready = hours > 0 && p.rate > 0,
    potential = open.reduce((n, x) => n + (p.ranges[x.k] || 0), 0);
  const estimate = ready
    ? "Planning assumptions · " +
      hours +
      " h at " +
      money(p.rate) +
      "/h · " +
      money(hours * p.rate) +
      (potential ? " to " + money((hours + potential) * p.rate) : "") +
      (p.capacity
        ? " · " +
          Math.ceil(hours / p.capacity) +
          " working days at " +
          p.capacity +
          " h/day"
        : "") +
      "\n" +
      tasks
        .map(
          (t) => t + " — " + (p.hours[t] ? p.hours[t] + " h" : "Unestimated"),
        )
        .join("\n")
    : "To be confirmed · Enter your rate and hours.";
  const checks = useMemo(() => compose(p.s, a, p.answers), [p.s, a, p.answers]);
  const { lines, brief } = checks;
  const currentID = React.useRef(p.id);
  currentID.current = p.id;
  const checklist =
    tasks
      .map(
        (t) =>
          (p.checks[t] ? "[x] " : "[ ] ") +
          (p.custom.includes(t) ? "Planning only · " : "") +
          t,
      )
      .join("\n") || "To be confirmed";
  const proposed = options(p.type, a)
    .filter((x) => p.decisions[x.id] === "accepted")
    .map(
      (x) => "Proposed · " + (p.wording[x.id] || x.label) + " [" + x.ref + "]",
    )
    .join("\n");
  const active = open
    .filter((x) => p.decisions[x.k] !== "dismissed")
    .map((x) => ({
      ...x,
      text:
        x.text.slice(0, -questions[x.k].length) +
        (p.wording[x.k]?.trim() ||
          (x.k === "Style"
            ? "Could you share two or three examples of the visual style you like?"
            : questions[x.k])),
    }))
    .sort(
      (x, y) =>
        Number(p.decisions[y.k] === "accepted") -
        Number(p.decisions[x.k] === "accepted"),
    );
  function items(k:string) { return a.filter(x=>x.k===k); }
  function decisionKey(x:Finding) {
    return items(x.k).length>1 && !p.answers[x.k] ? itemKey(x) : x.k;
  }
  const individual = active.flatMap(row=>{
    const list = items(row.k);
    return list.length<2?[row]:list.filter(x=>x.status!=="Confirmed"&&!answerFor(p.answers,x)).map(x=>({...row,k:itemKey(x),text:"["+x.key+"] "+(x.q?"Regarding “"+x.q+"” — ":"")+(p.wording[row.k]?.trim()||questions[row.k])}));
  });
  const selected = a.find(x=>itemKey(x)===field);
  const category = selected?.k || field;
  const qs = active
    .slice(0, 5)
    .map((x, i) => i + 1 + ". " + x.text)
    .join("\n\n");
  const reply = qs
    ? (
        {
          Formal:
            "Hello,\n\nCould you please confirm the following before we finalise the scope?",
          Friendly:
            "Hi! Thanks for the request. Could you help clarify a few points?",
          Brief: "Please confirm:",
        } as Answers
      )[tone] +
      "\n\n" +
      qs +
      (tone === "Brief" ? "" : "\n\nThank you!")
    : "";
  const report =
    risks
      .map(
        (x) =>
          x.risk + " · " + x.reason + " — “" + x.q + "”\n" + questions[x.k],
      )
      .join("\n\n") || "No open risks detected by the current rules.";
  const bodies = [
    brief,
    qs,
    checklist,
    report,
    "Scope\n" +
      brief +
      "\n\nPlanning estimate\n" +
      estimate +
      "\n\nOpen questions\n" +
      qs,
    "Scope and decisions\n" +
      brief +
      "\n\nWork items\n" +
      checklist +
      "\n\nChange process and payment terms\nTo be confirmed",
    groups(a)
      .filter((k) => k !== "Context")
      .map((k, j) => "REQ-" + (j + 1) + "  " + lines[j])
      .join("\n\n"),
    estimate,
    reply,
    proposed || "No proposals selected.",
  ];
  const locked = [
    "Project brief",
    "Statement of work",
    "Requirements specification",
    "Proposal",
    "Checklist",
    "Estimate",
    "Proposed items",
    "Risk report",
  ].includes(doc);
  const body = locked
      ? bodies[docs.indexOf(doc)]
      : (p.edits[doc] ?? bodies[docs.indexOf(doc)]),
    title = p.brand + "  /  " + p.name + "  /  " + doc,
    output =
      doc === "Client questions" || doc === "Client reply"
        ? body
        : title + "\n\n" + body;
  const printable =
    preview && packet
      ? p.brand +
        " / " +
        p.name +
        " / Project brief\n\n" +
        brief +
        "\n\nChecklist\n" +
        checklist +
        "\n\nOpen questions\n" +
        (qs || "None outstanding")
      : output;
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s);
      note("Copied");
    } catch {
      prompt("Copy this text", s);
    }
  }
  function resolve(k: string) {
    const exact=a.find(x=>itemKey(x)===k);
    if(exact) k=decisionKey(exact);
    const group=items(k);
    if(group.length>1&&!p.answers[k]){
      const x=group.find(x=>x.status!=="Confirmed"&&!answerFor(p.answers,x)) || group[0];
      k=itemKey(x);
    }
    go(4);
    Field(k);
    Ans(p.answers[k] || "");
  }
  function answer(v: Answers) {
    if (
      Object.keys(p.edits).length &&
      !confirm(
        "Rebuild documents from new answers? Your edits remain available through Undo.",
      )
    )
      return;
    update({ answers: { ...p.answers, ...v }, edits: {} });
    Field("");
    note("Readiness recalculated");
  }
  function locate(x: Finding) {
    if (!x.q) return resolve(x.k);
    H(x.key);
    requestAnimationFrame(() => {
      let el = document.querySelector("mark");
      if (el) {
        let box = el.parentElement!;
        if (innerWidth < 900)
          box.closest("article")?.scrollIntoView({
            block: "center",
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          });
        box.scrollTop +=
          el.getBoundingClientRect().top - box.getBoundingClientRect().top - 45;
      }
    });
  }
  function source() {
    return (
      <article className="source">
        <div className="line">
          <h2>Original request</h2>
          <button onClick={() => go(1)}>Edit</button>
        </div>
        <div className="quote" tabIndex={0}>
          {current?.q ? (
            <>
              {p.s.slice(0, current.start)}
              <mark key={current.key}>{current.q}</mark>
              {p.s.slice(current.end)}
            </>
          ) : (
            p.s
          )}
        </div>
        <small>
          {current?.q
            ? "Characters " + current.start + "–" + current.end
            : "Select any quote to see it in context."}
        </small>
      </article>
    );
  }
  function share() {
    DeskTab("Share");
  }
  const jobs=React.useRef(Promise.resolve());
  function upload(files:File[]){
    const id=p.id
    jobs.current=jobs.current.then(async()=>{if(currentID.current===id)await processFiles(files,id)}).catch(()=>note("Import failed. Try a smaller file."))
    return jobs.current
  }
  async function processFiles(files: File[],id:string) {
    Busy("Reading files…");
    try {
      let texts = [];
      for (const [i,f] of files.entries()){
        if(currentID.current!==id)return
        Busy("File "+(i+1)+" of "+files.length)
        texts.push(await read(f, Busy))
      }
      if(currentID.current!==id)return
      let text = texts.join("\n\n").trim();
      if (!text)
        throw Error("No readable text. Try a clearer scan or paste the text.");
      S((old) => [old, text].filter(Boolean).join("\n\n"));
      note("Text appended. Review before analysing.");
    } catch (e) {
      note(String(e).slice(0, 160));
    } finally {
      Busy("");
    }
  }
  async function ai() {
    if (
      !confirm(
        "Download SmolLM2 model files from Hugging Face? The first run can take several minutes. Inference is local and uses the full request in sections.",
      )
    )
      return;
    Busy("Loading model…");
    try {
      const values = await compare(p.s, Busy);
      if (currentID.current !== p.id) return;
      Model(values);
      Scanned(true);
      note("Comparison complete");
    } catch (e) {
      note(
        "Model unavailable. Check connectivity and browser support. " +
          String(e).slice(0, 65),
      );
    } finally {
      Busy("");
    }
  }
  function stat(k: string) {
    return a.filter((x) => x.status === k).length;
  }
  function priority(x: (typeof open)[number], i: number) {
    return (
      <button key={x.k} className="priority" onClick={() => resolve(x.k)}>
        <b>{String(i + 1).padStart(2, "0")}</b>
        <span>
          <strong>{x.k}</strong>
          <small>{x.text}</small>
          <small>
            Suggested · {x.pts} pts · {impacts(x.impact)}
          </small>
        </span>
        <ChevronRight />
      </button>
    );
  }
  function badge(s: string) {
    return <span className={"tag " + s}>{s}</span>;
  }
  function item(x: Finding) {
    return (
      <motion.section
        initial={{ scale: 0.97, y: 6 }}
        animate={{ scale: 1, y: 0 }}
        transition={{
          duration: 0.26,
          delay: Math.min(6, Math.max(0, visible.indexOf(x))) * 0.03,
        }}
        data-state={x.status}
        key={x.key}
        className={"finding " + (focus === x.key ? "focus" : "")}
      >
        <div className="line">
          <strong>{x.k}</strong>
          {badge(x.status)}
          {answerFor(p.answers,x) && badge("Answered")}
        </div>
        {x.q && (
          <button className="cite" onClick={() => locate(x)}>
            “{x.q}”
          </button>
        )}
        <small>
          {x.reason} ·{" "}
          {x.status === "Confirmed"
            ? "Direct evidence"
            : x.status === "Missing"
              ? "No match"
              : x.status === "Unknown"
                ? "Unclassified"
                : "Needs review"}{" "}
          · {x.key}{" "}
          {x.amount !== undefined && (
            <>
              {" "}
              · {x.amount} {x.currency}
            </>
          )}{" "}
          <button onClick={() => R(x.rule)}>{x.rule}</button>
        </small>
        {answerFor(p.answers,x) && <p>Clarification · {answerFor(p.answers,x)}</p>}
        {page === 3 && (
          <p>
            {x.risk} impact · {questions[x.k]}
          </p>
        )}
        <div className="line">
          {x.q &&
            base.some((y) => y.key === x.key && validFact(p.s, y)) &&
            page !== 3 && (
              <select
                aria-label={"Review " + x.q}
                value={x.status}
                onChange={(e) => {
                  if (
                    Object.keys(p.edits).length &&
                    !confirm("Rebuild edited documents? Undo restores them.")
                  )
                    return;
                  update({
                    over: { ...p.over, [x.key]: e.target.value },
                    edits: {},
                  });
                }}
              >
                <option>Confirmed</option>
                <option>Unclear</option>
              </select>
            )}
          <button hidden={x.k === "Context"} onClick={() => resolve(decisionKey(x))}>
            {answerFor(p.answers,x) ? "Edit answer" : "Clarify"} <ArrowRight />
          </button>
        </div>
      </motion.section>
    );
  }
  const visible = a.filter(
    (x) =>
      (filter === "All" || x.status === filter) &&
      label(x).toLowerCase().includes(search.toLowerCase()),
  );
  const old = versions[pick];
  const diff = (one: Project, two: Project) => {
    let list = (p: Project) => [
      ...analyze(p.s, p.type)
        .filter((x) => x.q)
        .map((x) => label(x) + " · " + (p.over[x.key] || x.status)),
      ...Object.entries(p.answers)
        .filter((x) => x[1])
        .map((x) => x.join(" · ")),
      ...Object.entries(p.edits).map((x) => x.join(" · ")),
    ];
    let prior = new Set(list(two));
    return [...new Set(list(one))].filter((x) => !prior.has(x));
  };
  React.useEffect(()=>{if(entry===1)start();else if(entry===2)TourOpen(true);else if(entry!==undefined && entry>=10)go(entry-10)},[])
  if(home) return <Intro signed
          enter={(how) => {
            Home(false);
            window.scrollTo(0, 0);
            if(how===4)HubTab("Cloud");
            if (how === 1) start();
            else go(how >= 10 ? how - 10 : 0);
            TourOpen(how === 2);
          }}
        />;
  return (
    <div className={dark ? "app night" : "app"} style={{"--brAccent":p.profile?.accent||"#16867a"} as React.CSSProperties}>
      {desk && (
        <Desk
          key={p.id}
          p={p}
          tasks={tasks}
          auto={auto} questions={individual.map((x) => x.text)}
          questionKeys={individual.map((x) => x.k)}
          quotes={settled.map((x) => x.q)}
          estimate={estimate}
          update={update}
          restore={restore}
          close={() => DeskTab("")}
          initial={desk}
          model={model}
          ai={ai}
          busy={busy}
        />
      )}
      {menu && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => MenuOpen(false)}
        />
      )}
      <aside className={menu ? "show" : ""}>
        <button
          className="brand"
          title="Return to the 3D home page"
          aria-label="BriefReady home"
          onClick={() => {
            MenuOpen(false);
            EditLayout(false);
            Home(true);
            window.scrollTo(0, 0);
          }}
        >
          <Logo />
          BriefReady
        </button>
        <button className="new" onClick={start}>
          <Plus />
          New request
        </button>
        <small>WORKSPACE</small>
        <nav>
          {tabs.map((t, j) => {
            let Icon = icons[j];
            return (
              <button
                key={t}
                aria-current={page === j ? "page" : undefined}
                onClick={() => go(j)}
              >
                <Icon />
                {t}
                {j === 3 && risks.length > 0 && <b>{risks.length}</b>}
              </button>
            );
          })}
        </nav>
        <button
          className="walk"
          onClick={() => {
            MenuOpen(false);
            EditLayout(false);
            TourOpen(true);
          }}
        >
          <CircleHelp />
          Replay tutorial
        </button>
        <footer>
          <Lock /> Local workspace
          <small>
            Unsaved work stays in this tab. Saved profiles, downloads and
            browser history remain on your device.
          </small>
          <button
            className="wipe"
            onClick={() => {
              if (
                confirm(
                  "Clear this tab’s request, drafts, answers, undo and versions? Saved profiles, downloads, clipboard, browser history and model cache are separate.",
                )
              ) {
                try {
                  sessionStorage.removeItem("br.recover3");
                } catch {}
                window.speechSynthesis?.cancel();
                location.replace(location.href.split("#")[0] + "#empty");
                location.reload();
              }
            }}
          >
            Clear this tab
          </button>
        </footer>
      </aside>
      <main>
        <header>
          <button
            className="tinylogo"
            aria-label="BriefReady home"
            onClick={() => {
              EditLayout(false);
              Home(true);
              window.scrollTo(0, 0);
            }}
          >
            <Logo />
          </button>
          <button
            className="burger"
            aria-label="Open navigation"
            onClick={() => MenuOpen(true)}
          >
            <Menu />
          </button>
          {p.profile?.photo&&<img width="32" height="32" alt="" style={{borderRadius:"50%"}} src={p.profile.photo}/>}
          <strong>{p.name}</strong>
          <ChevronRight />
          <span>{tabs[page]}</span>
          <div className="tools">
            {clientUser && (
              <button onClick={()=>HubTab("Cloud")}
                className="br5-chip"
                data-testid="client-name-badge"
                title={"Account settings · "+clientUser.email}
              >
                <span className="br5-avatar">
                  {clientUser.name.trim().charAt(0).toUpperCase()}
                </span>
                <span>{clientUser.name}</span><span className="accountHint">Account settings</span>
              </button>
            )}
            <button
              type="button"
              className="br5-topbtn"
              aria-label="Open FAQ"
              onClick={() => setFaqOpen(true)}
            >
              FAQ
            </button>
            {clientUser && (
              <button
                type="button"
                className="br5-topbtn danger"
                aria-label="Sign out"
                onClick={signOut}
              >
                Sign out
              </button>
            )}
            <Vault
              entry={
                p.s.trim()
                  ? {
                      title: p.name,
                      brief,
                      questions: p.edits["Client questions"] ?? qs,
                      checklist,
                    }
                  : null
              }
            />
            <button
              className="bot"
              aria-label="Open assistant"
              onClick={() => Bot(true)}
            >
              <Sparkles />
              <span>Assistant</span>
            </button>
            <button
              onClick={() => {
                Query("");
                Palette(true);
              }}
              title="Commands · Ctrl K"
              aria-label="Commands"
            >
              ⌘
            </button>
            <button
              title="Undo"
              aria-label="Undo"
              disabled={!undo.length}
              onClick={revert}
            >
              <Undo2 />
            </button>
            <button aria-label="Toggle theme" onClick={() => Dark(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="outline"
              aria-label="Share request"
              onClick={share}
            >
              <Share2 /> <span>Share</span>
            </button>
          </div>
        </header>
        <Hub {...{p,a,update,restore,start,resolve,go,brief,qs,estimate,checklist,share,auto,open}} tab={hub} setTab={HubTab}/>
        {faqOpen && <FaqModal onClose={() => setFaqOpen(false)} />}
        <div className="brbar">
          {page === 0 && (
            <button
              className="brnext"
              onClick={() =>
                go(
                  !p.s
                    ? 1
                    : risks.length
                      ? 3
                      : open.length
                        ? 4
                        : !ready
                          ? 5
                          : 6,
                )
              }
            >
              Next →{" "}
              {!p.s
                ? "Add request"
                : risks.length
                  ? "Check risks"
                  : open.length
                    ? "Resolve questions"
                    : !ready
                      ? "Estimate work"
                      : "Prepare brief"}
            </button>
          )}
          {["Recovery", "Context", "Changes", "Client PDF"].map((x) => (
            <button key={x} onClick={() => DeskTab(x)}>
              {x}
            </button>
          ))}
          {lost && (
            <strong role="alert">Recovery unavailable. Save a backup.</strong>
          )}
        </div>
        <motion.div
          className={"wrap view" + page}
          key={page}
          initial={still ? false : { y: page === 0 ? -20 : 26 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
        >
          <div className="line heading">
            {[2, 3].includes(page) && (
              <Spectrum
                labels={states}
                values={states.map(stat)}
                choose={(s) => {
                  if (page === 3) go(2);
                  Search("");
                  G(false);
                  F(s);
                }}
              />
            )}
            {[1, 6].includes(page) && (
              <div className="miniature">
                <Scene mode={2} paused={still} />
                <button
                  aria-label={still ? "Resume motion" : "Pause motion"}
                  onClick={() => Still(!still)}
                >
                  {still ? "▶" : "Ⅱ"}
                </button>
              </div>
            )}
            <div>
              <small className="eyebrow">
                {p.s === sample ? "SAMPLE PROJECT" : "WORKSPACE"} /{" "}
                {p.type.toUpperCase()}
              </small>
              <h1>{page === 0 ? "Project overview" : tabs[page]}</h1>
            </div>
            {page === 0 && (
              <div className="dashTools">
                <Arrange
                  edit={editing}
                  set={EditLayout}
                  reset={() => ResetLayout((v) => v + 1)}
                />
                <button className="primary" onClick={() => go(6)}>
                  <FileText />
                  View brief
                </button>
              </div>
            )}
          </div>
          {page===0 && <Workbench p={p} a={a} auto={auto} update={update} projects={()=>DeskTab("Recovery")} clarify={(x:Finding)=>resolve(decisionKey(x))} locate={(x:Finding)=>{go(2);locate(x)}} append={(msg:string)=>{
            const next=p.s+"\n\n"+msg;
            if(next.length>60000)return note("This update exceeds 60,000 characters.");
            if(!confirm("Analyse as a new version? The current review will remain in History. Answers and estimates need rechecking. Save any active client link in Recovery first."))return;
            snapshot();update({...initial(next,p.name,p.type),rate:p.rate,currency:p.currency,capacity:p.capacity,brand:p.brand});
            S(next); N(p.name); T(p.type); H(""); Model([]);Scanned(false);go(7);
          }}/>}
          {[1, 2, 4, 6].includes(page) && (
            <div className="journey">
              {[1, 2, 4, 6].map((v, i) => (
                <button
                  key={v}
                  aria-current={page === v ? "step" : undefined}
                  onClick={() => go(v)}
                >
                  {page === v && (
                    <motion.i layoutId="step" transition={{ duration: 0.28 }} />
                  )}
                  <span>{["Analyse", "Review", "Clarify", "Brief"][i]}</span>
                </button>
              ))}
            </div>
          )}
          {page === 0 && (
            <Board edit={editing} reset={layoutReset} paused={still || tour}>
              <section className="hero">
                <Scene
                  mode={stack ? 4 : globe ? 3 : 1}
                  paused={still || tour}
                />
                <button
                  className="stackToggle"
                  onClick={() => {
                    Globe(true);
                    StackView(!stack);
                  }}
                >
                  {stack ? "Show globe" : "Show stack"}
                </button>
                <button
                  className="sceneSwitch"
                  onClick={() => {
                    StackView(false);
                    Globe(!globe);
                  }}
                >
                  {globe ? "Show knot" : "Show globe"}
                </button>
                <button
                  className="freeze"
                  aria-label={still ? "Resume motion" : "Pause motion"}
                  onClick={() => Still(!still)}
                >
                  {still ? "▶" : "Ⅱ"}
                </button>
                <button
                  className="meterLink"
                  aria-label={now.value + " / 100. Jump to readiness breakdown"}
                  onClick={() => {
                    const panel =
                      document.querySelector<HTMLElement>("#weightTitle");
                    panel?.focus({ preventScroll: true });
                    panel?.scrollIntoView({
                      behavior:
                        still ||
                        matchMedia("(prefers-reduced-motion: reduce)").matches
                          ? "instant"
                          : "smooth",
                      block: "center",
                    });
                  }}
                >
                  <Meter score={now.value} />
                </button>
                <div className="copy">
                  <small>PROJECT READINESS</small>
                  <h2>
                    {!open.length
                      ? "Ready for final review"
                      : risks.length
                        ? "Resolve risks before quoting"
                        : "A few decisions to make"}
                  </h2>
                  <p>
                    {now.settled.filter(Boolean).length} of {now.keys.length}{" "}
                    decisions settled · {open.length} open
                  </p>
                  <button onClick={() => go(open.length ? 4 : 6)}>
                    {open.length ? "Review questions" : "Review brief"}
                    <ArrowRight />
                  </button>
                </div>
              </section>
              <div className="stats">
                <Tiles id="status" labels={states}>
                  {states.map((k, i) => {
                    let Icon = signs[i];
                    return (
                      <button
                        key={k}
                        className={k}
                        onClick={() => {
                          go(2);
                          F(k);
                        }}
                      >
                        <i>
                          <Icon />
                        </i>
                        <span>
                          {k}
                          <b>{stat(k)}</b>
                        </span>
                        <em aria-hidden="true">
                          <u
                            style={{
                              width:
                                (100 * stat(k)) / Math.max(1, a.length) + "%",
                            }}
                          />
                        </em>
                        <ArrowUpRight />
                      </button>
                    );
                  })}
                </Tiles>
              </div>
              <StudioCards
                open={go}
                paused={still}
                totals={[
                  a.filter((x) => x.q).length,
                  open.length,
                  checks.checked - checks.removed,
                ]}
              />
              <Insights
                a={a}
                go={go}
                resolve={resolve}
                risks={risks}
                answers={p.answers}
                hours={hours}
                estimated={tasks.filter((t) => p.hours[t] > 0).length}
                rate={p.rate ? money(p.rate) + "/h" : ""}
                extra={potential}
                cost={ready ? money(hours * p.rate) : ""}
                done={tasks.filter((t) => p.checks[t]).length}
                total={tasks.length}
                versions={versions.length}
                changes={p.audit.length}
              >
                <article>
                  <div className="line">
                    <h2>Top priorities</h2>
                    <button onClick={() => go(4)}>
                      View all <ArrowRight />
                    </button>
                  </div>
                  <div className="prioritiesScroll">{active.map(priority)}</div>
                  {!active.length && open.length > 0 && (
                    <p>
                      Suggested questions dismissed. Review the remaining gaps
                      in Requirements.
                    </p>
                  )}
                  {!open.length && (
                    <p>
                      All detected decisions are settled. Check the source
                      before sharing.
                    </p>
                  )}
                </article>
                <article>
                  <h2 tabIndex={-1} id="weightTitle">
                    Readiness breakdown
                  </h2>
                  <p>
                    Original {before.value}% → Current {now.value}%
                  </p>
                  <div className="decisionScroll">
                    {now.keys.map((k, i) => (
                      <button
                        className="decision"
                        key={k}
                        onClick={() => resolve(k)}
                      >
                        <span>{k}</span>
                        <span>{now.weights[i]} pts</span>
                        {now.settled[i] ? <Check /> : <CircleDashed />}
                      </button>
                    ))}
                  </div>
                  <small>
                    Settled points ÷ total points. Required decisions count
                    twice. Each unresolved item needs its own answer before the category earns points. This measures completeness, not
                    accuracy.
                  </small>
                </article>
              </Insights>
            </Board>
          )}
          {[2, 3, 6].includes(page) && (
            <p className="notice">
              Confirmed means an exact quote passed the rules. Check its
              context. Unknown, missing, unclear and conflicting details need
              clarification. Answers and proposals stay separate.
            </p>
          )}
          {page === 1 && (
            <article>
              <div className="line">
                <h2>Client request</h2>
                <select
                  aria-label="Load example"
                  value=""
                  onChange={(e) => {
                    S(examples[e.target.value]);
                    N(e.target.value);
                    T("Auto");
                  }}
                >
                  <option value="" disabled>
                    Load example
                  </option>
                  {Object.keys(examples).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </div>
              <div className="samples">
                <small>Try a sample</small>
                {Object.keys(examples).map((k, i) => (
                  <motion.button
                    initial={{ y: 7 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.28, delay: i * 0.04 }}
                    key={k}
                    onClick={() => {
                      S(examples[k]);
                      N(k);
                      T("Auto");
                    }}
                  >
                    {k}
                  </motion.button>
                ))}
              </div>
              <div className="row">
                <label>
                  Project name
                  <input
                    value={name}
                    placeholder="Untitled project"
                    onChange={(e) => N(e.target.value)}
                  />
                </label>
                <label>
                  Template
                  <select value={type} onChange={(e) => T(e.target.value)}>
                    {["Auto", ...Object.keys(extra)].map((k) => (
                      <option key={k} value={k}>
                        {k === "Auto" ? "Auto · " + detect(draft) : k}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="line">
                <small>
                  Keyword packs ·{" "}
                  {[
                    /[a-z]/i.test(draft) && "English",
                    /[\u0900-\u097f]/.test(draft) && "Hindi",
                    /[\u0b80-\u0bff]/.test(draft) && "Tamil",
                  ]
                    .filter(Boolean)
                    .join(" + ") || "Waiting for text"}
                </small>
                <button
                  onClick={() => dictate((v) => S((old) => old + " " + v))}
                >
                  Dictate locally
                </button>
              </div>
              <textarea
                className="input"
                aria-label="Request"
                placeholder="Paste emails, chats or meeting notes here…"
                value={draft}
                onChange={(e) => {
                  S(e.target.value);
                  T("Auto");
                }}
              />
              <Live s={draft} type={type} />
              <div className="line">
                <small>
                  {draft.length} / 60,000 · English with Hindi, Telugu and Tamil
                  keywords
                </small>
                <button
                  onClick={() => {
                    S("");
                    T("Auto");
                  }}
                >
                  Clear
                </button>
              </div>
              <div className="line">
                <label className="upload">
                  <Upload />
                  Append files
                  <input
                    type="file"
                    disabled={!!busy}
                    multiple
                    accept=".txt,.md,.pdf,.docx,.png,.jpg,.jpeg,.webp,.wav,.mp3,.m4a,.ogg,.webm"
                    onChange={(e) => {
                      upload(Array.from(e.target.files || []));
                      e.target.value = "";
                    }}
                  />
                </label>
                <button disabled={!!busy} className="primary" onClick={run}>
                  Analyse request <ArrowRight />
                </button>
              </div>
              <small>
                Text, DOCX, text PDFs, English screenshots or audio. Audio
                requires an optional Whisper model download. Review imported
                text. Changing the request or template starts a fresh review and
                saves the old version in History.
              </small>
            </article>
          )}
          {(page === 2 || page === 3) && (
            <div className="cols review">
              {source()}
              <article>
                {page === 2 ? (
                  <>
                    <div className="line">
                      <h2>Evidence</h2>
                      <button onClick={() => G(!graph)}>
                        <GitBranch />
                        {graph ? "List" : "Evidence map"}
                      </button>
                    </div>
                    <div className="chips">
                      {["All", ...states].map((k) => (
                        <button
                          key={k}
                          aria-pressed={k === filter}
                          onClick={() => F(k)}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                    <input
                      placeholder="Find a category or quote"
                      aria-label="Filter evidence"
                      value={search}
                      onChange={(e) => Search(e.target.value)}
                    />
                    <details>
                      <summary>Optional local AI comparison</summary>
                      <small>
                        SmolLM2 · 135M · full request in sections. Suggestions
                        never change the brief. Requires internet for model
                        files.
                      </small>
                      <button onClick={ai} disabled={!!busy}>
                        <Sparkles />
                        Compare candidates
                      </button>
                      {model.length > 0 && (
                        <p>
                          {
                            model.filter((q) => !verify(p.s, p.s.indexOf(q), q))
                              .length
                          }{" "}
                          of {model.length} suggestions rejected
                        </p>
                      )}
                      {model
                        .filter((q) => verify(p.s, p.s.indexOf(q), q))
                        .map((q, j) => (
                          <p key={j}>
                            {a.some((x) => x.q === q)
                              ? "Also found by rules"
                              : "Model only"}{" "}
                            · {q}
                          </p>
                        ))}
                    </details>
                    {graph
                      ? groups(visible).map((k) => (
                          <div className="tree" key={k}>
                            <strong>{k}</strong>
                            {visible
                              .filter((x) => x.k === k)
                              .map((x) => (
                                <button key={x.key} onClick={() => locate(x)}>
                                  {badge(x.status)} {x.q || questions[x.k]}
                                </button>
                              ))}
                          </div>
                        ))
                      : visible
                          .slice(0, long || focus ? undefined : 8)
                          .map(item)}
                    {visible.length > 8 && !graph && !focus && (
                      <button onClick={() => Long(!long)}>
                        {long ? "Show less" : "View all " + visible.length}
                      </button>
                    )}
                    {!visible.length && <p>No matching findings.</p>}
                  </>
                ) : (
                  <>
                    <h2>Conflicts & scope creep</h2>
                    <p>
                      {risks.length} open risk signals. Check each statement
                      against the original request before agreeing to it.
                    </p>
                    {risks.map(item)}
                    {!risks.length && (
                      <p>
                        No open risks detected. Check for unrecognised
                        commitments.
                      </p>
                    )}
                  </>
                )}
              </article>
            </div>
          )}
          {page === 4 && (
            <>
              <article>
                <div className="line">
                  <h2>{open.length} open categories</h2>
                  <strong>
                    {before.value}% → {now.value}% ready
                  </strong>
                </div>
                <div className="actions">
                  <button
                    onClick={() => {
                      Doc(docs[1]);
                      go(6);
                    }}
                  >
                    Questions only <ArrowRight />
                  </button>
                  <button
                    disabled={!active.length}
                    onClick={() => questionnaire(p.name, individual, p.id)}
                  >
                    <Download />
                    Client form
                  </button>
                  <label className="upload">
                    <Upload />
                    Import answers
                    <input
                      type="file"
                      accept=".json"
                      onChange={async (e) => {
                        try {
                          const f = e.target.files![0];
                          e.target.value = "";
                          let j = JSON.parse(await f.text());
                          if (j.id !== p.id) throw Error();
                          let v = Object.fromEntries(
                            individual
                              .filter(
                                (x) =>
                                  typeof j.answers[x.k] === "string" &&
                                  j.answers[x.k].trim(),
                              )
                              .map((x) => [x.k, j.answers[x.k].trim()]),
                          );
                          if (!Object.keys(v).length)
                            return note("No new answers.");
                          if (
                            confirm(
                              "Apply these answers and rebuild documents?\n" +
                                Object.entries(v)
                                  .map((x) => x.join(" — "))
                                  .join("\n"),
                            )
                          )
                            answer(v);
                        } catch {
                          note("Use an answer file from this review.");
                        }
                      }}
                    />
                  </label>
                </div>
                <small>
                  Keep this tab open or save your project in History before
                  sending the form. Returned answers are matched to this review.
                </small>
                <details>
                  <summary>Adjust impact weights</summary>
                  <div className="row">
                    {p.weights.map((v, j) => (
                      <label key={j}>
                        {["Estimate", "Start", "Sign-off"][j]} · {v}
                        <input
                          type="range"
                          min="0"
                          max="10"
                          value={v}
                          onChange={(e) =>
                            update({
                              weights: p.weights.map((n, i) =>
                                i === j ? +e.target.value : n,
                              ),
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <small>
                    Sum applicable weights, add 2 for ambiguous scheduling, then
                    8 for conflict or 5 for risk, plus up to 3 unresolved
                    findings.
                  </small>
                </details>
                {field && (
                  <section className="answer">
                    <div className="line">
                      <h2>{field}</h2>
                      <button
                        aria-label="Close answer"
                        onClick={() => Field("")}
                      >
                        <X />
                      </button>
                    </div>
                    <p>{questions[category]}</p>
                    {selected && <label>Requirement to clarify
                    <select value={field} onChange={e=>resolve(e.target.value)}>{items(category).map(x=><option value={itemKey(x)} key={x.key}>{answerFor(p.answers,x)?"Answered":x.status} · {x.q||x.k} [{x.key}]</option>)}</select></label>}
                    {a
                      .filter((x) => (selected ? x===selected : x.k === field) && x.q)
                      .map((x) => (
                        <p key={x.key}>
                          “{x.q}” · {x.status}
                        </p>
                      ))}
                    <label>
                      {selected ? "Decision for this requirement only" : "Complete decision for this category"}
                      <textarea
                        autoFocus
                        placeholder="Record the client’s answer…"
                        value={ans}
                        onChange={(e) => Ans(e.target.value)}
                      />
                    </label>
                    <small>
                      Recorded as a separate follow-up. Original findings and
                      gaps remain visible.
                    </small>
                    <div className="actions">
                      <button
                        className="primary"
                        disabled={!ans.trim()}
                        onClick={() => answer({ [field]: ans.trim() })}
                      >
                        Save answer
                      </button>
                      {p.answers[field] && (
                        <button onClick={() => answer({ [field]: "" })}>
                          Reopen
                        </button>
                      )}
                    </div>
                  </section>
                )}
                <Suggestions
                  a={a}
                  type={p.type}
                  rows={open}
                  p={p}
                  change={(v) => {
                    if (
                      (p.edits["Client questions"] ||
                        p.edits["Client reply"]) &&
                      !confirm("Rebuild your edited question and reply drafts?")
                    )
                      return;
                    update({ ...v, edits: {} });
                  }}
                  resolve={resolve}
                />
                {Object.keys(p.answers)
                  .filter((k) => p.answers[k])
                  .map((k) => (
                    <button
                      className="priority"
                      key={k}
                      onClick={() => resolve(k)}
                    >
                      <Check />
                      <span>
                        {k}
                        <small>{p.answers[k]}</small>
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
              </article>
            </>
          )}
          {page === 5 && (
            <article>
              <h2>Effort & cost</h2>
              <details>
                <summary>Possible extra hours by open decision</summary>
                <small>
                  Optional upper bounds. Only values you enter affect the range.
                </small>
                {open.map((x) => (
                  <label className="task" key={x.k}>
                    {x.k}
                    <input
                      type="number"
                      min="0"
                      value={p.ranges[x.k] || ""}
                      onChange={(e) =>
                        update({
                          ranges: {
                            ...p.ranges,
                            [x.k]: Math.max(0, +e.target.value),
                          },
                        })
                      }
                    />
                    {p.rate && p.ranges[x.k]
                      ? money(p.rate * p.ranges[x.k])
                      : "—"}
                  </label>
                ))}
              </details>
              <p>
                Enter your own planning assumptions. Zero hours means
                unestimated. Currency selection does not convert amounts.
              </p>
              <div className="row">
                <label>
                  Currency
                  <select
                    value={p.currency}
                    onChange={(e) => update({ currency: e.target.value })}
                  >
                    {["₹", "$", "£", "€"].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Hourly rate
                  <input
                    type="number"
                    min="0"
                    value={p.rate || ""}
                    onChange={(e) =>
                      update({ rate: Math.max(0, +e.target.value) })
                    }
                  />
                </label>
                <label>
                  Hours per day
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={p.capacity || ""}
                    onChange={(e) =>
                      update({
                        capacity: Math.min(24, Math.max(0, +e.target.value)),
                      })
                    }
                  />
                </label>
              </div>
              {tasks.map((t) => (
                <label className="task" key={t}>
                  {t}
                  <input
                    aria-label={t + " hours"}
                    type="number"
                    min="0"
                    placeholder="Hours"
                    value={p.hours[t] || ""}
                    onChange={(e) =>
                      update({
                        hours: {
                          ...p.hours,
                          [t]: Math.max(0, +e.target.value),
                        },
                      })
                    }
                  />
                  {p.rate && p.hours[t]
                    ? money(p.hours[t] * p.rate)
                    : "Pending"}
                </label>
              ))}
              <form
                className="actions"
                onSubmit={(e) => {
                  e.preventDefault();
                  let t = String(
                    new FormData(e.currentTarget).get("task"),
                  ).trim();
                  if (t && !tasks.includes(t))
                    update({ custom: [...p.custom, t] });
                  e.currentTarget.reset();
                }}
              >
                <input
                  aria-label="Extra task"
                  name="task"
                  placeholder="Extra planning task"
                />
                <button>
                  <Plus />
                  Add task
                </button>
              </form>
              {p.custom.map((t) => (
                <button
                  key={t}
                  onClick={() =>
                    update({ custom: p.custom.filter((k) => k !== t) })
                  }
                >
                  <Trash2 />
                  Remove {t}
                </button>
              ))}
              <div className="answer">
                <h2>
                  {ready
                    ? money(hours * p.rate) +
                      (potential
                        ? " – " + money((hours + potential) * p.rate)
                        : "") +
                      " · " +
                      hours +
                      " hours" +
                      (p.capacity
                        ? " · " +
                          Math.ceil(hours / p.capacity) +
                          " working days"
                        : "")
                    : "Enter rate and hours to calculate"}
                </h2>
                <small>
                  {tasks.filter((t) => !p.hours[t]).length} unestimated items
                </small>
              </div>
              <button
                onClick={() => {
                  Doc("Estimate");
                  go(6);
                }}
              >
                Export estimate <ArrowRight />
              </button>
            </article>
          )}
          {page === 6 && (
            <div className="verified">
              <button
                className="previewBtn"
                onClick={() => {
                  Packet(false);
                  Preview(true);
                }}
              >
                Client preview
              </button>
              <strong>Source check</strong> · {checks.checked} reviewed ·{" "}
              {checks.removed} removed{" "}
              <small>
                Each confirmed quote was checked again in the original context.
                Follow-up answers remain separate.
              </small>
            </div>
          )}
          {page === 6 && (
            <article>
              <div className="row">
                <label>
                  Document
                  <select value={doc} onChange={(e) => Doc(e.target.value)}>
                    {docs.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Brand
                  <input
                    value={p.brand}
                    onChange={(e) => update({ brand: e.target.value })}
                  />
                </label>
              </div>
              {doc === "Checklist" &&
                tasks.map((t) => (
                  <label key={t} className="check">
                    <input
                      type="checkbox"
                      checked={!!p.checks[t]}
                      onChange={() =>
                        update({
                          checks: { ...p.checks, [t]: !p.checks[t] },
                          edits: Object.fromEntries(
                            Object.entries(p.edits).filter(([d]) => d !== doc),
                          ),
                        })
                      }
                    />
                    {t}
                  </label>
                ))}
              {doc === "Client reply" && (
                <label>
                  Tone
                  <select
                    value={tone}
                    onChange={(e) => {
                      Tone(e.target.value);
                      update({
                        edits: Object.fromEntries(
                          Object.entries(p.edits).filter(([k]) => k !== doc),
                        ),
                      });
                    }}
                  >
                    {["Friendly", "Formal", "Brief"].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
              )}
              {locked && (
                <div className="line">
                  <small>
                    Protected output · correct the source review or record an
                    answer instead of editing quotes.
                  </small>
                  <button onClick={() => go(2)}>Review evidence</button>
                </div>
              )}
              {!locked && p.edits[doc] !== undefined && (
                <button
                  onClick={() =>
                    update({
                      edits: Object.fromEntries(
                        Object.entries(p.edits).filter(([k]) => k !== doc),
                      ),
                    })
                  }
                >
                  Restore live draft
                </button>
              )}
              <textarea
                aria-label="Edit document"
                readOnly={locked}
                className="input"
                value={body}
                onChange={(e) =>
                  update({ edits: { ...p.edits, [doc]: e.target.value } })
                }
              />
              <small>
                {doc === "Client questions"
                  ? "Top five questions. The client form includes every open decision."
                  : "Review before sharing. Client messages can be edited. Verified documents update from the review."}
              </small>
              <div className="actions">
                <button className="primary" onClick={() => copy(output)}>
                  <Copy />
                  Copy
                </button>
                <button onClick={() => speech(output)}>Read / stop</button>
                {doc === "Checklist" && (
                  <button
                    onClick={() =>
                      save(
                        "Task,Done,Origin\r\n" +
                          tasks
                            .map(
                              (t) =>
                                '"' +
                                (/^[=+@-]/.test(t.trim()) ? "'" : "") +
                                t.replaceAll('"', '""') +
                                '",' +
                                (p.checks[t] ? "Yes" : "No") +
                                "," +
                                (p.custom.includes(t) ? "Planning" : "Request"),
                            )
                            .join("\r\n"),
                        "Checklist.csv",
                      )
                    }
                  >
                    CSV
                  </button>
                )}
                <button onClick={() => window.print()}>Print / PDF</button>
                <button
                  onClick={() =>
                    word(output).catch(() => note("Word export failed"))
                  }
                >
                  Word
                </button>
                <button
                  onClick={() =>
                    save("# " + title + "\n\n" + body, "BriefReady.md")
                  }
                >
                  Markdown
                </button>
                <button onClick={() => save(output, "BriefReady.txt")}>
                  Text
                </button>
                <button
                  onClick={() =>
                    save(
                      JSON.stringify({ title, body }, null, 2),
                      "BriefReady.json",
                    )
                  }
                >
                  JSON
                </button>
                <a
                  href={
                    "mailto:?subject=" +
                    encodeURIComponent(title) +
                    "&body=" +
                    encodeURIComponent(body)
                  }
                >
                  <Send />
                  Email draft
                </a>
              </div>
            </article>
          )}
          {page === 7 && (
            <article>
              <div className="line">
                <h2>Version comparison</h2>
                <button
                  className="primary"
                  onClick={() => {
                    snapshot();
                    note("Snapshot saved");
                  }}
                >
                  Save version
                </button>
              </div>
              <div className="actions">
                <button
                  onClick={() =>
                    save(
                      JSON.stringify({ ...p, session: undefined }),
                      "BriefReady-project.json",
                    )
                  }
                >
                  <Download />
                  Save project
                </button>
                <label className="upload">
                  <Upload />
                  Open project
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => {
                      let f = e.target.files?.[0];
                      if (f) restore(f);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <small>
                Save this private file to resume after refresh or match returned
                client answers. It includes the original request.
              </small>
              <p>
                Last 25 snapshots in this tab. New analysis automatically saves
                the previous workspace.
              </p>
              <details>
                <summary>Decision log · {p.audit.length} entries</summary>
                {p.audit.map((v, i) => (
                  <p key={i}>{v}</p>
                ))}
                <button
                  onClick={() => {
                    const v = prompt(
                      "Describe the agreed change and quote the message that caused it.",
                    );
                    if (v?.trim())
                      update({
                        audit: [
                          new Date().toLocaleString() +
                            " · Agreed change · " +
                            p.name +
                            " · " +
                            v,
                          ...p.audit,
                        ],
                      });
                  }}
                >
                  Record agreed change
                </button>
              </details>
              {old && (
                <>
                  <label>
                    Compare with
                    <select
                      value={pick}
                      onChange={(e) => Pick(+e.target.value)}
                    >
                      {versions.map((v, i) => (
                        <option value={i} key={i}>
                          v{versions.length - i} · {v.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="actions">
                    <button
                      onClick={() => {
                        update(old);
                        go(0);
                        Model([]);
                        Scanned(false);
                        H("");
                      }}
                    >
                      Restore version
                    </button>
                  </div>
                  <details>
                    <summary>Compare original messages</summary>
                    <div className="cols sideby">
                      <section>
                        <h3>Previous</h3>
                        {old.s}
                      </section>
                      <section>
                        <h3>Current</h3>
                        {p.s}
                      </section>
                    </div>
                  </details>
                  <Diff old={old} s={p.s} type={p.type} />
                  <details>
                    <summary>
                      All changes, including answers and edited drafts
                    </summary>
                    {diff(p, old).map((t) => (
                      <p key={"+" + t}>+ {t}</p>
                    ))}
                    {diff(old, p).map((t) => (
                      <p key={"-" + t}>− {t}</p>
                    ))}
                  </details>
                  <details>
                    <summary>Previous request</summary>
                    <p>{old.s}</p>
                  </details>
                </>
              )}
            </article>
          )}
        </motion.div>
      </main>
      {preview && (
        <dialog
          className="client"
          aria-label="Client preview"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => Preview(false)}
        >
          <div className="line">
            <strong>Client preview</strong>
            <button onClick={() => window.print()}>Print / Save PDF</button>
            <button onClick={() => Preview(false)}>Close</button>
          </div>
          {doc === "Project brief" && (
            <label className="check">
              <input
                type="checkbox"
                checked={packet}
                onChange={(e) => Packet(e.target.checked)}
              />
              Include checklist and open questions
            </label>
          )}
          <Listen value={printable} />
          <div className="paper">{printable}</div>
        </dialog>
      )}
      {palette && (
        <dialog
          aria-label="Quick commands"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => Palette(false)}
        >
          <div className="line">
            <h2>Quick commands</h2>
            <button onClick={() => Palette(false)}>Close</button>
          </div>
          <input
            type="search"
            autoFocus
            placeholder="Search commands"
            aria-label="Search commands"
            value={query}
            onChange={(e) => Query(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                e.currentTarget.nextElementSibling
                  ?.querySelector("button:not([hidden]):not(:disabled)")
                  ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
            }}
          />
          <div className="actions">
            {tools4.map(t=><button hidden={!t.toLowerCase().includes(query.trim().toLowerCase())} key={t} onClick={()=>{Palette(false);HubTab(t)}}>{t}</button>)}
            {tabs.map((t, i) => (
              <button
                hidden={!t.toLowerCase().includes(query.trim().toLowerCase())}
                key={t}
                onClick={() => {
                  Palette(false);
                  go(i);
                }}
              >
                {t}
              </button>
            ))}
            <button
              hidden={!"copy questions".includes(query.trim().toLowerCase())}
              disabled={!qs}
              onClick={() => {
                Palette(false);
                copy(qs);
              }}
            >
              Copy questions
            </button>
          </div>
        </dialog>
      )}
      {tour && <Tour page={page} show={Page} end={() => TourOpen(false)} />}
      {bot && (
        <Assistant key={p.id} project={p.id}
          s={p.s}
          a={a}
          answers={p.answers}
          w={p.weights}
          candidates={scanned ? model : null}
          propose={ai}
          checks={checks}
          busy={busy}
          copy={copy}
          close={() => Bot(false)}
        />
      )}
      {rule && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => R("")}
        >
          <div className="line">
            <h2>Rule catalogue</h2>
            <button aria-label="Close rules" onClick={() => R("")}>
              <X />
            </button>
          </div>
          <p>
            {rule} ·{" "}
            {rule === "CHECK"
              ? "No detected evidence for a template decision."
              : rule === "REF"
                ? "The message refers to material that was not provided."
                : rule === "AMT"
                  ? "Numeric budget without currency."
                  : rule === "OTHER"
                    ? "Unmatched sentence for manual review."
                    : rule.startsWith("NEG")
                      ? "Possible negation. Review the complete sentence."
                      : rules[Number(rule.slice(1)) - 1]?.[0] ||
                        a.find((x) => x.rule === rule)?.reason}
          </p>
          <code>{rules[Number(rule.slice(1)) - 1]?.[1].source}</code>
          <p>
            Conditional wording and ambiguous dates stay open. Competing values
            require a clarification. A matching quote proves wording only.
          </p>
        </dialog>
      )}
      <div role="status">{busy || msg}</div>
      <div className="print">{printable}</div>
    </div>
  );
}
