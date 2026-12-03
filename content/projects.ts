import type { ProjectTrack } from "./types";

/**
 * Project tracks: every path offers 3 projects to build toward. The
 * lessons, exercises and checkers are identical for all three tracks —
 * a track changes the framing (what you're building), the milestone map
 * on the path page, and the brief shown on mini-project/capstone
 * lessons. Where a checked exercise is the path's original worked
 * example (e.g. the finance functions in Software Engineering), the
 * brief for the other tracks says so plainly and maps the same skill
 * onto the learner's chosen project — no fake content forks.
 */
export const PROJECT_TRACKS: Record<string, ProjectTrack[]> = {
  "software-engineering": [
    {
      id: "se-finance",
      name: "Finance Tracker Pro",
      pitch:
        "The path's original capstone: a personal finance application that records transactions, enforces budgets, and produces reports you can trust. If you want the classic software-engineering arc — data in, clean structure, tested logic, shipped tool — this is it.",
      difficulty: "Standard",
      deliverable:
        "A complete personal finance app: transaction ledger, per-category budgets with over-budget alerts, summary reports, JSON persistence, and a test suite.",
      milestones: [
        { moduleId: "se-m1", text: "Core Python fluency: variables, decisions, and loops — the atoms every part of the tracker is built from." },
        { moduleId: "se-m2", text: "Mini project — Gradebook Analyzer: the tracker's pattern in miniature (structured records in, aggregated report out)." },
        { moduleId: "se-m3", text: "Mini project — Personal Finance CLI: the tracker's first draft, with transactions, category totals, files, and classes." },
        { moduleId: "se-m4", text: "Capstone: budgets, over-budget detection, reports, and tests — Finance Tracker Pro, shipped." },
      ],
      briefs: {
        "se-gradebook":
          "Your project: Finance Tracker Pro. This gradebook is the tracker in miniature — a dict of records in, an aggregated report out, built from small pure functions. The averaging, threshold, and best-of logic you write here is the same shape as the spending summaries and budget checks the tracker needs later.",
        "se-finance-cli":
          "Your project: Finance Tracker Pro. This IS your capstone's first draft: the transaction record and the per-category totals are the tracker's core. The capstone lesson extends this exact code with budgets, over-budget alerts, and a test suite — so build it like you mean to keep it.",
        "se-capstone":
          "Your project: Finance Tracker Pro — this is the deliverable. The checked exercise is the capstone's report core (over-budget detection over the transaction ledger). Ship it as a complete app: ledger, budgets, reports, JSON persistence, and tests.",
      },
    },
    {
      id: "se-game",
      name: "Text-Adventure Game Engine",
      pitch:
        "Build the engine behind a playable text adventure: rooms, items, a parser for player commands, and a win/lose state machine. Same engineering skills as any data-driven app — state, structured data, and clean functions — wearing a much more entertaining costume.",
      difficulty: "Guided",
      deliverable:
        "A playable text-adventure game: a data-driven world map, inventory and item system, command parser, save/load via JSON, and tests for the game rules.",
      milestones: [
        { moduleId: "se-m1", text: "Core Python fluency: the parser's decisions and the game loop are built from these atoms." },
        { moduleId: "se-m2", text: "Mini project — Gradebook Analyzer: dicts-of-records and aggregation — exactly how your world map and inventory will be modeled." },
        { moduleId: "se-m3", text: "Mini project — Personal Finance CLI (worked example): menus, files, and classes — the same skeleton as your game's command loop and save system." },
        { moduleId: "se-m4", text: "Capstone: assemble the engine — world data, parser, state machine, save/load, and rule tests." },
      ],
      briefs: {
        "se-gradebook":
          "Your project: Text-Adventure Game Engine. A gradebook (names → lists of scores) is the same data shape as a game world (rooms → lists of items, players → stats). The aggregation and lookup functions you write here become your engine's world queries: what's in this room, who's winning, what changed.",
        "se-finance-cli":
          "Your project: Text-Adventure Game Engine. Heads-up, honestly: this lesson's checked exercise is the path's finance worked example — a menu-driven CLI over structured records. That skeleton is exactly your game's command loop (read a command, update state, print the result), and its record functions map to items and inventory. Pass the finance checks; design your game loop alongside.",
        "se-capstone":
          "Your project: Text-Adventure Game Engine. The checked exercise is the finance tracker's report core — treat it as the worked example for rule logic over a ledger of records. Your capstone deliverable applies the same architecture to the game: world data as records, a rules core (what's allowed, what's over the limit) as pure functions, persistence, and tests. Same skills, your world.",
      },
    },
    {
      id: "se-store-api",
      name: "Storefront REST API",
      pitch:
        "Build the backend of a small online store: products, carts, and orders behind clean, validated, well-tested service functions — the shape of a real API before the HTTP layer goes on. The most portfolio-shaped option if you're aiming at backend internships.",
      difficulty: "Stretch",
      deliverable:
        "A store service core: product catalog, cart and order logic with validation and consistent error results, JSON persistence, and a test suite an HTTP layer could sit on.",
      milestones: [
        { moduleId: "se-m1", text: "Core Python fluency: validation logic and totals are built from these atoms." },
        { moduleId: "se-m2", text: "Mini project — Gradebook Analyzer: catalog-shaped data (records in, aggregates out) — the store's reporting pattern." },
        { moduleId: "se-m3", text: "Mini project — Personal Finance CLI (worked example): record creation and category totals — the same operations as orders and per-product sales." },
        { moduleId: "se-m4", text: "Capstone: the store service core — validation, limits, reports, persistence, and tests." },
      ],
      briefs: {
        "se-gradebook":
          "Your project: Storefront REST API. A gradebook is a tiny catalog: named records, numeric values, rankings. top_student is your 'best seller' query in disguise, and the averages become per-product sales stats. Build these functions like service code — pure, testable, no printing inside.",
        "se-finance-cli":
          "Your project: Storefront REST API. Honestly stated: this lesson's checked exercise is the finance worked example — but look at the shape, not the domain. make_transaction is 'create a record with validated fields'; total_by_category is 'aggregate records by a key'. Those are your create-order and sales-by-product operations. Pass the checks, then mirror the design for products and orders.",
        "se-capstone":
          "Your project: Storefront REST API. The checked exercise (over-budget detection over a ledger) is the worked example for your capstone's rule core: your version flags orders over a spending limit, products under a stock floor, carts over a discount cap — same pure-function rules over records. Your deliverable: the store service core with validation, consistent results, persistence, and tests.",
      },
    },
  ],

  "data-engineering": [
    {
      id: "de-sales",
      name: "Sales Analytics Pipeline",
      pitch:
        "The path's original capstone: take messy raw sales extracts, clean them with a real ETL pipeline, land them in a star-schema warehouse, and serve the reports a business actually asks for. The canonical data-engineering portfolio piece.",
      difficulty: "Standard",
      deliverable:
        "An end-to-end sales pipeline: Python ETL with dedupe and data-quality gates, a dim/fact warehouse in SQL, and the top-customer and revenue-by-city reports.",
      milestones: [
        { moduleId: "de-m1", text: "Mini project — CSV Cleanup Pipeline: your pipeline at 1/10 scale (extract, clean, dedupe, aggregate)." },
        { moduleId: "de-m2", text: "SQL foundations: the query language your warehouse reports are written in." },
        { moduleId: "de-m3", text: "Mini project — A Mini Warehouse: the star schema your capstone scales up and feeds automatically." },
        { moduleId: "de-m4", text: "Capstone: the full sales pipeline — designed, built, quality-gated, and reported on." },
      ],
      briefs: {
        "de-mini-etl":
          "Your project: Sales Analytics Pipeline. This cleanup pipeline is your capstone at 1/10 scale — same stages (extract, clean, dedupe, aggregate), smaller data. The run_pipeline structure you write here is the one the capstone grows into a full sales ETL.",
        "de-mini-warehouse":
          "Your project: Sales Analytics Pipeline. This mini warehouse is your capstone's target schema: dim_customer and fact_sales. In the capstone, a pipeline — not hand-written rows — feeds these tables, and this exact reporting query pattern serves the business.",
        "de-capstone-final":
          "Your project: Sales Analytics Pipeline — the deliverable. This final report query (top customers by spend from your warehouse) is the pipeline's proof: raw extracts in, trustworthy answers out.",
      },
    },
    {
      id: "de-logs",
      name: "Log-Processing Pipeline",
      pitch:
        "Every real system emits logs; almost nobody can read them at scale. Build the pipeline that ingests raw application logs, parses and cleans them, warehouses events by service and severity, and answers the questions on-call engineers actually ask.",
      difficulty: "Guided",
      deliverable:
        "A log pipeline: parser/cleaner for messy log lines, a warehouse of events by service, level, and hour, and reports for error spikes and top failing services.",
      milestones: [
        { moduleId: "de-m1", text: "Mini project — CSV Cleanup Pipeline: parsing, cleaning, and deduping messy rows — log lines are just messier rows." },
        { moduleId: "de-m2", text: "SQL foundations: grouping and filtering — how error spikes get found." },
        { moduleId: "de-m3", text: "Mini project — A Mini Warehouse (worked example schema): your events warehouse uses the same dim/fact split." },
        { moduleId: "de-m4", text: "Capstone: the log pipeline end to end — ingest, warehouse, spike and failure reports." },
      ],
      briefs: {
        "de-mini-etl":
          "Your project: Log-Processing Pipeline. Raw sales rows here; raw log lines in your project — the pipeline stages are identical: parse messy text into records, drop duplicates, reject junk, aggregate. run_pipeline's clean/dedupe/count pattern is your log parser's skeleton.",
        "de-mini-warehouse":
          "Your project: Log-Processing Pipeline. Honestly: this lesson's warehouse uses the sales schema (dim_customer, fact_sales) as the worked example. Your warehouse swaps the dimensions — dim_service, dim_level, fact_events — but the star-schema thinking and the GROUP BY reporting are exactly the same. Learn the pattern here; apply it to events in your capstone.",
        "de-capstone-final":
          "Your project: Log-Processing Pipeline. The checked query is the sales worked example (top customers by spend). Your capstone's version of this report is 'top services by error count' over your events warehouse — same aggregation, same ordering, your data. Pass this check, then write the log version as your deliverable's headline report.",
      },
    },
    {
      id: "de-open-data",
      name: "Public-API Data Warehouse",
      pitch:
        "Pull data from a public API (weather, transit, open government data — your pick), land it in a warehouse on a schedule, and build trend reports over it. Closest to what junior data engineers actually do in their first year.",
      difficulty: "Stretch",
      deliverable:
        "An API-fed warehouse: an extractor for a public API with cleaning and quality gates, dimension/fact tables for the API's entities, and trend reports over time.",
      milestones: [
        { moduleId: "de-m1", text: "Mini project — CSV Cleanup Pipeline: API JSON and messy CSVs need the same cleaning discipline." },
        { moduleId: "de-m2", text: "SQL foundations: the trend and ranking queries your reports are built from." },
        { moduleId: "de-m3", text: "Mini project — A Mini Warehouse (worked example schema): your API entities get the same dim/fact treatment." },
        { moduleId: "de-m4", text: "Capstone: extractor → warehouse → trend reports, end to end." },
      ],
      briefs: {
        "de-mini-etl":
          "Your project: Public-API Data Warehouse. Whether rows arrive as CSV or JSON from an API, the cleaning contract is the same: normalize text, coerce numbers, dedupe on the natural key, count what survived. That's exactly run_pipeline — your extractor's core.",
        "de-mini-warehouse":
          "Your project: Public-API Data Warehouse. This lesson's sales schema is the worked example for star design. Your warehouse dimensions come from your API (stations, cities, days) and your facts are its measurements — the design moves and the reporting queries transfer one-to-one.",
        "de-capstone-final":
          "Your project: Public-API Data Warehouse. The checked query (top customers by spend) is the worked example of a ranked report over a fact table. Your deliverable's headline report is the same shape over your API's facts — top stations by ridership, wettest cities, busiest days. Pass the check; ship the trend version.",
      },
    },
  ],

  cybersecurity: [
    {
      id: "cy-smallbiz",
      name: "Audit a Small-Business Web App",
      pitch:
        "The path's original capstone: a full security audit of a typical small-business web app — the kind with a login page, customer records, and a part-time developer. You'll hunt the classic web vulnerabilities, rank them like a professional, and write the fix list.",
      difficulty: "Standard",
      deliverable:
        "A professional audit report: vulnerability findings classified by class and severity, a prioritized fix order, and remediation guidance for each finding.",
      milestones: [
        { moduleId: "cy-m1", text: "Security foundations: the threat models and crypto basics your audit reasons with." },
        { moduleId: "cy-m2", text: "Web vulnerabilities: SQL injection, XSS, IDOR — the finding classes you'll hunt." },
        { moduleId: "cy-m3", text: "Defense in depth: the fixes and controls your report will recommend." },
        { moduleId: "cy-m4", text: "Mini project (vulnerability hunt) then the capstone audit: findings, priorities, report." },
      ],
      briefs: {
        "cy-audit-practice":
          "Your project: Audit a Small-Business Web App. This vulnerability hunt is your audit warm-up: severity classification is the auditor's core judgment call. Practice ranking these findings the way your capstone report will — exploitability and data sensitivity first, noise last.",
        "cy-capstone":
          "Your project: Audit a Small-Business Web App — the deliverable. audit_priority is the capstone's triage engine: critical classes first, then high, then scheduled work. Your shipped artifact is the full report built around this ordering: findings, evidence, fixes.",
      },
    },
    {
      id: "cy-school",
      name: "Audit a School Portal",
      pitch:
        "Same professional audit, higher stakes: a school portal holding student records and grades. FERPA-sensitive data changes how you rank everything — privacy findings climb the list. A great pick if you want your audit to show judgment, not just checklists.",
      difficulty: "Guided",
      deliverable:
        "An audit report for a student-records portal: findings ranked with privacy impact weighted first, plus a remediation plan a school IT team could act on.",
      milestones: [
        { moduleId: "cy-m1", text: "Security foundations: confidentiality and access control — the portal's whole reason to exist." },
        { moduleId: "cy-m2", text: "Web vulnerabilities: IDOR on student records is the nightmare finding here." },
        { moduleId: "cy-m3", text: "Defense in depth: hashing, sessions, and rate limits — the portal's fix list." },
        { moduleId: "cy-m4", text: "Mini project (vulnerability hunt) then the capstone audit of the portal." },
      ],
      briefs: {
        "cy-audit-practice":
          "Your project: Audit a School Portal. Severity classification is context, not just labels: 'idor financial data' is critical anywhere, but on a portal the same class reads 'idor student records' — minors' data, stricter duty of care. Use this hunt to practice ranking by whose data is exposed.",
        "cy-capstone":
          "Your project: Audit a School Portal — the deliverable. The triage rules in audit_priority are the same classes you'll find in the portal (injection, broken access control, weak password storage). Your report applies them with privacy impact weighted first, and ends in a remediation plan sized for a small school IT team.",
      },
    },
    {
      id: "cy-store",
      name: "Audit an E-Commerce Storefront",
      pitch:
        "Audit a small online store: accounts, carts, and card payments through a processor. Money movement raises the cost of every mistake — session flaws and access-control bugs around orders are where stores get hurt. The most commercially realistic audit of the three.",
      difficulty: "Stretch",
      deliverable:
        "An audit report for a storefront: findings ranked by financial blast radius, with a fix-first list covering checkout, accounts, and order access.",
      milestones: [
        { moduleId: "cy-m1", text: "Security foundations: authentication and session thinking — where store accounts live or die." },
        { moduleId: "cy-m2", text: "Web vulnerabilities: IDOR on orders and injection in search are the store's classic wounds." },
        { moduleId: "cy-m3", text: "Defense in depth: rate limits, cookie flags, password storage — the checkout fix list." },
        { moduleId: "cy-m4", text: "Mini project (vulnerability hunt) then the capstone audit of the storefront." },
      ],
      briefs: {
        "cy-audit-practice":
          "Your project: Audit an E-Commerce Storefront. These findings are a store's greatest hits — an IDOR here reads 'any customer can view any order', stored XSS lands on product pages every visitor sees. Practice the severity calls with money in mind: what gets exploited first, and what does it cost?",
        "cy-capstone":
          "Your project: Audit an E-Commerce Storefront — the deliverable. audit_priority's fix-first classes (injection, IDOR, stored XSS) are precisely a storefront's existential bugs. Your report ranks the store's findings by financial blast radius and gives the owner a fix order they can hand to a developer.",
      },
    },
  ],

  ibm: [
    {
      id: "ibm-bridge",
      name: "Enterprise Data Bridge",
      pitch:
        "The path's original capstone: a bridge that takes batch-style records from a legacy system — stringly-typed, inconsistent, full of edge cases — and loads them as clean, validated data a modern stack can use. This is real enterprise work, the kind IBM hires for.",
      difficulty: "Standard",
      deliverable:
        "A data bridge: record conversion with type coercion and status normalization, rejection handling with a load report (loaded / rejected-closed / rejected-bad-data counts).",
      milestones: [
        { moduleId: "ibm-m1", text: "Foundations, the IBM way: the Python and data discipline the bridge is written in." },
        { moduleId: "ibm-m2", text: "The modern IBM stack: where bridged data lands (Db2, cloud, watsonx)." },
        { moduleId: "ibm-m3", text: "Mini project — Z Data Bridge: the conversion core your capstone hardens." },
        { moduleId: "ibm-m4", text: "Capstone: the full bridge with rejection reporting — plus the interview story it gives you." },
      ],
      briefs: {
        "ibm-mini-project":
          "Your project: Enterprise Data Bridge. This mini bridge is your capstone's core: coerce the stringly-typed batch records into clean types, normalize status, drop the closed ones. The capstone adds the rejection report and the bad-data cases — build this conversion like production code.",
        "ibm-capstone":
          "Your project: Enterprise Data Bridge — the deliverable. run_bridge is the whole pattern: clean what can be cleaned, reject what can't, and account for every record in the report. No silent drops — that's what makes it enterprise-grade.",
      },
    },
    {
      id: "ibm-migration",
      name: "Legacy Migration Auditor",
      pitch:
        "Migrations fail quietly: records dropped, balances mangled, statuses lost. Build the auditor that reconciles a migrated dataset against its source — converting both sides to a canonical form and reporting exactly what didn't survive the move.",
      difficulty: "Guided",
      deliverable:
        "A migration reconciliation tool: canonical conversion of legacy records, comparison against the migrated set, and an audit report (matched / missing / rejected, with reasons).",
      milestones: [
        { moduleId: "ibm-m1", text: "Foundations, the IBM way: exact, defensive data handling — an auditor's mindset." },
        { moduleId: "ibm-m2", text: "The modern IBM stack: the systems migrations move between." },
        { moduleId: "ibm-m3", text: "Mini project — Z Data Bridge (worked example): the canonical conversion your auditor is built on." },
        { moduleId: "ibm-m4", text: "Capstone: reconciliation and the audit report — proof a migration told the truth." },
      ],
      briefs: {
        "ibm-mini-project":
          "Your project: Legacy Migration Auditor. bridge_records is your auditor's first half: before you can compare source and migrated data, both sides must be canonical — ints as ints, statuses normalized, dead records excluded. This conversion is exactly that canonicalizer.",
        "ibm-capstone":
          "Your project: Legacy Migration Auditor. The checked run_bridge (clean + rejection report) is the worked example of your auditor's engine: your deliverable runs this conversion over both the source extract and the migrated data, then reconciles — every source record is loaded, rejected with a reason, or flagged missing. The report is the product.",
      },
    },
    {
      id: "ibm-ai-prep",
      name: "AI-Ready Data Prep Pipeline",
      pitch:
        "watsonx can't fix dirty data. Build the prep pipeline that takes raw enterprise records and produces a clean, validated, model-ready dataset — with a quality report that says exactly what was fixed, dropped, and why. The unglamorous work every AI project depends on.",
      difficulty: "Stretch",
      deliverable:
        "A data-prep pipeline: typed, normalized, validated records ready for AI/analytics use, plus a data-quality report (loaded / rejected by reason).",
      milestones: [
        { moduleId: "ibm-m1", text: "Foundations, the IBM way: the data discipline AI prep stands on." },
        { moduleId: "ibm-m2", text: "The modern IBM stack: Db2 and watsonx — where prepared data gets consumed." },
        { moduleId: "ibm-m3", text: "Mini project — Z Data Bridge (worked example): conversion and filtering, the prep pipeline's core stages." },
        { moduleId: "ibm-m4", text: "Capstone: the prep pipeline with a full quality report." },
      ],
      briefs: {
        "ibm-mini-project":
          "Your project: AI-Ready Data Prep Pipeline. bridge_records is a prep stage in miniature: coerce types, normalize categorical values, exclude unusable records. Every AI pipeline starts with exactly this — models are only as honest as this step.",
        "ibm-capstone":
          "Your project: AI-Ready Data Prep Pipeline. run_bridge's contract — clean records out, every rejection counted by reason — is your quality report's backbone. Your deliverable applies it as a full prep pipeline: the dataset a watsonx project could actually trust, and the report that proves why.",
      },
    },
  ],
};

PROJECT_TRACKS["google"] = [
  {
    id: "google-search",
    name: "Miniature Search System",
    pitch:
      "The path's original capstone: a working miniature of Google's core idea — crawl a document set, build an inverted index, and rank results with weighted signals. Small enough to hold in your head, real enough to explain in an interview.",
    difficulty: "Standard",
    deliverable:
      "A miniature search engine: inverted index over a document set, AND-query matching, and title/body-weighted ranking with deterministic tie-breaking.",
    milestones: [
      { moduleId: "google-m1", text: "Foundations, the Google way: the data structures an index is made of." },
      { moduleId: "google-m2", text: "Mini project — Mini Search Engine: index and ranked retrieval, working end to end." },
      { moduleId: "google-m3", text: "Data & ML at Google: the signals ranking learns from." },
      { moduleId: "google-m4", text: "Capstone: the full search system — index, match, rank — plus the interview story." },
    ],
    briefs: {
      "google-mini-project":
        "Your project: Miniature Search System. This mini engine is your capstone's beating heart: an inverted index plus score-ranked retrieval. The capstone refines the ranking (title weight, all-words matching) — this version proves the architecture.",
      "google-capstone":
        "Your project: Miniature Search System — the deliverable. rank() is the system's core judgment: every query word required, title matches weighted 3×, ties broken deterministically. Ship the index, the ranker, and a demo document set.",
    },
  },
  {
    id: "google-docs",
    name: "Docs Library Finder",
    pitch:
      "Search for mortals: a finder over a library of documents — notes, manuals, PDFs' text — where the title matters more than the body and every word in the query must hit. The capstone search engine, aimed at a tool you'd use weekly.",
    difficulty: "Guided",
    deliverable:
      "A document finder: inverted index over a doc library's titles and bodies, all-words matching, and title-weighted ranking.",
    milestones: [
      { moduleId: "google-m1", text: "Foundations, the Google way: dictionaries and sets — an index's building blocks." },
      { moduleId: "google-m2", text: "Mini project — Mini Search Engine: your finder's retrieval core." },
      { moduleId: "google-m3", text: "Data & ML at Google: which signals make the right doc surface first." },
      { moduleId: "google-m4", text: "Capstone: the finder — index the library, rank by title and body, ship it." },
    ],
    briefs: {
      "google-mini-project":
        "Your project: Docs Library Finder. search() here is your finder's retrieval core — an inverted index (word → docs → frequencies) and score-ordered results. In your library, the 'documents' are manuals and notes; the machinery is identical.",
      "google-capstone":
        "Your project: Docs Library Finder — the deliverable. rank()'s rules are a finder's rules: every query word must match (no near-misses), a title hit is worth three body hits, ties resolve predictably. Apply them to your library and ship the finder.",
    },
  },
  {
    id: "google-logs",
    name: "Log Search Engine",
    pitch:
      "Engineers drown in logs because grep doesn't rank. Build the search layer over a corpus of log documents: index the terms, require all query words, and rank by where they hit. The capstone engine pointed at operations data.",
    difficulty: "Stretch",
    deliverable:
      "A log search engine: inverted index over log documents, all-words queries, and weighted ranking that surfaces the most relevant entries first.",
    milestones: [
      { moduleId: "google-m1", text: "Foundations, the Google way: the structures indexing at scale is built from." },
      { moduleId: "google-m2", text: "Mini project — Mini Search Engine: retrieval over the index, working end to end." },
      { moduleId: "google-m3", text: "Data & ML at Google: ranking signals — frequency, position, recency thinking." },
      { moduleId: "google-m4", text: "Capstone: the log search engine — index, match, rank, explain a result." },
    ],
    briefs: {
      "google-mini-project":
        "Your project: Log Search Engine. This mini engine's index (word → doc → frequency) is exactly how you'd index log documents: terms are error codes, service names, request ids. search()'s ranked retrieval is your engine's core loop.",
      "google-capstone":
        "Your project: Log Search Engine — the deliverable. rank() requires every query word and weights 'title' hits 3× — in log terms, that's the summary line vs. the stack trace body. Ship the engine with a sample log corpus and show it finding the failing entry first.",
    },
  },
];

PROJECT_TRACKS["meta"] = [
  {
    id: "meta-feed",
    name: "Ranked Feed System",
    pitch:
      "The path's original capstone: the ranking core of a social feed — engagement signals in, a scored and integrity-checked ordering out. This is Meta's home turf; building it teaches you how the feed you're scrolling actually decides.",
    difficulty: "Standard",
    deliverable:
      "A feed ranking core: like/comment/share rate scoring, integrity demotion for flagged posts, and a deterministic best-first feed builder.",
    milestones: [
      { moduleId: "meta-m1", text: "Foundations, the Meta way: the JavaScript the feed logic is written in." },
      { moduleId: "meta-m2", text: "Mini project — Feed UI Logic: the like interaction, state handled immutably." },
      { moduleId: "meta-m3", text: "Mini project — Ranking Signals: engagement-rate ranking with integrity demotion." },
      { moduleId: "meta-m4", text: "Capstone: the full ranked feed — scoring, demotion, ordering — plus the interview story." },
    ],
    briefs: {
      "meta-mini-project":
        "Your project: Ranked Feed System. toggleLike is the feed's smallest honest interaction: immutable state updates — return a new post, never mutate. React's whole model depends on this discipline; your feed UI will too.",
      "meta-mini-project-2":
        "Your project: Ranked Feed System. rankPosts is your capstone's ranking in miniature: engagement rate, with flagged content demoted to a tenth. The capstone swaps the single rate for a weighted multi-signal score — the structure stays.",
      "meta-capstone":
        "Your project: Ranked Feed System — the deliverable. buildFeed is the real thing in small: rate-based signals, weighted, with integrity halving flagged posts' scores. Ship it with a sample post set and be ready to defend every weight.",
    },
  },
  {
    id: "meta-groups",
    name: "Groups Discovery Ranking",
    pitch:
      "Feeds rank posts; discovery ranks communities. Build the ranking core for group recommendations — engagement rates per group, integrity demotion for flagged ones, best-first ordering. Same ranking science, a different surface of the same company.",
    difficulty: "Guided",
    deliverable:
      "A group-recommendation ranker: per-group engagement scoring from member activity signals, demotion for flagged groups, and a best-first recommendation list.",
    milestones: [
      { moduleId: "meta-m1", text: "Foundations, the Meta way: closures and immutability — ranking code's hygiene." },
      { moduleId: "meta-m2", text: "Mini project — Feed UI Logic (worked example): state updates for join/leave actions follow the same pattern." },
      { moduleId: "meta-m3", text: "Mini project — Ranking Signals: engagement-rate ranking — your group score's skeleton." },
      { moduleId: "meta-m4", text: "Capstone: the discovery ranker — signals, demotion, ordering." },
    ],
    briefs: {
      "meta-mini-project":
        "Your project: Groups Discovery Ranking. Honestly: toggleLike is the feed's worked example for immutable interaction state. Your surface's version is toggleJoin — same contract (new object out, input untouched), because a UI that mutates state lies about what changed. Master the pattern here.",
      "meta-mini-project-2":
        "Your project: Groups Discovery Ranking. rankPosts' math is your group ranker's skeleton: an engagement rate per item, flagged items demoted hard. Your items are groups (joins, posts, comments per member) — the ranking shape is identical.",
      "meta-capstone":
        "Your project: Groups Discovery Ranking. buildFeed is the worked example: weighted signal rates with integrity demotion. Your deliverable re-aims it — posts become groups, like/comment/share rates become join/discussion/return-visit rates, flagged groups get halved. Same engine, your surface.",
    },
  },
  {
    id: "meta-marketplace",
    name: "Marketplace Listing Ranker",
    pitch:
      "Marketplace search is ranking with money attached: listings scored by engagement rates, scam-flagged listings pushed down, best matches first. Build that ranker — the capstone feed engine wearing a commerce hat.",
    difficulty: "Stretch",
    deliverable:
      "A listing ranker: per-listing engagement scoring (views → saves → messages), integrity demotion for flagged listings, and a best-first results builder.",
    milestones: [
      { moduleId: "meta-m1", text: "Foundations, the Meta way: the JavaScript ranking code is written in." },
      { moduleId: "meta-m2", text: "Mini project — Feed UI Logic (worked example): the save/favorite toggle follows this exact pattern." },
      { moduleId: "meta-m3", text: "Mini project — Ranking Signals: rate-based ranking with demotion — the listing score's skeleton." },
      { moduleId: "meta-m4", text: "Capstone: the listing ranker — scoring, integrity, ordering, and a demo catalog." },
    ],
    briefs: {
      "meta-mini-project":
        "Your project: Marketplace Listing Ranker. toggleLike is the worked example for your surface's key interaction — save/unsave a listing — with the same immutable-update contract. Marketplaces live on saved items; this pattern is how the state stays honest.",
      "meta-mini-project-2":
        "Your project: Marketplace Listing Ranker. rankPosts gives you the ranking skeleton: engagement rate per item, flagged items cut to a tenth. Your items are listings — saves and messages per view are the engagement that matters — but the math's shape is this.",
      "meta-capstone":
        "Your project: Marketplace Listing Ranker — the deliverable. buildFeed's weighted-rate scoring with integrity halving is your ranker's engine; your version scores listings by save/message/contact rates and halves flagged (suspected-scam) listings. Ship it over a sample catalog and explain the weights.",
    },
  },
];

PROJECT_TRACKS["microsoft"] = [
  {
    id: "ms-tasks",
    name: "Cloud Task Service",
    pitch:
      "The path's original capstone: a task service core built the enterprise way — strict validation, consistent error envelopes, health reporting — ready to sit behind an Azure API. Boring on purpose: this is the shape of a million production services.",
    difficulty: "Standard",
    deliverable:
      "A task service core: validated task creation with a consistent {ok / problem} result envelope, priority-ordered open-task queries, and a health endpoint contract.",
    milestones: [
      { moduleId: "ms-m1", text: "Foundations, the Microsoft way: types and strictness — the service's contract discipline." },
      { moduleId: "ms-m2", text: "Mini project — Typed Task API Core: validation and priority queries." },
      { moduleId: "ms-m3", text: "Mini project — Azure-Ready Notes Service Logic: health checks and error envelopes." },
      { moduleId: "ms-m4", text: "Capstone: the task service core, assembled — plus the interview story." },
    ],
    briefs: {
      "ms-mini-project":
        "Your project: Cloud Task Service. validateTask and openTasksByPriority are your service's contract layer: nothing enters the store unvalidated, and queries return a stable, priority-ordered view. The capstone builds creation on top of exactly these rules.",
      "ms-mini-project-2":
        "Your project: Cloud Task Service. health() and problem() are your service's operational surface: a health contract an orchestrator can poll, and one error envelope every failure uses. Azure-ready services are judged on exactly this consistency.",
      "ms-capstone":
        "Your project: Cloud Task Service — the deliverable. createTask ties it together: validate, append, and answer in the {ok, task} / {ok, problem} envelope — never throw, never half-write. Ship the core with its health contract.",
    },
  },
  {
    id: "ms-notes",
    name: "Team Notes Service",
    pitch:
      "A notes service for a small team: notes with titles and priorities, validated on the way in, health-checked like a real Azure workload, with the same consistent error envelope everywhere. The task service's patterns, aimed at knowledge work.",
    difficulty: "Guided",
    deliverable:
      "A notes service core: validated note creation in the {ok / problem} envelope, open-note queries by priority, and a health contract.",
    milestones: [
      { moduleId: "ms-m1", text: "Foundations, the Microsoft way: strict shapes for notes, from lesson one." },
      { moduleId: "ms-m2", text: "Mini project — Typed Task API Core (worked example): validation and ordered queries for your notes." },
      { moduleId: "ms-m3", text: "Mini project — Azure-Ready Notes Service Logic: this one is literally your service's operational layer." },
      { moduleId: "ms-m4", text: "Capstone: the notes service core, assembled on the task-service pattern." },
    ],
    briefs: {
      "ms-mini-project":
        "Your project: Team Notes Service. This lesson's task validation is the worked example for your note validation: a note is a title plus a priority, held to the same strict shape, and your 'open notes by priority' is this lesson's query with different nouns. Learn the contract here.",
      "ms-mini-project-2":
        "Your project: Team Notes Service. This mini project is your service's operational layer almost literally — it was designed as a notes service's health and error-envelope logic. health() and problem() ship in your capstone unchanged in spirit.",
      "ms-capstone":
        "Your project: Team Notes Service. The checked createTask is the worked example of your createNote: same validation discipline, same {ok, result} / {ok, problem} envelope, same never-half-write rule. Your deliverable is the notes core built on this pattern, with its health contract.",
    },
  },
  {
    id: "ms-helpdesk",
    name: "Help-Desk Ticket API",
    pitch:
      "Tickets are tasks with consequences: a help-desk API core where validation keeps bad tickets out, priority ordering decides what gets worked first, and every error speaks the same envelope. The most employable flavor of this path's patterns.",
    difficulty: "Stretch",
    deliverable:
      "A ticket service core: validated ticket creation with the {ok / problem} envelope, open-ticket queues ordered by priority, and a health contract.",
    milestones: [
      { moduleId: "ms-m1", text: "Foundations, the Microsoft way: contracts and strictness — ticket data you can trust." },
      { moduleId: "ms-m2", text: "Mini project — Typed Task API Core (worked example): a ticket is a task with a requester — validation transfers." },
      { moduleId: "ms-m3", text: "Mini project — Azure-Ready Notes Service Logic: health and error envelopes for your API." },
      { moduleId: "ms-m4", text: "Capstone: the ticket service core, assembled and health-checked." },
    ],
    briefs: {
      "ms-mini-project":
        "Your project: Help-Desk Ticket API. validateTask is your validateTicket in work clothes: non-empty title (summary), priority in range, nothing malformed reaching the queue. openTasksByPriority is the agent's work queue, unchanged in shape.",
      "ms-mini-project-2":
        "Your project: Help-Desk Ticket API. health() and problem() are your API's operational contract: monitoring polls the health shape; every client sees errors in one envelope. A help-desk API that fails inconsistently creates more tickets than it closes.",
      "ms-capstone":
        "Your project: Help-Desk Ticket API. The checked createTask is the worked example for createTicket: validate first, append atomically, answer in the envelope. Your deliverable is the ticket core on this pattern — queue ordering, health contract, and all.",
    },
  },
];

PROJECT_TRACKS["spacex"] = [
  {
    id: "sx-mission-ops",
    name: "Mission Operations System",
    pitch:
      "The path's original capstone: the ground-side brain of a mission — parse telemetry frames, check every reading against its limits, and make command decisions the way flight rules demand: telemetry violations first, always.",
    difficulty: "Standard",
    deliverable:
      "A mission operations core: telemetry frame parsing, limit-violation detection, and a command-decision function enforcing flight-rule ordering (telemetry → state legality → accept).",
    milestones: [
      { moduleId: "sx-m1", text: "Flight software foundations: determinism and state machines — the ops system's ground rules." },
      { moduleId: "sx-m2", text: "Mini project — Telemetry Parser: frames in, violations flagged." },
      { moduleId: "sx-m3", text: "Flight physics & algorithms: the limits and guidance math your checks use." },
      { moduleId: "sx-m4", text: "Capstone: the mission operations system — parse, check, decide — plus the interview story." },
    ],
    briefs: {
      "sx-mini-project":
        "Your project: Mission Operations System. parse_frame and violations are your ops system's front door: every reading the vehicle sends gets parsed and limit-checked here before any human or rule sees it. The capstone's decisions are only as good as this layer.",
      "sx-capstone":
        "Your project: Mission Operations System — the deliverable. ops_decision encodes real flight-rule discipline: a telemetry violation rejects any command, state legality comes second, and 'ok' must be earned. Ship the parser, the checks, and this decision core as one system.",
    },
  },
  {
    id: "sx-pass-planner",
    name: "Ground-Station Pass Planner",
    pitch:
      "Satellites are only reachable in short passes over ground stations. Build the planner's core: parse station telemetry frames, flag out-of-limit readings, and decide whether a pass's commands may be sent — the mission-ops pattern aimed at scheduling contact.",
    difficulty: "Guided",
    deliverable:
      "A pass-planning core: station frame parsing, limit checks on station and vehicle readings, and a go/no-go command decision for each pass.",
    milestones: [
      { moduleId: "sx-m1", text: "Flight software foundations: state machines — a pass is a state sequence with no improvisation." },
      { moduleId: "sx-m2", text: "Mini project — Telemetry Parser: the frames your planner reads before every pass." },
      { moduleId: "sx-m3", text: "Flight physics & algorithms: the orbital timing a planner reasons about." },
      { moduleId: "sx-m4", text: "Capstone: the planner's go/no-go core, on the mission-ops pattern." },
    ],
    briefs: {
      "sx-mini-project":
        "Your project: Ground-Station Pass Planner. Before a pass is planned, the station's own frames get parsed and limit-checked — a station with a violating reading doesn't get scheduled. parse_frame and violations are that pre-pass check, verbatim.",
      "sx-capstone":
        "Your project: Ground-Station Pass Planner. The checked ops_decision is the worked example of your go/no-go: readings over limits reject the pass's commands before state is even considered — exactly how a planner must refuse a bad contact. Your deliverable wraps this decision core in pass scheduling.",
    },
  },
  {
    id: "sx-test-monitor",
    name: "Rocket Test-Firing Monitor",
    pitch:
      "Static-fire tests live or die on sensor discipline: frames streaming off the stand, limits on every channel, and abort logic that checks violations before anything else. Build the monitor's core — the mission-ops pattern at the test stand.",
    difficulty: "Stretch",
    deliverable:
      "A test-firing monitor core: sensor frame parsing, per-channel limit violation detection, and an abort/continue decision function with violation-first ordering.",
    milestones: [
      { moduleId: "sx-m1", text: "Flight software foundations: determinism — a monitor that improvises is a hazard." },
      { moduleId: "sx-m2", text: "Mini project — Telemetry Parser: the stand's frames, parsed and limit-checked." },
      { moduleId: "sx-m3", text: "Flight physics & algorithms: sensor fusion and control math behind the limits." },
      { moduleId: "sx-m4", text: "Capstone: the monitor's decision core — violations first, then state, then go." },
    ],
    briefs: {
      "sx-mini-project":
        "Your project: Rocket Test-Firing Monitor. parse_frame and violations are the monitor's senses: chamber pressures and temperatures arrive as frames, and any channel over its limit must surface instantly and sorted. This is your abort system's input layer.",
      "sx-capstone":
        "Your project: Rocket Test-Firing Monitor. ops_decision is the worked example of your abort logic: a telemetry violation rejects everything first — before state, before commands — which is precisely the ordering a test stand demands. Your deliverable is the monitor built around this core.",
    },
  },
];

/** The 3 project tracks for a path (empty for unknown paths). */
export function getProjectTracks(pathId: string): ProjectTrack[] {
  return PROJECT_TRACKS[pathId] ?? [];
}

/** One track by id within a path, or null. */
export function getProjectTrack(pathId: string, projectId: string | null | undefined): ProjectTrack | null {
  if (!projectId) return null;
  return getProjectTracks(pathId).find((t) => t.id === projectId) ?? null;
}
