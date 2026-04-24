import { useState, useEffect } from "react";

const TOOLS = {
  planning: [
    { name:"Eraser.io", url:"https://eraser.io", free:"Free tier", types:["Web","Mobile","Desktop"], star:true,
      desc:"AI-powered diagramming for architecture diagrams, ERDs, sequence diagrams, and flow charts. Describe what you want, get visual output.",
      note:"Design your app structure here before opening your code editor. Feed the diagram to Cline as part of your initial prompt — significantly reduces hallucinated architectures." },
    { name:"Mermaid.js", url:"https://mermaid.js.org", free:"Free, open source", types:["Web","Mobile","Desktop"], star:true,
      desc:"Text-based diagramming — write diagram definitions in a simple syntax, renders as visual diagrams. Natively supported in GitHub markdown.",
      note:"Since diagrams are plain text, paste them directly into prompts without screenshots. Both Cline and Gemini can read and write Mermaid syntax natively." },
    { name:"Whimsical", url:"https://whimsical.com", free:"Free tier (limited boards)", types:["Web","Mobile","Desktop"],
      desc:"Flowcharts, wireframes, and user flow diagrams with AI generation from text descriptions.",
      note:"Best for mapping navigation and user flows before building — particularly valuable for mobile apps where flow complexity is high." },
    { name:"Draw.io", url:"https://diagrams.net", free:"Completely free", types:["Web","Mobile","Desktop"],
      desc:"Fully free, offline-capable diagramming. More manual than AI tools but completely unrestricted.",
      note:"Good for precise control. Exports to XML you can store in your repo and reference in prompts." },
  ],
  codegen: [
    { name:"GitHub Copilot", url:"https://github.com/features/copilot", free:"Free tier (2,000 completions + 50 chats/month)", types:["Web","Mobile","Desktop"], star:true,
      desc:"AI code completion and chat in VS Code. Suggests code inline as you type, with a sidebar chat for questions.",
      note:"Use alongside Cline, not instead of it. Copilot handles quick line completions; Cline handles multi-file feature development. They don't conflict." },
    { name:"Continue.dev", url:"https://continue.dev", free:"Free, open source", types:["Web","Mobile","Desktop"],
      desc:"Open-source Copilot alternative for VS Code. Connect any LLM — including Gemini — as your autocomplete and chat model.",
      note:"Since you're already on Gemini via Cline, point Continue.dev at the same model for free inline completions — Copilot-like features without a separate subscription." },
    { name:"v0 by Vercel", url:"https://v0.dev", free:"Free tier (limited generations)", types:["Web"],
      desc:"Generates React/Next.js UI components from text prompts or screenshots. Produces clean, copy-pasteable code.",
      note:"Generate a UI component here and review it, then hand it to Cline for integration. Better than asking Cline to invent UI structure from a vague description." },
    { name:"Bolt.new", url:"https://bolt.new", free:"Free tier (token limited)", types:["Web"],
      desc:"Full-stack web app generator with a live browser preview. Scaffold an entire app from a single prompt.",
      note:"Best as an idea validator — scaffold, inspect the structure, then use it as a reference for your real project. Not a replacement for a deliberate workflow." },
    { name:"Cursor", url:"https://cursor.sh", free:"Limited free; Pro $20/month", types:["Web","Mobile","Desktop"],
      desc:"AI-first IDE (VS Code fork) with deep codebase awareness, multi-file editing, and agent capabilities built in.",
      note:"Alternative to your Cline setup, not a complement. Tradeoff: Cline gives you model flexibility; Cursor bundles everything but locks you into its model choices." },
  ],
  security: [
    { name:"Snyk", url:"https://snyk.io", free:"Free for individuals", types:["Web","Mobile","Desktop"], star:true,
      desc:"Scans your dependencies (npm, pip, etc.) for known vulnerabilities. Integrates into VS Code, GitHub PRs, and CI/CD pipelines.",
      note:"LLMs frequently suggest installing packages without checking their security status. Snyk catches this automatically. Install the VS Code extension for real-time alerts." },
    { name:"Semgrep", url:"https://semgrep.dev", free:"Free community tier", types:["Web","Mobile","Desktop"], star:true,
      desc:"Static analysis that scans your code for security vulnerabilities using a large library of rules covering common attack patterns.",
      note:"Run it after heavy code generation sessions. Catches security anti-patterns LLMs introduce — insecure JWT handling, SQL injection patterns, unvalidated inputs." },
    { name:"GitGuardian", url:"https://gitguardian.com", free:"Free for individuals", types:["Web","Mobile","Desktop"], star:true,
      desc:"Monitors Git repos for accidentally committed secrets: API keys, passwords, database credentials, tokens.",
      note:"AI-generated code sometimes includes hardcoded credentials in examples. GitGuardian alerts you before a secret is exposed in version history." },
    { name:"SonarCloud", url:"https://sonarcloud.io", free:"Free for public repos", types:["Web","Mobile","Desktop"],
      desc:"Code quality and security scanner integrated into GitHub. Analyzes every pull request for vulnerabilities, bugs, and quality issues.",
      note:"Adds a quality gate to your CI pipeline. Doesn't know or care whether code was AI-generated — it flags issues before they merge." },
    { name:"OWASP ZAP", url:"https://zaproxy.org", free:"Free, open source", types:["Web"],
      desc:"Free web application security scanner. Actively probes a running app for common vulnerabilities: XSS, CSRF, SQL injection, etc.",
      note:"Web-only. Run it against your staging environment to catch runtime vulnerabilities that static analysis misses." },
    { name:"Trivy", url:"https://trivy.dev", free:"Free, open source", types:["Web","Desktop"],
      desc:"Scans Docker containers, filesystems, and infrastructure-as-code for vulnerabilities and misconfigurations.",
      note:"Essential if deploying via Docker. Scans container images for vulnerable packages before they hit production." },
  ],
  testing: [
    { name:"Playwright", url:"https://playwright.dev", free:"Free, open source", types:["Web"], star:true,
      desc:"End-to-end browser testing. Has a Codegen mode that records browser interactions and generates test code automatically.",
      note:"The Codegen feature is the key value: click through your app and it writes the test. You can also ask Cline to generate Playwright tests for any feature it builds." },
    { name:"Vitest", url:"https://vitest.dev", free:"Free, open source", types:["Web","Desktop"], star:true,
      desc:"Fast unit/integration testing framework for modern JavaScript projects. Compatible with Jest syntax.",
      note:"Ask Cline to write Vitest tests for every function it generates. Makes AI-written code verifiable and prevents silent regressions when you iterate." },
    { name:"Bruno", url:"https://usebruno.com", free:"Free, open source", types:["Web","Mobile"], star:true,
      desc:"Open-source API client (like Postman). Fully offline — stores request collections as files committed to your repo.",
      note:"Collections live in your codebase so Cline can read and write them. Test API endpoints as you build them, not after the fact." },
    { name:"Postman", url:"https://postman.com", free:"Free tier", types:["Web","Mobile"],
      desc:"API testing platform with Postbot, an AI assistant that generates test cases from your API definitions.",
      note:"Postbot can auto-generate test scenarios from an OpenAPI spec. More AI-integrated than Bruno, but requires cloud sync." },
    { name:"Maestro", url:"https://maestro.mobile.dev", free:"Free tier", types:["Mobile"],
      desc:"Mobile UI testing framework for iOS and Android. Write tests in simple YAML syntax — no complex configuration required.",
      note:"Mobile equivalent of Playwright. Much simpler to configure than Appium — start here for mobile testing." },
    { name:"Appium", url:"https://appium.io", free:"Free, open source", types:["Mobile"],
      desc:"Open-source mobile automation framework for iOS and Android using WebDriver protocol.",
      note:"More powerful than Maestro but significantly more complex to configure. Start with Maestro; graduate to Appium when you need deeper control." },
  ],
  deployment: [
    { name:"GitHub Actions", url:"https://github.com/features/actions", free:"Free public; 2,000 min/month private", types:["Web","Mobile","Desktop"], star:true,
      desc:"CI/CD pipeline platform built into GitHub. Runs tests, security scans, and deployments automatically on each code push.",
      note:"The glue connecting all other tools. Wire Snyk, SonarCloud, and your tests to run on every push — prevents untested or insecure code from reaching production." },
    { name:"Vercel", url:"https://vercel.com", free:"Free hobby tier", types:["Web"],
      desc:"Frontend/fullstack deployment with automatic preview deployments for every branch and pull request.",
      note:"You're already using this. Preview deployments give you a real URL per branch — run OWASP ZAP or manual QA before merging." },
    { name:"Railway", url:"https://railway.app", free:"$5 credit/month on free tier", types:["Web","Mobile"],
      desc:"Backend/fullstack deployment for Dockerized apps, Python services, and databases with minimal configuration.",
      note:"You're already using this. Pairs with GitHub Actions for automated backend deploys triggered on merge to main." },
    { name:"Render", url:"https://render.com", free:"Free tier (services sleep after inactivity)", types:["Web","Mobile"],
      desc:"Alternative backend/web services deployment platform.",
      note:"Good backup to Railway. Free tier works for staging environments where spin-up delay is acceptable." },
    { name:"Expo EAS", url:"https://expo.dev/eas", free:"Free tier (limited builds/month)", types:["Mobile"],
      desc:"Build and deployment service for React Native apps. Handles iOS/Android builds, OTA updates, and app store submissions.",
      note:"Mobile-specific deployment. If you build with React Native, EAS handles the full complexity of building and submitting to both app stores." },
    { name:"Tauri", url:"https://tauri.app", free:"Free, open source", types:["Desktop"],
      desc:"Build desktop apps using web technologies (HTML/JS/CSS). Produces smaller, more secure binaries than Electron.",
      note:"Desktop-specific. If you want to package a web app as a native desktop app, Tauri is the production-grade choice — smaller binaries and built-in security features Electron lacks." },
  ],
  database: [
    { name:"dbdiagram.io", url:"https://dbdiagram.io", free:"Free tier", types:["Web","Mobile","Desktop"], star:true,
      desc:"Browser-based ERD tool. Write your schema in a simple DSL and it renders a visual diagram. Exports SQL directly.",
      note:"Design your schema here first, export the SQL, then feed both the diagram and SQL to Cline. Produces far more consistent database code than asking the agent to invent a schema." },
    { name:"Prisma", url:"https://prisma.io", free:"Free, open source", types:["Web","Mobile","Desktop"], star:true,
      desc:"ORM with its own schema definition language. Define data models in a schema.prisma file; Prisma generates type-safe database clients.",
      note:"The schema.prisma file is an excellent Cline input — structured, precise, tells the agent exactly what your data looks like. Better than describing tables in plain language." },
    { name:"DrawSQL", url:"https://drawsql.app", free:"Free tier", types:["Web","Mobile","Desktop"],
      desc:"Visual schema builder with templates for common app patterns: SaaS, social apps, e-commerce, etc.",
      note:"The templates are the main value — start from a proven schema pattern and customize rather than designing from nothing." },
    { name:"Azimutt", url:"https://azimutt.app", free:"Free tier", types:["Web","Mobile","Desktop"],
      desc:"Database schema explorer. Connect to a live database and visualize its full structure, relationships, and table statistics.",
      note:"Useful for understanding an existing database before asking AI to extend it — prevents generating code that conflicts with what's already there." },
  ],
  api: [
    { name:"Swagger Editor / OpenAPI", url:"https://editor.swagger.io", free:"Free", types:["Web","Mobile"], star:true,
      desc:"Design and validate APIs using the OpenAPI specification standard. Generates interactive documentation automatically from the spec.",
      note:"Writing an OpenAPI spec before building gives Cline a precise contract for every endpoint — routes, request/response shapes, auth patterns. Eliminates guesswork in API construction." },
    { name:"Mockoon", url:"https://mockoon.com", free:"Free, open source", types:["Web","Mobile"], star:true,
      desc:"Desktop app that creates local mock API servers. Define endpoints and fake responses without needing a real backend.",
      note:"Build and test your frontend against a mock API before the backend exists. Lets frontend and backend development proceed independently." },
    { name:"Hoppscotch", url:"https://hoppscotch.io", free:"Free, open source", types:["Web","Mobile"],
      desc:"Open-source, web-based API client. Lightweight alternative to Postman/Bruno with no install required.",
      note:"Best for fast throwaway API validation in the browser — no setup or account needed." },
    { name:"Insomnia", url:"https://insomnia.rest", free:"Free tier; open source version available", types:["Web","Mobile"],
      desc:"API design, testing, and debugging client. Supports REST, GraphQL, and gRPC.",
      note:"Similar to Bruno but with stronger GraphQL support. Use if your stack includes a GraphQL API layer." },
  ],
};

const SETUP_DATA = [
  { name:"Cline + Gemini", tag:"your setup", current:true, context:"1M tokens",
    strengths:[
      "Largest context window available — feed entire codebases, full PRDs, multiple diagrams in one prompt",
      "Strong at reasoning over large, complex contexts",
      "Model-agnostic: swap Gemini for any LLM without changing your workflow",
      "MCP server support via Cline",
    ],
    limits:[
      "Can produce inconsistent code style across files without enforced rules (RULES.md approach directly addresses this)",
      "Larger context doesn't auto-correct poor input quality — structure still matters",
    ],
    implication:"Planning tools (Eraser.io, dbdiagram.io, OpenAPI specs) matter most here. More structured input = dramatically better output. Your existing RULES.md and INSTRUCTIONS.md approach is the right instinct.",
  },
  { name:"Claude Code", tag:"Anthropic CLI", current:false, context:"200K tokens",
    strengths:[
      "Exceptional instruction-following and consistent code style across files",
      "Native MCP support — Supabase, GitHub, Notion integrate directly into the agent workflow",
      "Less scaffolding needed to produce consistent output",
    ],
    limits:[
      "Smaller context than Gemini — can't fit as much upfront in one prompt",
      "Terminal-based, not IDE-embedded like Cline",
      "Locked to Claude models only — no model swapping",
    ],
    implication:"MCP-connected tools reduce manual context-feeding (the agent can query Supabase or GitHub directly). Still benefits from architecture/spec inputs, but tolerates less structured prompts than Gemini requires.",
  },
  { name:"GitHub Copilot", tag:"completion tool", current:false, context:"~64K tokens",
    strengths:[
      "Excellent inline completions as you type — the best pure autocomplete",
      "Free tier is genuinely generous for casual use",
      "Deep GitHub integration",
    ],
    limits:[
      "Not an agent — can't plan, refactor across files, or execute multi-step tasks",
      "Does not replace a planning-first workflow",
    ],
    implication:"Best used as a complement to Cline, not a replacement. Run both simultaneously. All the same planning and security tools still apply.",
  },
  { name:"Cursor", tag:"AI-first IDE", current:false, context:"~128K tokens",
    strengths:[
      "Tightly integrated IDE with deep codebase awareness",
      "Good @ file reference system for pulling in context",
      "Multi-file agent editing built in to the IDE",
    ],
    limits:[
      "Bundles the model — less control over which LLM powers it",
      "Free tier limited; serious use requires $20/month",
    ],
    implication:"Similar tooling needs to Cline. The IDE integration is smoother out of the box, but you trade model flexibility. Security and testing tools are equally important regardless.",
  },
];

const CATS = [
  { id:"planning", label:"Planning & architecture" },
  { id:"codegen", label:"Code generation" },
  { id:"security", label:"Security" },
  { id:"testing", label:"Testing & QA" },
  { id:"deployment", label:"Deployment" },
  { id:"database", label:"Database design" },
  { id:"api", label:"API design & testing" },
  { id:"setup", label:"Why your setup matters" },
];

function getTheme(dark) {
  return {
    pageBg:             dark ? "#0f172a" : "#f9fafb",
    cardBg:             dark ? "#1e293b" : "#ffffff",
    cardBorder:         dark ? "#334155" : "#e5e7eb",
    textPrimary:        dark ? "#f1f5f9" : "#111827",
    textSecondary:      dark ? "#94a3b8" : "#6b7280",
    tabBarBorder:       dark ? "#334155" : "#e5e7eb",
    activeTabColor:     dark ? "#60a5fa" : "#3b82f6",
    inactiveTabColor:   dark ? "#94a3b8" : "#6b7280",
    mutedPillBg:        dark ? "#1e293b" : "#f3f4f6",
    mutedPillColor:     dark ? "#94a3b8" : "#6b7280",
    recommendedPillBg:  dark ? "#451a03" : "#fef3c7",
    recommendedPillColor: dark ? "#fbbf24" : "#92400e",
    freePillBg:         dark ? "#052e16" : "#dcfce7",
    freePillColor:      dark ? "#86efac" : "#166534",
    yourSetupPillBg:    dark ? "#1e3a5f" : "#dbeafe",
    yourSetupPillColor: dark ? "#93c5fd" : "#1e40af",
    strengthsColor:     dark ? "#4ade80" : "#16a34a",
    limitsColor:        dark ? "#f87171" : "#dc2626",
    blueAccent:         dark ? "#60a5fa" : "#3b82f6",
    redAccent:          dark ? "#f87171" : "#dc2626",
    warningBg:          dark ? "#1c0505" : "#fef2f2",
    warningBorder:      dark ? "#7f1d1d" : "#fecaca",
    toggleBg:           dark ? "#334155" : "#e5e7eb",
    toggleColor:        dark ? "#f1f5f9" : "#374151",
    typeColors: dark ? {
      Web:     { bg: "#1e3a5f", color: "#93c5fd" },
      Mobile:  { bg: "#052e16", color: "#86efac" },
      Desktop: { bg: "#422006", color: "#fde68a" },
    } : {
      Web:     { bg: "#dbeafe", color: "#1e40af" },
      Mobile:  { bg: "#dcfce7", color: "#166534" },
      Desktop: { bg: "#fef9c3", color: "#854d0e" },
    },
  };
}

function Pill({ children, bg, color }) {
  return (
    <span style={{
      background: bg, color, padding:"2px 8px",
      borderRadius:6, fontSize:11, fontWeight:600,
      display:"inline-block", lineHeight:"1.6", whiteSpace:"nowrap",
    }}>
      {children}
    </span>
  );
}

function ToolCard({ tool, theme }) {
  return (
    <div style={{
      background: theme.cardBg,
      border: tool.star ? `2px solid #f59e0b` : `1px solid ${theme.cardBorder}`,
      borderRadius:10, padding:"14px 16px", marginBottom:10,
    }}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:8, marginBottom:8, flexWrap:"wrap" }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          <a href={tool.url} target="_blank" rel="noopener noreferrer"
            style={{ color: theme.textPrimary, fontWeight:600, fontSize:14, fontFamily:"monospace", textDecoration:"none" }}>
            {tool.name} ↗
          </a>
          {tool.star && <Pill bg={theme.recommendedPillBg} color={theme.recommendedPillColor}>★ recommended</Pill>}
        </div>
        <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
          {tool.types.map(t => <Pill key={t} bg={theme.typeColors[t].bg} color={theme.typeColors[t].color}>{t}</Pill>)}
          <Pill bg={theme.freePillBg} color={theme.freePillColor}>{tool.free}</Pill>
        </div>
      </div>
      <p style={{ margin:"0 0 10px", color: theme.textSecondary, fontSize:13, lineHeight:1.6 }}>{tool.desc}</p>
      <div style={{ borderLeft:`3px solid ${tool.star ? "#f59e0b" : theme.blueAccent}`, paddingLeft:10 }}>
        <p style={{ margin:0, fontSize:13, color: theme.textPrimary, lineHeight:1.6 }}>{tool.note}</p>
      </div>
    </div>
  );
}

function SetupCard({ setup, theme }) {
  return (
    <div style={{
      background: theme.cardBg,
      border: setup.current ? `2px solid ${theme.blueAccent}` : `1px solid ${theme.cardBorder}`,
      borderRadius:10, padding:16, marginBottom:12,
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12, flexWrap:"wrap" }}>
        <span style={{ fontFamily:"monospace", fontWeight:600, fontSize:14, color: theme.textPrimary }}>{setup.name}</span>
        {setup.current && <Pill bg={theme.yourSetupPillBg} color={theme.yourSetupPillColor}>your setup</Pill>}
        <Pill bg={theme.mutedPillBg} color={theme.mutedPillColor}>{setup.tag}</Pill>
        <Pill bg={theme.mutedPillBg} color={theme.mutedPillColor}>{setup.context} context</Pill>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:12 }}>
        <div>
          <p style={{ margin:"0 0 6px", fontSize:12, fontWeight:600, color: theme.strengthsColor }}>Strengths</p>
          {setup.strengths.map((s,i) => (
            <p key={i} style={{ margin:"0 0 4px", fontSize:12, color: theme.textSecondary, lineHeight:1.5 }}>+ {s}</p>
          ))}
        </div>
        <div>
          <p style={{ margin:"0 0 6px", fontSize:12, fontWeight:600, color: theme.limitsColor }}>Limitations</p>
          {setup.limits.map((w,i) => (
            <p key={i} style={{ margin:"0 0 4px", fontSize:12, color: theme.textSecondary, lineHeight:1.5 }}>– {w}</p>
          ))}
        </div>
      </div>
      <div style={{ borderLeft:`3px solid ${theme.blueAccent}`, paddingLeft:10 }}>
        <p style={{ margin:"0 0 3px", fontSize:11, fontWeight:600, color: theme.blueAccent, textTransform:"uppercase", letterSpacing:"0.05em" }}>Tool strategy</p>
        <p style={{ margin:0, fontSize:13, color: theme.textPrimary, lineHeight:1.6 }}>{setup.implication}</p>
      </div>
    </div>
  );
}

export default function AIToolsKB() {
  const [active, setActive] = useState("planning");
  const [dark, setDark] = useState(false);
  const theme = getTheme(dark);

  useEffect(() => {
    document.body.style.backgroundColor = theme.pageBg;
    return () => { document.body.style.backgroundColor = ""; };
  }, [theme.pageBg]);

  const totalTools = Object.values(TOOLS).flat().length;
  const activeTools = TOOLS[active];
  const hasStars = activeTools && activeTools.some(t => t.star);

  return (
    <div style={{ background: theme.pageBg, minHeight:"100vh", fontFamily:"system-ui, sans-serif" }}>
      <div style={{ maxWidth:800, margin:"0 auto", padding:"24px 20px" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:20, gap:12 }}>
          <div>
            <h1 style={{ margin:"0 0 4px", fontSize:22, fontWeight:700, color: theme.textPrimary }}>AI Dev Tools Knowledge Base</h1>
            <p style={{ margin:0, fontSize:13, color: theme.textSecondary }}>{totalTools} tools across 7 categories — all free or free-tier available</p>
          </div>
          <button onClick={() => setDark(d => !d)} style={{
            padding:"6px 12px", background: theme.toggleBg, color: theme.toggleColor,
            border:"none", borderRadius:6, fontSize:12, cursor:"pointer",
            fontFamily:"inherit", whiteSpace:"nowrap", flexShrink:0,
          }}>
            {dark ? "☀ Light" : "⏾ Dark"}
          </button>
        </div>

        {/* Tab bar */}
        <div style={{ display:"flex", overflowX:"auto", borderBottom:`1px solid ${theme.tabBarBorder}`, marginBottom:20, gap:0 }}>
          {CATS.map(cat => (
            <button key={cat.id} onClick={() => setActive(cat.id)} style={{
              padding:"10px 13px", background:"none", border:"none",
              borderBottom: active === cat.id ? `2px solid ${theme.activeTabColor}` : "2px solid transparent",
              color: active === cat.id ? theme.activeTabColor : theme.inactiveTabColor,
              fontSize:13, fontWeight: active === cat.id ? 600 : 400,
              cursor:"pointer", whiteSpace:"nowrap", fontFamily:"inherit",
              marginBottom:-1,
            }}>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {active !== "setup" ? (
          <div>
            {hasStars && (
              <p style={{ margin:"0 0 14px", fontSize:12, color: theme.textSecondary }}>
                ★ recommended = specifically useful for your Cline + Gemini workflow
              </p>
            )}
            {activeTools.map(tool => <ToolCard key={tool.name} tool={tool} theme={theme} />)}
          </div>
        ) : (
          <div>
            <p style={{ margin:"0 0 20px", fontSize:13, color: theme.textSecondary, lineHeight:1.7 }}>
              The LLM powering your coding agent changes how you should use the tools in this knowledge base. Here's how your current setup compares.
            </p>
            {SETUP_DATA.map(s => <SetupCard key={s.name} setup={s} theme={theme} />)}
            <div style={{
              background: theme.warningBg,
              border: `1px solid ${theme.warningBorder}`,
              borderLeft: `3px solid ${theme.redAccent}`,
              borderRadius:10, padding:"14px 16px", marginTop:16,
            }}>
              <p style={{ margin:"0 0 4px", fontSize:11, fontWeight:600, color: theme.redAccent, textTransform:"uppercase", letterSpacing:"0.05em" }}>Universal rule</p>
              <p style={{ margin:0, fontSize:13, color: theme.textPrimary, lineHeight:1.7 }}>
                No LLM — Gemini, Claude, GPT-4, or any other — reliably produces secure code. Security and testing tools in this knowledge base are non-negotiable regardless of your setup.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
