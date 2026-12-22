import { useEffect, useState } from "react";
import type { Lang } from "../types";
import { num } from "../lib/format";

interface Story {
  id: string; otsikko: string; summa: number | null; alue: string;
  vertailu: { n: number; mita: string } | null;
}

/**
 * The newest stories. If there are none, or the request fails, nothing is
 * shown: the calculator is the page, and an empty box would only get in its
 * way. Stories exist in Finnish only, so the English page says so.
 */
export function News({ lang }: { lang: Lang }) {
  const [stories, setStories] = useState<Story[]>([]);

  useEffect(() => {
    const ac = new AbortController();
    fetch("/api/uutiset", { signal: ac.signal })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { jutut?: Story[] }) => setStories(Array.isArray(d.jutut) ? d.jutut : []))
      .catch(() => { /* the page works without news */ });
    return () => ac.abort();
  }, []);

  if (!stories.length) return null;
  return (
    <section className="news" aria-labelledby="news-h">
      <h2 id="news-h">{lang === "en" ? "In the news (in Finnish)" : "Uutisissa nyt"}</h2>
      {stories.map(s => (
        <a key={s.id} className="newsitem" href={`/uutiset/${s.id}/`} lang="fi">
          <span className="newsarea">{s.alue}</span>
          <strong>{s.otsikko}</strong>
          {s.vertailu && <span className="newsalt">= {num(s.vertailu.n, "fi")} {s.vertailu.mita}</span>}
        </a>
      ))}
      <a className="newsall" href="/uutiset/">{lang === "en" ? "All stories" : "Kaikki uutiset"} →</a>
    </section>
  );
}

const NAV = {
  fi: { label: "Sivut", links: [["/uutiset/", "Uutiset"], ["/tietokanta/", "Tietokanta"], ["/suomi/", "Suomi nyt"], ["/tilaa/", "Tilaa kirje"]] },
  en: { label: "Pages", links: [["/uutiset/", "News"], ["/tietokanta/", "Database"], ["/suomi/", "Finland now"], ["/tilaa/", "Newsletter"]] }
} as const;

export function TopNav({ lang }: { lang: Lang }) {
  return (
    <nav className="topnav" aria-label={NAV[lang].label}>
      {NAV[lang].links.map(([href, text]) => <a key={href} href={href}>{text}</a>)}
    </nav>
  );
}
