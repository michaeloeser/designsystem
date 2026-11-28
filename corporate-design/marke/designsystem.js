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
    const k = ease(Math.max(0, p)) * 1.25;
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
