import type { Lang } from "../types";
export function SiteLinks({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const links = en ? [["#calculator","Calculator"],["/en/solutions/","Solutions"],["/en/overruns/","Projects"],["/en/tax-receipt/","Tax receipt"],["/en/method/","Sources"]]
    : [["#calculator","Laskuri"],["/ratkaisut/","Ratkaisut"],["/ylitykset/","Hankkeet"],["/kuitti/","Verokuitti"],["/menetelma/","Lähteet"]];
  return <nav className="links" aria-label={en?"More pages":"Muut sivut"}>
    {links.map(([href,title])=><a key={href} href={href}>{title}</a>)}
  </nav>;
}
