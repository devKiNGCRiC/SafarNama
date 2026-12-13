import React from "react";
import { Phone } from "lucide-react";
import Photo from "../../Components/common/Photo";

// Empty fields and the database's "Not specified" default count as unknown and are never shown.
export const known = (v) => (v && !/^not specified$/i.test(String(v).trim()) ? v : null);
export const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);

const Section = ({ id, title, children }) => (
  <section id={id} className="dd-section" aria-labelledby={`${id}-h`}>
    <h2 id={`${id}-h`}>{title}</h2>
    {children}
  </section>
);

const Bullets = ({ items }) => (
  <ul className="dd-list">
    {items.map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);

const MediaList = ({ items }) => (
  <ul className="dd-media">
    {items.map((x) => (
      <li key={x.name}>
        <Photo src={x.image} />
        <div>
          <h3>{x.name}</h3>
          {known(x.duration) && <p className="dd-soft">{x.duration}</p>}
          <p>{x.description}</p>
        </div>
      </li>
    ))}
  </ul>
);

const Season = ({ title, season }) => {
  const months = list(season?.months);
  const notes = [...list(season?.advantages), ...list(season?.disadvantages)];
  if (!months.length && !notes.length) return null;
  return (
    <div>
      <h3>{title}</h3>
      {months.length > 0 && <p className="dd-soft">{months.join(", ")}</p>}
      {notes.length > 0 && <Bullets items={notes} />}
      {known(season.pricing) && <p>Prices: {season.pricing}</p>}
    </div>
  );
};

const About = (d) => (
  <Section id="about" title={`About ${d.name}`}>
    <div className="dd-prose">
      <p>{d.description}</p>
      {known(d.history) && (
        <>
          <h3>History</h3>
          <p>{d.history}</p>
        </>
      )}
      {known(d.significance) && (
        <>
          <h3>Why it matters</h3>
          <p>{d.significance}</p>
        </>
      )}
    </div>
  </Section>
);

const ThingsToDo = (d) =>
  list(d.activities).length > 0 && (
    <Section id="do" title="Things to do">
      <MediaList items={d.activities} />
    </Section>
  );

const Food = (d) =>
  list(d.cuisine).length > 0 && (
    <Section id="food" title="What to eat">
      <MediaList items={d.cuisine} />
    </Section>
  );

const When = (d) => {
  const temps = Object.entries(d.weather?.averageTemperature || {}).filter(([, v]) => known(v));
  const { peakSeason, offSeason } = d.seasonality || {};
  const seasons = [peakSeason, offSeason].some((s) => list(s?.months).length || list(s?.advantages).length);
  const advice = known(d.bestTimeToVisit?.description);
  const rain = known(d.weather?.rainfallPattern);
  if (!temps.length && !seasons && !advice && !rain) return null;
  return (
    <Section id="when" title="When to go">
      {advice && <p className="dd-prose">{advice}</p>}
      {temps.length > 0 && (
        <table className="dd-temps">
          <caption className="sn-sr">Average temperature by season</caption>
          <thead>
            <tr>
              {temps.map(([s]) => (
                <th key={s} scope="col">
                  {s === "fall" ? "Autumn" : s[0].toUpperCase() + s.slice(1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {temps.map(([s, v]) => (
                <td key={s}>{v}</td>
              ))}
            </tr>
          </tbody>
        </table>
      )}
      {rain && <p>Rain: {rain}</p>}
      {seasons && (
        <div className="dd-two">
          <Season title="Peak season" season={peakSeason} />
          <Season title="Off season" season={offSeason} />
        </div>
      )}
    </Section>
  );
};

const Safety = (d) => {
  const permits = list(d.permits);
  const rules = list(d.healthSafety?.guidelines);
  const numbers = [
    ...list(d.healthSafety?.emergencyContacts).map((c) => ({ name: c.name, note: c.type, number: c.number })),
    ...list(d.healthSafety?.medicalFacilities).map((h) => ({ name: h.name, note: h.distance || h.address, number: h.phone })),
  ];
  if (!permits.length && !rules.length && !numbers.length) return null;
  return (
    <Section id="safety" title="Permits and safety">
      {permits.length > 0 && (
        <ul className="dd-rows">
          {permits.map((p) => (
            <li key={p.name}>
              <h3>{p.required === false ? "No permit needed" : p.name}</h3>
              <p>
                {p.required !== false &&
                  [known(p.cost) && `Costs ${p.cost}`, known(p.validityPeriod) && `valid for ${p.validityPeriod.replace(/^valid for /i, "")}`]
                    .filter(Boolean)
                    .join(", ")}
              </p>
              {known(p.howToObtain) && <p>{p.howToObtain}</p>}
            </li>
          ))}
        </ul>
      )}
      {rules.length > 0 && <Bullets items={rules} />}
      {numbers.length > 0 && (
        <>
          <h3>Numbers to keep</h3>
          <ul className="dd-rows">
            {numbers.map((n) => (
              <li key={`${n.name}${n.number}`} className="dd-call">
                <span>
                  <b>{n.name}</b> {n.note && <span className="dd-soft">{n.note}</span>}
                </span>
                {n.number && (
                  <a href={`tel:${n.number}`} className="sn-btn ghost small">
                    <Phone size={16} aria-hidden="true" /> {n.number}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
};

const Pack = (d) =>
  list(d.travelGear).length > 0 && (
    <Section id="pack" title="What to pack">
      <div className="dd-two">
        {d.travelGear.map((g) => (
          <div key={g.category}>
            <h3>{g.category}</h3>
            <ul className="dd-list">
              {list(g.items).map((i) => (
                <li key={i.name}>
                  <b>{i.name}</b>
                  {i.importance && ` (${i.importance.toLowerCase()})`}
                  {i.description && `: ${i.description}`}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );

const People = (d) => {
  const eco = list(d.sustainabilityInitiatives);
  const customs = [...list(d.localCommunity?.traditions), ...list(d.localCommunity?.guidelines)];
  const shops = list(d.localCommunity?.localBusinesses);
  if (!eco.length && !customs.length && !shops.length) return null;
  return (
    <Section id="people" title="People and nature">
      {customs.length > 0 && <Bullets items={customs} />}
      {shops.length > 0 && (
        <>
          <h3>Local businesses</h3>
          <ul className="dd-rows">
            {shops.map((b) => (
              <li key={b.name}>
                <h4>
                  {b.name} {b.sustainable && <span className="sn-tag">Eco-friendly</span>}
                </h4>
                <p>{[b.type, b.description].filter(Boolean).join(": ")}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      {eco.length > 0 && (
        <>
          <h3>Looking after the place</h3>
          <ul className="dd-rows">
            {eco.map((s) => (
              <li key={s.name}>
                <h4>{s.name}</h4>
                <p>{s.description}</p>
                {known(s.impact) && <p>What it has done: {s.impact}</p>}
                {known(s.howToParticipate) && <p>How to join in: {s.howToParticipate}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
};

const ReadMore = (d) =>
  list(d.educationalResources).length > 0 && (
    <Section id="read" title="Read more">
      <ul className="dd-rows">
        {d.educationalResources.map((r) => (
          <li key={r.title}>
            <h3>
              {r.link ? (
                <a href={r.link} target="_blank" rel="noopener noreferrer" className="sn-link">
                  {r.title}
                </a>
              ) : (
                r.title
              )}
            </h3>
            <p>{r.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );

// The page's sections in reading order. One with nothing real to say is left out, so a page is
// exactly as long as its facts.
export const buildSections = (d) =>
  [
    { id: "about", label: "About", body: About(d) },
    { id: "do", label: "Things to do", body: ThingsToDo(d) },
    { id: "when", label: "When to go", body: When(d) },
    { id: "food", label: "Food", body: Food(d) },
    { id: "safety", label: "Permits and safety", body: Safety(d) },
    { id: "pack", label: "What to pack", body: Pack(d) },
    { id: "people", label: "People and nature", body: People(d) },
    { id: "read", label: "Read more", body: ReadMore(d) },
  ].filter((s) => s.body);
