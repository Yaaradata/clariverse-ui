type Place = "story" | "team" | "background" | "same" | "held";
type Rec = {
  id: string;
  source: string;
  team: string[];
  date_ist: string | null;
  speaker_type: string;
  speaker_name: string | null;
  platform: string;
  url: string;
  text: string | null;
  place: Place;
  steps?: [string, string][];
  why?: string;
};
export type CrawlMap = {
  collected: string;
  teams: { code: string; name: string; got: string; did: string }[];
  records: Rec[];
  links: { label: string; url: string; question: string }[];
};
export type BriefMap = {
  conclusion: [string, string][];
  buys: [string, string][];
  questions: [string, string, string][];
  next: [string, string][];
  brief: {
    section: string;
    points: { point: string; where: string; status: string }[];
  }[];
};

const STORY: Record<string, string> = {
  D1: "Story 1, Twenty sixes in Chennai",
  D2: "Story 2, The last over",
  D3: "Story 3, From trial to Chepauk",
  HOLD: "One we would leave alone",
};
const STEP: [string, string][] = [
  ["expectation", "What they wanted"],
  ["reaction", "How they reacted"],
  ["emerging_opportunity", "What changed"],
  ["communication", "What CSK has said"],
  ["competitive", "What others show"],
  ["background", "Both sides"],
];
const SITE: Record<string, string> = {
  reddit: "Reddit",
  x: "X",
  youtube: "YouTube",
  instagram: "Instagram",
};

const day = (iso: string | null) =>
  iso
    ? new Date(`${iso}T00:00:00Z`)
        .toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
        .replace("Sept", "Sep")
    : "Date not shown";

function List({ items }: { items: Rec[] }) {
  return (
    <ul>
      {items.map((r) => (
        <li key={r.id}>
          <p>{r.text ?? "Wording held back"}</p>
          {r.why ? <p className="why">{r.why}</p> : null}
          <small>
            {r.speaker_name ??
              (r.speaker_type === "fan_or_unknown"
                ? "Public post"
                : "Published source")}
            {" · "}
            {day(r.date_ist)} · {SITE[r.platform] ?? "Web"} ·{" "}
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open the source: ${(r.text ?? r.why ?? "").slice(0, 60)}`}
            >
              Open the source
            </a>
          </small>
        </li>
      ))}
    </ul>
  );
}

function Group({ title, items }: { title: string; items: Rec[] }) {
  return items.length ? (
    <details>
      <summary>
        {title} <b>{items.length}</b>
      </summary>
      <List items={items} />
    </details>
  ) : null;
}

export function DataMap({ map, brief }: { map: CrawlMap; brief: BriefMap }) {
  const at = (p: Place) => map.records.filter((r) => r.place === p);
  const tiles: [string, number][] = [
    ["In the story screens", at("story").length],
    ["About other teams", at("team").length],
    ["CSK background", at("background").length],
    ["Repeats of an item shown", at("same").length],
    ["Held back", at("held").length],
  ];
  return (
    <main className="dm">
      <style>{CSS}</style>
      <div className="in">
        <header>
          <span className="tag">FOR THE TEAM ONLY, NOTHING APPROVED YET</span>
          <h1>Where every collected record went</h1>
          <p>
            {map.records.length} records collected on {map.collected}, each with
            one place. All are leads until someone opens the original.
          </p>
        </header>
        <div className="tiles">
          {tiles.map(([k, n]) => (
            <div key={k}>
              <b>{n}</b>
              <span>{k}</span>
            </div>
          ))}
        </div>

        <h2>What the data says</h2>
        <ol className="con">
          {brief.conclusion.map(([a, b]) => (
            <li key={a}>
              <b>{a}</b>
              <p>{b}</p>
            </li>
          ))}
        </ol>

        <h2>What happens next</h2>
        <div className="rows">
          {brief.next.map(([a, b]) => (
            <div key={a} className="r2">
              <b>{a}</b>
              <p>{b}</p>
            </div>
          ))}
        </div>

        <h2>What CSK bought</h2>
        <div className="buys">
          {brief.buys.map(([a, b]) => (
            <div key={a}>
              <span>{a}</span>
              <b>{b}</b>
            </div>
          ))}
        </div>

        <h2>The nine questions in the data brief</h2>
        <div className="rows">
          {brief.questions.map(([q, a, s]) => (
            <div key={q} className="r3">
              <b>{q}</b>
              <p>{a}</p>
              <span className="st">{s}</span>
            </div>
          ))}
        </div>

        <h2>What the other teams bought, and what they did next</h2>
        {map.teams.map((t) => {
          // A post about two teams is listed once, under the first.
          const items = at("team").filter((r) => r.team[0] === t.code);
          return (
            <section key={t.code} className="team">
              <div className="r3">
                <b>{t.name}</b>
                <p>{t.got}</p>
                <p>{t.did}</p>
              </div>
              <Group title="Records collected" items={items} />
            </section>
          );
        })}

        <h2>Records in the story screens</h2>
        {Object.entries(STORY).map(([d, name]) => (
          <section key={d}>
            <h3>{name}</h3>
            {STEP.map(([s, head]) => (
              <Group
                key={s}
                title={head}
                items={at("story").filter((r) =>
                  r.steps?.some((x) => x[0] === d && x[1] === s),
                )}
              />
            ))}
          </section>
        ))}

        <h2>Records not in a story, and why</h2>
        <Group title="CSK background" items={at("background")} />
        <Group title="Repeats of an item shown" items={at("same")} />
        <Group title="Held back" items={at("held")} />

        <h2>Links still to open</h2>
        <details>
          <summary>
            Source queue <b>{map.links.length}</b>
          </summary>
          <ul>
            {map.links.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.label.replaceAll(" • ", ", ")}
                </a>
                <p>{l.question}</p>
              </li>
            ))}
          </ul>
        </details>

        <h2>Every point in the build brief</h2>
        {brief.brief.map((s) => (
          <section key={s.section}>
            <h3>{s.section}</h3>
            <div className="rows">
              {s.points.map((p) => (
                <div key={p.point} className="r3">
                  <b>{p.point}</b>
                  <p>{p.where}</p>
                  <span
                    className={`st${p.status === "On screen" ? " ok" : ""}`}
                  >
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

const CSS = `
.dm{--line:#d3daee;--sec:#3a4668;--navy:#12214f;padding:32px 24px 64px;color:#101b3b;background:#f3f5fb;font-family:var(--font-outfit),system-ui,sans-serif;font-size:16px;line-height:1.45;min-height:100vh}.dm .in{max-width:1200px;margin:0 auto!important}
.dm *{box-sizing:border-box;margin:0;overflow-wrap:break-word;min-width:0}.dm ul,.dm ol{list-style:none;padding:0}
.dm h1,.dm h2,.dm h3{font-weight:700;color:#101b3b}.dm h1{font-size:32px;line-height:1.2;margin:12px 0 6px}.dm h2{font-size:22px;margin:36px 0 12px}.dm h3{font-size:17px;margin:18px 0 8px}
.dm .tag{display:inline-block;background:#b91c1c;color:#fff;font-weight:700;font-size:13px;border-radius:4px;padding:3px 8px}
.dm .tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:20px}
.dm .tiles>div,.dm .con>li,.dm .buys>div,.dm details,.dm .r2,.dm .r3{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.dm .tiles b{display:block;font-size:30px;line-height:1.1}.dm .tiles span,.dm .why{color:var(--sec)}
.dm .con,.dm .rows{display:grid;gap:10px}.dm .con b{font-size:18px}
.dm .buys{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px}.dm .buys span{display:block;color:var(--sec)}
.dm .r2{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px}.dm .r3{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) 190px;gap:16px}
.dm .team{margin-bottom:12px}.dm .team .r3{grid-template-columns:220px minmax(0,1fr) minmax(0,1fr)}
.dm .st{justify-self:start;align-self:start;font-size:14px;font-weight:600;border-radius:6px;padding:3px 9px;background:#fff3c2;color:#5a4300}.dm .st.ok{background:#d9f5ef;color:#0b5a53}
.dm details{margin-top:8px}.dm summary{cursor:pointer;font-weight:600;min-height:24px}.dm summary b{color:var(--sec);margin-left:6px}
.dm li+li{margin-top:0}.dm details ul{margin-top:10px}.dm details li{border-top:1px solid var(--line);padding:10px 0}.dm small{font-size:14px;color:var(--sec)}.dm .why{font-size:15px}
.dm a{color:#1d4ed8;text-decoration:underline}.dm a:focus-visible,.dm summary:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}
@media (max-width:900px){.dm{padding:20px 16px 48px}.dm h1{font-size:26px}.dm .tiles,.dm .buys{grid-template-columns:repeat(2,minmax(0,1fr))}.dm .r2,.dm .r3,.dm .team .r3{grid-template-columns:minmax(0,1fr);gap:6px}}
`;
