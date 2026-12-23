import { parseEuros } from "../../../files/money.mjs";
import { useEffect, useState } from "react";
import type { Lang } from "../types";
import { UI } from "../i18n";

interface Props {
  /** The price in effect — the unit's own, or edited by the reader. */
  value: number;
  lang: Lang;
  onChange: (cost: number | null) => void;
}

/**
 * The unit-price field.
 *
 * The field keeps its own string instead of displaying the number
 * directly. Without that, the field couldn't be cleared: an empty value
 * would be read as zero, the price would revert to the unit's own, and
 * the number would reappear mid-keystroke. The reader would have to
 * select the whole field every time.
 */
export function PriceInput({ value, lang, onChange }: Props) {
  const [draft, setDraft] = useState(String(value));

  // An external change (item switched, price reset) overrides the draft.
  useEffect(() => {
    setDraft(old => parseEuros(old) === value ? old : String(value));
  }, [value]);

  return (
    <label className="cost">
      {UI[lang].changeIt}{" "}
      <input
        type="text"
        inputMode="decimal"
        value={draft}
        aria-label={lang === "en" ? "Unit price in euros" : "Yksikköhinta euroina"}
        onChange={e => {
          const next = e.target.value;
          setDraft(next);
          const n = parseEuros(next);
          if (n !== null) onChange(n);
        }}
        aria-invalid={!!draft && !parseEuros(draft)}
        onBlur={() => { if (!parseEuros(draft)) setDraft(String(value)); }}
      />{" "}
      {draft && !parseEuros(draft) && <small role="alert">{lang === "en" ? "Invalid price. Previous price still applies." : "Virheellinen hinta. Edellinen hinta on voimassa."}</small>}
      <span>€</span>
    </label>
  );
}
