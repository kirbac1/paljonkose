import { parseEuros } from "../../../files/money.mjs";
import { useState } from "react";
import type { Lang } from "../types";
import { UI } from "../i18n";

interface Props { initial:number|null; lang: Lang; onSubmit: (amount: number) => void }

/**
 * The reader's own sum. Calculates in place and doesn't navigate
 * anywhere — a number picked up from a news article is the whole point
 * of this feature, and that would break if the page changed underneath it.
 */
export function OwnSum({ lang, initial, onSubmit }: Props) {
  const t = UI[lang];
  const [raw, setRaw] = useState(initial == null ? "" : String(initial));

  const amount = parseEuros(raw);
  const submit = () => {
    if (amount !== null) onSubmit(amount);
  };

  return (
    <div className="own">
      <label htmlFor="custom">{lang==="en"?"Or enter an amount":"Tai syötä oma summa"}</label>

      <div className="xrow">
        <input
          value={raw}
          onChange={e => setRaw(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") submit(); }}
          inputMode="decimal"
          aria-invalid={!!raw && amount === null}
          id="custom" placeholder="10 000"
          aria-label={lang === "en" ? "Amount in euros" : "Summa euroina"}
        />
        <button disabled={!amount} type="button" onClick={submit}>{t.ownSumBtn}</button>
      </div>
      {raw && !amount && <small role="alert">{lang === "en" ? "Enter a positive amount with up to two decimals." : "Syötä positiivinen summa, enintään kaksi desimaalia."}</small>}
    </div>
  );
}
