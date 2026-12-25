const $ = (id) => document.getElementById(id);

// Small line drawings, one per category
const EMBLEMS = {
  "growing-up": '<path class="f" d="M8 30 32 10l24 20z"/><path d="M14 30v24h36V30M27 54V40h10v14M19 36h5v6h-5zM40 36h5v6h-5zM43 19v-8h5v12"/>',
  "gilleys": '<path class="f" d="M14 24h28v32H14z"/><path d="M42 30h6a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-6M22 32v16M28 32v16M34 32v16"/><path d="M14 26c-5 0-7-4-5-7 1-3 4-4 7-3 1-5 6-8 11-6 4-3 10-1 11 3 5-1 9 3 8 7-1 4-4 6-8 6z" fill="#FBF4E2"/>',
  "hodges": '<path class="f" d="M32 6c7 0 11 4 12 9 6 0 11 5 11 11 0 7-5 11-12 11H21C14 37 9 33 9 26c0-6 5-11 11-11 1-5 5-9 12-9z"/><path d="M32 57V26M32 40l-9-8M32 35l8-7M22 57h20"/>',
  "new-orleans": '<path class="f" d="M23 18h18l-4 18H27z"/><path d="M21 18h22L32 8zM32 8V4M27 36h10M32 36v22M24 58h16M32 43c-6 0-8 3-8 6M32 43c6 0 8 3 8 6M32 22v8"/>',
  "service": '<path class="f" d="m32 27 4.400 9.500 10.300 1.300-7.600 7.100 2 10.200L32 50l-9.100 5.100 2-10.200-7.600-7.100 10.300-1.300z"/><path d="M21 6h22v13l-11 8-11-8zM28 6v18M36 6v18"/>',
  "love-family": '<path class="f" d="M32 19s-8-4.500-8-9.500A4.300 4.300 0 0 1 32 7a4.300 4.300 0 0 1 8 2.500c0 5-8 9.500-8 9.500z"/><circle cx="23" cy="41" r="14"/><circle cx="41" cy="41" r="14"/>',
  "world": '<path class="f" d="M8 22h48v32H8z"/><path d="M24 22v-8h16v8M17 22v32M47 22v32M8 54v3M56 54v3"/><circle cx="32" cy="38" r="6" fill="#FBF4E2"/>',
  "birds": '<path class="f" d="M14 23c0-7 5-12 11-12 6 0 10 4 11 9 2 8 9 13 20 19-8 5-18 7-26 5-9-2-16-10-16-21z"/><path d="M14 20 6 23l8 3M27 30c3 6 10 9 18 9M28 44l-2 9M35 45l-1 8M8 54c14-2 32-2 48 0"/><circle cx="23" cy="19" r="1.300" fill="#FBF4E2" stroke="#FBF4E2"/>',
  "food": '<path class="f" d="M20 21h24c0 9-4 15-12 15s-12-6-12-15z"/><path d="M21 8h22l1 13c0 9-4 15-12 15s-12-6-12-15zM32 36v20M22 56h20"/>',
  "loves": '<path class="f" d="M5 42c0-7 4-9 13-10l8-9c1-1 2-1.500 4-1.500h8c3 0 5 1 7 3l6 7c5 1 8 4 8 9v4H5z"/><path d="M22 32h27M36 22v10M5 44h54M53 37h4" /><circle cx="18" cy="45" r="6.500" fill="#FBF4E2"/><circle cx="46" cy="45" r="6.500" fill="#FBF4E2"/><path d="M18 45h.01M46 45h.01"/>',
  "dogs-baseball": '<circle cx="32" cy="32" r="23" fill="#FBF4E2"/><path d="M17 14.500c8 10 8 25 0 35M47 14.500c-8 10-8 25 0 35" stroke="#B04C0E"/><path d="m18 22 6-3M20.500 29l6-1M20.500 35l6 1M18 42l6 3M46 22l-6-3M43.500 29l-6-1M43.500 35l-6 1M46 42l-6 3" stroke="#B04C0E"/>',
  "matters": '<path class="f" d="M25 28h14v24H25z"/><path d="M32 28v-5M32 23c-5-3-5-8 0-15 5 7 5 12 0 15zM17 52h30c0 4-4 6-8 6H25c-4 0-8-2-8-6zM47 53c6-1 7-8 1-8"/>',
};
const emblem = (id) => `<svg class="emblem" viewBox="0 0 64 64" aria-hidden="true">${EMBLEMS[id] || ""}</svg>`;

// Flatten the deck; a question's own words are its id
const CARDS = DECK.flatMap((c) => c.questions.map(([who, text]) => ({ who, text, cat: c })));
const byText = new Map(CARDS.map((c) => [c.text, c]));
const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const FOR = { nana: "For Nana", papa: "For Papa", both: "For either of them" };

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const store = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: keep going without saving */ }
};

let who = load("who", "both");
let saved = load("saved", []).filter((t) => byText.has(t));
let session = load("session", null); // { deck, who, order: [question text], i }
if (session) {
  session.order = session.order.filter((t) => byText.has(t));
  session.i = Math.min(session.i, session.order.length);
  if (!session.order.length) session = null;
}
let busy = false;

const matching = (deckId) => CARDS.filter((c) =>
  (deckId === "all" || c.cat.id === deckId) && (who === "both" || c.who === "both" || c.who === who));
const deckName = (id) => id === "all" ? "Every question" : DECK.find((d) => d.id === id)?.name || "";
const shuffled = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function show(screen) {
  for (const id of ["home", "deck", "saved"]) $(id).hidden = id !== screen;
  store("screen", screen);
  window.scrollTo(0, 0);
  if (screen === "home") renderHome();
  if (screen === "deck") renderDeck();
  if (screen === "saved") renderSaved();
}

function renderHome() {
  document.querySelector(`input[name=who][value=${who}]`).checked = true;
  $("all").textContent = `Shuffle all ${matching("all").length} questions`;
  const canResume = session && session.i > 0 && session.i < session.order.length;
  $("resume").hidden = !canResume;
  if (canResume) $("resume").textContent = `Continue ${deckName(session.deck)}, card ${session.i + 1}`;
  $("open-saved").textContent = saved.length ? `Saved questions (${saved.length})` : "Saved questions";
  $("categories").innerHTML = DECK.map((c) => {
    const n = matching(c.id).length;
    return `<button type="button" class="category print" style="--cat:${c.color}" data-deck="${c.id}">
      ${emblem(c.id)}<b>${esc(c.name)}</b><small>${n} ${n === 1 ? "card" : "cards"}</small></button>`;
  }).join("");
}

function start(deckId) {
  session = { deck: deckId, who, order: shuffled(matching(deckId)).map((c) => c.text), i: 0 };
  store("session", session);
  show("deck");
}

function cardHTML(i, top) {
  if (i > session.order.length) return "";
  const cls = `card print${top ? " top" : ""}`;
  const hide = top ? "" : ' aria-hidden="true" inert';
  if (i === session.order.length) {
    const last = byText.get(session.order[i - 1]);
    return `<article class="${cls}" style="--cat:${last.cat.color}"${hide}>
      <p class="q">That's the whole deck.</p>
      <button type="button" class="primary" data-act="again">Shuffle and start over</button>
      <button type="button" class="secondary" data-act="home">Pick another deck</button></article>`;
  }
  const c = byText.get(session.order[i]);
  return `<article class="${cls}" style="--cat:${c.cat.color}"${hide}>
    ${emblem(c.cat.id)}<p class="cat">${esc(c.cat.name)}</p>
    <p class="q">${esc(c.text)}</p><p class="for">${FOR[c.who]}</p></article>`;
}

function renderDeck() {
  const { order, i } = session;
  const done = i >= order.length;
  // Last in the DOM sits on top of the stack
  $("stack").innerHTML = cardHTML(i + 2) + cardHTML(i + 1) + cardHTML(i, true);
  $("count").textContent = done ? "" : `${i + 1} of ${order.length}`;
  $("live").textContent = done ? "That's the whole deck." : order[i];
  $("back").disabled = i === 0;
  $("next").disabled = done;
  $("save").disabled = done;
  const isSaved = !done && saved.includes(order[i]);
  $("save").setAttribute("aria-pressed", isSaved);
  $("save").querySelector("span").textContent = isSaved ? "Saved" : "Save";
  store("session", session);
}

const topCard = () => $("stack").querySelector(".top");
const settle = (fn) => { busy = true; setTimeout(() => { busy = false; fn(); }, 260); };

function next(direction = -1, dy = 0) {
  if (busy || session.i >= session.order.length) return;
  const card = topCard();
  card.classList.add("moving");
  card.style.transform = `translate(${direction * 130}vw, ${dy}px) rotate(${direction * 14}deg)`;
  settle(() => { session.i++; renderDeck(); });
}

function back() {
  if (busy || session.i === 0) return;
  session.i--;
  renderDeck();
  const card = topCard();
  card.style.transform = "translateX(-130vw) rotate(-14deg)";
  card.getBoundingClientRect(); // commit the start position before animating
  card.classList.add("moving");
  card.style.transform = "";
  settle(() => {});
}

function reshuffle() {
  if (busy) return;
  session.order = shuffled(session.order);
  session.i = 0;
  renderDeck();
}

function toggleSaved(text) {
  saved = saved.includes(text) ? saved.filter((t) => t !== text) : [text, ...saved];
  store("saved", saved);
}

function renderSaved() {
  $("saved-list").innerHTML = saved.length
    ? `<ul>${saved.map((t, i) => {
        const c = byText.get(t);
        return `<li style="--cat:${c.cat.color}"><p>${esc(t)}</p><button type="button" data-remove="${i}">Remove</button></li>`;
      }).join("")}</ul>`
    : '<p class="empty">Nothing saved yet. Tap the heart under a card to keep it here.</p>';
}

// Swiping
let drag = null;
$("stack").addEventListener("pointerdown", (e) => {
  if (busy || !e.isPrimary || e.target.closest("button")) return;
  const card = e.target.closest(".top");
  if (!card || session.i >= session.order.length) return;
  drag = { card, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
  card.setPointerCapture(e.pointerId);
});
$("stack").addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = (e.clientY - drag.y) * 0.3;
  drag.card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 22}deg)`;
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { card, x, y, t } = drag;
  drag = null;
  const dx = e.clientX - x, dy = (e.clientY - y) * 0.3;
  const flick = Math.abs(dx) > 30 && Math.abs(dx) / (e.timeStamp - t) > 0.45;
  if (e.type === "pointerup" && (Math.abs(dx) > 90 || flick)) return next(Math.sign(dx), dy);
  card.classList.add("moving");
  card.style.transform = "";
  setTimeout(() => card.classList.remove("moving"), 260);
}
$("stack").addEventListener("pointerup", endDrag);
$("stack").addEventListener("pointercancel", endDrag);

// Buttons
$("stack").addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (act === "again") reshuffle();
  if (act === "home") show("home");
});
$("next").addEventListener("click", () => next());
$("back").addEventListener("click", back);
$("shuffle").addEventListener("click", reshuffle);
$("save").addEventListener("click", () => {
  if (busy) return;
  toggleSaved(session.order[session.i]);
  const on = saved.includes(session.order[session.i]);
  $("save").setAttribute("aria-pressed", on);
  $("save").querySelector("span").textContent = on ? "Saved" : "Save";
});
$("all").addEventListener("click", () => start("all"));
$("resume").addEventListener("click", () => show("deck"));
$("open-saved").addEventListener("click", () => show("saved"));
$("categories").addEventListener("click", (e) => {
  const tile = e.target.closest("[data-deck]");
  if (tile) start(tile.dataset.deck);
});
$("saved-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-remove]");
  if (b) { toggleSaved(saved[b.dataset.remove]); renderSaved(); }
});
document.querySelectorAll(".to-home").forEach((b) => b.addEventListener("click", () => { if (!busy) show("home"); }));
document.querySelectorAll("input[name=who]").forEach((r) => r.addEventListener("change", () => {
  who = r.value;
  store("who", who);
  renderHome();
}));
document.addEventListener("keydown", (e) => {
  if ($("deck").hidden) return;
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft") back();
});

const last = load("screen", "home");
show(last === "deck" && !session ? "home" : last);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
