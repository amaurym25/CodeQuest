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

PROJECT_TRACKS["machine-learning"] = [
  {
    "id": "ml-housing",
    "name": "Housing-Price Predictor",
    "pitch": "Predict house prices and price bands from size, rooms, and location features. You will clean housing records, fit a regression by gradient descent, judge it with MSE and R², then ship a capstone classifier that sorts new listings into price bands with an honest held-out score.",
    "difficulty": "Standard",
    "deliverable": "An end-to-end housing pipeline: records in, price-band predictions out, evaluated with R² for the regression stage and held-out accuracy, precision, and recall for the final band classifier.",
    "milestones": [
      {
        "moduleId": "ml-m1",
        "text": "Housing records as lists of dicts: separate sqft/rooms features from price labels and describe them with mean, median, and variance."
      },
      {
        "moduleId": "ml-m2",
        "text": "Mini-project — a first k-NN price-band classifier, evaluated honestly on a held-out split."
      },
      {
        "moduleId": "ml-m3",
        "text": "Mini-project — the scale-then-classify pipeline, so square footage no longer drowns out room count."
      },
      {
        "moduleId": "ml-m4",
        "text": "Capstone: the full housing system, with cross-validated model selection and an honest final accuracy."
      }
    ],
    "briefs": {
      "ml-mini-classifier": "Your project: Housing-Price Predictor. The checked exercise is the path's worked k-NN accuracy pipeline; on housing data the same code sorts listings into price bands — predict every held-out listing, score against its true band, and compare against the always-predict-the-commonest-band baseline.",
      "ml-mini-pipeline": "Your project: Housing-Price Predictor. The checked exercise is the path's worked scale-then-classify pipeline; for housing it is the fix that stops square footage (thousands) from silencing room count (single digits) in every distance.",
      "ml-capstone": "Your project: Housing-Price Predictor — this is the deliverable. The checked exercise is the capstone's pipeline core (separate, scale on train only, k-NN, accuracy) run on housing-style records; ship it as the complete system with its honest held-out score."
    }
  },
  {
    "id": "ml-spam",
    "name": "Spam & Text Classifier",
    "pitch": "Turn emails into word-count vectors and classify them as spam or ham. You will build the classifier, then learn why accuracy alone is a trap for spam — precision is what keeps real mail out of the bin — and ship a filter judged on the metrics that matter.",
    "difficulty": "Guided",
    "deliverable": "A working spam filter: emails as feature vectors, a trained classifier, and a final report leading with precision and recall on held-out mail, not just accuracy.",
    "milestones": [
      {
        "moduleId": "ml-m1",
        "text": "Emails as vectors of word counts: datasets of dicts, features separated from the spam/ham label."
      },
      {
        "moduleId": "ml-m2",
        "text": "Mini-project — a first k-NN spam classifier with an honest test-set accuracy."
      },
      {
        "moduleId": "ml-m3",
        "text": "Mini-project — the scaled pipeline, plus logistic regression whose sigmoid reads as a spam probability."
      },
      {
        "moduleId": "ml-m4",
        "text": "Capstone: the full spam system, selected by cross-validation and reported with precision and recall."
      }
    ],
    "briefs": {
      "ml-mini-classifier": "Your project: Spam & Text Classifier. The checked exercise is the path's worked k-NN accuracy pipeline; on email data the same code flags held-out messages as spam or ham — and this is where you first check the score against the 'everything is ham' baseline.",
      "ml-mini-pipeline": "Your project: Spam & Text Classifier. The checked exercise is the path's worked scale-then-classify pipeline; for word-count features it stops one loud word ('FREE!!!' x50) from deciding every message by itself.",
      "ml-capstone": "Your project: Spam & Text Classifier — this is the deliverable. The checked exercise is the capstone's pipeline core on message-style records; ship the filter with a final report that leads with precision and recall, because binning one real email costs more than missing one spam."
    }
  },
  {
    "id": "ml-segments",
    "name": "Customer Segmentation & Recommender",
    "pitch": "Group customers by behaviour with k-means — no labels required — then turn the segments into a simple recommendation rule and a classifier that places new customers into a segment. The stretch track: two kinds of ML in one shipped tool.",
    "difficulty": "Stretch",
    "deliverable": "A segmentation tool: k-means customer groups with named profiles, plus a capstone pipeline that assigns new customers to segments with a measured held-out accuracy.",
    "milestones": [
      {
        "moduleId": "ml-m1",
        "text": "Customer records as feature vectors: spending, visits, and recency described with real statistics."
      },
      {
        "moduleId": "ml-m2",
        "text": "Mini-project — a first k-NN segment classifier, honestly evaluated, as the assignment engine."
      },
      {
        "moduleId": "ml-m3",
        "text": "Mini-project — the scaled pipeline, with the module's k-means lesson supplying the segments themselves."
      },
      {
        "moduleId": "ml-m4",
        "text": "Capstone: the full segmentation system — clusters discovered, new customers assigned, accuracy honestly reported."
      }
    ],
    "briefs": {
      "ml-mini-classifier": "Your project: Customer Segmentation & Recommender. The checked exercise is the path's worked k-NN accuracy pipeline; here it is the segment-assignment engine — predict each held-out customer's segment and score it, before the segments themselves arrive in Module 3.",
      "ml-mini-pipeline": "Your project: Customer Segmentation & Recommender. The checked exercise is the path's worked scale-then-classify pipeline; for customers it is what lets visit counts stand next to spend amounts without being shouted down.",
      "ml-capstone": "Your project: Customer Segmentation & Recommender — this is the deliverable. The checked exercise is the capstone's pipeline core on customer-style records; ship it with the k-means segments from Module 3 as the labels it assigns, and its honest held-out accuracy."
    }
  }
];

PROJECT_TRACKS["devops"] = [
  {
    "id": "do-startup-cicd",
    "name": "A Startup's First CI/CD Pipeline",
    "pitch": "A five-person startup ships by copying files to a server over SSH. Build them their first real delivery system: pipelines as code with gates, honest versioning, named artifacts, and a generated pipeline for every repo — the path's original capstone arc, aimed at the moment a team outgrows manual deploys.",
    "difficulty": "Standard",
    "deliverable": "A CI/CD starter system: a pipeline config generator, semver-based release numbering, an artifact naming convention, and the Deployment Toolkit's fleet report as the deploy/no-deploy signal.",
    "milestones": [
      {
        "moduleId": "do-m1",
        "text": "Shell and git fluency: the startup's manual SSH deploys become scripted, branched, and reviewed work."
      },
      {
        "moduleId": "do-m2",
        "text": "Mini project — Pipeline Config Generator: every repo gets the same gated pipeline from three parameters."
      },
      {
        "moduleId": "do-m3",
        "text": "Mini project — Deployment Manifest Builder: the startup's services become generated, lint-clean container deployments."
      },
      {
        "moduleId": "do-m4",
        "text": "Capstone: the Deployment Toolkit — cost the setup, plan changes, and ship only on a healthy fleet verdict."
      }
    ],
    "briefs": {
      "do-pipeline-project": "Your project: A Startup's First CI/CD Pipeline. This generator IS your deliverable's core: name, test command, and build command in — the startup's standard workflow out. Every repo the team starts from now on gets this exact pipeline, gates included.",
      "do-k8s-project": "Your project: A Startup's First CI/CD Pipeline. The manifest builder is your pipeline's deployment stage: once the startup's services are containerized, this generator produces every Deployment with selector and labels wired correctly by construction.",
      "do-capstone": "Your project: A Startup's First CI/CD Pipeline — the deploy gate. deploy_report is the signal the startup's pipeline checks before promoting an artifact: healthy ships, degraded pauses, critical pages. Ship the toolkit as the pipeline's brain."
    }
  },
  {
    "id": "do-microservices",
    "name": "Containerized Microservices Platform",
    "pitch": "A monolith is being split into services, and each one needs the same treatment: a lint-clean Dockerfile, a generated Deployment, a predictable DNS name, and a place in one fleet report. Build the platform layer that makes the tenth service as easy as the first.",
    "difficulty": "Stretch",
    "deliverable": "A microservices platform kit: Dockerfile validation, layer-aware image accounting, a Deployment manifest builder, service DNS addressing, and the fleet-wide deployment report.",
    "milestones": [
      {
        "moduleId": "do-m1",
        "text": "Linux, logs, and git foundations: every service is a process with logs, owned by a team with a branching workflow."
      },
      {
        "moduleId": "do-m2",
        "text": "Mini project — Pipeline Config Generator: one standard pipeline per service, generated — the platform's consistency layer."
      },
      {
        "moduleId": "do-m3",
        "text": "Mini project — Deployment Manifest Builder: this IS the platform's core — services become valid Deployments from three parameters."
      },
      {
        "moduleId": "do-m4",
        "text": "Capstone: the fleet report — one verdict across every microservice the platform runs."
      }
    ],
    "briefs": {
      "do-pipeline-project": "Your project: Containerized Microservices Platform. Honestly framed: this generator is the platform's per-service pipeline factory. Twelve services cannot have twelve hand-written workflows; they get one generator, so a platform upgrade lands everywhere at once.",
      "do-k8s-project": "Your project: Containerized Microservices Platform. This builder is your deliverable's heart: name, image, replicas in — a complete Deployment with matching selector and template labels out. The platform's promise ('every service deploys the same way') is kept by this function.",
      "do-capstone": "Your project: Containerized Microservices Platform — the fleet view. deploy_report's traffic-weighted roll-up is how a platform team answers 'is the system healthy?' across services of wildly different sizes. Ship it as the platform's status core."
    }
  },
  {
    "id": "do-reliability",
    "name": "Reliability & SLO Toolkit",
    "pitch": "A service with users, an on-call rota, and no agreed definition of 'healthy'. Build the reliability toolkit: log parsing, error budgets, severity classification, and a fleet report whose thresholds were agreed before the 3 a.m. page — not negotiated during it.",
    "difficulty": "Guided",
    "deliverable": "An SLO toolkit: a log-line parser, error-budget arithmetic, an incident severity classifier, and the Deployment Toolkit's healthy/degraded/critical fleet report.",
    "milestones": [
      {
        "moduleId": "do-m1",
        "text": "Logs and permissions foundations: parse the lines, read the levels — the raw material of every reliability signal."
      },
      {
        "moduleId": "do-m2",
        "text": "Mini project — Pipeline Config Generator (worked example): the same generate-and-validate discipline, applied to the pipelines your SLO gates will guard."
      },
      {
        "moduleId": "do-m3",
        "text": "Mini project — Deployment Manifest Builder (worked example): reliable services start as valid, lint-clean manifests."
      },
      {
        "moduleId": "do-m4",
        "text": "Capstone: budgets, severities, and the fleet report — the toolkit's decision layer, shipped."
      }
    ],
    "briefs": {
      "do-pipeline-project": "Your project: Reliability & SLO Toolkit. Heads-up, honestly: this lesson's checked exercise is the path's pipeline generator — the worked example of config generation. Your toolkit uses the identical discipline (parameters in, deterministic config out) when it generates alert rules and dashboards as code.",
      "do-k8s-project": "Your project: Reliability & SLO Toolkit. This manifest builder is the worked example for your toolkit's deployment side: an SLO is meaningless if the Deployment itself is malformed. Generate manifests that pass linting by construction, then measure them.",
      "do-capstone": "Your project: Reliability & SLO Toolkit — the deliverable. deploy_report is your toolkit's headline: thresholds calibrated to the error-budget lesson (healthy under 1%, degraded to 5%, critical beyond), computed over traffic-weighted totals. Ship it with the severity classifier as one reliability kit."
    }
  }
];

PROJECT_TRACKS["mobile"] = [
  {
    "id": "mb-habits",
    "name": "Habit Tracker App Core",
    "difficulty": "Standard",
    "pitch": "Build the complete logic core of a habit tracker: daily habits, streak-friendly check-offs, an Add flow, and state that persists on the device and syncs when back online. The path's original capstone framing — the checked exercises speak habit vocabulary throughout.",
    "deliverable": "A habit tracker app core: habit list rendering, check-off reducer, validated add-habit form logic, stack navigation (Home / Detail / Add), JSON persistence, and an offline sync merge.",
    "milestones": [
      {
        "moduleId": "mb-m1",
        "text": "Mobile thinking, components, props, and habit-list rendering — the tracker's visible surface."
      },
      {
        "moduleId": "mb-m2",
        "text": "Mini project — Multi-Screen App Core: habits plus navigation in one state object; the tracker in miniature."
      },
      {
        "moduleId": "mb-m3",
        "text": "Mini project — Data Layer: habits persist to device storage and merge with server copies by updatedAt."
      },
      {
        "moduleId": "mb-m4",
        "text": "Capstone: the complete tracker core — runApp over real habit action sequences, with styled, tested, release-gated logic."
      }
    ],
    "briefs": {
      "mb-mini-app": "This mini-project assembles your app core: one state object holding data plus the navigation stack, one dispatch function for ADD / TOGGLE / NAVIGATE / BACK. For your tracker: habits are the items, TOGGLE is the daily check-off, and NAVIGATE moves between Home, Detail, and Add.",
      "mb-mini-data": "This mini-project builds your data layer: defensive parsing of stored JSON, shaping into view models, and sorted display-ready output from a single load function. For your tracker: the stored JSON is the user's habit history — loadItems' defensive fallback means a corrupted save never costs them the app, only (at worst) a fresh start.",
      "mb-capstone": "The capstone: runApp folds a full action sequence through the app core and appSummary derives the home-screen numbers — the complete logic of your app, tested end to end. For your tracker: items are habits, done is today's check-off, and the summary is the home screen's '3 of 5 habits done' header."
    }
  },
  {
    "id": "mb-events",
    "name": "Local Events App Core",
    "difficulty": "Guided",
    "pitch": "Build the logic core of a local-events discovery app: events fetched from an API-shaped feed, shaped into clean view models, browsable on a Home → Detail stack, and cached on-device for the subway ride home. The shaping and sorting exercises are literally this app's data layer.",
    "deliverable": "An events app core: API response shaping into event view models, date-sorted event lists, detail navigation by event id, offline caching via serialization, and a sync merge for refreshed feeds.",
    "milestones": [
      {
        "moduleId": "mb-m1",
        "text": "Components and list rendering — event rows, badges, and empty states for quiet days."
      },
      {
        "moduleId": "mb-m2",
        "text": "Mini project — Multi-Screen App Core (worked example in habit vocabulary): the same state + stack skeleton your events app navigates with."
      },
      {
        "moduleId": "mb-m3",
        "text": "Mini project — Data Layer: this IS your app's feed loader — parse, shape events (when/where), sort by date."
      },
      {
        "moduleId": "mb-m4",
        "text": "Capstone: the events core assembled — saved events, detail screens, summaries — styled, performant, and tested."
      }
    ],
    "briefs": {
      "mb-mini-app": "This mini-project assembles your app core: one state object holding data plus the navigation stack, one dispatch function for ADD / TOGGLE / NAVIGATE / BACK. Heads-up, honestly: the checked exercise uses habit vocabulary as the worked example. Your events app runs the identical skeleton — items are saved events, NAVIGATE opens EventDetail, TOGGLE becomes save/unsave. Learn the shape here; it transfers one-to-one.",
      "mb-mini-data": "This mini-project builds your data layer: defensive parsing of stored JSON, shaping into view models, and sorted display-ready output from a single load function. For your events app this is the real thing, not an analogy: the raw records ARE API events, and when/where are the fields your event rows display.",
      "mb-capstone": "The capstone: runApp folds a full action sequence through the app core and appSummary derives the home-screen numbers — the complete logic of your app, tested end to end. For your events app: items are saved events, done reads as 'saved/attending', and the summary powers the '3 events saved' home header. Same engine, your data."
    }
  },
  {
    "id": "mb-flashcards",
    "name": "Flashcard Study App Core",
    "difficulty": "Stretch",
    "pitch": "Build the logic core of a flashcard study app: decks of cards, a study flow on a navigation stack, mastered/not-yet tracking, and offline-first persistence so decks survive dead zones and sync later. The most state-discipline-heavy framing of the three.",
    "deliverable": "A flashcard app core: deck/card list rendering with stable keys, a study-session reducer (flip, mark mastered), stack navigation (Decks / Study / Add Card), JSON persistence, and memoized card filtering for search.",
    "milestones": [
      {
        "moduleId": "mb-m1",
        "text": "Components, props, and keyed lists — cards and decks rendered from data."
      },
      {
        "moduleId": "mb-m2",
        "text": "Mini project — Multi-Screen App Core (worked example in habit vocabulary): your Decks → Study → Add Card stack uses the same core."
      },
      {
        "moduleId": "mb-m3",
        "text": "Mini project — Data Layer: decks load from device storage defensively and shape for the study screen."
      },
      {
        "moduleId": "mb-m4",
        "text": "Capstone: the study core — sessions folded through runApp, mastery summarized, performance and release rules applied."
      }
    ],
    "briefs": {
      "mb-mini-app": "This mini-project assembles your app core: one state object holding data plus the navigation stack, one dispatch function for ADD / TOGGLE / NAVIGATE / BACK. Honestly: the checked exercise is written in habit vocabulary as the path's worked example. Map it onto your app: items are cards, TOGGLE is 'mark mastered', and the stack is Decks / Study / Add Card — the state architecture is identical.",
      "mb-mini-data": "This mini-project builds your data layer: defensive parsing of stored JSON, shaping into view models, and sorted display-ready output from a single load function. For your study app: the stored JSON is the learner's decks; shaping produces the card view models the study screen flips through, sorted and ready.",
      "mb-capstone": "The capstone: runApp folds a full action sequence through the app core and appSummary derives the home-screen numbers — the complete logic of your app, tested end to end. For your study app: runApp replays a whole study session (add cards, mark mastered, navigate), and appSummary is the deck header — total cards, mastered count, current screen."
    }
  }
];

PROJECT_TRACKS["amazon"] = [
  {
    "id": "amazon-storefront",
    "name": "Storefront Order Engine",
    "pitch": "The path's original capstone: the tested core of a retail storefront — exact cart totals in cents, atomic inventory reservation, and an order lifecycle that refuses impossible states. If you want the classic Amazon arc — customer order in, trustworthy engine out — this is it.",
    "difficulty": "Standard",
    "deliverable": "A storefront order engine core: catalog-priced cart totals in integer cents, all-or-nothing inventory reservation, an order-status state machine (pending → paid → shipped → delivered, cancellable early), and the confirmation flow that feeds the queue.",
    "milestones": [
      {
        "moduleId": "amazon-m1",
        "text": "Foundations, the Amazon way: hash-map catalogs, Big-O discipline, and the structures the engine is built from."
      },
      {
        "moduleId": "amazon-m2",
        "text": "Mini project — The Order Pipeline: catalog, inventory, and confirmation composed into one atomic flow."
      },
      {
        "moduleId": "amazon-m3",
        "text": "Data & APIs: pricing in exact cents, caching, recommendations, and retries — the engine's customer-facing layer."
      },
      {
        "moduleId": "amazon-m4",
        "text": "Capstone: the Storefront Order Engine — totals, reservation, and the order state machine, tested."
      }
    ],
    "briefs": {
      "amazon-mini-project": "Your project: Storefront Order Engine. This pipeline IS your capstone's core flow at half scale: validate every cart line against catalog and inventory, confirm atomically or reject outright, and produce the deterministic result dict downstream stages consume. The capstone adds reservation semantics and the formal state machine to exactly this code — build it like you mean to keep it.",
      "amazon-capstone": "Your project: Storefront Order Engine — the deliverable. cart_total, reserve_inventory, and advance_order are the engine's tested core: exact cents, all-or-nothing reservation, and a state machine that returns 'invalid' rather than lying. Ship it as the core the API, queue, and table lessons would plug into."
    }
  },
  {
    "id": "amazon-marketplace",
    "name": "Marketplace Seller Platform",
    "pitch": "Amazon is mostly other people's stores: build the engine for a marketplace where third-party sellers list products and buyers order across sellers. Same order-engine core, with the framing — and the trust problems — of a platform that does not own the inventory it sells.",
    "difficulty": "Guided",
    "deliverable": "A marketplace order core: per-seller catalog and inventory views, atomic cross-seller order placement, exact cent totals, and an order lifecycle buyers and sellers can both track.",
    "milestones": [
      {
        "moduleId": "amazon-m1",
        "text": "Foundations, the Amazon way: the hash maps that key catalogs by seller and SKU."
      },
      {
        "moduleId": "amazon-m2",
        "text": "Mini project — The Order Pipeline (worked example): the marketplace's single-seller order flow, before it fans out across sellers."
      },
      {
        "moduleId": "amazon-m3",
        "text": "Data & APIs: pricing, fees-adjacent money math, and the API contracts sellers integrate against."
      },
      {
        "moduleId": "amazon-m4",
        "text": "Capstone: the marketplace order core — totals, reservation, lifecycle — on the storefront pattern."
      }
    ],
    "briefs": {
      "amazon-mini-project": "Your project: Marketplace Seller Platform. Heads-up, honestly: this lesson's checked exercise is the path's original worked example — a single-store order pipeline (catalog, inventory, atomic confirm-or-reject). On a marketplace the same flow runs per seller and the results are combined, so the validation and totals logic you write here is your platform's per-seller engine, unchanged in shape.",
      "amazon-capstone": "Your project: Marketplace Seller Platform. The checked exercise is the storefront capstone's core — treat it as the worked example for your per-seller engine: cart_total becomes a per-seller subtotal, reserve_inventory runs against that seller's stock, and advance_order drives the buyer-visible lifecycle. Your deliverable composes those per-seller results into one marketplace order."
    }
  },
  {
    "id": "amazon-subscriptions",
    "name": "Subscription Box Service",
    "pitch": "Subscribe & Save as an engineering problem: recurring orders generated on a schedule, reserved against inventory before each ship date, priced with standing discounts. Build the engine for a subscription box service — the storefront's core with time as a first-class input.",
    "difficulty": "Stretch",
    "deliverable": "A subscription order core: recurring cart definitions, per-cycle totals with a standing percent discount and coupon rules, atomic pre-shipment reservation, and a lifecycle that handles skip, pause outcomes, and cancellation by state.",
    "milestones": [
      {
        "moduleId": "amazon-m1",
        "text": "Foundations, the Amazon way: the structures a subscription's recurring carts are stored in."
      },
      {
        "moduleId": "amazon-m2",
        "text": "Mini project — The Order Pipeline (worked example): one cycle of a subscription is exactly this pipeline, run on schedule."
      },
      {
        "moduleId": "amazon-m3",
        "text": "Data & APIs: standing discounts and the retry policy that saves a failed renewal charge from becoming a lost subscriber."
      },
      {
        "moduleId": "amazon-m4",
        "text": "Capstone: the subscription engine — cycle totals, reservation, and lifecycle — assembled and tested."
      }
    ],
    "briefs": {
      "amazon-mini-project": "Your project: Subscription Box Service. This lesson's checked exercise is the path's original worked example — a one-shot order pipeline. A subscription cycle is that same pipeline fired by a schedule instead of a click: same catalog validation, same atomic confirm-or-reject, with the result feeding the next cycle's planning. Pass the checks; see the recurring shape.",
      "amazon-capstone": "Your project: Subscription Box Service. The checked exercise is the storefront engine's core, and it is your per-cycle engine without modification: cart_total prices the box, reserve_inventory protects the ship date, advance_order moves each cycle's order through its life. Your deliverable wraps this core in the scheduler that generates cycles — same rules, driven by time."
    }
  }
];

PROJECT_TRACKS["aws"] = [
  {
    "id": "aws-pipeline",
    "name": "Serverless Data Pipeline",
    "pitch": "A small data team receives record batches all day and reports on them by hand every evening. Build them the pipeline this path's capstone describes: a routed ingest API, validation and routing by type, per-type aggregation, S3 archiving with tag-based cost reporting, and an alarm on the rejection rate — the path's original capstone arc, aimed at the team's first automated report.",
    "difficulty": "Standard",
    "deliverable": "A serverless data pipeline: a routed API handler, an event routing and tracking core, a storage backend core with cost-by-tag reporting, and the capstone's validate-aggregate-report pipeline core.",
    "milestones": [
      {
        "moduleId": "aws-m1",
        "text": "Identity and cost foundations: the pipeline's role is scoped by IAM union and policy evaluation, its resources tagged, its spend checked against a budget alert."
      },
      {
        "moduleId": "aws-m2",
        "text": "Mini project — Storage Backend Core: the pipeline's archive tier — tag-selected S3 objects, listed and priced as one report."
      },
      {
        "moduleId": "aws-m3",
        "text": "Mini project — Event-Driven Pipeline Core: records route by type with a status for every item and a dead-letter list that loses nothing."
      },
      {
        "moduleId": "aws-m4",
        "text": "Capstone: the Serverless Data Pipeline — validate, aggregate, and report, behind security groups and an IaC template in dependency order."
      }
    ],
    "briefs": {
      "aws-mini-project": "Your project: Serverless Data Pipeline. This storage report IS your pipeline's archive tier: records land in S3, and this function is how the team lists a project's objects and proves what they cost, class by class.",
      "aws-mini-project-2": "Your project: Serverless Data Pipeline. This routing core IS your pipeline's middle: events route by type, every item carries a status, and unroutable work lands in the dead-letter list instead of vanishing.",
      "aws-capstone": "Your project: Serverless Data Pipeline — the deliverable. run_pipeline is the pipeline's processing core: validation, per-type aggregation, and the complete accounting (valid, rejected, grand total) the team's evening report is generated from."
    }
  },
  {
    "id": "aws-website",
    "name": "Company Website on AWS",
    "pitch": "A small company runs its website on one ageing office server. Move it to AWS properly: static assets in S3, a small API behind Lambda for the contact and orders forms, a DynamoDB table for submissions, the VPC and security groups drawn up honestly, and the whole thing described as an IaC template. The path's exercises, re-aimed at the most common first cloud job there is.",
    "difficulty": "Guided",
    "deliverable": "A website hosting kit: an S3 storage report for the site's assets, a routed Lambda API handler for its forms, a DynamoDB access-pattern pair for submissions, and a template dependency order for the stack.",
    "milestones": [
      {
        "moduleId": "aws-m1",
        "text": "Accounts and guardrails: IAM identities for the site's admins, policies evaluated before they are attached, tags on every resource, a budget alert on the account."
      },
      {
        "moduleId": "aws-m2",
        "text": "Mini project — Storage Backend Core (worked example): the same select-and-price discipline, applied to the bucket that holds the site's assets and backups."
      },
      {
        "moduleId": "aws-m3",
        "text": "Mini project — Event-Driven Pipeline Core (worked example): form submissions become events — routed, tracked, and dead-lettered with the identical accounting."
      },
      {
        "moduleId": "aws-m4",
        "text": "Capstone: the pipeline core as the site's nightly rollup — submissions validated and aggregated by type into the owner's morning numbers."
      }
    ],
    "briefs": {
      "aws-mini-project": "Your project: Company Website on AWS. Honestly framed: this lesson's checked exercise is the path's original storage report — the worked example. Your site's asset bucket is reported with the identical discipline: tag-select the site's objects, list them, price them by storage class.",
      "aws-mini-project-2": "Your project: Company Website on AWS. This routing core is the worked example for your submission flow: a contact-form event and an order event route to different destinations, and a malformed submission is a visible dead letter, not a lost customer.",
      "aws-capstone": "Your project: Company Website on AWS — the nightly rollup. run_pipeline validates the day's submission records and aggregates them by type; ship it as the job that turns the site's DynamoDB exports into the totals the owner reads."
    }
  },
  {
    "id": "aws-events",
    "name": "Realtime Events Platform",
    "pitch": "A product team wants every user action — signups, orders, clicks — flowing into one events platform other teams can build on. Stretch target: queues with visibility timeouts sized for spiky traffic, routing rules that evolve without redeploys, per-item status tracking, alarms on the platform's own error metrics, and aggregation that never loses an event unaccounted.",
    "difficulty": "Stretch",
    "deliverable": "An events platform core: a visibility-timeout queue model, a type-based event router with dead letters, per-item status accounting, an alarm evaluator for platform metrics, and the capstone aggregation core.",
    "milestones": [
      {
        "moduleId": "aws-m1",
        "text": "Platform guardrails: producer and consumer roles separated by IAM policy evaluation, platform resources tagged per team, spend tiered and alerted."
      },
      {
        "moduleId": "aws-m2",
        "text": "Mini project — Storage Backend Core: the platform's cold archive — events age from S3 Standard to Glacier, and this report prices the archive per consuming team."
      },
      {
        "moduleId": "aws-m3",
        "text": "Mini project — Event-Driven Pipeline Core: this IS the platform's heart — routing by type, a status per event, dead letters for the types nobody owns yet."
      },
      {
        "moduleId": "aws-m4",
        "text": "Capstone: the aggregation core at platform scale — every event validated, totalled by type, and accounted for, valid or rejected."
      }
    ],
    "briefs": {
      "aws-mini-project": "Your project: Realtime Events Platform. This storage report runs the platform's archive tier: events are selected by team tag and priced by storage class, so each consuming team sees the true cost of the history it keeps.",
      "aws-mini-project-2": "Your project: Realtime Events Platform. This lesson's checked exercise is your deliverable's core, unchanged: type-based routing, per-item status, dead letters. A platform is this function with real queues attached — the accounting contract is the hard part, and it is this one.",
      "aws-capstone": "Your project: Realtime Events Platform — the aggregation layer. run_pipeline's invariant (valid + rejected = everything) is the platform's founding promise to its consumers: events may be rejected, loudly, but they are never lost silently."
    }
  }
];

PROJECT_TRACKS["azure"] = [
  {
    "id": "azure-pipeline",
    "name": "Serverless Data Pipeline (Azure)",
    "pitch": "The path's original capstone: an event-driven ingestion pipeline on Azure — files land in blob storage, functions validate and transform their records, a queue absorbs the failures, and an aggregated report comes out the other side. The canonical Azure serverless portfolio piece.",
    "difficulty": "Standard",
    "deliverable": "A working pipeline core and design: blob-event routing, a validate → transform → aggregate engine with reject counting, per-file status tracking, and the Bicep-style deployment plan that would ship it.",
    "milestones": [
      {
        "moduleId": "azure-m1",
        "text": "Foundations: hierarchy, RBAC, policy, and cost — the governed subscription your pipeline deploys into."
      },
      {
        "moduleId": "azure-m2",
        "text": "Mini project — Resource Governance Report: the inventory discipline your pipeline's own resources will be reported with."
      },
      {
        "moduleId": "azure-m3",
        "text": "Mini project — Event-Driven File Pipeline Core: your capstone at half scale (events in, routing, status)."
      },
      {
        "moduleId": "azure-m4",
        "text": "Capstone: the full Serverless Data Pipeline — designed against the Well-Architected pillars, then built."
      }
    ],
    "briefs": {
      "azure-mini-project": "Your project: Serverless Data Pipeline (Azure). This governance report covers the estate your pipeline will join: its resource group, tags, and location compliance are exactly what this report checks. Build it like the weekly health check your capstone subscription will actually run.",
      "azure-mini-project-2": "Your project: Serverless Data Pipeline (Azure). This event-routing core IS your capstone's front half: blob events in, files routed by type, every status tracked. The capstone adds record validation and aggregation behind this router — build it like you mean to keep it.",
      "azure-capstone": "Your project: Serverless Data Pipeline (Azure) — the deliverable. run_pipeline is the pipeline's heart: the published validation contract, reject counting, and per-category aggregation. Ship it with the design from the design lesson as its spec."
    }
  },
  {
    "id": "azure-website",
    "name": "Company Website on Azure",
    "pitch": "Put a small company's website on Azure properly: App Service hosting with app settings and a health endpoint, blob storage for media, an NSG-guarded network, and the governance and cost reporting a real client expects. Same Azure skills, aimed at the most common first cloud job there is.",
    "difficulty": "Guided",
    "deliverable": "An App Service website core: settings-driven request handling with health and maintenance behavior, a media-container plan with tier pricing, and a governance report for the site's resource group.",
    "milestones": [
      {
        "moduleId": "azure-m1",
        "text": "Foundations: the subscription, resource group, and policies your client's site lives under — plus the cost math you will quote them."
      },
      {
        "moduleId": "azure-m2",
        "text": "Mini project — Resource Governance Report: your client's monthly estate report in miniature (groups, tags, violations)."
      },
      {
        "moduleId": "azure-m3",
        "text": "Mini project — Event-Driven File Pipeline Core (worked example): the upload pipeline for site media — files routed by type, statuses tracked."
      },
      {
        "moduleId": "azure-m4",
        "text": "Capstone: the pipeline core as your media-ingest engine, behind the App Service site from Module 3."
      }
    ],
    "briefs": {
      "azure-mini-project": "Your project: Company Website on Azure. This governance report is your client's monthly estate report: what exists, what is untagged, what violates policy. The website's resource group is one row of it — learn to produce and read it here.",
      "azure-mini-project-2": "Your project: Company Website on Azure. Honestly: this lesson's checked exercise is the path's event-pipeline worked example. For your site it is the media-upload pipeline — images and documents routed by type, anything unknown quarantined, every upload's status tracked. Same contract, your files.",
      "azure-capstone": "Your project: Company Website on Azure. The checked run_pipeline is the worked example of your media-ingest engine: validate each uploaded record, count the rejects, aggregate the good ones. Your deliverable wraps it in the App Service handler and blob layout from this path."
    }
  },
  {
    "id": "azure-events",
    "name": "Realtime Events Platform",
    "pitch": "Build the core of a realtime events platform on Azure: Service Bus queues with dead-lettering between stages, Cosmos-style partitioned status, Monitor-style alerting, and a pipeline that ingests event files without ever silently losing one. The stretch option — failure semantics are the product.",
    "difficulty": "Stretch",
    "deliverable": "An events-platform core: peek-lock queue simulation with dead-lettering, partitioned status queries with RU accounting, sustained-threshold alerting, and the capstone ingestion engine.",
    "milestones": [
      {
        "moduleId": "azure-m1",
        "text": "Foundations: RBAC and policy as evaluable logic — your platform's multi-tenant guardrails."
      },
      {
        "moduleId": "azure-m2",
        "text": "Mini project — Resource Governance Report: per-tenant inventory and compliance, the platform's operational report."
      },
      {
        "moduleId": "azure-m3",
        "text": "Mini project — Event-Driven File Pipeline Core: literally your platform's ingest front door (events in, routing, status)."
      },
      {
        "moduleId": "azure-m4",
        "text": "Capstone: the ingestion engine — validation contract, reject accounting, aggregated reporting — with the queue and alert cores around it."
      }
    ],
    "briefs": {
      "azure-mini-project": "Your project: Realtime Events Platform. A platform is tenants all the way down: this governance report (groups, tags, violations) is how you prove each tenant's resources stay in their lane. The grouping and policy skills transfer unchanged.",
      "azure-mini-project-2": "Your project: Realtime Events Platform. This pipeline core is your ingest front door almost verbatim: events arrive, files route by type, statuses are tracked for every single one. Your platform's reliability story starts with this completeness contract.",
      "azure-capstone": "Your project: Realtime Events Platform — the deliverable's engine. run_pipeline's contract (validate, count rejects, aggregate the valid) is your event-ingest core; around it your deliverable places the Service Bus dead-letter flow and the Monitor alert evaluation from Module 3."
    }
  }
];

PROJECT_TRACKS["apple"] = [
  {
    "id": "apple-focus",
    "name": "Focus Timer App",
    "difficulty": "Standard",
    "pitch": "The path's original capstone: a focus timer built the Apple way — a clean session state machine, settings that survive relaunches and app updates, and a schedule computed as data. Small on purpose: this is a craft piece, the kind of finished, edge-case-handled core Apple interviewers ask you to walk through.",
    "deliverable": "A Focus Timer core: idle/focus/break/done session machine, JSON-persisted settings with defaults, a computed focus/break schedule, and tests for every transition.",
    "milestones": [
      {
        "moduleId": "apple-m1",
        "text": "Foundations, the Apple way: optionals, value types, collections, and closures — the timer's vocabulary."
      },
      {
        "moduleId": "apple-m2",
        "text": "Mini project — Photo Journal App Core: models, state, and navigation assembled — the timer's skeleton at journal scale."
      },
      {
        "moduleId": "apple-m3",
        "text": "On-device intelligence, privacy, and performance: the timer stores the minimum and computes its schedule once."
      },
      {
        "moduleId": "apple-m4",
        "text": "Capstone: the Focus Timer core — state machine, persisted settings, schedule — designed, then built."
      }
    ],
    "briefs": {
      "apple-mini-project": "Your project: Focus Timer App. This Photo Journal core is your capstone's skeleton: one state object, pure transitions, navigation by id. The timer swaps entries for sessions and EntryDetail for the history screen — the architecture you practice here is the architecture you ship.",
      "apple-capstone": "Your project: Focus Timer App — the deliverable. The checked exercise is the timer's core: the session state machine, settings loaded over defaults, and the computed schedule. Ship it as the complete core an interviewer can be walked through in ten minutes."
    }
  },
  {
    "id": "apple-journal",
    "name": "Photo Journal App",
    "difficulty": "Guided",
    "pitch": "A private, on-device photo journal: entries grouped by day, an observable store the UI subscribes to, navigation built from deep links, and settings persisted Codable-style. The path's mini-project grown into the full deliverable — your data never leaves the phone, which is the point.",
    "deliverable": "A Photo Journal app core: entry models with immutable updates, day-grouped library views, a route stack with deep-link resolution, and JSON persistence with defaults.",
    "milestones": [
      {
        "moduleId": "apple-m1",
        "text": "Foundations, the Apple way: grouping a photo library by day is this project's home screen."
      },
      {
        "moduleId": "apple-m2",
        "text": "Mini project — Photo Journal App Core: this one is literally your project's core — models, store-shaped state, navigation."
      },
      {
        "moduleId": "apple-m3",
        "text": "On-device intelligence, privacy, and performance: scene tagging and minimization are your journal's differentiators."
      },
      {
        "moduleId": "apple-m4",
        "text": "Capstone: the Focus Timer core (worked example machine) — your journal's session and settings logic follows the same pattern."
      }
    ],
    "briefs": {
      "apple-mini-project": "Your project: Photo Journal App. This mini-project IS your project's core: createEntry, addEntry, openEntry, entriesForDay are your journal's real functions, not a warm-up. The capstone grows persistence and polish on exactly this state shape.",
      "apple-capstone": "Your project: Photo Journal App. Honestly: the checked exercise is the path's Focus Timer worked example — a session state machine with persisted settings and a computed schedule. Your journal applies the identical pattern: entries as the machine's data, settings loaded over defaults, the day-grouped library computed (derived) rather than stored. Pass the timer checks; ship the journal on the same architecture."
    }
  },
  {
    "id": "apple-fitness",
    "name": "Activity Rings Tracker",
    "difficulty": "Stretch",
    "pitch": "Close your rings: an activity tracker core that groups Health-style samples by day, keeps only the fields it needs, caches with an LRU, and turns daily totals into ring progress. The most data-heavy flavor of the path — and the closest to what Health and Fitness teams actually build.",
    "deliverable": "An activity tracker core: day-grouped sample aggregation, allowlist-minimized records, ring-progress computation, persisted goals with defaults, and an LRU-cached summary layer.",
    "milestones": [
      {
        "moduleId": "apple-m1",
        "text": "Foundations, the Apple way: collections grouping turns raw samples into per-day totals."
      },
      {
        "moduleId": "apple-m2",
        "text": "Mini project — Photo Journal App Core (worked example): one state object and pure transitions — your tracker's shape too."
      },
      {
        "moduleId": "apple-m3",
        "text": "On-device intelligence, privacy, and performance: health data is where minimization and k-anonymity stop being academic."
      },
      {
        "moduleId": "apple-m4",
        "text": "Capstone: the Focus Timer core (worked example machine) plus the LRU lesson — your tracker's session and caching layers."
      }
    ],
    "briefs": {
      "apple-mini-project": "Your project: Activity Rings Tracker. Honestly: this lesson's checked exercise is the Photo Journal worked example — one state object, immutable transitions, filter-by-day. Your tracker is the same shape with different nouns: entries become activity samples, entriesForDay becomes samplesForDay, and ring progress is derived from the filtered totals. Learn the pattern here; re-aim it in the capstone.",
      "apple-capstone": "Your project: Activity Rings Tracker. The checked exercise is the Focus Timer worked example: a phase state machine, settings over defaults, a computed schedule. Your deliverable re-aims each piece — a workout session is a phase machine, goals are settings loaded over defaults, and a week's ring schedule is computed data in exactly planSchedule's shape. Same engineering, your surface."
    }
  }
];

PROJECT_TRACKS["netflix"] = [
  {
    "id": "netflix-streaming",
    "name": "Mini Streaming Service Backend",
    "pitch": "The path's original capstone: a small streaming backend with rating-ranked catalog search, playback session creation, and recommendations — designed the Netflix way, with caching, a circuit breaker, and per-device telemetry named in its design doc. If you want the classic streaming arc — catalog in, sessions flowing, members watching — this is it.",
    "difficulty": "Standard",
    "deliverable": "A mini streaming backend core: catalog search ranked by rating, deterministic playback sessions in a shared store, top-rated-unwatched recommendations, plus a design doc covering cache-aside, breaker fallback, and telemetry.",
    "milestones": [
      {
        "moduleId": "netflix-m1",
        "text": "Foundations, the Netflix way: scale math, viewing history, the catalog API, and the cache your search endpoint will sit behind."
      },
      {
        "moduleId": "netflix-m2",
        "text": "Mini project — Taste Profile Builder: genre affinities from view events, your backend's first personalization artifact."
      },
      {
        "moduleId": "netflix-m3",
        "text": "Personalization & resilience: the recommender, the A/B discipline, and the circuit breaker your design wraps around recommendations."
      },
      {
        "moduleId": "netflix-m4",
        "text": "Capstone design, then the capstone build: search, sessions, and recommendations shipped as one backend core."
      }
    ],
    "briefs": {
      "netflix-mini-project": "Your project: Mini Streaming Service Backend. This taste profile is your backend's first personalization artifact: genre shares computed from view events are the fallback signal your capstone design names for when similarity data is thin. Build it like a service function — pure, deterministic, honest about the no-data case.",
      "netflix-capstone": "Your project: Mini Streaming Service Backend — the deliverable. search_titles, start_session, and recommend_for are the backend's core: ranked search, session creation, and the fallback recommender, exactly as your design doc specified. Ship it with the design doc as its README."
    }
  },
  {
    "id": "netflix-recs",
    "name": "Recommendation Lab",
    "pitch": "Go deep on the personalization half of Netflix: interaction records, item-item cosine similarity, taste profiles, and A/B verdicts, assembled into a small recommendation service you can evaluate honestly. The capstone backend, aimed at the 'because you watched' row.",
    "difficulty": "Guided",
    "deliverable": "A recommendation service core: interaction records from view events, an item-item cosine recommender, a genre taste-profile fallback, and an A/B verdict function for judging ranking changes.",
    "milestones": [
      {
        "moduleId": "netflix-m1",
        "text": "Foundations, the Netflix way: viewing history and scale math — the raw material and the sizing of a recommendation service."
      },
      {
        "moduleId": "netflix-m2",
        "text": "Mini project — Taste Profile Builder: your lab's fallback ranker, built from interaction-style aggregation."
      },
      {
        "moduleId": "netflix-m3",
        "text": "The recommender itself (item-item cosine), plus the A/B z-test that decides whether a ranking change ships."
      },
      {
        "moduleId": "netflix-m4",
        "text": "Capstone: the backend core — its recommend_for is your lab's honest fallback when similarity data is absent."
      }
    ],
    "briefs": {
      "netflix-mini-project": "Your project: Recommendation Lab. This taste profile IS one of your lab's two rankers: genre shares from view events, used whenever a member is too new for similarity-based picks. The aggregation discipline here — sum first, normalize, rank deterministically — is the same one your interaction records use.",
      "netflix-capstone": "Your project: Recommendation Lab. The checked exercise is the streaming backend's core (the path's original worked example): search, sessions, and a top-rated-unwatched recommend_for. That recommend_for is your lab's fallback ranker verbatim — pass the checks, then pair it with the cosine recommender from Module 3 as your deliverable's two-tier design."
    }
  },
  {
    "id": "netflix-live",
    "name": "Live Events Platform",
    "pitch": "Netflix does live now — sports, specials, premieres — and live breaks every assumption VOD makes: no fill windows, no second chances, millions pressing play in the same second. Build the capstone backend's patterns re-aimed at a live events platform: spiky scale math, ruthless ABR, and telemetry that pages in seconds.",
    "difficulty": "Stretch",
    "deliverable": "A live-events backend design and core: catalog/session/recommendation functions re-framed for live titles, with a design doc covering thundering-herd session creation, low-buffer ABR policy, and per-device live telemetry.",
    "milestones": [
      {
        "moduleId": "netflix-m1",
        "text": "Foundations, the Netflix way: scale math matters most here — a live premiere is all peak, no average."
      },
      {
        "moduleId": "netflix-m2",
        "text": "Mini project — Taste Profile Builder: pre-event interest profiles that seed the live home page before the stream starts."
      },
      {
        "moduleId": "netflix-m3",
        "text": "Resilience under simultaneity: circuit breakers and per-device error rates are a live platform's survival kit."
      },
      {
        "moduleId": "netflix-m4",
        "text": "Capstone design and build: the backend core, re-framed — sessions become event joins, search becomes the live catalog."
      }
    ],
    "briefs": {
      "netflix-mini-project": "Your project: Live Events Platform. A taste profile built before an event airs is how a live home page personalizes for members who all arrive at once: genre affinities from past viewing decide whose row leads with the fight and whose leads with the comedy special. Same checked math, your framing.",
      "netflix-capstone": "Your project: Live Events Platform. The checked exercise is the streaming backend's core — treat it as the worked example: start_session is your event-join write (deterministic ids make the herd testable), search_titles is the live catalog, recommend_for fills the pre-show row. Your deliverable wraps this core in the live design doc from the previous lesson."
    }
  }
];

PROJECT_TRACKS["nvidia"] = [
  {
    "id": "nvidia-simulator",
    "name": "Tiny GPU Simulator",
    "pitch": "The path's original capstone: a launch simulator that takes a kernel spec — operation, data, block size — and reproduces the CUDA execution model faithfully in plain code: global-index math, the bounds guard, and honest launch statistics. Small enough to hold in your head, exact enough to defend in an NVIDIA interview.",
    "difficulty": "Standard",
    "deliverable": "A Tiny GPU Simulator: simulated launches for map kernels (double, square, negate) returning outputs plus a statistics dict — threads launched, blocks, and global-memory reads — with the stencil and reduction patterns from the path as its kernel library.",
    "milestones": [
      {
        "moduleId": "nvidia-m1",
        "text": "Foundations, the NVIDIA way: data-parallel maps and work/span — the operations your simulator's kernels perform and the analysis that judges them."
      },
      {
        "moduleId": "nvidia-m2",
        "text": "Mini project — Image Filter Kernels: a stencil simulation working end to end; your simulator's launch loop generalises this exact code."
      },
      {
        "moduleId": "nvidia-m3",
        "text": "AI inference & graphics pipelines: what real launches are for — batching, quantization, transforms, streams, and roofline numbers your simulator's statistics imitate."
      },
      {
        "moduleId": "nvidia-m4",
        "text": "Capstone design, then the build: the Tiny GPU Simulator — spec in, outputs and launch statistics out."
      }
    ],
    "briefs": {
      "nvidia-mini-project": "Your project: Tiny GPU Simulator. This blur is your simulator's stencil mode in miniature — one simulated thread per pixel, a fixed neighbourhood, a stated border rule. The capstone's launch loop is this code with the operation swapped out.",
      "nvidia-capstone": "Your project: Tiny GPU Simulator — the deliverable. simulate_launch is the whole path in one function: map kernels from Module 1, index math and guards from Module 2, launch accounting throughout. Ship it with its statistics dict exactly as designed."
    }
  },
  {
    "id": "nvidia-inference",
    "name": "AI Inference Server Simulator",
    "pitch": "Aim the same simulator at production AI: a serving simulator that plans batches under a latency budget, stores its model quantized to INT8, and schedules kernels across streams. The capstone launch engine, wearing an inference server's clothes — Triton's problems at toy scale, honestly simulated.",
    "difficulty": "Guided",
    "deliverable": "An inference-server simulator: a batching planner under a latency budget, FP32/FP16/INT8 model-size accounting with measured quantization error, stream scheduling for queued kernels, and the Tiny GPU Simulator as its execution core.",
    "milestones": [
      {
        "moduleId": "nvidia-m1",
        "text": "Foundations, the NVIDIA way: throughput thinking — the reason inference servers batch at all."
      },
      {
        "moduleId": "nvidia-m2",
        "text": "Mini project — Image Filter Kernels (worked example): a per-element kernel pipeline, the shape of a preprocessing stage in front of a model."
      },
      {
        "moduleId": "nvidia-m3",
        "text": "AI inference & graphics pipelines: this track's home module — batching, quantization, streams, and roofline profiling are your server's four subsystems."
      },
      {
        "moduleId": "nvidia-m4",
        "text": "Capstone: the launch simulator as your server's execution core, plus the pipeline patterns that feed it."
      }
    ],
    "briefs": {
      "nvidia-mini-project": "Your project: AI Inference Server Simulator. Honestly: this lesson's checked exercise is the path's image-filter worked example. In your server it plays the role of the preprocessing kernel — per-element work, one thread per item, run before the model ever sees the data. Pass the filter checks; note the pipeline shape for your design.",
      "nvidia-capstone": "Your project: AI Inference Server Simulator. The checked simulate_launch is the worked example of your server's execution core: a spec in, outputs and auditable statistics out. Your deliverable wraps it with the batching planner, the quantized-size math, and the stream scheduler from Module 3."
    }
  },
  {
    "id": "nvidia-imaging",
    "name": "Image Processing Pipeline",
    "pitch": "Point the path at pixels: an image pipeline built from stencil kernels — blur first, then transforms into viewport space, double-buffered stage by stage. The most visual flavor of the path, and the closest to the graphics work NVIDIA was founded on.",
    "difficulty": "Stretch",
    "deliverable": "An image processing pipeline: a 3x3 blur and stencil stage, a vertex-transform stage mapping images into viewport coordinates, a double-buffered producer-consumer flow between stages, and the Tiny GPU Simulator as its kernel-launch core.",
    "milestones": [
      {
        "moduleId": "nvidia-m1",
        "text": "Foundations, the NVIDIA way: data-parallel maps — one thread per pixel is this path's founding idea."
      },
      {
        "moduleId": "nvidia-m2",
        "text": "Mini project — Image Filter Kernels: your pipeline's first real stage, a working 3x3 blur."
      },
      {
        "moduleId": "nvidia-m3",
        "text": "AI inference & graphics pipelines: the transform stage — matrices, NDC, and the viewport mapping your pipeline renders through."
      },
      {
        "moduleId": "nvidia-m4",
        "text": "Capstone: the launch simulator as your pipeline's kernel engine, with double buffering moving images between stages."
      }
    ],
    "briefs": {
      "nvidia-mini-project": "Your project: Image Processing Pipeline. This blur is literally your pipeline's first stage — not a worked example but the deliverable's front end. The capstone generalises its launch loop; keep this function's border rule as your pipeline's documented convention.",
      "nvidia-capstone": "Your project: Image Processing Pipeline. The checked simulate_launch is the worked example of your pipeline's kernel engine — the same spec-in, statistics-out launch your blur and transform stages run on. Your deliverable chains the stages: filter, transform, double-buffered flow, all launched through this core."
    }
  }
];

PROJECT_TRACKS["java"] = [
  {
    "id": "java-task-manager",
    "name": "Personal Task Manager",
    "difficulty": "Guided",
    "pitch": "The course's own capstone, taken seriously: a console task manager that adds, completes, saves, and reloads your tasks. If you want the classic Java arc — types, collections, objects, persistence — with a tool you will actually use, this is it.",
    "deliverable": "A complete console task manager: Task and TaskManager classes, add/complete/list operations, pending counts, and file save/load that survives restarts.",
    "milestones": [
      {
        "moduleId": "java-m1",
        "text": "Java foundations: the program skeleton, typed values, decisions, and loops the manager is built from."
      },
      {
        "moduleId": "java-m2",
        "text": "Mini-project — Grade & Word Analyzer: collections and aggregation, the same pattern as counting pending tasks."
      },
      {
        "moduleId": "java-m3",
        "text": "Mini-project — Library System: an item class plus a manager class, the task manager's architecture in miniature."
      },
      {
        "moduleId": "java-m4",
        "text": "Capstone: exceptions, file persistence, and streams — the task manager, shipped and reloadable."
      }
    ],
    "briefs": {
      "java-grade-analyzer": "Your project: Personal Task Manager. This analyzer is the manager's reporting brain in miniature — structured data in, aggregated counts out. The frequency-map and filtering logic here becomes pending-task counts and summaries later.",
      "java-library-system": "Your project: Personal Task Manager. The library's Book-plus-Library design maps directly onto Task-plus-TaskManager: an item with a state rule, and a manager that owns the list. Build it like the draft it is.",
      "java-capstone": "Your project: Personal Task Manager — this is the deliverable. The checked exercise is the complete application core: classes, collections, serialization, and file round-trip. Extend it in the Code Lab with a Scanner menu loop to make it truly yours."
    }
  },
  {
    "id": "java-library",
    "name": "Library & Inventory System",
    "difficulty": "Standard",
    "pitch": "Model a real collection — books, tools, stock — with objects that enforce their own rules: nothing borrowed twice, nothing sold below zero. Same Java skills, aimed at the systems businesses run on.",
    "deliverable": "A console library/inventory system: item classes with state rules, a manager with search and availability reports, and file persistence for the catalog.",
    "milestones": [
      {
        "moduleId": "java-m1",
        "text": "Java foundations: values, decisions, and loops for catalog data and availability checks."
      },
      {
        "moduleId": "java-m2",
        "text": "Mini-project — Grade & Word Analyzer (worked example): aggregation over collections, the shape of inventory reports."
      },
      {
        "moduleId": "java-m3",
        "text": "Mini-project — Library System: your project's core — items with borrow rules and a manager that searches them."
      },
      {
        "moduleId": "java-m4",
        "text": "Capstone (worked example: task manager): apply its serialization and file persistence to your catalog."
      }
    ],
    "briefs": {
      "java-grade-analyzer": "Your project: Library & Inventory System. The checked exercise is the worked example — grade and word aggregation. Map the same skills onto stock counts, category totals, and low-inventory reports for your catalog.",
      "java-library-system": "Your project: Library & Inventory System. This IS your core: Book's borrow rule and Library's search are exactly your item and manager classes. Extend toward members, due dates, or stock levels as your design demands.",
      "java-capstone": "Your project: Library & Inventory System. The checked exercise is the worked example — a task manager with file round-trip. Port its toLine/fromLine serialization and save/load onto your catalog so inventory survives restarts."
    }
  },
  {
    "id": "java-bank",
    "name": "Bank Account System",
    "difficulty": "Stretch",
    "pitch": "Accounts, deposits, withdrawals, and rules that must never break: no negative balances, no silent failures. A stretch build that leans hard on encapsulation, exceptions, and persistence — the Java that financial software is written in.",
    "deliverable": "A console banking system: encapsulated accounts with validated transactions, exception-driven error handling, account lookup by id, and file persistence of balances.",
    "milestones": [
      {
        "moduleId": "java-m1",
        "text": "Java foundations: typed money values, decisions for transaction rules, and loops over accounts."
      },
      {
        "moduleId": "java-m2",
        "text": "Mini-project — Grade & Word Analyzer (worked example): aggregation patterns for balance summaries and transaction tallies."
      },
      {
        "moduleId": "java-m3",
        "text": "Mini-project — Library System (worked example): manager-plus-item architecture, mapped to Bank-plus-Account."
      },
      {
        "moduleId": "java-m4",
        "text": "Capstone (worked example: task manager): exceptions and file persistence applied to accounts that must reload exactly."
      }
    ],
    "briefs": {
      "java-grade-analyzer": "Your project: Bank Account System. The checked exercise is the worked example — aggregation over grades and words. The same patterns produce total deposits, average balances, and per-account transaction counts.",
      "java-library-system": "Your project: Bank Account System. The checked exercise is the worked example — a library with borrow rules. Map it directly: Account replaces Book (withdraw replaces borrow, with a balance rule), Bank replaces Library.",
      "java-capstone": "Your project: Bank Account System. The checked exercise is the worked example — a task manager with serialization and file round-trip. Apply the identical design to accounts: one line per account, reload into a fresh bank, balances intact."
    }
  }
];

PROJECT_TRACKS["python"] = [
  {
    "id": "py-budget",
    "name": "Personal Budget Reporter",
    "pitch": "The course's home track: turn raw transaction exports into a trustworthy monthly report. If you want the classic arc — parse messy data, aggregate it exactly, format it cleanly — this is it, and the checked exercises are your deliverable taking shape.",
    "difficulty": "Guided",
    "deliverable": "A complete budget reporter: CSV transaction parsing, income/expense totals, per-category breakdowns, top-category and largest-expense highlights, and a formatted report, all in exact integer cents.",
    "milestones": [
      {
        "moduleId": "py-m1",
        "text": "Foundations: input/output, types, f-string money formatting, branching, and loops — the reporter's atoms."
      },
      {
        "moduleId": "py-m2",
        "text": "Mini-project — Text Analyzer: normalize, count, aggregate, report. The same pipeline shape your budget report uses."
      },
      {
        "moduleId": "py-m3",
        "text": "Mini-project — Expense Tracker Core: categorized totals behind a class, ready to sit under the reporter."
      },
      {
        "moduleId": "py-m4",
        "text": "Capstone: the full report engine — CSV in, exact totals, formatted dollars out."
      }
    ],
    "briefs": {
      "py-text-analyzer": "Your project: Personal Budget Reporter. This analyzer is the reporter in miniature — messy text normalized, counted with a dict, and returned as a fixed-shape report. The tie-breaking and empty-input discipline you practice here is exactly what keeps a money report trustworthy.",
      "py-expense-tracker": "Your project: Personal Budget Reporter. This tracker is the reporter's expense half as a standalone class: chained adds, per-category totals, a defensive summary copy. The capstone wraps it with income, CSV input, and formatting.",
      "py-capstone-report": "Your project: Personal Budget Reporter — this checked exercise is the deliverable's core engine. Ship it as a complete tool by feeding it a real exported CSV and adding monthly buckets with datetime."
    }
  },
  {
    "id": "py-study-log",
    "name": "Study & Habit Log Analyzer",
    "pitch": "Point the same toolkit at your own learning: log study sessions and habits as CSV, then analyze streaks, totals per subject, and your most consistent days. Same language, personal data — the motivation to finish is built in.",
    "difficulty": "Standard",
    "deliverable": "A study-log analyzer: CSV session parsing, per-subject totals, longest-streak and most-frequent-subject detection, and a formatted weekly summary.",
    "milestones": [
      {
        "moduleId": "py-m1",
        "text": "Foundations: reading input, formatting minutes as hours, branching on goals, looping over sessions."
      },
      {
        "moduleId": "py-m2",
        "text": "Mini-project — Text Analyzer: counting and most-common logic that becomes most-studied-subject detection."
      },
      {
        "moduleId": "py-m3",
        "text": "Mini-project — Expense Tracker Core (worked example): the categorized-totals class your session log mirrors."
      },
      {
        "moduleId": "py-m4",
        "text": "Capstone: the report engine pattern, re-aimed at subjects and minutes instead of categories and cents."
      }
    ],
    "briefs": {
      "py-text-analyzer": "Your project: Study & Habit Log Analyzer. Word counting here is subject counting there: normalize labels, count with a dict, report totals and the most common entry. Build the analyzer cleanly and your log tool reuses its skeleton.",
      "py-expense-tracker": "Your project: Study & Habit Log Analyzer. Honestly, this lesson's checked exercise is the finance worked example — but a tracker of category totals is exactly a tracker of subject minutes. Pass the checks, then rename the domain in your own version.",
      "py-capstone-report": "Your project: Study & Habit Log Analyzer. The checked capstone is the finance report engine; its parse → aggregate → format pipeline is your analyzer's architecture with subjects in place of categories. Extend it with datetime streaks from the standard-library lesson."
    }
  },
  {
    "id": "py-shop-sales",
    "name": "Small-Shop Sales Engine",
    "pitch": "Run the numbers for a small shop or side hustle: ingest sales rows, separate revenue from costs, rank product categories, and flag the biggest single sale. The stretch is in the extensions — budgets, monthly buckets, JSON persistence — that the core engine invites.",
    "difficulty": "Stretch",
    "deliverable": "A sales engine: CSV sales/cost parsing, revenue and margin totals, per-category rankings, largest-sale detection, and a formatted summary, extensible to monthly reports.",
    "milestones": [
      {
        "moduleId": "py-m1",
        "text": "Foundations: exact cent arithmetic and f-string formatting for prices, margins, and totals."
      },
      {
        "moduleId": "py-m2",
        "text": "Mini-project — Text Analyzer: aggregation discipline for messy product names and category labels."
      },
      {
        "moduleId": "py-m3",
        "text": "Mini-project — Expense Tracker Core: the categorized ledger your cost side needs, behind a clean class."
      },
      {
        "moduleId": "py-m4",
        "text": "Capstone: revenue-versus-cost report engine, then stretch it with sorting keys, Counter rankings, and JSON export."
      }
    ],
    "briefs": {
      "py-text-analyzer": "Your project: Small-Shop Sales Engine. Normalizing messy text here is normalizing messy product names there — 'Mug', 'mug ', and 'MUG!' must count as one product before any ranking means anything.",
      "py-expense-tracker": "Your project: Small-Shop Sales Engine. This tracker is your cost ledger: chained adds per category, totals, top category. The capstone adds the revenue side and the report format.",
      "py-capstone-report": "Your project: Small-Shop Sales Engine — the checked exercise is the engine core with income as revenue and expenses as costs. Stretch it: monthly buckets via datetime, category rankings via Counter, and a JSON export for your records."
    }
  }
];

PROJECT_TRACKS["javascript"] = [
  {
    "id": "js-task-manager",
    "name": "Personal Task Manager",
    "pitch": "The path's original capstone: a task manager engine with immutable state, sequential ids, filtered views, and stats. If you want the classic JavaScript arc — data in, pure transitions, derived views, tested logic — this is it.",
    "difficulty": "Guided",
    "deliverable": "A complete task manager core: add/complete/remove operations, open/done filters, priority stats, JSON persistence, and a UI or CLI of your choice on top.",
    "milestones": [
      {
        "moduleId": "js-m1",
        "text": "Core fluency: variables, types, decisions, and loops — the atoms the task engine is built from."
      },
      {
        "moduleId": "js-m2",
        "text": "Mini-project — Shopping Cart Engine: the task manager's architecture in miniature (state object, pure updates, derived summary)."
      },
      {
        "moduleId": "js-m3",
        "text": "Mini-project — Quiz Game Engine: guarded transitions and derived results, plus the JSON and async patterns for saving and loading tasks."
      },
      {
        "moduleId": "js-m4",
        "text": "Capstone: the task manager engine itself, with transforms, stats, and tests — shipped."
      }
    ],
    "briefs": {
      "js-mini-cart": "Your project: Personal Task Manager. This cart is your engine in miniature — a state object, immutable add/remove, and a derived summary. The merge-by-name and totals logic maps directly onto adding tasks and counting them by status.",
      "js-mini-quiz": "Your project: Personal Task Manager. The quiz engine's guarded transitions (answering after finish is a no-op) are the same discipline your complete/remove operations need for unknown ids, and its derived result is your stats view in embryo.",
      "js-capstone": "Your project: Personal Task Manager — this is the deliverable. The checked exercise is the engine core; ship it as a complete app by adding JSON persistence and a DOM, React, or Node CLI front end."
    }
  },
  {
    "id": "js-habit-tracker",
    "name": "Habit Tracker App",
    "pitch": "Build the engine behind a habit tracker: daily check-ins, streaks, and weekly summaries, all as pure state transitions. Same course, framed around consistency — the data model is tasks with a calendar attached.",
    "difficulty": "Standard",
    "deliverable": "A habit tracker core: habit definitions, per-day check-ins, current/longest streak calculation, weekly completion stats, and JSON persistence, ready for any UI.",
    "milestones": [
      {
        "moduleId": "js-m1",
        "text": "Core fluency: types, conditionals for streak rules, and loops over days of history."
      },
      {
        "moduleId": "js-m2",
        "text": "Mini-project — Shopping Cart Engine: the checked worked example; map its immutable updates onto adding habits and recording check-ins."
      },
      {
        "moduleId": "js-m3",
        "text": "Mini-project — Quiz Game Engine: guarded state transitions, plus JSON shaping for importing/exporting habit history."
      },
      {
        "moduleId": "js-m4",
        "text": "Capstone: adapt the task engine into habits with streaks and weekly stats, covered by your own tests."
      }
    ],
    "briefs": {
      "js-mini-cart": "Your project: Habit Tracker App. The checked exercise is the path's worked example — a shopping cart. Read it as your tracker in miniature: items become habits, quantity merges become repeated check-ins, and the summary becomes your weekly totals.",
      "js-mini-quiz": "Your project: Habit Tracker App. The quiz engine's step-by-step state advancement is a day-by-day check-in flow; its percent-and-passed result is the shape of a weekly completion report.",
      "js-capstone": "Your project: Habit Tracker App. The checked exercise is the task manager worked example; your deliverable re-skins the same engine — tasks become habits, done becomes checked-in today, and stats gain streaks. The architecture transfers unchanged."
    }
  },
  {
    "id": "js-storefront-suite",
    "name": "Storefront & Quiz Suite",
    "pitch": "For builders who want range: a storefront cart with checkout math and a quiz game, unified under one tested engine style. The mini-projects stop being exercises and become the product.",
    "difficulty": "Stretch",
    "deliverable": "A two-part suite: a cart/checkout engine with discounts and order summaries, a quiz engine with categories and scoring, and a shared task-style admin core — all JSON-persisted and test-covered.",
    "milestones": [
      {
        "moduleId": "js-m1",
        "text": "Core fluency with money-safe integer arithmetic — pricing rules and formatting from day one."
      },
      {
        "moduleId": "js-m2",
        "text": "Mini-project — Shopping Cart Engine: your storefront's core; extend it with discounts and quantities beyond the checked version."
      },
      {
        "moduleId": "js-m3",
        "text": "Mini-project — Quiz Game Engine: your second product, with async loading of question packs modeled on the fetch state machine."
      },
      {
        "moduleId": "js-m4",
        "text": "Capstone: the task engine as your admin/back-office core, tying orders and quizzes together with stats."
      }
    ],
    "briefs": {
      "js-mini-cart": "Your project: Storefront & Quiz Suite. This cart IS your storefront core — build it like you mean to keep it, then stretch it with discount codes and per-item quantities after the checked version passes.",
      "js-mini-quiz": "Your project: Storefront & Quiz Suite. This quiz engine is your second product; the checked version is the single-player core, and categories, timers, and question-pack loading are your stretch layer.",
      "js-capstone": "Your project: Storefront & Quiz Suite. The checked capstone is the task manager worked example; in your suite it becomes the admin core tracking orders-to-fulfill and quizzes-to-review, with the same stats machinery."
    }
  }
];

PROJECT_TRACKS["cpp"] = [
  {
    "id": "cpp-grade-tracker",
    "name": "Study Grade Tracker",
    "difficulty": "Guided",
    "pitch": "Track your own coursework the way the mini-projects do: grades in a vector, statistics from helper functions, and a saved report you can reopen. A gentle first console application with a result you will actually use each semester.",
    "deliverable": "A console grade tracker: add courses and grades, print average/highest/lowest/passing reports, sort by grade, and save/load the data from a text file.",
    "milestones": [
      {
        "moduleId": "cpp-m1",
        "text": "Foundations: typed variables, cin input, conditionals, and loops — entering and classifying grades."
      },
      {
        "moduleId": "cpp-m2",
        "text": "Mini-project — Grade Statistics Analyzer: this IS your tracker's report core, built from vector helper functions."
      },
      {
        "moduleId": "cpp-m3",
        "text": "Mini-project — Bank Account System: the encapsulated-class pattern your Course record will follow."
      },
      {
        "moduleId": "cpp-m4",
        "text": "Capstone: templates, STL sorting/counting, exceptions, and file save/load — the tracker, shipped."
      }
    ],
    "briefs": {
      "cpp-grade-analyzer": "Your project: Study Grade Tracker. This checked exercise is your report core verbatim — count, average, highest, lowest, passing — over a vector of grades. Extend it in the Code Lab to read grades from cin.",
      "cpp-bank-account": "Your project: Study Grade Tracker. The checked exercise is the worked example (a bank account); apply the same encapsulated-class pattern to a Course class whose grade can only change through a validated setter.",
      "cpp-capstone": "Your project: Study Grade Tracker. The checked exercise is the worked example (a task manager); rebuild its architecture — class, vector, lambda sort, file save — around courses and grades for your deliverable."
    }
  },
  {
    "id": "cpp-finance-console",
    "name": "Personal Finance Console",
    "difficulty": "Standard",
    "pitch": "A personal finance application in native C++: accounts with protected balances, categorized transactions, sorted reports, and file persistence. The classic systems-programming arc — data in, invariants enforced, report out.",
    "deliverable": "A console finance app: multiple accounts, validated deposits/withdrawals, per-category totals in a map, sorted transaction reports, and save/load to a file.",
    "milestones": [
      {
        "moduleId": "cpp-m1",
        "text": "Foundations: money arithmetic, input, branching on transaction type, and loops over entries."
      },
      {
        "moduleId": "cpp-m2",
        "text": "Mini-project — Grade Statistics Analyzer: the aggregate-report pattern your spending summaries reuse."
      },
      {
        "moduleId": "cpp-m3",
        "text": "Mini-project — Bank Account System: your account class itself, with overdraft protection."
      },
      {
        "moduleId": "cpp-m4",
        "text": "Capstone: STL category totals, exception-guarded operations, and file persistence — the finance console, shipped."
      }
    ],
    "briefs": {
      "cpp-grade-analyzer": "Your project: Personal Finance Console. The checked exercise is the worked example (grade statistics); the same vector-of-records plus helper-functions shape computes your spending totals and averages.",
      "cpp-bank-account": "Your project: Personal Finance Console. This IS your core class: private balance, validated deposit/withdraw, overdraft refusal. Keep this code — the capstone extends it with transactions and persistence.",
      "cpp-capstone": "Your project: Personal Finance Console. The checked exercise is the worked example (a task manager); map its architecture onto accounts and transactions — sorted report, status counts, file save — for your deliverable."
    }
  },
  {
    "id": "cpp-inventory-system",
    "name": "Inventory Management System",
    "difficulty": "Stretch",
    "pitch": "A warehouse-grade inventory system: polymorphic item types, template utilities, map-indexed stock, smart-pointer ownership, and exception-safe operations. The full modern C++ toolkit aimed at one demanding application.",
    "deliverable": "A console inventory system: item hierarchy with virtual pricing, unique_ptr-owned stock, map lookup by SKU, low-stock alerts, sorted reports, and file persistence.",
    "milestones": [
      {
        "moduleId": "cpp-m1",
        "text": "Foundations: typed stock counts, input handling, thresholds, and iteration over inventory."
      },
      {
        "moduleId": "cpp-m2",
        "text": "Mini-project — Grade Statistics Analyzer: aggregate statistics over stock levels, same pattern at warehouse scale."
      },
      {
        "moduleId": "cpp-m3",
        "text": "Mini-project — Bank Account System: validated state changes — stock that can't go negative, like a balance."
      },
      {
        "moduleId": "cpp-m4",
        "text": "Capstone: templates, STL indexing, smart pointers, and exceptions — the inventory system, shipped."
      }
    ],
    "briefs": {
      "cpp-grade-analyzer": "Your project: Inventory Management System. The checked exercise is the worked example (grade statistics); reuse its helper-function pattern for total units, average stock, and low-stock counts.",
      "cpp-bank-account": "Your project: Inventory Management System. The checked exercise is the worked example (a bank account); its refuse-the-invalid-operation pattern becomes stock adjustments that can never drive quantity negative.",
      "cpp-capstone": "Your project: Inventory Management System. The checked exercise is the worked example (a task manager); rebuild it with polymorphic items owned by unique_ptr, map lookup by SKU, and the same sorted-report-plus-save architecture."
    }
  }
];

PROJECT_TRACKS["sql"] = [
  {
    "id": "sql-bookstore-reports",
    "name": "Bookstore Reporting Suite",
    "difficulty": "Guided",
    "pitch": "The course's own capstone: a monthly reporting pack for the Chapter-and-verse bookstore — genre revenue, city demand, low stock, and pricing review over one clean schema. The gentlest route, because every exercise is already framed for your project.",
    "deliverable": "A reconciled reporting suite of SQL queries over authors, books, customers, and orders, each report titled with its exclusions and ranked deterministically.",
    "milestones": [
      {
        "moduleId": "sql-m1",
        "text": "Querying basics: price lists, filters, and ranked shortlists from the books table."
      },
      {
        "moduleId": "sql-m2",
        "text": "Mini-project: the genre sales report — join, group, threshold, rank."
      },
      {
        "moduleId": "sql-m3",
        "text": "Mini-project 2: demand by city, plus the modeling that keeps the schema honest."
      },
      {
        "moduleId": "sql-m4",
        "text": "Capstone: assemble the full monthly suite around the windowed genre-revenue core query."
      }
    ],
    "briefs": {
      "sql-mini-sales-report": "Your project: Bookstore Reporting Suite. This genre revenue report is the suite's first page — build it like you will present it, threshold and tie-breaker included.",
      "sql-mini-library-analytics": "Your project: Bookstore Reporting Suite. The city demand rollup is the suite's expansion-planning page; note how the HAVING bar hides Denver and say so in the title.",
      "sql-capstone-report": "Your project: Bookstore Reporting Suite — this is the deliverable. The checked core is the windowed genre-revenue query; frame it with the city, low-stock, pricing, and roster reports from earlier lessons."
    }
  },
  {
    "id": "sql-library-analytics",
    "name": "Library Analytics",
    "difficulty": "Standard",
    "pitch": "Point the same reporting moves at a public library: loans joined to members and titles, grouped by branch and genre, with overdue and never-borrowed lists. Same SQL shapes, different nouns — the transfer is the skill.",
    "deliverable": "A library analytics pack: loans per branch and genre, most-borrowed titles, members with no loans (LEFT JOIN), and an above-average loan-duration review, designed over a members/titles/loans schema you sketch.",
    "milestones": [
      {
        "moduleId": "sql-m1",
        "text": "Querying basics on the catalog: title lists, availability filters, ranked shortlists."
      },
      {
        "moduleId": "sql-m2",
        "text": "Mini-project (worked example): bookstore genre revenue — the loans-by-genre report in disguise."
      },
      {
        "moduleId": "sql-m3",
        "text": "Mini-project 2: demand by city maps to loans by branch; modeling keeps members, titles, and loans separate."
      },
      {
        "moduleId": "sql-m4",
        "text": "Capstone: the windowed genre-revenue core becomes loans by genre since a date, inside your library pack."
      }
    ],
    "briefs": {
      "sql-mini-sales-report": "Your project: Library Analytics. Honestly, this lesson's checked exercise is the bookstore worked example — revenue by genre. Your version is loans by genre: same join-group-threshold-rank skeleton, counts instead of currency.",
      "sql-mini-library-analytics": "Your project: Library Analytics. The checked city rollup is your loans-by-branch report with different labels; the grain and threshold reasoning transfer unchanged.",
      "sql-capstone-report": "Your project: Library Analytics. The checked core query (windowed, grouped, thresholded, ranked) is the worked example for your loans-since-February report; your deliverable frames it with branch, overdue, and never-borrowed reports."
    }
  },
  {
    "id": "sql-store-operations",
    "name": "Store Operations Dashboard",
    "difficulty": "Stretch",
    "pitch": "For a small retail chain: sales by store and category, stock alerts, customer cohorts, and the index design to keep it fast as orders grow. The stretch is operational — thresholds, exclusions, and performance all defended in writing.",
    "deliverable": "An operations dashboard query pack over stores, products, customers, and orders, with a schema sketch, index choices justified by the queries, and reconciliation checks for every total.",
    "milestones": [
      {
        "moduleId": "sql-m1",
        "text": "Querying basics: product lists, stock filters, and best-seller shortlists with tie-safe ranking."
      },
      {
        "moduleId": "sql-m2",
        "text": "Mini-project (worked example): category revenue — your sales-by-category page in bookstore clothing."
      },
      {
        "moduleId": "sql-m3",
        "text": "Mini-project 2: city demand becomes sales by store region; normalization audit included."
      },
      {
        "moduleId": "sql-m4",
        "text": "Capstone: windowed category revenue as the dashboard core, plus indexes and verification queries."
      }
    ],
    "briefs": {
      "sql-mini-sales-report": "Your project: Store Operations Dashboard. This checked genre report is the worked example for sales by category; your stretch add-on is stating the threshold policy and reconciliation check in the report title.",
      "sql-mini-library-analytics": "Your project: Store Operations Dashboard. The checked city rollup maps to sales by store region — same many-to-one join, same grain discipline, your labels.",
      "sql-capstone-report": "Your project: Store Operations Dashboard. The checked core is the worked example for your windowed category-revenue tile; the deliverable adds stock alerts, cohort queries, and justified indexes around it."
    }
  }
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
