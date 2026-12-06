{
const P = window.PRODUCTS, S = window.SHOP, L0 = S.links.instagram;
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const money = c => new Intl.NumberFormat("en-CA", { style: "currency", currency: S.currency.toUpperCase() }).format(c / 100);
const byId = Object.fromEntries(P.map(p => [p.id, p]));
const SALE = S.sale && S.sale.on && S.sale.percent > 0 ? S.sale : null;
const now = p => SALE ? Math.round(p.price * (100 - SALE.percent) / 100) : p.price;
const priceHTML = p => SALE ? `<span class="price sale">${money(now(p))}</span><span class="was">${money(p.price)}</span>` : `<span class="price">${money(p.price)}</span>`;

/* ---------- illustrations in the logo's style ---------- */
const K = "#1c1d33", R = "#dc3a1f", B = "#1f4fa3", Y = "#ffb400", G = "#1e8a4c", W = "#ffffff";
const o = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ros = (x, y, s, pc = R, lc = G) => {
  let p = "";
  for (let i = 0; i < 8; i++) p += `<ellipse cx="0" cy="-9" rx="3.6" ry="7" fill="${i % 2 ? lc : pc}" transform="rotate(${i * 45})" stroke="${K}" stroke-width="1.6"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${p}<circle r="5" fill="${Y}" stroke="${K}" stroke-width="1.6"/><circle r="2" fill="${B}"/></g>`;
};
const wheel = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="${Y}"/>`;
const base = `<rect x="8" y="88" width="104" height="6" rx="3" fill="${K}" opacity=".15"/>`;
const minaret = (x, h, w = 7) => `<path d="M${x} 90V${90 - h}h${w}V90" fill="${W}" ${o}/><path d="M${x - 1} ${90 - h}l${w / 2 + 1} -10 ${w / 2 + 1} 10z" fill="${Y}" ${o}/>`;
const ART = {
  truck: () => `${base}<path d="M8 74V34q0-6 6-6h56v46z" fill="${R}" ${o}/><path d="M14 34h50" stroke="${Y}" stroke-width="5"/>${ros(39,54,1)}<path d="M70 74V40h22l16 16v18z" fill="${B}" ${o}/><path d="M76 46h14l10 10H76z" fill="#cfe0ff" ${o}/><path d="M70 40q11-16 22 0" fill="${Y}" ${o}/>${wheel(26,80)}${wheel(92,80)}`,
  rickshaw: () => `${base}<path d="M22 70V40q0-16 30-16h18q16 0 20 18v28z" fill="${G}" ${o}/><path d="M30 46h22v18H30z" fill="#cfe0ff" ${o}/><path d="M22 70h76v8H22z" fill="${R}" ${o}/>${ros(76,52,.75,Y,R)}<path d="M90 70l14 -2" ${o}/>${wheel(32,82)}${wheel(88,82)}`,
  bus: () => `${base}<rect x="6" y="30" width="108" height="46" rx="8" fill="${Y}" ${o}/><path d="M6 44h108" stroke="${R}" stroke-width="5"/>${[18,38,58,78].map(x=>`<rect x="${x}" y="50" width="14" height="12" rx="2" fill="${B}" ${o}/>`).join("")}<rect x="96" y="50" width="12" height="20" rx="2" fill="#cfe0ff" ${o}/><path d="M14 30q46-14 92 0" fill="${G}" ${o}/>${wheel(28,80)}${wheel(92,80)}`,
  tonga: () => `${base}<path d="M54 34q20-14 50 0v6H54z" fill="${R}" ${o}/><path d="M58 40v20M100 40v20" ${o}/><path d="M52 60h56v10H52z" fill="${Y}" ${o}/><circle cx="80" cy="78" r="12" fill="${W}" stroke="${K}" stroke-width="4"/><circle cx="80" cy="78" r="3" fill="${K}"/><path d="M80 67v22M69 78h22" stroke="${K}" stroke-width="2"/><path d="M52 64L40 58" ${o}/><path d="M20 64v24M25 65v23M36 65v23M41 62v26" stroke="${K}" stroke-width="4" stroke-linecap="round"/><ellipse cx="30" cy="58" rx="15" ry="9" fill="${W}" ${o}/><path d="M18 56L13 37q0-4 5-4l4 2 6 19z" fill="${W}" ${o}/><path d="M14 37L5 44q-1 4 4 4l9-5z" fill="${W}" ${o}/><path d="M17 34q4-2 9 8l2 8" fill="none" stroke="${Y}" stroke-width="3"/><path d="M27 52h10v10H27z" fill="${R}" ${o}/><path d="M45 55q8 4 3 16" fill="none" ${o}/>`,
  cntower: () => `${base}<path d="M57 88l1-50h4l1 50z" fill="${W}" ${o}/><ellipse cx="60" cy="38" rx="11" ry="6" fill="${R}" ${o}/><path d="M58 32V12h4v20z" fill="${W}" ${o}/><path d="M60 12V4" ${o}/><path d="M48 88l10-30M72 88l-10-30" ${o}/><path d="M20 88V70h10v18zM86 88V64h12v24zM32 88V76h8v12z" fill="#efe6d6" ${o}/>`,
  eiffel: () => `${base}<path d="M36 88q14-30 20-74h8q6 44 20 74h-12q-6-14-12-14t-12 14z" fill="${B}" ${o}/><path d="M44 62h32M49 44h22M53 28h14" stroke="${Y}" stroke-width="3"/><path d="M60 14V4" ${o}/>`,
  bigben: () => `${base}<path d="M46 88V30h28v58z" fill="#f3e3b8" ${o}/><rect x="48" y="34" width="24" height="24" rx="2" fill="${W}" ${o}/><circle cx="60" cy="46" r="8" fill="${W}" stroke="${K}" stroke-width="2"/><path d="M60 46v-5M60 46l4 2" stroke="${K}" stroke-width="2"/><path d="M46 30l14-20 14 20z" fill="${G}" ${o}/><path d="M60 10V3" ${o}/><path d="M50 64h20M50 74h20" stroke="${K}" stroke-width="2"/>`,
  liberty: () => `${base}<path d="M44 88V72h32v16z" fill="#c9ced8" ${o}/><path d="M50 72l2-34q8-8 16 0l2 34z" fill="#7fc6a4" ${o}/><circle cx="60" cy="32" r="7" fill="#7fc6a4" ${o}/><path d="M53 27l-3-6M57 25l-1-7M63 25l1-7M67 27l3-6" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/><path d="M67 44l8-28" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M72 16q3-10 6 0z" fill="${Y}" ${o}/>`,
  burj: () => `${base}<path d="M44 88l6-30h4l2-20h3l1-26h0l1 26h3l2 20h4l6 30z" fill="#cfe0ff" ${o}/><path d="M60 12V2" ${o}/><path d="M52 66h16M55 48h10" stroke="${B}" stroke-width="2.5"/>`,
  colosseum: () => `${base}<path d="M10 88V40q50-16 100 0v48z" fill="#f3e3b8" ${o}/><path d="M10 56q50-14 100 0M10 72q50-12 100 0" stroke="${K}" stroke-width="2" fill="none"/>${[20,34,48,62,76,90].map(x=>`<path d="M${x} 70v-8q4-6 8 0v8z" fill="${R}" stroke="${K}" stroke-width="1.6"/><path d="M${x} 86v-8q4-6 8 0v8z" fill="${B}" stroke="${K}" stroke-width="1.6"/>`).join("")}`,
  pyramid: () => `${base}<path d="M22 88l34-58 34 58z" fill="${Y}" ${o}/><path d="M56 30l34 58H66z" fill="#e39b00" ${o}/><path d="M76 88l18-30 18 30z" fill="${Y}" ${o}/><circle cx="24" cy="24" r="8" fill="${R}" ${o}/>`,
  pisa: () => `${base}<g transform="rotate(8 60 88)"><path d="M46 88V22h28v66z" fill="${W}" ${o}/>${[30,42,54,66,78].map(y=>`<path d="M46 ${y}h28" stroke="${K}" stroke-width="2"/>`).join("")}<path d="M48 22V14h24v8z" fill="${W}" ${o}/></g><path d="M20 88h80" stroke="${G}" stroke-width="5"/>`,
  mountain: p => {
    const shapes = { k2: "M14 88L60 14l46 74z", wide: "M6 88l32-46 14 14 20-40 42 72z", twin: "M8 88l30-60 16 26 14-30 44 64z", fuji: "M6 88q30-10 42-56h24q12 46 42 56z", horn: "M14 88l38-40 10-34 6 30 38 44z" };
    const snow = { k2: "M47 35l13-21 13 21-6-3-7 6-6-6z", wide: "M62 30l10-14 10 18-6-2-4 5-5-6z", twin: "M30 44l8-16 8 14-4-1-4 4z M60 30l8-14 9 14-5-1-4 4z", fuji: "M48 32h24l6 16-8-4-6 6-6-6-6 6-6-6-6 4z", horn: "M52 48l10-34 6 30-6-4-4 6z" };
    return `${base}<path d="${shapes[p.peaks]}" fill="#8aa0c8" ${o}/><path d="${snow[p.peaks]}" fill="${W}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><circle cx="98" cy="22" r="7" fill="${Y}" ${o}/><path d="M6 88l26-14 18 14z" fill="${G}" ${o}/>`; },
  map: p => {
    const w = { bottom: `<path d="M20 64q20 -6 40 0t40 0V80H20z" fill="#8fb3ff"/>`, sides: `<path d="M20 20h14q-6 30 4 60H20zM100 20H88q6 30-2 60h14z" fill="#8fb3ff"/>`, river: `<path d="M20 52q20-14 40 0t40-6v10q-20 8-40-4t-40 4z" fill="#8fb3ff"/>`, riverv: `<path d="M54 20q-10 20 4 32t-4 28h10q8-18-4-28t4-32z" fill="#8fb3ff"/>`, left: `<path d="M20 20h16q-10 30 6 60H20z" fill="#8fb3ff"/>`, none: `<path d="M20 20h80v14q-20 6-40-4t-40 4z" fill="#9dd3b0"/>` }[p.water] || "";
    let g = ""; for (let i = 0; i < 6; i++) g += `<path d="M${26 + i * 13} 20V80M20 ${26 + i * 11}H100" stroke="#d9cdb3" stroke-width="1.5"/>`;
    return `${base}<rect x="12" y="12" width="96" height="76" rx="4" fill="#7a4b2a" ${o}/><rect x="20" y="20" width="80" height="60" fill="#fffaf0"/>${g}${w}<path d="M20 40q30 6 50-4t30 8M38 20q6 30-4 60" stroke="${Y}" stroke-width="3" fill="none"/><path d="M20 66q40-10 80 4" stroke="${R}" stroke-width="2" fill="none" stroke-dasharray="4 3"/><rect x="20" y="20" width="80" height="60" fill="none" ${o}/><path d="M66 42q0-8 7-8t7 8q0 6-7 13q-7-7-7-13z" fill="${R}" ${o}/><circle cx="73" cy="42" r="2.5" fill="${W}"/>`; },
  lantern: () => `${base}<path d="M60 8v10" ${o}/><path d="M46 18h28l6 12H40z" fill="${R}" ${o}/><path d="M40 30h40l6 12v28l-6 12H40l-6-12V42z" fill="${Y}" ${o}/><path d="M50 42h20v28H50z" fill="#fff4cf" ${o}/><path d="M60 46q5 8 0 18q-5-10 0-18z" fill="${R}"/><path d="M40 82h40v6H40z" fill="${G}" ${o}/>`,
  tissue: () => `${base}<path d="M14 42h92v44H14z" fill="${R}" ${o}/><path d="M14 42l10-12h72l10 12z" fill="${B}" ${o}/><path d="M48 36h24" stroke="${W}" stroke-width="4"/>${ros(40,64,.85)}${ros(80,64,.85,Y,G)}<path d="M14 80h92" stroke="${Y}" stroke-width="4"/>`,
  peacock: () => { let f = ""; for (let i = -4; i <= 4; i++) f += `<g transform="rotate(${i*18} 60 72)"><ellipse cx="60" cy="34" rx="9" ry="22" fill="${G}" ${o}/><circle cx="60" cy="22" r="5" fill="${B}" stroke="${K}" stroke-width="2"/><circle cx="60" cy="22" r="2" fill="${Y}"/></g>`;
    return `${base}${f}<path d="M54 86q-4-20 4-30q-2-10 6-12q6 2 2 8q6 14 0 34z" fill="${B}" ${o}/><path d="M66 46l6 -2" ${o}/>`; },
  keychain: () => `${base}<circle cx="60" cy="20" r="10" fill="none" stroke="${K}" stroke-width="4"/><path d="M60 30v8" ${o}/>${ros(60,62,2.1)}`,
  faisal: () => `${base}<path d="M24 86L60 30l36 56z" fill="${W}" ${o}/><path d="M42 86L60 52l18 34z" fill="#cfe0ff" ${o}/>${minaret(10,62,6)}${minaret(104,62,6)}<path d="M60 30v-10" ${o}/><circle cx="60" cy="18" r="3" fill="${Y}" ${o}/>`,
  minar: () => `${base}<path d="M52 86l2-56h12l2 56z" fill="${W}" ${o}/><path d="M50 30h20v6H50zM51 50h18v5H51zM52 68h16v5H52z" fill="${G}" ${o}/><path d="M54 30q6-14 12 0" fill="${Y}" ${o}/><path d="M60 16v-8" ${o}/><path d="M28 86h64v6H28z" fill="${R}" ${o}/>`,
  mosque: p => `${base}${p.minarets === 1 ? minaret(98,72) : minaret(14,62) + minaret(99,62)}<path d="M26 86V56h68v30z" fill="${W}" ${o}/><path d="M36 56q0-24 24-28q24 4 24 28z" fill="${p.dome}" ${o}/><path d="M60 28v-12" ${o}/><circle cx="60" cy="14" r="3" fill="${Y}" ${o}/><path d="M52 86V72q8-10 16 0v14z" fill="${B}" ${o}/><path d="M26 62h68" stroke="${R}" stroke-width="3"/>`,
  clock: () => `${base}<path d="M40 86V40h40v46z" fill="${W}" ${o}/><path d="M46 40V20h28v20z" fill="${W}" ${o}/><circle cx="60" cy="30" r="8" fill="${G}" ${o}/><path d="M60 30v-5M60 30h4" stroke="${W}" stroke-width="2"/><path d="M50 20q10-14 20 0" fill="${Y}" ${o}/><path d="M60 8v-4" ${o}/><path d="M18 86V62h22v24zM80 86V62h22v24z" fill="#efe6d6" ${o}/>`,
  taj: () => `${base}${minaret(10,50,6)}${minaret(104,50,6)}<path d="M26 86V54h68v32z" fill="${W}" ${o}/><path d="M42 54q-6-20 18-30q24 10 18 30z" fill="${W}" ${o}/><path d="M60 24v-12" ${o}/><circle cx="60" cy="10" r="3" fill="${Y}" ${o}/><path d="M52 86V66q8-10 16 0v20z" fill="${R}" ${o}/><path d="M30 58h60" stroke="${B}" stroke-width="3"/>`,
  plate: () => `${base}<rect x="10" y="26" width="100" height="54" rx="8" fill="${W}" ${o}/><rect x="16" y="32" width="88" height="42" rx="5" fill="none" stroke="${B}" stroke-width="2"/><text x="60" y="44" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="8" fill="${R}">ONTARIO</text><text x="60" y="64" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="17" fill="${B}" letter-spacing="1">ABC 123</text><circle cx="22" cy="31" r="2" fill="${K}"/><circle cx="98" cy="31" r="2" fill="${K}"/>`,
  plaque: () => `${base}<rect x="8" y="30" width="104" height="48" rx="10" fill="${B}" ${o}/><rect x="15" y="37" width="90" height="34" rx="6" fill="none" stroke="${Y}" stroke-width="3"/><text x="60" y="61" text-anchor="middle" font-family="Zilla Slab,Georgia,serif" font-weight="700" font-size="18" fill="${W}">NAME</text><circle cx="20" cy="22" r="4" fill="${Y}" ${o}/><circle cx="100" cy="22" r="4" fill="${Y}" ${o}/><path d="M20 26v4M100 26v4" ${o}/>`
};
const picture = p => p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy"${p.focus ? ` style="object-position:${esc(p.focus)}"` : ""}>`
  : `<svg viewBox="0 0 120 100" role="img" aria-label="Illustration of ${esc(p.name)}">${ART[p.art](p)}</svg>`;

const photosOf = p => p.photos && p.photos.length ? p.photos : p.photo ? [p.photo] : [];

/* ---------- catalogue: search, filter, sort ---------- */
const KW = { mosque: "mosque masjid islamic", faisal: "mosque masjid islamic", taj: "mausoleum", minar: "tower", clock: "makkah mecca saudi tower", truck: "pakistan vehicle", rickshaw: "pakistan vehicle", bus: "pakistan vehicle", tonga: "pakistan horse", keychain: "gift", plaque: "custom name gift sign", plate: "number licence license car plate custom gift canada pakistan", mountain: "mountain peak hiking", map: "map city framed wall art", cntower: "tower canada", eiffel: "tower france", burj: "tower", pisa: "tower italy", bigben: "clock tower england" };
const cats = ["All", ...new Set(P.map(p => p.cat))];
let cat = "All", q = "", sort = "feat";
const grid = $("#grid"), chips = $("#chips");
const drawChips = () => chips.innerHTML = cats.map(c => {
  const n = c === "All" ? P.length : P.filter(p => p.cat === c).length;
  return `<button type="button" data-c="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}<small>${n}</small></button>`;
}).join("");
/* ---------- "make me something else" requests ---------- */
const IG_DM = "https://ig.me/m/" + (S.links.instagram || "").replace(/\/+$/, "").split("/").pop();
const mailto = (subject, body) => `mailto:${S.links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const contactBtns = (subject, body) => `${S.links.email ? `<a class="rq-btn" href="${esc(mailto(subject, body))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/></svg>Email us</a>` : ""}<a class="rq-btn" href="${esc(IG_DM)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>DM on Instagram</a>`;
const ASK = {
  "All": ["Have something else in mind?", "Another mountain, your own city, a landmark from home or a one-off gift: tell us your idea and we'll design it."],
  "Truck art": ["Want another vehicle?", "A bus, bike, chingchi or your own truck design: tell us and we'll make it in truck-art style."],
  "Mosques": ["Want another mosque?", "Your local masjid or a famous one we don't have yet: send us its name or a photo."],
  "Landmarks": ["Want another landmark?", "A monument, tower or building that means something to you: tell us which one."],
  "Mountains": ["Want a different mountain?", "Any peak in the world, framed with its name: tell us the mountain you climbed or love."],
  "City maps": ["Your city, in 3D", "Any city, town or neighbourhood, framed like our Toronto map. Send us the city and the area you'd like (a neighbourhood, landmark or address) by email or Instagram DM, and we'll get back to you with a preview and price."],
  "Home": ["Want something else for your home?", "A different colour, size or a new piece: tell us what you're imagining."],
  "Gifts": ["Looking for a special gift?", "Birthdays, weddings, Eid or a thank-you: tell us who it's for and we'll suggest or design something."]
};
const requestCard = () => {
  const [h, t] = q ? [`Can't find “${q}”?`, "We can probably make it. Tell us what you're looking for."] : (ASK[cat] || ASK.All);
  const subject = `Custom request${cat !== "All" ? `: ${cat}` : ""}`;
  const body = cat === "City maps" && !q
    ? "Hi Zedem Bazaar,\n\nI'd like a custom 3D city map.\n\nCity:\nArea (neighbourhood, landmark or address):\nText on the frame:\n"
    : `Hi Zedem Bazaar,\n\nI'd like to request${q ? ` "${q}"` : ""}: \n\n(Size, colour, text or anything else you'd like:)\n`;
  return `<article class="card rq"><div class="rq-in"><span class="rq-ic" aria-hidden="true">✦</span><h3>${esc(h)}</h3><p>${esc(t)}</p><div class="rq-row">${contactBtns(subject, body)}</div></div></article>`;
};
const render = () => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  let list = P.filter(p => (cat === "All" || p.cat === cat) &&
    words.every(w => `${p.name} ${p.cat} ${p.size} ${KW[p.art] || ""}`.toLowerCase().includes(w)));
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  if (sort === "az") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  grid.innerHTML = list.map((p, i) => `
   <article class="card" style="animation-delay:${Math.min(i, 8) * 40}ms">
    <button type="button" class="pic t-${p.tint}" data-view="${esc(p.id)}" aria-label="View ${esc(p.name)}${photosOf(p).length > 1 ? `, ${photosOf(p).length} photos` : ""}">${p.badge ? `<span class="badge${p.badge === "Bestseller" ? " hot" : ""}">${esc(p.badge)}</span>` : ""}${picture(p)}${photosOf(p).length > 1 ? `<span class="nph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>${photosOf(p).length}</span>` : ""}</button>
    <div class="info"><span class="cat">${esc(p.cat)}</span><h3>${esc(p.name)}</h3><span class="meta">${esc(p.size)}</span>
     <div class="buy"><span class="pp">${priceHTML(p)}</span>
      ${p.custom ? `<a class="add" href="#custom" data-mode="${p.plate ? "plate" : "name"}">Personalise</a>` : `<button class="add" data-add="${esc(p.id)}">Add to cart</button>`}</div></div>
   </article>`).join("");
  grid.insertAdjacentHTML("beforeend", requestCard());
  $("#empty").hidden = list.length > 0;
  $("#resultCount").textContent = `${list.length} ${list.length === 1 ? "piece" : "pieces"}${cat !== "All" ? " in " + cat : ""}${q ? ` matching “${q}”` : ""}`;
};
chips.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cat = b.dataset.c; drawChips(); render(); });
$("#q").addEventListener("input", e => { q = e.target.value.trim(); render(); });
$("#sort").addEventListener("change", e => { sort = e.target.value; render(); });
$("#clear").addEventListener("click", () => { q = ""; cat = "All"; $("#q").value = ""; drawChips(); render(); });

/* ---------- cart ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem("zb-cart") || "[]").filter(l => byId[l.id]); } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem("zb-cart", JSON.stringify(cart)); } catch (e) {} };
const keyOf = l => [l.id, l.text || "", l.color || "", l.country || "", l.region || ""].join("|");
const total = () => cart.reduce((s, l) => s + now(byId[l.id]) * l.qty, 0);
const count = () => cart.reduce((s, l) => s + l.qty, 0);
const add = (item, label) => {
  const k = keyOf(item), ex = cart.find(l => keyOf(l) === k);
  ex ? ex.qty = Math.min(ex.qty + 1, 20) : cart.push({ ...item, qty: 1 });
  save(); drawCart(); toast(`${label} added to cart`);
  const c = $("#count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
};
const drawCart = () => {
  $("#count").textContent = count();
  $("#subtotal").textContent = money(total());
  $("#checkout").disabled = !cart.length;
  $("#lines").innerHTML = cart.length ? cart.map((l, i) => {
    const p = byId[l.id];
    const extra = extraOf(l) || esc(p.size);
    return `<div class="line"><div class="thumb t-${p.tint}">${picture(p)}</div>
     <div><b>${esc(p.name)}</b><span class="meta">${extra}</span><br>
      <span class="qty"><button data-q="${i}" data-d="-1" aria-label="Fewer">−</button><span>${l.qty}</span><button data-q="${i}" data-d="1" aria-label="More">+</button></span></div>
     <div class="lr"><b>${money(now(p) * l.qty)}</b><button class="rm" data-rm="${i}">Remove</button></div></div>`;
  }).join("") : `<div class="dempty"><svg viewBox="0 0 24 24"><path d="M5 7h14l-1.2 12H6.2z M9 7V6a3 3 0 0 1 6 0v1"/></svg><p>Your cart is empty.</p><a class="btn ghost" href="#shop" data-close>Browse the collection</a></div>`;
};
grid.addEventListener("click", e => {
  const v = e.target.closest("[data-view]"); if (v) { openPV(v.dataset.view); return; }
  const b = e.target.closest("[data-add]"); if (!b) return;
  add({ id: b.dataset.add }, byId[b.dataset.add].name);
  b.classList.add("done"); b.textContent = "Added ✓";
  setTimeout(() => { b.classList.remove("done"); b.textContent = "Add to cart"; }, 1400);
});
$("#lines").addEventListener("click", e => {
  const qb = e.target.closest("[data-q]"), rb = e.target.closest("[data-rm]");
  if (qb) { const l = cart[+qb.dataset.q]; l.qty = Math.max(0, Math.min(20, l.qty + +qb.dataset.d)); if (!l.qty) cart.splice(+qb.dataset.q, 1); }
  else if (rb) cart.splice(+rb.dataset.rm, 1);
  else if (e.target.closest("[data-close]")) { closeCart(); return; }
  else return;
  save(); drawCart();
});
const drawer = $("#drawer"), scrim = $("#scrim");
let lastFocus = null;
const openCart = () => { lastFocus = document.activeElement; scrim.hidden = false; requestAnimationFrame(() => { scrim.classList.add("on"); drawer.classList.add("on"); }); drawer.setAttribute("aria-hidden", "false"); $("#closeCart").focus(); };
const closeCart = () => { scrim.classList.remove("on"); drawer.classList.remove("on"); drawer.setAttribute("aria-hidden", "true"); setTimeout(() => scrim.hidden = true, 300); lastFocus && lastFocus.focus(); };
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
scrim.addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("on")) closeCart(); });

/* ---------- product viewer (photo gallery) ---------- */
const pv = $("#pv"), track = $("#pvTrack"), thumbs = $("#pvThumbs");
let pvP = null, pvN = 0, pvI = 0;
const pvShow = (i, smooth = true) => {
  pvI = Math.max(0, Math.min(pvN - 1, i));
  track.scrollTo({ left: pvI * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
  thumbs.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-current", k === pvI));
  $("#pvPrev").disabled = pvI === 0; $("#pvNext").disabled = pvI === pvN - 1;
};
const openPV = id => {
  const p = byId[id]; if (!p) return; pvP = p;
  const ph = photosOf(p); pvN = Math.max(ph.length, 1);
  track.innerHTML = ph.length
    ? ph.map((src, i) => `<div class="pvs"><img src="${esc(src)}" alt="${esc(p.name)}, photo ${i + 1} of ${ph.length}"${i ? ' loading="lazy"' : ""}></div>`).join("")
    : `<div class="pvs t-${p.tint}">${picture(p)}</div>`;
  thumbs.innerHTML = ph.length > 1 ? ph.map((src, i) => `<button type="button" data-i="${i}" aria-label="Photo ${i + 1}"><img src="${esc(src)}" alt=""></button>`).join("") : "";
  pv.classList.toggle("multi", ph.length > 1);
  $("#pvCat").textContent = p.cat; $("#pvName").textContent = p.name; $("#pvSize").textContent = p.size;
  $("#pvPrice").innerHTML = priceHTML(p);
  $("#pvAsk").innerHTML = p.cat === "City maps"
    ? `<span>Want your own city instead? Send us the city and area, and we'll get back to you with a preview and price.</span><div class="rq-row">${contactBtns("Custom 3D city map", "Hi Zedem Bazaar,\n\nI'd like a custom 3D city map.\n\nCity:\nArea (neighbourhood, landmark or address):\nText on the frame:\n")}</div>`
    : `<span>Want it changed? A different size, colour or your own text:</span><div class="rq-row">${contactBtns(`About the ${p.name}`, `Hi Zedem Bazaar,\n\nI'm interested in the ${p.name}. I'd like:\n\n`)}</div>`;
  $("#pvAdd").textContent = p.plate ? "Design your plate" : p.custom ? "Personalise your plaque" : "Add to cart";
  if (pv.showModal) pv.showModal(); else pv.setAttribute("open", "");
  pvShow(0, false);
};
const closePV = () => pv.close ? pv.close() : pv.removeAttribute("open");
let st; track.addEventListener("scroll", () => { clearTimeout(st); st = setTimeout(() => {
  const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== pvI) pvShow(i, false); }, 80); });
thumbs.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) pvShow(+b.dataset.i); });
$("#pvPrev").addEventListener("click", () => pvShow(pvI - 1));
$("#pvNext").addEventListener("click", () => pvShow(pvI + 1));
$("#pvClose").addEventListener("click", closePV);
pv.addEventListener("click", e => { if (e.target === pv) closePV(); });
pv.addEventListener("keydown", e => { if (e.key === "ArrowLeft") pvShow(pvI - 1); if (e.key === "ArrowRight") pvShow(pvI + 1); });
$("#pvAdd").addEventListener("click", () => {
  if (!pvP) return;
  if (pvP.custom) { closePV(); setMode(pvP.plate ? "plate" : "name"); location.hash = "#custom"; return; }
  add({ id: pvP.id }, pvP.name); closePV();
});
$("#collage").addEventListener("click", e => { const a = e.target.closest("[data-view]"); if (a) { e.preventDefault(); openPV(a.dataset.view); } });

/* ---------- checkout: opens the Stripe payment form page ---------- */
$("#checkout").addEventListener("click", () => { if (cart.length) location.href = "checkout.html"; });

/* ---------- custom plaque / number plate ---------- */
const COLORS = [["Royal blue", B], ["Truck red", R], ["Saffron", "#e39b00"], ["Emerald", G]];
const PLATES = S.plates || {};
let pcol = COLORS[0], mode = "name";
const sw = $("#swatches");
sw.innerHTML = COLORS.map((c, i) => `<button type="button" aria-label="${c[0]}" aria-pressed="${i === 0}" data-i="${i}" style="background:${c[1]}"></button>`).join("");
sw.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; pcol = COLORS[+b.dataset.i];
  sw.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#sign").style.background = pcol[1]; });
const pname = $("#pname"), ptext = $("#ptext"), pcountry = $("#pcountry"), pregion = $("#pregion"), perr = $("#perr");
pname.addEventListener("input", () => $("#signText").textContent = pname.value.trim() || "Your name");

pcountry.innerHTML = Object.entries(PLATES).map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`).join("");
const fillRegions = () => {
  const c = PLATES[pcountry.value] || {}, r = Object.entries(c.regions || {});
  $("#pregionLabel").textContent = c.regionLabel || "Region";
  pregion.innerHTML = r.map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`).join("");
  if (pcountry.value === "CA") pregion.value = "ON";
  if (pcountry.value === "PK") pregion.value = "PB";
  drawPlate();
};
const cleanPlate = v => v.toUpperCase().replace(/[^A-Z0-9 -]/g, "").replace(/\s+/g, " ").slice(0, 8);
const drawPlate = () => {
  const c = PLATES[pcountry.value] || {}, region = (c.regions || {})[pregion.value] || "";
  $("#plate").className = `plate pl-${pcountry.value}`;
  $("#plateTop").textContent = region;
  $("#plateText").textContent = cleanPlate(ptext.value).trim() || "ABC 123";
  $("#plateBot").textContent = c.label || "";
  $("#plateBand").textContent = { PK: "PAK", GB: "UK", AE: "UAE" }[pcountry.value] || "";
};
pcountry.addEventListener("change", fillRegions);
pregion.addEventListener("change", drawPlate);
ptext.addEventListener("input", () => { const v = cleanPlate(ptext.value); if (v !== ptext.value) ptext.value = v; drawPlate(); });
fillRegions();

const setMode = m => {
  mode = m === "plate" ? "plate" : "name"; perr.textContent = "";
  document.querySelectorAll(".modes button").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode));
  const plate = mode === "plate";
  $("#nameFields").hidden = plate; $("#plateFields").hidden = !plate;
  $("#sign").hidden = plate; $("#plate").hidden = !plate; $("#plateNote").hidden = !plate;
  $("#customTitle").textContent = plate ? "Your own number plate." : "Your name, in truck-art style.";
  $("#customSub").textContent = plate
    ? "Pick your country and province or state, type your text, and we make a plate in that style. A great gift for car lovers and anyone missing home."
    : "A bold, colourful plaque for your home, shop, car or a gift. Type the name, choose a colour, and we make it just for you.";
  $("#pbtn").textContent = plate ? "Add plate to cart" : "Add plaque to cart";
  $("#plaquePrice").textContent = money(now(byId[plate ? "number-plate" : "name-plaque"]));
};
document.querySelector(".modes").addEventListener("click", e => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
document.addEventListener("click", e => { const a = e.target.closest("a[data-mode]"); if (a) setMode(a.dataset.mode); });
setMode("name");
$("#customAsk").innerHTML = `<span>Want a different shape, font, design or another custom gift?</span><div class="rq-row">${contactBtns("Custom design idea", "Hi Zedem Bazaar,\n\nHere's my custom idea:\n\n")}</div>`;
if (!byId["number-plate"]) document.querySelector(".modes").hidden = true;

$("#plaqueForm").addEventListener("submit", e => {
  e.preventDefault(); perr.textContent = "";
  if (mode === "plate") {
    const t = cleanPlate(ptext.value).trim();
    if (!t) { perr.textContent = "Please type the text for your plate."; ptext.focus(); return; }
    add({ id: "number-plate", text: t, country: pcountry.value, region: pregion.value }, `“${t}” plate`);
    return;
  }
  const t = pname.value.trim().replace(/\s+/g, " ");
  if (!t) { perr.textContent = "Please type a name for your plaque."; pname.focus(); return; }
  add({ id: "name-plaque", text: t, color: pcol[0] }, `“${t}” plaque`);
});
const extraOf = l => {
  if (!l.text) return null;
  if (l.country) { const c = PLATES[l.country] || {}, r = (c.regions || {})[l.region]; return `“${esc(l.text)}” · ${esc(r ? r + ", " : "")}${esc(c.label || "")}`; }
  return `“${esc(l.text)}” · ${esc(l.color)}`;
};

/* ---------- reviews (real ones only, from products.js) ---------- */
const RV = (S.reviews || []).filter(r => r && r.text && r.name);
if (RV.length) {
  const stars = n => `<span class="stars" aria-label="${n} out of 5 stars">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`;
  $("#rgrid").innerHTML = RV.map(r => { const n = Math.max(1, Math.min(5, Math.round(r.stars || 5)));
    return `<figure class="rv reveal">${stars(n)}<blockquote>${esc(r.text)}</blockquote><figcaption><b>${esc(r.name)}</b>${r.place ? `<span>${esc(r.place)}</span>` : ""}${r.product ? `<span class="rp">${esc(r.product)}</span>` : ""}</figcaption></figure>`; }).join("");
  const avg = RV.reduce((s, r) => s + Math.max(1, Math.min(5, r.stars || 5)), 0) / RV.length;
  $("#rsum").textContent = `${avg.toFixed(1)} out of 5 from ${RV.length} ${RV.length === 1 ? "review" : "reviews"}`;
  $("#reviews").hidden = false;
}

/* ---------- hero: sale, collage, ticker, instagram ---------- */
const LAUNCH = !SALE && S.sale && S.sale.on && S.sale.label ? S.sale : null;
if (SALE) { $("#salePct").textContent = `${SALE.percent}% OFF`; $("#saleLabel").textContent = SALE.label; }
else if (LAUNCH) { $("#salePct").textContent = LAUNCH.label.toUpperCase(); $("#saleLabel").textContent = "New lower prices"; }
else $("#salePill").hidden = true;
const burstText = SALE ? `<b>${SALE.percent}%</b>OFF` : LAUNCH ? `<b class="sm">${esc(LAUNCH.label.split(" ")[0])}</b>${esc(LAUNCH.label.split(" ").slice(1).join(" "))}` : "";
const burst = burstText ? `<div class="burst"><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="${R}" stroke="${K}" stroke-width="3" d="${Array.from({length: 32}, (_, i) => { const r = i % 2 ? 40 : 48, a = i * Math.PI / 16; return (i ? "L" : "M") + (50 + r * Math.cos(a)).toFixed(1) + " " + (50 + r * Math.sin(a)).toFixed(1); }).join("") + "Z"}"/></svg><span>${burstText}</span></div>` : "";
$("#collage").innerHTML = (S.featured || []).filter(id => byId[id]).slice(0, 4).map(id => { const p = byId[id];
  return `<a class="pc" href="#shop" data-view="${esc(p.id)}"><div class="pic t-${p.tint}">${picture(p)}</div><div class="nm"><span>${esc(p.name)}</span><span>${SALE ? `<span class="price sale" style="font-size:17px">${money(now(p))}</span>` : money(p.price)}</span></div></a>`; }).join("") + burst;
$("#collage").classList.toggle("four", $("#collage").querySelectorAll(".pc").length === 4);
const tk = [SALE ? `${SALE.label}: ${SALE.percent}% off everything` : LAUNCH ? `${LAUNCH.label}: new lower prices` : "Handcrafted heritage art", "Truck art", "Mosques", "Landmarks", "Mountains", "3D city maps", "Custom name plaques"];
const tline = tk.map(x => `<span>${esc(x)}</span><i>✦</i>`).join("");
$("#ticker").innerHTML = tline + tline + tline + tline;
{
  const seen = new Set(), tiles = [];
  for (const x of S.instagram || []) {
    const key = typeof x === "string" ? x : (x && (x.product || x.photo));
    if (!key || seen.has(key)) continue;           // never show the same piece twice
    seen.add(key);
    const p = typeof x === "string" ? byId[x] : null, link = (x && x.link) || L0;
    if (p) tiles.push(`<a class="ig t-${p.tint}" href="${esc(link)}" aria-label="${esc(p.name)} on Instagram">${picture(p)}</a>`);
    else if (x && x.photo) tiles.push(`<a class="ig" href="${esc(link)}"><img src="${esc(x.photo)}" alt="${esc(x.alt || "Zedem Bazaar piece")}" loading="lazy"></a>`);
    if (tiles.length === 6) break;
  }
  if (tiles.length % 3) tiles.push(`<a class="ig follow" href="${esc(L0)}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg><b>More on Instagram</b><small>@zedembazaar</small></span></a>`);
  $("#igrid").innerHTML = tiles.join("");
}

/* ---------- misc ---------- */
let tt;
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); };
const burger = $("#burger"), menu = $("#menu");
burger.addEventListener("click", () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
menu.addEventListener("click", e => { if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); } });
const L = S.links, cl = [];
if (L.whatsapp) cl.push(`<a href="${esc(L.whatsapp)}">WhatsApp</a>`);
if (L.email) cl.push(`<a href="mailto:${esc(L.email)}">${esc(L.email)}</a>`);
cl.push(`<a href="${esc(L.instagram)}">Message us on Instagram</a>`);
$("#contactLinks").innerHTML = cl.join("");
$("#testbar").hidden = !S.testMode;
$("#yr").textContent = new Date().getFullYear();
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .12 }) : null;
document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

drawChips(); render(); drawCart();
if (new URLSearchParams(location.search).has("paid")) { cart = []; save(); drawCart(); }
}
