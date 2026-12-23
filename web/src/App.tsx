import { useCallback, useMemo, useState } from "react";
import type { Item } from "./types";
import { UI } from "./i18n";
import { useData } from "./hooks/useData";
import { useLang } from "./hooks/useLang";
import { OWN_ID, bestUnitFor, calculate, comboPath, comparableItems } from "./lib/calc";
import { Calculator } from "./components/Calculator";
import { ScopeChips } from "./components/ScopeChips";
import { OwnSum } from "./components/OwnSum";
import { BudgetTicker } from "./components/BudgetTicker";
import { SiteLinks } from "./components/SiteLinks";
import { News, TopNav } from "./components/News";

export default function App() {
  const [lang, toggleLang] = useLang();
  const { status, data } = useData();
  const t = UI[lang];

  const [scope, setScope] = useState("kaikki");
  const [itemId, setItemId] = useState<string | null>(null);
  const [unitId, setUnitId] = useState<string | null>(null);
  /** null = use the unit's own price. A number = the reader has edited it. */
  const [cost, setCost] = useState<number | null>(null);
  const [own, setOwn] = useState<Item | null>(null);
  const [shareLabel, setShareLabel] = useState<string>(t.copy);

  const all = useMemo(() => comparableItems(data), [data]);
  const visible = useMemo(
    () => (scope === "kaikki" ? all : all.filter(i => i.scope === scope)),
    [all, scope]
  );

  /* Empty data is a real possibility: the API can return a list with no
     items. Handled explicitly rather than with a "!" operator — otherwise
     the bug would only show up at runtime, in the wrong place. */
  const item = (own && itemId === OWN_ID ? own : all.find(i => i.id === itemId))
    ?? visible[0] ?? all[0] ?? null;
  const unit = data.units.find(u => u.id === unitId) ?? data.units[0] ?? null;

  const calc = useMemo(
    () => (item && unit ? calculate(item, unit, cost ?? undefined) : null),
    [item, unit, cost]
  );

  const pickItem = useCallback((id: string) => {
    setItemId(id);
    setCost(null);        // an edited price must not carry over to a different item
  }, []);

  const pickScope = useCallback((s: string) => {
    setScope(s);
    const first = (s === "kaikki" ? all : all.filter(i => i.scope === s))[0];
    if (first) { setItemId(first.id); setCost(null); }
  }, [all]);

  /**
   * The reader's own sum. A small number doesn't fit an expensive unit,
   * so the cheapest one that yields at least one is picked — otherwise
   * a zero would show up.
   */
  const submitOwn = useCallback((amount: number) => {
    const synthetic: Item = {
      id: OWN_ID, scope: "valtio", vakiluku: data.vakiluku,
      label: UI.fi.ownSumLabel, label_en: UI.en.ownSumLabel,
      amount, note: UI.fi.ownSumNote, note_en: UI.en.ownSumNote,
      status: "kasin"
    };
    setOwn(synthetic);
    setItemId(OWN_ID);
    setCost(null);
    const best = bestUnitFor(amount, data.units);
    if (best) setUnitId(best.id);
  }, [data]);

  const share = useCallback(async () => {
    if (!calc) return;
    // Every real calculation has its own, server-rendered page (same
    // figures, correct og:image) — share that, not the homepage's
    // generic address, which wouldn't say what the reader was just looking at.
    //
    // The origin comes from the server's canonical `site`, not from
    // location.origin: the app answers on more than one hostname, and a
    // reader who arrived on an alternate one would otherwise copy a link
    // back to that alternate.
    const origin = (data.site ?? window.location.origin).replace(/\/$/, "");
    const path = comboPath(calc, lang);
    const url = path ? `${origin}${path}` : window.location.href;

    // On a phone the system's own share sheet reaches WhatsApp, Instagram and
    // the rest in one tap. Closing it is not an error.
    if (typeof navigator.share === "function" && window.matchMedia?.("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: t.title, url });
        return;
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
      }
    }

    // The clipboard gets the bare URL and nothing else. A sentence with the
    // link buried at the end cannot be pasted into an address bar, and some
    // apps decline to turn it into a link at all. The figures are already on
    // the page being linked to, and in its share image.
    try {
      await navigator.clipboard.writeText(url);
      setShareLabel(t.copied);
    } catch {
      setShareLabel(t.copyFailed);
    }
    window.setTimeout(() => setShareLabel(t.copy), 2000);
  }, [calc, lang, t, data.site]);

  const budget = all.find(i => i.id === "koko")?.amount ?? 91_836_719_000;

  if (!calc) {
    return (
      <div className="wrap">
        <h1>{t.title}</h1>
        <p className="sub" role="status">{t.loading}</p>
      </div>
    );
  }

  return (
    <div className="wrap">
      <div className="top">
        <TopNav lang={lang} />
        <button type="button" className="langsw" onClick={toggleLang}>
          {t.otherLang}
        </button>
      </div>

      <h1>{t.title}</h1>
      <p className="sub">{t.tagline}</p>

      {status === "stale" && <p className="warn" role="status">{t.loadFailed}</p>}

      <ScopeChips data={data} lang={lang} value={scope} onChange={pickScope} />

      <Calculator
        data={data} lang={lang} items={visible} calc={calc}
        onItem={pickItem}
        onUnit={id => setUnitId(id)}
        onCost={setCost}
        onShare={share}
        shareLabel={shareLabel}
      />

      <News lang={lang} />
      <OwnSum lang={lang} onSubmit={submitOwn} />
      <BudgetTicker annualBudget={budget} lang={lang} />
      <SiteLinks lang={lang} />
    </div>
  );
}
