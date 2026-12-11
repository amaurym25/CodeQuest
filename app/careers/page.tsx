import careersData from "@/content/careers.json";
import salariesData from "@/content/salaries.json";
import { PATHS } from "@/lib/curriculum";
import CareersExplorer, { type CareerRole, type SalaryTable } from "@/components/CareersExplorer";

interface GuideSection { heading: string; bullets: string[] }
interface CareersFile {
  guide: { title: string; intro: string; sections: GuideSection[] };
  roles: CareerRole[];
}

const careers = careersData as CareersFile;
const salaries = salariesData as SalaryTable;
const pathTitles: Record<string, string> = Object.fromEntries(PATHS.map((p) => [p.id, p.title]));

export const metadata = {
  title: "Careers — CodeQuest",
  description:
    "What tech jobs actually pay (BLS OEWS May 2024 salary bands by state) and how to get them: what to look for in a posting, red flags, and the CodeQuest path that prepares you.",
};

export default function CareersPage() {
  return (
    <div>
      <h1>Careers</h1>
      <p style={{ maxWidth: 720 }}>
        Two questions decide a job hunt: <strong>what does the job pay</strong>, and <strong>how do I get it</strong>?
        This page answers both with real numbers — U.S. Bureau of Labor Statistics salary bands for your state —
        and a field guide to postings, portfolios, and interviews for each role CodeQuest prepares you for.
      </p>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>{careers.guide.title}</h2>
        <p>{careers.guide.intro}</p>
        {careers.guide.sections.map((s) => (
          <div key={s.heading} style={{ marginTop: 14 }}>
            <h3 style={{ margin: "0 0 6px" }}>{s.heading}</h3>
            <ul style={{ margin: 0 }}>
              {s.bullets.map((b, i) => (
                <li key={i} style={{ marginBottom: 6 }}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <h2>Roles, pay bands, and how to land them</h2>
      <CareersExplorer roles={careers.roles} salaries={salaries} pathTitles={pathTitles} />

      <p className="muted" style={{ maxWidth: 760, fontSize: 13 }}>
        Salary data: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics (OEWS), May 2024.
        Entry level ≈ 25th percentile, mid level = median, senior ≈ 75th percentile of workers in that occupation
        and state. Figures are estimates for the occupation statewide, not offers.
      </p>
    </div>
  );
}
