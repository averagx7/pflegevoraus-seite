// Zählt Besuche über GoatCounter: ohne Cookies, ohne fremdes Skript, nichts wird im Browser gespeichert.
// Gesendet werden nur Seite, Titel und Herkunft (Video-Kürzel oder Name der vorigen Webseite).
(() => {
  if (location.hostname !== "www.pflegevoraus.de" || window.top !== window.self || navigator.webdriver) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return; // Wer im Browser widerspricht, wird nicht gezählt
  const video = (new URLSearchParams(location.search).get("v") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 20);
  let vorher = "";
  try { vorher = new URL(document.referrer).hostname.replace(/^www\./, ""); } catch { /* keine vorige Seite */ }
  if (vorher === "pflegevoraus.de") vorher = "";
  const melden = werte => navigator.sendBeacon("https://pflegevoraus.goatcounter.com/count?" + new URLSearchParams({ ...werte, r: video || vorher }));
  melden({ p: "besuch", e: "true" });                                        // jede Person höchstens einmal in 8 Stunden
  melden({ p: location.pathname.replace(/index\.html$/, ""), t: document.title }); // welche Seite
})();
