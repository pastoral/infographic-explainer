// Text, cards and footage moves. Reads window.PLAN (beats) and builds the one paused timeline.
(() => {
  const P = window.PLAN, B = 60 / P.bpm, D = P.beats * B, tl = gsap.timeline({ paused: true }), $$ = (s, r = document) => [...r.querySelectorAll(s)], q = (id) => document.getElementById(id);
  const from = { opacity: 0, y: 46, filter: "blur(10px)" }, rise = (d) => ({ opacity: 1, y: 0, filter: "blur(0px)", duration: d, ease: "power4.out", stagger: B / 8, immediateRender: true });
  P.lines.forEach((l, i) => {
    const el = q("say" + i), a = l.at * B, b = l.out * B;
    tl.set(el, { opacity: 0 }, 0).set(el, { opacity: 1 }, a);
    if (l.place === "title") tl.fromTo($$(".w", el), { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: B / 2, immediateRender: true }, a); // one word per half beat
    else {
      const late = l.hit != null ? $$("b .w", el) : [], w = $$(".w", el).filter((x) => !late.includes(x));
      if (w.length) tl.fromTo(w, from, rise(0.42), a); // words run in 32nd notes
      if (late.length) tl.fromTo(late, from, rise(0.3), l.hit * B); // the red phrase waits for its own hit
      if (l.place === "mid") tl.fromTo(el, { scale: 1.22 }, { scale: 1, duration: 1.2, ease: "expo.out" }, a);
    }
    tl.to(el, { opacity: 0, duration: 0.16, ease: "power2.in" }, b - 0.16);
  });
  P.shots.forEach((s, i) => { if (s.black) tl.set("#black", { opacity: 1 }, s.at * B).set("#black", { opacity: 0 }, (P.shots[i + 1]?.at ?? P.beats + 1) * B); });
  let push = 0;
  P.shots.forEach((s, i) => { // footage breathes: push in, then pull out, and flashes on the cut
    if (!s.clip) return; const r = q("roll" + i), a = s.at * B, b = (P.shots[i + 1]?.at ?? P.beats) * B, z = push++ % 2 ? [1.1, 1.02] : [1.02, 1.1];
    tl.fromTo(r, { scale: z[0] }, { scale: z[1], duration: b - a, ease: "none" }, a);
    if (s.flash !== false) tl.fromTo(r, { filter: "brightness(2.1)" }, { filter: "brightness(1)", duration: 0.28, ease: "power3.out", immediateRender: false }, a);
  });
  P.cards.forEach((c, i) => {
    const el = q("card" + i), a = c.at * B, b = c.out * B; tl.set(el, { opacity: 0 }, 0);
    if (c.type === "quote") tl.fromTo(el, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.5, ease: "power4.out", immediateRender: false }, a).to($$("mark", el), { backgroundSize: "100% 88%", color: "#0b0c0e", duration: 1.5, ease: "power1.inOut" }, a + B);
    else tl.to(el, { opacity: 1, duration: 0.25 }, a);
    if (c.type === "bars") $$(".row", el).forEach((r, n) => { const at = a + B * (n * 2 + 1); tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: true }, at).fromTo(r.querySelector(".bar"), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.out", immediateRender: true }, at); });
    if (c.type === "count") { const v = { n: c.from }, p = el.querySelector("p"), show = () => { p.textContent = (c.prefix || "") + (c.year ? Math.round(v.n) : Math.round(v.n).toLocaleString("en-US")) + (c.suffix || ""); }; tl.fromTo(v, { n: c.from }, { n: c.to, duration: (c.run ?? Math.max(1, (c.out - c.at) * 0.6)) * B, ease: "power2.inOut", onUpdate: show }, a + B / 2); show(); }
    if (c.type === "steps") tl.fromTo($$(".s", el), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out", stagger: B * (c.every ?? 0.5), immediateRender: true }, a);
    if (c.type === "digits") { const d = $$("i", el), k = Math.ceil((c.keep || 0) / 10), at = (c.keepAt ?? c.at + 5) * B; tl.fromTo(d, { opacity: 0 }, { opacity: 0.7, duration: 0.05, stagger: Math.min(0.03, 1.5 / d.length), immediateRender: true }, a).fromTo(el, { scale: 1, transformOrigin: "0 0" }, { scale: 1.035, duration: b - a, ease: "none" }, a); if (k) tl.to(d.slice(k), { opacity: 0.1, duration: 0.4 }, at).to(d.slice(0, k), { color: P.accent, opacity: 1, duration: 0.4 }, at); }
    tl.to(el, { opacity: 0, duration: 0.18 }, b - 0.18);
  });
  tl.set({}, {}, D);
  window.__timelines = window.__timelines || {}; window.__timelines.main = tl;
})();
