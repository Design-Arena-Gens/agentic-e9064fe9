"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
import {
  AutomationTask,
  Idea,
  Persona,
  ScriptPlan,
  ShotPlan,
  buildAutomationTasks,
  frameworks,
  generateIdeas,
  generateScript,
  generateShotPlan
} from "@/lib/automation";

const defaultPersona: Persona = {
  channelName: "ShortForge Labs",
  niche: "Creator tools",
  audience: "New creators scaling to 100K",
  tone: "Energetic",
  primaryGoal: "Growth",
  keywords: ["hooks", "editing tricks", "YouTube algorithm"]
};

const toneOptions: Persona["tone"][] = ["Energetic", "Educational", "Storytelling", "Inspirational", "Humorous"];

const goalOptions: Persona["primaryGoal"][] = ["Growth", "Monetization", "Community"];

export default function Page() {
  const [persona, setPersona] = useState<Persona>(defaultPersona);
  const [trendDraft, setTrendDraft] = useState("retention spike, shorts metadata, viral loop");
  const [generationSeed, setGenerationSeed] = useState(0);
  const [scriptSeed, setScriptSeed] = useState(0);
  const [targetDuration, setTargetDuration] = useState(58);

  const trendSignals = useMemo(
    () =>
      trendDraft
        .split(/[,|]/)
        .map((item: string) => item.trim())
        .filter(Boolean),
    [trendDraft]
  );

  const ideas = useMemo(
    () => generateIdeas(persona, trendSignals, generationSeed),
    [persona, trendSignals, generationSeed]
  );

  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [frameworkId, setFrameworkId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedIdeaId(ideas[0]?.id ?? null);
  }, [ideas]);

  const selectedIdea = useMemo<Idea | undefined>(
    () => ideas.find((idea: Idea) => idea.id === (selectedIdeaId ?? ideas[0]?.id)),
    [ideas, selectedIdeaId]
  );

  useEffect(() => {
    setFrameworkId(selectedIdea?.frameworkId ?? null);
  }, [selectedIdea?.id, selectedIdea?.frameworkId]);

  const script = useMemo<ScriptPlan | null>(
    () =>
      selectedIdea
        ? generateScript(
            persona,
            {
              ...selectedIdea,
              frameworkId: frameworkId ?? selectedIdea.frameworkId
            },
            targetDuration,
            scriptSeed
          )
        : null,
    [persona, selectedIdea, scriptSeed, targetDuration, frameworkId]
  );

  const [shotPlan, setShotPlan] = useState<ShotPlan[]>([]);
  const [tasks, setTasks] = useState<AutomationTask[]>([]);

  useEffect(() => {
    if (script) {
      setShotPlan(generateShotPlan(script));
      setTasks(buildAutomationTasks(script));
    } else {
      setShotPlan([]);
      setTasks([]);
    }
  }, [script]);

  const handlePersonaChange = <K extends keyof Persona>(key: K, value: Persona[K]) => {
    setPersona((prev: Persona) => ({ ...prev, [key]: value }));
  };

  const toggleKeyword = (keyword: string) => {
    setPersona((prev: Persona) => {
      const exists = prev.keywords.includes(keyword);
      return {
        ...prev,
        keywords: exists ? prev.keywords.filter((item: string) => item !== keyword) : [...prev.keywords, keyword]
      };
    });
  };

  const updateTaskStatus = (taskId: string, status: AutomationTask["status"]) => {
    setTasks((prev: AutomationTask[]) => prev.map((task: AutomationTask) => (task.id === taskId ? { ...task, status } : task)));
  };

  const quickKeywords = ["viral hook", "pattern interrupt", "trend remix", "face cam", "soundbite"];

  return (
    <main style={{ maxWidth: 1120, margin: "0 auto", padding: "3rem 1.5rem 6rem" }}>
      <header style={{ textAlign: "center", marginBottom: "3rem" }}>
        <span className="pill">YouTube Shorts Automation Ops Center</span>
        <h1 style={{ fontSize: "3.2rem", marginBottom: "0.5rem" }} className="gradient-text">
          ShortForge Automation Pipeline
        </h1>
        <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "1.1rem" }}>
          AI-assisted ideation, scripting, shot planning, and launch tasks for frictionless short-form publishing.
        </p>
      </header>

      <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", marginBottom: "2.5rem" }}>
        <PersonaCard persona={persona} onChange={handlePersonaChange} quickKeywords={quickKeywords} />
        <TrendCard trendDraft={trendDraft} setTrendDraft={setTrendDraft} onRegenerate={() => setGenerationSeed((value) => value + 1)} />
        <FrameworkCard
          frameworks={frameworks}
          activeFrameworkId={frameworkId ?? selectedIdea?.frameworkId ?? ""}
          onSelectFramework={(id) => {
            setFrameworkId(id);
            setScriptSeed((value) => value + 1);
          }}
        />
      </section>

      <section className="grid" style={{ marginBottom: "2.5rem" }}>
        <IdeaBank ideas={ideas} selectedId={selectedIdea?.id ?? null} onSelect={setSelectedIdeaId} />
      </section>

      <section className="grid" style={{ gridTemplateColumns: "minmax(320px, 1fr) minmax(320px, 1fr)", gap: "2rem", marginBottom: "2.5rem" }}>
        <ScriptWorkbench
          script={script}
          targetDuration={targetDuration}
          onTargetDurationChange={setTargetDuration}
          onRefresh={() => setScriptSeed((value) => value + 1)}
        />
        <OptimizationPanel script={script} shotPlan={shotPlan} />
      </section>

      <section className="grid" style={{ marginBottom: "2.5rem" }}>
        <ShotTable shots={shotPlan} />
      </section>

      <section className="grid">
        <AutomationBoard tasks={tasks} onStatusChange={updateTaskStatus} />
      </section>
    </main>
  );
}

type PersonaCardProps = {
  persona: Persona;
  quickKeywords: string[];
  onChange: <K extends keyof Persona>(key: K, value: Persona[K]) => void;
};

function PersonaCard({ persona, onChange, quickKeywords }: PersonaCardProps) {
  return (
    <article className="card">
      <header style={{ marginBottom: "1rem" }}>
        <span className="tag">Channel Persona</span>
        <h2 style={{ marginBottom: "0.75rem" }}>Creator DNA</h2>
        <p style={{ color: "rgba(255,255,255,0.65)" }}>
          Configure brand voice, goals, and keywords to anchor automation outputs.
        </p>
      </header>
      <div style={{ display: "grid", gap: "1rem" }}>
        <Field label="Channel Name">
          <input className="input" value={persona.channelName} onChange={(event) => onChange("channelName", event.target.value)} />
        </Field>
        <Field label="Niche">
          <input className="input" value={persona.niche} onChange={(event) => onChange("niche", event.target.value)} />
        </Field>
        <Field label="Audience">
          <input className="input" value={persona.audience} onChange={(event) => onChange("audience", event.target.value)} />
        </Field>
        <Field label="Primary Goal">
          <select className="select" value={persona.primaryGoal} onChange={(event) => onChange("primaryGoal", event.target.value as Persona["primaryGoal"])}>
            {goalOptions.map((option: Persona["primaryGoal"]) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tone">
          <select className="select" value={persona.tone} onChange={(event) => onChange("tone", event.target.value as Persona["tone"])}>
            {toneOptions.map((option: Persona["tone"]) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Automation Keywords">
          <div className="chips">
            {persona.keywords.map((keyword: string) => (
              <span key={keyword} className="chip">
                {keyword}
              </span>
            ))}
          </div>
          <input
            className="input"
            placeholder="Add keyword and press Enter"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                const value = (event.target as HTMLInputElement).value.trim();
                if (value && !persona.keywords.includes(value)) {
                  onChange("keywords", [...persona.keywords, value]);
                  (event.target as HTMLInputElement).value = "";
                }
              }
            }}
          />
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {quickKeywords.map((keyword: string) => (
              <button key={keyword} className="button" style={{ padding: "0.35rem 0.9rem", fontSize: "0.85rem", background: persona.keywords.includes(keyword) ? "rgba(143,0,255,0.25)" : "rgba(255,255,255,0.08)" }} onClick={() => toggleKeyword(keyword, persona, onChange)}>
                {persona.keywords.includes(keyword) ? "✓ " : "+"}
                {keyword}
              </button>
            ))}
          </div>
        </Field>
      </div>
    </article>
  );
}

function toggleKeyword(keyword: string, persona: Persona, onChange: PersonaCardProps["onChange"]) {
  const exists = persona.keywords.includes(keyword);
  const next = exists ? persona.keywords.filter((item: string) => item !== keyword) : [...persona.keywords, keyword];
  onChange("keywords", next);
}

type TrendCardProps = {
  trendDraft: string;
  setTrendDraft: (value: string) => void;
  onRegenerate: () => void;
};

function TrendCard({ trendDraft, setTrendDraft, onRegenerate }: TrendCardProps) {
  return (
    <article className="card">
      <header style={{ marginBottom: "1rem" }}>
        <span className="tag">Signal Sync</span>
        <h2 style={{ marginBottom: "0.75rem" }}>Trend Intake</h2>
        <p style={{ color: "rgba(255,255,255,0.65)" }}>
          Drop keywords from analytics, comments, or trend reports to tailor ideation.
        </p>
      </header>
      <Field label="Signals (comma separated)">
        <textarea className="textarea" value={trendDraft} onChange={(event) => setTrendDraft(event.target.value)} />
      </Field>
      <button className="button" onClick={onRegenerate}>
        Regenerate Idea Bank
      </button>
    </article>
  );
}

type FrameworkCardProps = {
  frameworks: typeof frameworks;
  activeFrameworkId: string;
  onSelectFramework: (id: string) => void;
};

function FrameworkCard({ frameworks, activeFrameworkId, onSelectFramework }: FrameworkCardProps) {
  return (
    <article className="card">
      <header style={{ marginBottom: "1rem" }}>
        <span className="tag">Template Engine</span>
        <h2 style={{ marginBottom: "0.75rem" }}>Framework Selector</h2>
        <p style={{ color: "rgba(255,255,255,0.65)" }}>
          Pick the structure guiding hooks, pacing, and CTA.
        </p>
      </header>
      <div className="list">
        {frameworks.map((framework: (typeof frameworks)[number]) => {
          const isActive = activeFrameworkId === framework.id;
          return (
            <button
              key={framework.id}
              onClick={() => onSelectFramework(framework.id)}
              className="list-item"
              style={{
                borderColor: isActive ? "rgba(143,0,255,0.8)" : "rgba(255,255,255,0.08)",
                background: isActive ? "rgba(143,0,255,0.12)" : "rgba(255,255,255,0.04)",
                textAlign: "left"
              }}
            >
              <strong style={{ display: "block", marginBottom: "0.35rem" }}>{framework.label}</strong>
              <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.9rem" }}>
                Hook: {framework.hookPattern}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}

type FieldProps = {
  label: string;
  children: ReactNode;
};

function Field({ label, children }: FieldProps) {
  return (
    <label className="label">
      {label}
      <div style={{ marginTop: "0.35rem" }}>{children}</div>
    </label>
  );
}

type IdeaBankProps = {
  ideas: Idea[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function IdeaBank({ ideas, selectedId, onSelect }: IdeaBankProps) {
  if (!ideas.length) {
    return (
      <article className="card">
        <h2>No ideas yet</h2>
        <p style={{ color: "rgba(255,255,255,0.7)" }}>Adjust persona inputs or trend signals to generate concepts.</p>
      </article>
    );
  }

  return (
    <article className="card">
      <header style={{ marginBottom: "1.2rem", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <span className="tag">Idea Bank</span>
          <h2 style={{ marginBottom: "0.75rem" }}>High-Performance Shorts Concepts</h2>
          <p style={{ color: "rgba(255,255,255,0.65)", margin: 0 }}>Click an idea to send it into the scripting engine.</p>
        </div>
        <span style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.6)" }}>{ideas.length} options</span>
      </header>
      <div className="list">
        {ideas.map((idea: Idea) => {
          const isActive = selectedId === idea.id;
          return (
            <button
              key={idea.id}
              onClick={() => onSelect(idea.id)}
              className="list-item"
              style={{
                borderColor: isActive ? "rgba(0,198,255,0.6)" : "rgba(255,255,255,0.08)",
                background: isActive ? "rgba(0,198,255,0.14)" : "transparent",
                textAlign: "left"
              }}
            >
              <strong style={{ fontSize: "1.1rem", display: "block", marginBottom: "0.4rem" }}>{idea.title}</strong>
              <p style={{ margin: "0 0 0.4rem", color: "rgba(255,255,255,0.7)" }}>{idea.hook}</p>
              <p style={{ margin: "0 0 0.6rem", color: "rgba(255,255,255,0.55)", fontSize: "0.9rem" }}>{idea.angle}</p>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {idea.tags.map((tag: string) => (
                  <span key={tag} className="chip">
                    #{tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </article>
  );
}

type ScriptWorkbenchProps = {
  script: ScriptPlan | null;
  targetDuration: number;
  onTargetDurationChange: (value: number) => void;
  onRefresh: () => void;
};

function ScriptWorkbench({ script, targetDuration, onTargetDurationChange, onRefresh }: ScriptWorkbenchProps) {
  return (
    <article className="card">
      <header style={{ marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span className="tag">Scripting Engine</span>
          <h2 style={{ marginBottom: "0.75rem" }}>Shorts Script Blueprint</h2>
        </div>
        <button className="button" onClick={onRefresh}>
          Remix Script
        </button>
      </header>
      <Field label="Target Duration (seconds)">
        <input
          className="input"
          type="number"
          min={35}
          max={60}
          value={targetDuration}
          onChange={(event) => onTargetDurationChange(Number(event.target.value))}
        />
      </Field>
      {!script ? (
        <p style={{ color: "rgba(255,255,255,0.7)" }}>Select an idea to generate a script.</p>
      ) : (
        <div className="list" style={{ marginTop: "1.2rem" }}>
          {script.beats.map((beat: ScriptPlan["beats"][number]) => (
            <div key={beat.id} className="list-item" style={{ background: "rgba(0,0,0,0.2)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                <strong>{beat.label}</strong>
                <span style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.6)" }}>{beat.durationSeconds}s</span>
              </div>
              <p style={{ margin: "0 0 0.35rem", color: "rgba(255,255,255,0.75)" }}>{beat.dialogue}</p>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "rgba(255,255,255,0.55)" }}>{beat.broll}</p>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

type OptimizationPanelProps = {
  script: ScriptPlan | null;
  shotPlan: ShotPlan[];
};

function OptimizationPanel({ script, shotPlan }: OptimizationPanelProps) {
  return (
    <article className="card">
      <header style={{ marginBottom: "1rem" }}>
        <span className="tag">Optimization</span>
        <h2 style={{ marginBottom: "0.75rem" }}>Retention Enhancers</h2>
      </header>
      {!script ? (
        <p style={{ color: "rgba(255,255,255,0.7)" }}>Generate a script to unlock optimization checklists.</p>
      ) : (
        <div className="list">
          <div className="list-item">
            <strong style={{ display: "block", marginBottom: "0.4rem" }}>CTA Play</strong>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.7)" }}>{script.callToAction}</p>
          </div>
          <div className="list-item">
            <strong style={{ display: "block", marginBottom: "0.4rem" }}>Optimization Stack</strong>
            <ul style={{ paddingLeft: "1.25rem", margin: 0, color: "rgba(255,255,255,0.72)" }}>
              {script.optimization.map((tip: string, index: number) => (
                <li key={index} style={{ marginBottom: "0.35rem" }}>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
          <div className="list-item">
            <strong style={{ display: "block", marginBottom: "0.4rem" }}>Shot Timing Map</strong>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.7)" }}>
              Total Shots: {shotPlan.length} · Total Duration: {script.metadata.durationSeconds}s
            </p>
          </div>
        </div>
      )}
    </article>
  );
}

type ShotTableProps = {
  shots: ShotPlan[];
};

function ShotTable({ shots }: ShotTableProps) {
  return (
    <article className="card">
      <header style={{ marginBottom: "1rem" }}>
        <span className="tag">Production Stack</span>
        <h2 style={{ marginBottom: "0.75rem" }}>Shot Designer</h2>
      </header>
      {!shots.length ? (
        <p style={{ color: "rgba(255,255,255,0.7)" }}>Generate a script to populate your production blueprint.</p>
      ) : (
        <div className="list">
          {shots.map((shot: ShotPlan) => (
            <div key={shot.id} className="list-item" style={{ borderLeft: `4px solid ${colorForShot(shot.type)}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{shot.shot}</strong>
                <span style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.55)" }}>{shot.durationSeconds}s</span>
              </div>
              <p style={{ margin: "0.4rem 0", color: "rgba(255,255,255,0.7)" }}>Type: {shot.type}</p>
              <p style={{ margin: "0.35rem 0", fontSize: "0.9rem", color: "rgba(255,255,255,0.6)" }}>{shot.notes}</p>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {shot.prompts.map((prompt: string, index: number) => (
                  <span key={index} className="chip">
                    {prompt}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function colorForShot(type: ShotPlan["type"]) {
  const mapping: Record<ShotPlan["type"], string> = {
    "A-Roll": "#8f00ff",
    "B-Roll": "#00c6ff",
    Overlay: "#ff8f00",
    Graphics: "#2dffb3"
  };
  return mapping[type];
}

type AutomationBoardProps = {
  tasks: AutomationTask[];
  onStatusChange: (id: string, status: AutomationTask["status"]) => void;
};

function AutomationBoard({ tasks, onStatusChange }: AutomationBoardProps) {
  const columns: Record<AutomationTask["status"], AutomationTask[]> = {
    pending: tasks.filter((task: AutomationTask) => task.status === "pending"),
    "in-progress": tasks.filter((task: AutomationTask) => task.status === "in-progress"),
    done: tasks.filter((task: AutomationTask) => task.status === "done")
  };

  return (
    <article className="card">
      <header style={{ marginBottom: "1rem" }}>
        <span className="tag">Launch Board</span>
        <h2 style={{ marginBottom: "0.75rem" }}>Automation Sprint Tracker</h2>
      </header>
      {!tasks.length ? (
        <p style={{ color: "rgba(255,255,255,0.7)" }}>Generate a plan to unlock launch tasks.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem" }}>
          {(Object.entries(columns) as Array<[AutomationTask["status"], AutomationTask[]]>).map(([status, columnTasks]) => (
            <div key={status} style={{ background: "rgba(255,255,255,0.05)", borderRadius: "18px", padding: "1rem", border: "1px solid rgba(255,255,255,0.1)" }}>
              <h3 style={{ marginTop: 0, marginBottom: "0.6rem", textTransform: "capitalize" }}>{status.replace("-", " ")}</h3>
              <div className="list" style={{ gap: "0.75rem" }}>
                {columnTasks.map((task: AutomationTask) => (
                  <div key={task.id} className="list-item" style={{ borderColor: badgeColor(task.category) }}>
                    <strong style={{ display: "block", marginBottom: "0.45rem" }}>{task.title}</strong>
                    <p style={{ margin: 0, fontSize: "0.9rem", color: "rgba(255,255,255,0.7)" }}>{task.description}</p>
                    <footer style={{ marginTop: "0.6rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="chip" style={{ background: "rgba(255,255,255,0.08)" }}>
                        {task.category} · {task.recommendedTool}
                      </span>
                      <select
                        className="select"
                        value={task.status}
                        onChange={(event) => onStatusChange(task.id, event.target.value as AutomationTask["status"])}
                        style={{ maxWidth: 140 }}
                      >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Flight</option>
                        <option value="done">Done</option>
                      </select>
                    </footer>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function badgeColor(category: AutomationTask["category"]) {
  const colors: Record<AutomationTask["category"], string> = {
    Ideation: "rgba(143,0,255,0.6)",
    Scripting: "rgba(255,106,0,0.6)",
    Production: "rgba(0,198,255,0.6)",
    Distribution: "rgba(255,214,0,0.6)",
    Analysis: "rgba(45,255,179,0.6)"
  };
  return colors[category];
}
