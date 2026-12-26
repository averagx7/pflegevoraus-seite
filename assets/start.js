const FORM = {
  action: "https://docs.google.com/forms/d/e/1FAIpQLSe5KHrZ9rqcv0RkcUakH8OPa6S50ARgcc3g07IZ1VsMI88ACg/formResponse",
  name: "entry.803176111", email: "entry.1984451156", fuerwen: "entry.1252581893",
  einwilligung: "entry.873782073", text: "entry.868165284", quelle: "entry.1266944468"
};
const EINWILLIGUNG_VERSION = "E-Mail-Einwilligung v3 (25.12.2026)";
const CAL_INFOMAIL = { feld: "a3", antwort: "Ja, schicken Sie mir zusätzlich Infos per E-Mail" };
const CALENDLY = "https://calendly.com/pflegevoraus/telefonat-vereinbaren";

// Video-Kürzel an die Fragen-Seite weitergeben
document.getElementById('aus-video').href = 'fragen.html' + location.search;
const quelle = (new URLSearchParams(location.search).get("v") || "direkt").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 20) || "direkt";
const $ = id => document.getElementById(id);

// Wegwahl
const telBox = $("weg-tel"), mailBox = $("weg-mail");
function zeigeWeg(tel, scrollen) {
  $(tel ? "w-tel" : "w-mail").checked = true;
  telBox.hidden = !tel; mailBox.hidden = tel;
  if (scrollen) (tel ? telBox : mailBox).scrollIntoView({ behavior: "smooth", block: "start" });
}
$("w-tel").addEventListener("change", () => zeigeWeg(true, true));
$("w-mail").addEventListener("change", () => zeigeWeg(false, true));
// Telefon ist vorausgewählt (Hauptweg); pflegevoraus.de/#email öffnet den E-Mail-Weg
zeigeWeg(location.hash !== "#email", false);
// pflegevoraus.de/#termin (Knöpfe der Fragen-Seite) springt ohne Umweg zur Terminauswahl
if (location.hash === "#termin") {
  const start = Date.now(); let los = true;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(e => addEventListener(e, () => los = false, { once: true, passive: true }));
  const hin = () => {                                   // nachziehen, bis die Seite fertig aufgebaut ist; hört auf, sobald jemand selbst scrollt
    if (los && Math.abs(telBox.getBoundingClientRect().top - 12) > 4) telBox.scrollIntoView({ behavior: "instant", block: "start" });
    if (los && Date.now() - start < 2500) setTimeout(hin, 80);
  };
  hin();
}

// Calendly erst nach Klick laden (2-Klick)
const calParams = "?hide_gdpr_banner=1&hide_event_type_details=1&locale=de"
  + "&primary_color=14523f&text_color=17241e"
  + "&embed_type=Inline&embed_domain=" + encodeURIComponent(location.hostname || "pflegevoraus.de")
  + "&utm_source=pflegevoraus.de&utm_medium=website&utm_content=" + encodeURIComponent(quelle);
function calLink() {
  $("cal-link").href = CALENDLY + "?locale=de&utm_source=pflegevoraus.de&utm_medium=website&utm_content=" + encodeURIComponent(quelle)
    + ($("t-mail").checked ? "&" + CAL_INFOMAIL.feld + "=" + encodeURIComponent(CAL_INFOMAIL.antwort) : "");
}
function calSrc() {
  return CALENDLY + calParams + ($("t-mail").checked ? "&" + CAL_INFOMAIL.feld + "=" + encodeURIComponent(CAL_INFOMAIL.antwort) : "");
}
calLink();
// Häkchen bleibt sichtbar; wird es nach dem Laden geändert, lädt Calendly mit der neuen Auswahl neu
$("t-mail").addEventListener("change", () => {
  calLink();
  const fr = document.querySelector("#calendly iframe");
  if (fr) fr.src = calSrc();
});
$("cal-laden").addEventListener("click", () => {
  const box = $("calendly");
  box.hidden = false; $("cal-zustimmung").hidden = true; $("cal-ausweich").hidden = false;
  const fr = document.createElement("iframe");
  fr.title = "Termin aussuchen"; fr.src = calSrc(); fr.referrerPolicy = "strict-origin-when-cross-origin";
  box.replaceChildren(fr);
});
// Calendly meldet Höhe und Buchung (postMessage)
window.addEventListener("message", (e) => {
  if (e.origin !== "https://calendly.com" || !e.data || typeof e.data.event !== "string") return;
  if (e.data.event === "calendly.page_height") {
    const h = parseInt(e.data.payload && e.data.payload.height, 10);
    if (h > 300) $("calendly").style.height = Math.min(h, 2000) + "px";
  }
  if (e.data.event === "calendly.event_scheduled") {
    $("cal-danke").hidden = false; $("cal-ausweich").hidden = true;
  }
});

// Unsichtbare Zeichen raus, Leerzeichen zusammenfassen, keine Formelzeichen am Anfang (Tabellen)
const sauber = t => t.normalize("NFC").replace(/[\p{Cc}\p{Cf}\p{Co}\p{Zl}\p{Zp}]/gu, " ").replace(/\s+/g, " ").trim().replace(/^[=+\-@\s]+/, "");
const geladen = Date.now();

$("mailform").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, fehler = $("f-fehler");
  if (f.website.value) return; // Spam-Falle
  if ($("f-senden").disabled) return; // läuft schon, doppeltes Tippen zählt nicht
  const name = sauber(f.name.value).slice(0, 100), mail = f.email.value.replace(/[\p{C}\s]/gu, "").slice(0, 150), wen = f.fuerwen.value;
  let msg = "", feld = null;
  if (!/\p{L}/u.test(name)) { msg = "Bitte geben Sie Ihren Namen an."; feld = f.name; }
  else if (/https?:|www\.|[<>{}\[\]\\]|\/\//i.test(name)) { msg = "Bitte geben Sie hier nur Ihren Namen an."; feld = f.name; }
  else if (!/^[^\s@<>",;:()=+-][^\s@<>",;:()]*@[^\s@<>"',;:()]+\.[\p{L}0-9-]{2,}$/u.test(mail) || mail.includes("..")) { msg = "Bitte prüfen Sie Ihre E-Mail-Adresse."; feld = f.email; }
  else if (!wen) { msg = "Bitte wählen Sie, für wen Sie sich interessieren."; feld = f.fuerwen; }
  else if (!f.einwilligung.checked) { msg = "Bitte setzen Sie das Häkchen, damit wir Ihnen schreiben dürfen."; feld = f.einwilligung; }
  else if (Date.now() - geladen < 3000) msg = "Bitte tippen Sie noch einmal auf „Infos anfordern“."; // so schnell ist nur ein Programm
  else if (navigator.onLine === false) msg = "Sie sind gerade offline. Ihre Angaben bleiben stehen, versuchen Sie es gleich noch einmal.";
  if (msg) { fehler.textContent = msg; fehler.hidden = false; if (feld) feld.focus(); return; }
  fehler.hidden = true;
  const btn = $("f-senden"); btn.disabled = true; btn.textContent = "Wird gesendet …";
  const d = new URLSearchParams();
  d.append(FORM.name, name); d.append(FORM.email, mail); d.append(FORM.fuerwen, wen);
  d.append(FORM.einwilligung, "Ja");
  d.append(FORM.text, EINWILLIGUNG_VERSION + ": " + $("f-ok-text").textContent.replace(/\s+/g, " ").trim());
  d.append(FORM.quelle, quelle);
  const stopp = new AbortController(), uhr = setTimeout(() => stopp.abort(), 15000); // hängt das Netz, nach 15 Sekunden ehrlich Bescheid geben
  try {
    if (FORM.action.indexOf("https://docs.google.com/forms/") !== 0) throw new Error("Formular noch nicht eingerichtet");
    await fetch(FORM.action, { method: "POST", mode: "no-cors", body: d, signal: stopp.signal, credentials: "omit" });
    f.hidden = true; $("danke").hidden = false;
    $("danke").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (err) {
    btn.disabled = false; btn.textContent = "Infos anfordern";
    fehler.innerHTML = 'Das hat leider nicht geklappt. Schreiben Sie uns gern direkt an <a href="mailto:info@pflegevoraus.de">info@pflegevoraus.de</a>.'; fehler.hidden = false;
  } finally { clearTimeout(uhr); }
});

// Leiste unten (nur Handy): erscheint nach dem ersten Knopf, verschwindet im Kontaktbereich
if ("IntersectionObserver" in window) {
  const leiste = $("leiste"); let heroSichtbar = true, kontaktSichtbar = false;
  const upd = () => leiste.classList.toggle("an", !heroSichtbar && !kontaktSichtbar);
  new IntersectionObserver(([x]) => { heroSichtbar = x.isIntersecting || x.boundingClientRect.top > 0; upd(); }).observe($("hero-btn"));
  new IntersectionObserver(([x]) => { kontaktSichtbar = x.isIntersecting; upd(); }, { rootMargin: "0px 0px -30% 0px" }).observe($("kontakt"));
}
