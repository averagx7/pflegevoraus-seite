// Die sechs Folgen. Jede geht an ihrem Tag von selbst auf: Folge 1 und 2 sofort, dann alle zwei Tage eine.
// Verschiebt sich der Postplan, nur START ändern (Tag, an dem Folge 1 gepostet wird).
const START = "2027-01-03";
const FOLGEN = [
  ["Der Umschlag", "Nachts um drei klingelt Janas Handy. In Papas Schublade liegt ein Umschlag, den sie nie öffnen wollte."],
  ["Der Schlüssel", "Im Keller steht eine Truhe. Tom darf davon nichts wissen."],
  ["Toms Geschenk", "Papa hat Tom 20.000 € geschenkt. Dann stellt das Sozialamt eine Frage."],
  ["Das Haus", "Hinter der Tür hängt ein alter Kalender. Ein Tag ist eingekreist."],
  ["Vier Mal verschoben", "Papa erzählt, warum er nie zu seinem Termin gegangen ist."],
  ["Janas Schublade", "Die durchgestrichene Frage. Und ein neuer Umschlag."]
];
const quelle = (new URLSearchParams(location.search).get("v") || "fragen").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 20) || "fragen";
const $ = id => document.getElementById(id), euro = n => n.toLocaleString("de-DE") + " €";
document.querySelectorAll(".termin").forEach(a => a.href = "./?v=" + encodeURIComponent(quelle) + "#termin");
const zeilen = [...document.querySelectorAll("#zettel > li")];
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

const tagPlus = n => { const [j, m, t] = START.split("-").map(Number); return new Date(j, m - 1, t + n); };
// Nur in der Vorschau auf dem eigenen PC: alles offen, oder mit ?tag=2027-01-07 einen Tag nachspielen
const heute = location.hostname === "localhost" ? new Date((new URLSearchParams(location.search).get("tag") || "2027-02-01") + "T12:00") 
  : new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) + "T12:00"); // deutsches Datum, egal wo das Gerät steht
const abTag = n => tagPlus(2 * (n - 2)), offen = n => n <= 2 || heute >= abTag(n);
const tagText = n => abTag(n).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
const neueste = [6, 5, 4, 3, 2].find(offen), film = $("film");
let folge = 0;
function zeige(n, start) {
  const [titel, text] = FOLGEN[n - 1], da = offen(n);
  folge = n; film.pause();
  $("t-folge").textContent = "Folge " + n + ": " + titel; $("worum").textContent = text;
  film.hidden = !da; $("bald").hidden = da; $("naechste").hidden = true;
  if (da) {
    film.poster = "assets/video/folge-" + n + ".jpg"; film.src = "assets/video/folge-" + n + ".mp4"; film.setAttribute("aria-label", "Folge " + n + ": " + titel);
    if (start) film.play().catch(() => {});
  } else $("ab-wann").textContent = "Sie öffnet am " + tagText(n) + ".";
  [...$("kommode").children].forEach((b, i) => b.setAttribute("aria-pressed", i + 1 === n));
}
FOLGEN.forEach(([titel], i) => {
  const n = i + 1, b = document.createElement("button");
  b.type = "button"; b.textContent = n; if (!offen(n)) b.className = "zu";
  b.setAttribute("aria-label", "Folge " + n + ": " + titel + (offen(n) ? "" : ", ab " + tagText(n)));
  b.addEventListener("click", () => zeige(n, true)); $("kommode").append(b);
});
$("kommode").hidden = false;
$("takt").hidden = false;
$("takt").textContent = offen(6) ? "Alle sechs Folgen sind da." : "Neue Folgen laufen hier zuerst, zwei Tage bevor sie auf TikTok und Instagram kommen.";
film.addEventListener("ended", () => { if (folge < 6) { $("naechste").textContent = "Weiter mit Folge " + (folge + 1); $("naechste").hidden = false; } });
$("naechste").addEventListener("click", () => { zeige(folge + 1, true); $("folgen").scrollIntoView({ behavior: ruhig ? "auto" : "smooth" }); });
// Wer aus Folge 3 kommt (?v=S3), sieht Folge 4. Sonst die neueste, und wenn die Serie durch ist, Folge 1.
const kam = /^S([1-6])$/i.exec(quelle);
zeige(kam ? (+kam[1] === 6 ? 1 : +kam[1] + 1) : heute >= tagPlus(10) ? 1 : neueste, false);

function oeffne(i) {
  const li = zeilen[i]; li.classList.remove("wartet");
  li.querySelector(".innen").hidden = false;
  if (i === 4) { li.classList.add("offen"); li.querySelector(".noch").hidden = true; li.querySelector(".kritzel").setAttribute("aria-hidden", "true"); li.querySelector(".kritzel").removeAttribute("role"); }
  const h = li.querySelector(".zeile"); h.tabIndex = -1; h.focus({ preventScroll: true });
  li.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: i === 4 ? "center" : "start" });
}
zeilen.forEach((li, i) => {
  li.querySelectorAll(".antworten button").forEach(b => b.addEventListener("click", () => {
    li.querySelectorAll(".antworten button").forEach(x => x.setAttribute("aria-pressed", x === b));
    li.querySelector(".kurz").textContent = b.dataset.text;
    li.querySelector(".aufloesung").hidden = false;
    li.classList.add("fertig");
  }));
  const w = li.querySelector(".weiter");
  if (w) w.addEventListener("click", () => { li.classList.add("fertig"); w.hidden = true; oeffne(i + 1); });
});

// Frage 2: Eigenanteil je Heimjahr, Schnitt Baden-Württemberg (vdek, 1.7.2026). 10.000 € darf man bei Sozialhilfe behalten.
const KOSTEN = [3657, 3297, 2816, 2216], SCHON = 10000;
function monate(geld, rente) {
  let rest = geld - SCHON, m = 0;
  if (rest <= 0) return 0;
  while (m < 1200) {
    const luecke = Math.max(0, KOSTEN[Math.min(3, Math.floor(m / 12))] - rente);
    if (m >= 36 && luecke === 0) return Infinity;
    if (luecke > rest) return Math.max(1, Math.round(m + rest / luecke)); rest -= luecke; m++;
  }
  return Infinity;
}
function dauer(m) {
  if (m < 24) return m === 1 ? "einen Monat" : m + " Monate";
  const j = Math.floor(m / 12), r = m % 12;
  return j + " Jahre" + (r ? " und " + (r === 1 ? "einen Monat" : r + " Monate") : "");
}
function rechne() {
  const geld = +$("r-geld").value, rente = +$("r-rente").value, m = monate(geld, rente);
  $("o-geld").textContent = euro(geld); $("o-rente").textContent = euro(rente);
  if (rente >= KOSTEN[0]) { $("reicht").textContent = "Die Rente reicht."; $("danach").textContent = "Nach dieser Rechnung bleibt das Ersparte unberührt."; }
  else if (geld <= SCHON) { $("reicht").textContent = "Vom ersten Monat an nicht."; $("danach").textContent = "Die Rente reicht nicht, und 10.000 € darf man behalten. Dann hilft das Sozialamt."; }
  else if (m === Infinity) { $("reicht").textContent = "Auf Dauer."; $("danach").textContent = "Ein Teil des Ersparten geht drauf, ab dem vierten Jahr reicht die Rente."; }
  else { $("reicht").textContent = "Rund " + dauer(m) + "."; $("danach").textContent = "Dann sind noch 10.000 € übrig. So viel darf man behalten, danach hilft das Sozialamt."; }
}
$("r-geld").addEventListener("input", rechne); $("r-rente").addEventListener("input", rechne); rechne();
