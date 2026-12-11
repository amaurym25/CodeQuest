/**
 * A small, purpose-built SQL evaluator for CodeQuest's exercise checker.
 * It implements the subset of SQL the curriculum teaches and tests:
 *   SELECT [DISTINCT] items FROM t [JOIN t2 ON a = b] [WHERE expr]
 *   [GROUP BY cols] [HAVING expr] [ORDER BY col [ASC|DESC], ...] [LIMIT n]
 * Items: columns (optionally table-qualified), aggregates COUNT/SUM/AVG/MIN/MAX,
 * `*`, aliases with AS. Expressions: comparisons (=, !=, <>, >, <, >=, <=),
 * AND/OR/NOT, parentheses, IN (list), LIKE, IS [NOT] NULL, and scalar
 * subqueries as comparison operands, e.g. WHERE x > (SELECT AVG(x) FROM t).
 * It is an honest teaching checker, not a database: one JOIN, no nested
 * FROM subqueries, no CASE/UNION. Lesson exercises stay inside this subset.
 */

export type SqlValue = string | number | null;
export type SqlTables = Record<string, Record<string, SqlValue>[]>;

type Tok = { t: "ident" | "num" | "str" | "op" | "punct" | "kw"; v: string };
const KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "JOIN", "INNER", "LEFT", "ON", "GROUP", "BY",
  "HAVING", "ORDER", "ASC", "DESC", "LIMIT", "AND", "OR", "NOT", "IN", "LIKE",
  "IS", "NULL", "AS", "DISTINCT",
]);
const AGGS = new Set(["COUNT", "SUM", "AVG", "MIN", "MAX"]);

function tokenize(sql: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  const s = sql.replace(/--.*$/gm, " ");
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === "'") {
      let j = i + 1, out = "";
      while (j < s.length) {
        if (s[j] === "'") {
          if (s[j + 1] === "'") { out += "'"; j += 2; continue; }
          break;
        }
        out += s[j]; j++;
      }
      toks.push({ t: "str", v: out }); i = j + 1; continue;
    }
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(s[i + 1] || ""))) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      toks.push({ t: "num", v: s.slice(i, j) }); i = j; continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < s.length && /[A-Za-z0-9_.]/.test(s[j])) j++;
      const word = s.slice(i, j);
      const up = word.toUpperCase();
      toks.push(KEYWORDS.has(up) ? { t: "kw", v: up } : { t: "ident", v: word });
      i = j; continue;
    }
    const two = s.slice(i, i + 2);
    if (["<=", ">=", "!=", "<>"].includes(two)) { toks.push({ t: "op", v: two }); i += 2; continue; }
    if ("=<>".includes(ch)) { toks.push({ t: "op", v: ch }); i++; continue; }
    if ("(),;*".includes(ch)) { toks.push({ t: "punct", v: ch }); i++; continue; }
    throw new Error(`Unexpected character in SQL: ${ch}`);
  }
  return toks;
}

interface SelectItem { kind: "star" | "col" | "agg"; col?: string; agg?: string; arg?: string; alias?: string }
interface Query {
  distinct: boolean;
  items: SelectItem[];
  from: string; fromAlias?: string;
  join?: { table: string; alias?: string; left: string; right: string; leftJoin?: boolean };
  where?: Expr; groupBy?: string[]; having?: Expr;
  orderBy?: { key: string; desc: boolean }[]; limit?: number;
}
type Expr =
  | { kind: "or" | "and"; l: Expr; r: Expr }
  | { kind: "not"; e: Expr }
  | { kind: "cmp"; op: string; l: Operand; r: Operand }
  | { kind: "in"; l: Operand; list: Operand[]; neg: boolean }
  | { kind: "like"; l: Operand; pattern: Operand; neg: boolean }
  | { kind: "isnull"; l: Operand; neg: boolean };
type Operand =
  | { kind: "col"; name: string }
  | { kind: "lit"; value: SqlValue }
  | { kind: "agg"; agg: string; arg: string }
  | { kind: "subquery"; query: Query };

class Parser {
  private pos = 0;
  constructor(private toks: Tok[]) {}
  peek(): Tok | undefined { return this.toks[this.pos]; }
  next(): Tok { const t = this.toks[this.pos++]; if (!t) throw new Error("Unexpected end of SQL"); return t; }
  isKw(v: string) { const t = this.peek(); return t?.t === "kw" && t.v === v; }
  eatKw(v: string) { if (this.isKw(v)) { this.pos++; return true; } return false; }
  expectKw(v: string) { if (!this.eatKw(v)) throw new Error(`Expected ${v}`); }
  isPunct(v: string) { const t = this.peek(); return t?.t === "punct" && t.v === v; }
  eatPunct(v: string) { if (this.isPunct(v)) { this.pos++; return true; } return false; }
  expectPunct(v: string) { if (!this.eatPunct(v)) throw new Error(`Expected '${v}'`); }
  ident(): string {
    const t = this.next();
    if (t.t !== "ident" && t.t !== "kw") throw new Error(`Expected identifier, got ${t.v}`);
    return t.v;
  }

  parseQuery(): Query {
    this.expectKw("SELECT");
    const distinct = this.eatKw("DISTINCT");
    const items: SelectItem[] = [];
    for (;;) {
      if (this.eatPunct("*")) { items.push({ kind: "star" }); }
      else {
        const nameTok = this.next();
        if (nameTok.t === "ident" && AGGS.has(nameTok.v.toUpperCase()) && this.isPunct("(")) {
          this.next(); // (
          let arg = "*";
          if (!this.eatPunct("*")) arg = this.ident();
          this.expectPunct(")");
          const item: SelectItem = { kind: "agg", agg: nameTok.v.toUpperCase(), arg };
          if (this.eatKw("AS")) item.alias = this.ident();
          else if (this.peek()?.t === "ident") item.alias = this.next().v;
          items.push(item);
        } else if (nameTok.t === "ident" || nameTok.t === "kw") {
          const item: SelectItem = { kind: "col", col: nameTok.v };
          if (this.eatKw("AS")) item.alias = this.ident();
          else if (this.peek()?.t === "ident") item.alias = this.next().v;
          items.push(item);
        } else throw new Error(`Unexpected token in SELECT list: ${nameTok.v}`);
      }
      if (!this.eatPunct(",")) break;
    }
    this.expectKw("FROM");
    const from = this.ident();
    let fromAlias: string | undefined;
    if (this.eatKw("AS")) fromAlias = this.ident();
    else if (this.peek()?.t === "ident") fromAlias = this.next().v;
    const q: Query = { distinct, items, from, fromAlias };
    if (this.isKw("JOIN") || this.isKw("INNER") || this.isKw("LEFT")) {
      this.eatKw("INNER");
      const leftJoin = this.eatKw("LEFT");
      this.expectKw("JOIN");
      const table = this.ident();
      let alias: string | undefined;
      if (this.eatKw("AS")) alias = this.ident();
      else if (this.peek()?.t === "ident") alias = this.next().v;
      this.expectKw("ON");
      const left = this.ident();
      const op = this.next();
      if (op.v !== "=") throw new Error("JOIN ON only supports = in this checker");
      const right = this.ident();
      q.join = { table, alias, left, right, leftJoin };
    }
    if (this.eatKw("WHERE")) q.where = this.parseExpr(false);
    if (this.isKw("GROUP")) {
      this.next(); this.expectKw("BY");
      q.groupBy = [this.ident()];
      while (this.eatPunct(",")) q.groupBy.push(this.ident());
    }
    if (this.eatKw("HAVING")) q.having = this.parseExpr(true);
    if (this.isKw("ORDER")) {
      this.next(); this.expectKw("BY");
      q.orderBy = [];
      for (;;) {
        const keyTok = this.next();
        let key = keyTok.v;
        // aggregate key like SUM(amount) in ORDER BY: rare; treat as its alias requirement
        if (this.isPunct("(")) {
          this.next();
          const inner = this.eatPunct("*") ? "*" : this.ident();
          this.expectPunct(")");
          key = `${keyTok.v.toUpperCase()}(${inner})`;
        }
        const desc = this.eatKw("DESC");
        if (!desc) this.eatKw("ASC");
        q.orderBy.push({ key, desc });
        if (!this.eatPunct(",")) break;
      }
    }
    if (this.eatKw("LIMIT")) {
      const n = this.next();
      q.limit = Number(n.v);
    }
    this.eatPunct(";");
    return q;
  }

  parseExpr(allowAgg: boolean): Expr { return this.parseOr(allowAgg); }
  private parseOr(allowAgg: boolean): Expr {
    let l = this.parseAnd(allowAgg);
    while (this.eatKw("OR")) { const r = this.parseAnd(allowAgg); l = { kind: "or", l, r }; }
    return l;
  }
  private parseAnd(allowAgg: boolean): Expr {
    let l = this.parseNot(allowAgg);
    while (this.eatKw("AND")) { const r = this.parseNot(allowAgg); l = { kind: "and", l, r }; }
    return l;
  }
  private parseNot(allowAgg: boolean): Expr {
    if (this.eatKw("NOT")) return { kind: "not", e: this.parseNot(allowAgg) };
    return this.parsePrimary(allowAgg);
  }
  private parsePrimary(allowAgg: boolean): Expr {
    if (this.eatPunct("(")) {
      // Could be a subquery operand start: (SELECT ...)
      if (this.isKw("SELECT")) {
        const sub = this.parseQuery();
        this.expectPunct(")");
        // after a subquery operand there must be a comparison
        const opTok = this.next();
        if (opTok.t !== "op") throw new Error("Expected comparison after subquery");
        const r = this.parseOperand(allowAgg);
        return { kind: "cmp", op: opTok.v, l: { kind: "subquery", query: sub }, r };
      }
      const e = this.parseOr(allowAgg);
      this.expectPunct(")");
      return e;
    }
    const l = this.parseOperand(allowAgg);
    if (this.eatKw("IS")) {
      const neg = this.eatKw("NOT");
      this.expectKw("NULL");
      return { kind: "isnull", l, neg };
    }
    let neg = false;
    if (this.isKw("NOT")) { this.next(); neg = true; }
    if (this.eatKw("IN")) {
      this.expectPunct("(");
      if (this.isKw("SELECT")) {
        const sub = this.parseQuery();
        this.expectPunct(")");
        return { kind: "in", l, list: [{ kind: "subquery", query: sub }], neg };
      }
      const list: Operand[] = [this.parseOperand(allowAgg)];
      while (this.eatPunct(",")) list.push(this.parseOperand(allowAgg));
      this.expectPunct(")");
      return { kind: "in", l, list, neg };
    }
    if (this.eatKw("LIKE")) {
      const pattern = this.parseOperand(allowAgg);
      return { kind: "like", l, pattern, neg };
    }
    if (neg) throw new Error("Unexpected NOT");
    const opTok = this.next();
    if (opTok.t !== "op") throw new Error(`Expected comparison operator, got ${opTok.v}`);
    const r = this.parseOperand(allowAgg);
    return { kind: "cmp", op: opTok.v, l, r };
  }
  private parseOperand(allowAgg: boolean): Operand {
    const t = this.peek();
    if (!t) throw new Error("Unexpected end of SQL in expression");
    if (t.t === "str") { this.next(); return { kind: "lit", value: t.v }; }
    if (t.t === "num") { this.next(); return { kind: "lit", value: Number(t.v) }; }
    if (t.t === "punct" && t.v === "(") {
      this.next();
      if (this.isKw("SELECT")) {
        const sub = this.parseQuery();
        this.expectPunct(")");
        return { kind: "subquery", query: sub };
      }
      throw new Error("Parenthesized operands are not supported here");
    }
    if (t.t === "ident" && AGGS.has(t.v.toUpperCase()) && this.toks[this.pos + 1]?.v === "(") {
      if (!allowAgg) throw new Error("Aggregates are not allowed in WHERE");
      this.next(); this.next();
      const arg = this.eatPunct("*") ? "*" : this.ident();
      this.expectPunct(")");
      return { kind: "agg", agg: t.v.toUpperCase(), arg };
    }
    if (t.t === "ident" || t.t === "kw") { this.next(); return { kind: "col", name: t.v }; }
    throw new Error(`Unexpected operand: ${t.v}`);
  }
}

type Row = Record<string, SqlValue>; // keys: "table.col" and bare "col"

function qualify(table: string, alias: string | undefined, row: Record<string, SqlValue>): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[`${table}.${k}`] = v;
    out[`${alias ?? table}.${k}`] = v;
    if (!(k in out)) out[k] = v;
  }
  return out;
}

function colVal(row: Row, name: string): SqlValue {
  if (name in row) return row[name];
  const suffix = `.${name}`;
  for (const k of Object.keys(row)) if (k.endsWith(suffix)) return row[k];
  throw new Error(`Unknown column: ${name}`);
}

function aggregate(agg: string, arg: string, rows: Row[]): SqlValue {
  if (agg === "COUNT") {
    if (arg === "*") return rows.length;
    return rows.filter((r) => colVal(r, arg) !== null).length;
  }
  const vals = rows.map((r) => colVal(r, arg)).filter((v) => v !== null) as number[];
  if (vals.length === 0) return null;
  switch (agg) {
    case "SUM": return vals.reduce((a, b) => a + Number(b), 0);
    case "AVG": return vals.reduce((a, b) => a + Number(b), 0) / vals.length;
    case "MIN": return Math.min(...vals.map(Number));
    case "MAX": return Math.max(...vals.map(Number));
  }
  throw new Error(`Unknown aggregate ${agg}`);
}

function operandVal(op: Operand, row: Row, group: Row[] | null, tables: SqlTables): SqlValue {
  switch (op.kind) {
    case "lit": return op.value;
    case "col": return colVal(row, op.name);
    case "agg": {
      if (!group) throw new Error("Aggregate used outside a group context");
      return aggregate(op.agg, op.arg, group);
    }
    case "subquery": {
      const rows = execute(op.query, tables);
      return rows.length ? rows[0][0] : null;
    }
  }
}

function evalExpr(e: Expr, row: Row, group: Row[] | null, tables: SqlTables): boolean {
  switch (e.kind) {
    case "and": return evalExpr(e.l, row, group, tables) && evalExpr(e.r, row, group, tables);
    case "or": return evalExpr(e.l, row, group, tables) || evalExpr(e.r, row, group, tables);
    case "not": return !evalExpr(e.e, row, group, tables);
    case "isnull": {
      const v = operandVal(e.l, row, group, tables);
      return e.neg ? v !== null : v === null;
    }
    case "in": {
      const v = operandVal(e.l, row, group, tables);
      let vals: SqlValue[];
      if (e.list.length === 1 && e.list[0].kind === "subquery") {
        const sub = e.list[0] as { kind: "subquery"; query: Query };
        vals = execute(sub.query, tables).map((r) => r[0]);
      } else {
        vals = e.list.map((o) => operandVal(o, row, group, tables));
      }
      const found = vals.some((x) => x === v);
      return e.neg ? !found : found;
    }
    case "like": {
      const v = operandVal(e.l, row, group, tables);
      const p = operandVal(e.pattern, row, group, tables);
      if (typeof v !== "string" || typeof p !== "string") return false;
      const re = new RegExp("^" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
      return e.neg ? !re.test(v) : re.test(v);
    }
    case "cmp": {
      const l = operandVal(e.l, row, group, tables);
      const r = operandVal(e.r, row, group, tables);
      if (l === null || r === null) return false;
      switch (e.op) {
        case "=": return l === r;
        case "!=": case "<>": return l !== r;
        case ">": return (l as number) > (r as number);
        case "<": return (l as number) < (r as number);
        case ">=": return (l as number) >= (r as number);
        case "<=": return (l as number) <= (r as number);
      }
      throw new Error(`Unknown operator ${e.op}`);
    }
  }
}

export function executeSql(sql: string, tables: SqlTables): SqlValue[][] {
  const q = new Parser(tokenize(sql)).parseQuery();
  return execute(q, tables);
}

function execute(q: Query, tables: SqlTables): SqlValue[][] {
  const baseRows = tables[q.from];
  if (!baseRows) throw new Error(`Unknown table: ${q.from}`);
  let rows: Row[] = baseRows.map((r) => qualify(q.from, q.fromAlias, r));
  if (q.join) {
    const rightRows = tables[q.join.table];
    if (!rightRows) throw new Error(`Unknown table: ${q.join.table}`);
    const qualified = rightRows.map((r) => qualify(q.join!.table, q.join!.alias, r));
    const joined: Row[] = [];
    for (const l of rows) {
      let matched = false;
      for (const r of qualified) {
        const merged: Row = { ...r, ...l };
        // bare-column collisions: keep left table's bare value (SQL would error; teaching data avoids ambiguity)
        for (const k of Object.keys(l)) if (!k.includes(".")) merged[k] = l[k];
        if (colVal(merged, q.join.left) === colVal(merged, q.join.right)) { joined.push(merged); matched = true; }
      }
      if (!matched && q.join.leftJoin) {
        // LEFT JOIN: keep the unmatched left row, right-side columns NULL.
        const padded: Row = { ...l };
        for (const r of qualified) {
          for (const k of Object.keys(r)) if (!(k in padded)) padded[k] = null;
        }
        joined.push(padded);
      }
    }
    rows = joined;
  }
  if (q.where) rows = rows.filter((r) => evalExpr(q.where!, r, null, tables));

  const hasAgg = q.items.some((i) => i.kind === "agg");
  type Group = { key: string; rows: Row[] };
  let groups: Group[];
  if (q.groupBy) {
    const map = new Map<string, Row[]>();
    for (const r of rows) {
      const key = q.groupBy.map((c) => String(colVal(r, c))).join("\u0001");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(r);
    }
    groups = [...map.entries()].map(([key, rs]) => ({ key, rows: rs }));
  } else if (hasAgg || q.having) {
    groups = [{ key: "", rows }];
  } else {
    groups = rows.map((r) => ({ key: "", rows: [r] }));
  }
  if (q.having) groups = groups.filter((g) => evalExpr(q.having!, g.rows[0] ?? {}, g.rows, tables));

  // Build output rows with metadata for ORDER BY
  type OutRow = { values: SqlValue[]; rep: Row; group: Row[]; aliases: Record<string, SqlValue> };
  let out: OutRow[] = groups.map((g) => {
    const rep = g.rows[0] ?? {};
    const values: SqlValue[] = [];
    const aliases: Record<string, SqlValue> = {};
    for (const item of q.items) {
      if (item.kind === "star") {
        for (const [k, v] of Object.entries(rep)) if (!k.includes(".")) values.push(v);
      } else if (item.kind === "col") {
        const v = colVal(rep, item.col!);
        values.push(v);
        if (item.alias) aliases[item.alias] = v;
      } else {
        const v = aggregate(item.agg!, item.arg!, g.rows);
        values.push(v);
        if (item.alias) aliases[item.alias] = v;
      }
    }
    return { values, rep, group: g.rows, aliases };
  });

  if (q.distinct) {
    const seen = new Set<string>();
    out = out.filter((o) => {
      const k = JSON.stringify(o.values);
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
  }

  if (q.orderBy) {
    const keys = q.orderBy;
    out.sort((a, b) => {
      for (const { key, desc } of keys) {
        let va: SqlValue, vb: SqlValue;
        if (key in a.aliases) { va = a.aliases[key]; vb = b.aliases[key]; }
        else {
          try { va = colVal(a.rep, key); } catch { va = null; }
          try { vb = colVal(b.rep, key); } catch { vb = null; }
        }
        if (va === vb) continue;
        if (va === null) return desc ? 1 : -1;
        if (vb === null) return desc ? -1 : 1;
        const cmp = (va as number) < (vb as number) ? -1 : 1;
        return desc ? -cmp : cmp;
      }
      return 0;
    });
  }
  if (q.limit !== undefined) out = out.slice(0, q.limit);
  return out.map((o) => o.values);
}
