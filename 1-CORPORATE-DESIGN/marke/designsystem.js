/* Pixel-Einblendung wie auf michaeloeser.com, für Video umgedreht: Auf der Website löst sich ein Schleier
   in Hintergrundfarbe auf, hier baut sich die Schrift selbst Korn für Korn auf. Das funktioniert auf jedem Hintergrund.
   pixel(el) gibt eine Funktion zurück, die den Stand von 0 bis 1 setzt. Weil sie nur vom Stand abhängt
   (Zufall mit festem Startwert), kann HyperFrames/GSAP sie bildgenau steuern, z. B.:
     const setze = pixel(titel); setze(0);
     tl.to({p: 0}, {p: 1, duration: .7, ease: 'none', onUpdate() { setze(this.targets()[0].p); }}, 1.2); */
function pixel(el, startwert = 1) {
  const w = el.offsetWidth, h = el.offsetHeight, g = Math.max(2, Math.round(h / 18)); // Korngröße wächst mit der Schrift
  const spalten = Math.ceil(w / g), zeilen = Math.ceil(h / g);
  let s = startwert * 7919;
  const zufall = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  // wie auf der Website: Zufall plus leichter Zug von links nach rechts
  const korn = Array.from({length: spalten * zeilen}, (_, i) => zufall() * .75 + (i % spalten) / spalten * .25);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const ease = k => 1 - Math.pow(1 - k, 3);
  return p => {
    if (p >= 1) { el.style.maskImage = el.style.webkitMaskImage = el.style.filter = ''; return; }
    const k = ease(Math.max(0, p)) * 1.25 - 1 / 18; // −1/18: bei Stand 0 kein Korn sichtbar (vorher standen Pixel schon vor der Einblendung)
    x.clearRect(0, 0, w, h);
    korn.forEach((n, i) => {
      const a = 1 - Math.min(1, Math.max(0, (n - k) * 18));
      if (a) { x.globalAlpha = a; x.fillRect((i % spalten) * g, (i / spalten | 0) * g, g, g); }
    });
    el.style.maskImage = el.style.webkitMaskImage = `url(${c.toDataURL()})`;
    el.style.maskSize = el.style.webkitMaskSize = '100% 100%';
    el.style.filter = `blur(${(1 - ease(Math.max(0, p))) * h * .03}px)`; // wird dabei aus leichter Unschärfe scharf
  };
}

/* Kontrast für freistehende Schrift: misst, wie hell das Bild (img, video oder canvas, object-fit:cover)
   hinter el ist, und setzt .v-auf-hell (dunkle Schrift) oder .v-auf-dunkel (helle Schrift).
   Gemessen wird die helle Seite (75. Perzentil), damit ein heller Fleck wie ein Fenster nicht untergeht.
   Bei Video je Einblendung einmal am hellsten Moment aufrufen oder pro Bild in der Timeline. */
function kontrast(el, quelle) {
  const buehne = el.closest('.v-buehne'), B = buehne.getBoundingClientRect(), R = el.getBoundingClientRect();
  const sw = quelle.videoWidth || quelle.naturalWidth || quelle.width, sh = quelle.videoHeight || quelle.naturalHeight || quelle.height;
  const m = Math.max(B.width / sw, B.height / sh), ox = (B.width - sw * m) / 2, oy = (B.height - sh * m) / 2;
  const x = (R.left - B.left - ox) / m, y = (R.top - B.top - oy) / m, w = R.width / m, h = R.height / m;
  const c = document.createElement('canvas'); c.width = 48; c.height = Math.max(4, Math.round(48 * h / w));
  const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(quelle, x, y, w, h, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data, hell = [];
  for (let i = 0; i < d.length; i += 4) hell.push((.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255);
  hell.sort((a, b) => a - b);
  const wert = hell[Math.floor(hell.length * .75)], aufHell = wert > .55;
  el.classList.toggle('v-auf-hell', aufHell); el.classList.toggle('v-auf-dunkel', !aufHell);
  return wert;
}
