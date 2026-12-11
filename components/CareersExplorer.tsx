"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export interface CareerRole {
  id: string;
  title: string;
  soc: string;
  socTitle: string;
  pathId: string | null;
  blurb: string;
  lookFor: string[];
  redFlags: string[];
  pathLine: string;
}

export interface SalaryBand { entry: number | null; mid: number | null; senior: number | null }
export type SalaryTable = Record<string, Record<string, SalaryBand>>;

const STATES: [string, string][] = [
  ["US", "United States"], ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"],
  ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"],
  ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"],
  ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"],
  ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"],
  ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
];

const STORAGE_KEY = "codequest-careers-state";
const money = (v: number) => "$" + v.toLocaleString("en-US");

export default function CareersExplorer({
  roles, salaries, pathTitles,
}: {
  roles: CareerRole[];
  salaries: SalaryTable;
  pathTitles: Record<string, string>;
}) {
  const [area, setArea] = useState("US");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && salaries[saved]) setArea(saved);
    } catch { /* storage unavailable */ }
  }, [salaries]);

  function choose(next: string) {
    setArea(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* ignore */ }
  }

  /** Resolve one salary cell: the selected area's figure, falling back to
   *  the national figure (flagged) when BLS didn't publish the state cell. */
  function cell(soc: string, field: keyof SalaryBand): { text: string; national: boolean } {
    const local = salaries[area]?.[soc]?.[field];
    if (typeof local === "number") return { text: money(local), national: false };
    const nat = salaries["US"]?.[soc]?.[field];
    if (typeof nat === "number") return { text: money(nat), national: area !== "US" };
    return { text: "Not published", national: false };
  }

  const areaName = STATES.find(([abbr]) => abbr === area)?.[1] ?? "United States";

  return (
    <div>
      <div className="card" style={{ marginBottom: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <label htmlFor="careers-state" style={{ fontWeight: 600 }}>Salaries for:</label>
        <select id="careers-state" value={area} onChange={(e) => choose(e.target.value)}>
          {STATES.map(([abbr, name]) => (
            <option key={abbr} value={abbr}>{name}</option>
          ))}
        </select>
        <span className="muted" style={{ fontSize: 13 }}>
          Entry ≈ 25th percentile · Mid = median · Senior ≈ 75th percentile, annual, May 2024.
        </span>
      </div>

      {roles.map((role) => {
        const cells = [
          { label: "Entry", ...cell(role.soc, "entry") },
          { label: "Mid", ...cell(role.soc, "mid") },
          { label: "Senior", ...cell(role.soc, "senior") },
        ];
        const expanded = open === role.id;
        return (
          <section key={role.id} className="card" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "baseline" }}>
              <h3 style={{ margin: 0 }}>{role.title}</h3>
              <span className="tag">BLS {role.soc} · {role.socTitle}</span>
            </div>
            <p style={{ margin: "8px 0 12px" }}>{role.blurb}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
              {cells.map((c) => (
                <div key={c.label} style={{ flex: "1 1 140px", background: "var(--surface)", border: "2px solid var(--border)", borderRadius: 12, padding: "10px 12px" }}>
                  <div className="muted" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.4 }}>{c.label} · {areaName}</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{c.text}</div>
                  {c.national && <div className="muted" style={{ fontSize: 12 }}>(national — state figure not published)</div>}
                </div>
              ))}
            </div>
            <p className="muted" style={{ margin: "0 0 10px", fontSize: 14 }}>{role.pathLine}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" className="btnlike secondary" onClick={() => setOpen(expanded ? null : role.id)}>
                {expanded ? "Hide applying guide" : "What to look for + red flags"}
              </button>
              {role.pathId && pathTitles[role.pathId] && (
                <Link className="btnlike" href={`/paths/${role.pathId}`}>Open the {pathTitles[role.pathId]} path</Link>
              )}
            </div>
            {expanded && (
              <div className="dash-cols" style={{ marginTop: 14 }}>
                <div>
                  <h4 style={{ marginTop: 0 }}>What to look for when applying</h4>
                  <ul style={{ marginBottom: 0 }}>
                    {role.lookFor.map((item, i) => <li key={i} style={{ marginBottom: 6 }}>{item}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 style={{ marginTop: 0 }}>Red flags</h4>
                  <ul style={{ marginBottom: 0 }}>
                    {role.redFlags.map((item, i) => <li key={i} style={{ marginBottom: 6 }}>{item}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
