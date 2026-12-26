// Die Seite laeuft nur unter ihrer eigenen Adresse. Bettet jemand sie woanders ein, bleibt nur ein Link zum Original.
if (window.top !== window.self) document.addEventListener("DOMContentLoaded", () => {
  const a = document.createElement("a");
  a.href = "https://www.pflegevoraus.de/"; a.target = "_top"; a.textContent = "Weiter zu www.pflegevoraus.de";
  a.style.cssText = "display:block;padding:40px 20px;font-size:20px";
  document.body.replaceChildren(a);
});
