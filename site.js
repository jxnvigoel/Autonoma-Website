// Loading screen: short, skippable, and only once per visit.
const load = document.getElementById("load");
const openSite = () => {
  load.classList.add("off");
  try { sessionStorage.setItem("seen", "1"); } catch (e) { /* private window */ }
};
setTimeout(openSite, matchMedia("(prefers-reduced-motion: reduce)").matches ? 500 : 2100);
load.addEventListener("click", openSite);
addEventListener("keydown", openSite, { once: true });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// The visitor's idea becomes the sample project in every step. It never leaves the page.
const form = $("#idea"), input = $("#idea-in");
const setIdea = (text) => {
  const t = text.trim().replace(/\s+/g, " ") || "Recipe planner";
  const name = t[0].toUpperCase() + t.slice(1);
  $$("[data-idea]").forEach((e) => (e.textContent = name));
  $$("[data-slug]").forEach((e) => (e.textContent = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "my-app"));
};
input.addEventListener("input", () => setIdea(input.value));
form.addEventListener("submit", (e) => {
  e.preventDefault();
  setIdea(input.value);
  input.blur();
  $("#how").scrollIntoView();
});

// Example ideas type themselves into the empty box.
if (!calm) {
  const ideas = ["Recipe planner", "Gym class booking", "Plant care reminders", "Study group finder"];
  let n = 0, c = ideas[0].length, back = true, wait = 14;
  setInterval(() => {
    if (document.hidden || input.value || document.activeElement === input || scrollY > innerHeight) return;
    if (wait-- > 0) return;
    c += back ? -1 : 1;
    if (c === 0) { back = false; n = (n + 1) % ideas.length; }
    if (c === ideas[n].length && !back) { back = true; wait = 22; }
    input.placeholder = ideas[n].slice(0, c) || " ";
  }, 75);
}

// Robots look at the pointer.
const bots = $$(".bot");
bots.forEach((b, i) => b.style.setProperty("--bd", `${-(i * 1.7) % 5}s`));
if (!calm) {
  let busy = false;
  addEventListener("pointermove", (e) => {
    if (busy) return;
    busy = true;
    requestAnimationFrame(() => {
      busy = false;
      const spots = bots.map((b) => b.getBoundingClientRect());
      bots.forEach((b, i) => {
        const r = spots[i];
        if (r.bottom < 0 || r.top > innerHeight) return;
        const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * 0.4), d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160);
        b.style.setProperty("--ex", `${((x / d) * 7 * k).toFixed(1)}px`);
        b.style.setProperty("--ey", `${((y / d) * 4 * k).toFixed(1)}px`);
      });
    });
  }, { passive: true });
}
// Tap a robot to hear what it does (touch screens have no hover).
const crowd = $$(".hero .crowd button");
crowd.forEach((b) => b.addEventListener("click", () => {
  const was = b.classList.contains("hi");
  crowd.forEach((o) => o.classList.remove("hi"));
  b.classList.toggle("hi", !was);
}));

// The checks step: one story fails QA, goes back, then passes everything.
const gates = $$("#gates li"), verdict = $("#verdict");
const WORD = { wait: "Waiting", run: "Checking", ok: "Passed", no: "Failed" };
const PLAY = [["run"], ["ok", "run"], ["ok", "ok", "run"], ["ok", "ok", "no"], ["run"], ["ok", "run"], ["ok", "ok", "run"], ["ok", "ok", "ok", "run"], ["ok", "ok", "ok", "ok"]];
const SAY = { 0: "Checking the story", 3: "Back to the engineer", 4: "Fixed. Checking it again", 8: "Story done" };
const playGates = () => PLAY.forEach((row, t) => setTimeout(() => {
  gates.forEach((g, i) => {
    g.dataset.s = row[i] || "wait";
    $("span", g).textContent = WORD[g.dataset.s];
  });
  if (SAY[t]) verdict.textContent = SAY[t];
}, t * 800 + (t > 3 ? 900 : 0)));

const seen = new IntersectionObserver((list) => list.forEach((e) => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target);
  e.target.classList.add("on");
  if (!calm && e.target.contains(gates[0])) playGates();
}), { threshold: 0.4 });
$$(".slab").forEach((s) => seen.observe(s));

// The office screen stands up as it scrolls into view.
const tilt = $(".tilt");
if (!calm) {
  const turn = () => {
    const r = tilt.getBoundingClientRect();
    if (r.top > innerHeight * 1.3 || r.bottom < 0) return;
    tilt.style.setProperty("--t", Math.max(0, Math.min(1, (r.top - innerHeight * 0.18) / (innerHeight * 0.75))).toFixed(3));
  };
  addEventListener("scroll", () => requestAnimationFrame(turn), { passive: true });
  addEventListener("resize", turn);
  turn();
}

// Budget brake: same limits as the app (a warning at 80%, a pause at 100%).
const spend = $("#spend"), brake = $(".brake");
const onSpend = () => {
  const v = Number(spend.value);
  spend.style.setProperty("--p", `${v}%`);
  $("#pct").textContent = `${v}%`;
  brake.classList.toggle("warn", v >= 80 && v < 100);
  brake.classList.toggle("stop", v === 100);
  const mood = v === 100 ? "Paused. Nobody works until you raise the budget." : v >= 80 ? "Warning: the budget is almost used up." : "Everyone is working.";
  if ($("#mood").textContent !== mood) $("#mood").textContent = mood;
};
spend.addEventListener("input", onSpend);
onSpend();
