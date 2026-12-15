/*
 * INTERFACE
 * ------------------------------------------------------------------
 * Eén pagina met drie blokken: Beslissen, Borgen, Vastleggen.
 * Alle gegevens blijven in de browser.
 */
(function () {
  const C = AIV.config;
  const L = AIV.logic;
  const SLEUTEL = "aiv-vu-werkbestand-v1";
  const APP_ID = "ai-verantwoording-toetsing-vu";

  /* ---------------- State ---------------- */
  const leeg = () => ({
    meta: {}, kader: {}, type: "", aantonen: "", check: {}, toezicht: "", validiteit: "", validiteitAI: "", validiteitZelf: "", aiBeroep: "",
    besluit: {}, m: {}, uitv: {}, vaststelling: { status: "concept" },
  });
  const normaliseer = (s) => {
    const n = Object.assign(leeg(), s || {});
    ["meta", "kader", "check", "besluit", "m", "uitv"].forEach((k) => (n[k] = Object.assign({}, n[k] || {})));
    n.vaststelling = Object.assign({ status: "concept" }, n.vaststelling || {});
    if ((n.m.borging || []).length && !n.m.borgingToevoegen) n.m.borgingToevoegen = "ja";
    return n;
  };
  let state = leeg();
  // Open/dicht-stand van het blok Gegevens: alleen de gebruiker klapt het in of uit.
  // (Voorheen klapte het vanzelf dicht na het invullen van de naam, waardoor de pagina versprong.)
  let gegevensOpen = true;

  function bewaar() {
    try { localStorage.setItem(SLEUTEL, JSON.stringify(state)); melding("Automatisch bewaard in deze browser"); }
    catch (e) { melding("Niet automatisch bewaard: download een werkbestand"); }
  }
  function laad() {
    try { const r = localStorage.getItem(SLEUTEL); if (r) state = normaliseer(JSON.parse(r)); } catch (e) { /* negeren */ }
  }
  let mTimer;
  function melding(t) {
    const el = document.getElementById("save-state");
    if (!el) return;
    el.textContent = t; clearTimeout(mTimer); mTimer = setTimeout(() => (el.textContent = ""), 2500);
  }

  /* ---------------- Hulpjes ---------------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function pad(p) {
    const d = p.split("."); const k = d.pop(); let o = state;
    d.forEach((x) => { if (!o[x] || typeof o[x] !== "object") o[x] = {}; o = o[x]; });
    return { o, k };
  }
  const lees = (p) => { const { o, k } = pad(p); return o[k]; };
  const zet = (p, v) => { const { o, k } = pad(p); o[k] = v; };
  const uid = (p) => "f-" + p.replace(/[^a-z0-9]/gi, "-");

  const tekst = (p, lab, o = {}) => {
    const v = lees(p) || "", id = uid(p);
    const el = o.area
      ? `<textarea id="${id}" data-bind="${p}" rows="${o.rows || 2}" placeholder="${esc(o.ph || "")}">${esc(v)}</textarea>`
      : `<input id="${id}" type="${o.type || "text"}" data-bind="${p}" value="${esc(v)}" placeholder="${esc(o.ph || "")}"${o.list ? ` list="${o.list}"` : ""}>`;
    return `<div class="field${o.half ? " half" : ""}"><label for="${id}">${lab}${o.req ? '<span class="req" aria-hidden="true">*</span>' : ""}</label>${o.help ? `<p class="help">${o.help}</p>` : ""}${o.uitleg ? uitleg(o.uitleg) : ""}${el}</div>`;
  };

  // Keuzerondjes als knoppen (segment) of als kaarten
  const keuze = (p, opties, o = {}) => {
    const v = lees(p), naam = uid(p);
    const items = opties.map((x) => `<label class="opt${v === x.id ? " is-on" : ""}${x.kleur ? " opt-" + x.kleur : ""}">
      <input type="radio" name="${naam}" value="${esc(x.id)}" data-bind="${p}"${v === x.id ? " checked" : ""}>
      <span><b>${esc(x.label)}</b>${x.help && o.kaarten ? `<small>${esc(x.help)}</small>` : ""}</span></label>`).join("");
    return `<fieldset class="q"><legend>${o.vraag}${o.req ? '<span class="req" aria-hidden="true">*</span>' : ""}</legend>${o.help ? `<p class="help">${o.help}</p>` : ""}${o.uitleg ? uitleg(o.uitleg) : ""}
      <div class="opts${o.kaarten ? " opts-cards" : ""}">${items}</div></fieldset>`;
  };

  const chips = (p, opties, o = {}) => {
    const v = lees(p) || [];
    const items = opties.map((x) => {
      const id = typeof x === "string" ? x : x.id, lab = typeof x === "string" ? x : x.label, on = v.includes(id);
      return `<label class="chip${on ? " is-on" : ""}"><input type="checkbox" data-arr="${p}" value="${esc(id)}"${on ? " checked" : ""}><span>${esc(lab)}</span></label>`;
    }).join("");
    return `<fieldset class="q"><legend>${o.vraag}${o.req ? '<span class="req" aria-hidden="true">*</span>' : ""}</legend>${o.help ? `<p class="help">${o.help}</p>` : ""}${o.uitleg ? uitleg(o.uitleg) : ""}<div class="chips">${items}</div></fieldset>`;
  };
  // Uitklapbare uitleg; de open/dicht-stand blijft bewaard bij opnieuw tekenen
  const openUitleg = new Set();
  const uitleg = (key) => {
    const html = (C.uitleg || {})[key];
    if (!html) return "";
    return `<details class="uitleg" data-uitleg="${key}"${openUitleg.has(key) ? " open" : ""}><summary>Meer uitleg</summary><div class="uitleg-body">${html}</div></details>`;
  };
  const kies = (p, opties, lab, o = {}) => {
    const v = lees(p) || "", id = uid(p);
    return `<div class="field${o.half ? " half" : ""}"><label for="${id}">${lab}</label>
      <select id="${id}" data-bind="${p}"><option value=""${v ? "" : " selected"}>Kies…</option>${opties.map((x) => `<option${x === v ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></div>`;
  };
  const noot = (t, soort = "soft") => `<div class="note note-${soort}">${t}</div>`;

  /* ---------------- Blokken ---------------- */
  function blokGegevens() {
    const m = state.meta;
    const samenvatting = [m.vak, m.onderdeel].filter(Boolean).join(" — ") || "Nog niet ingevuld";
    return `
    <details class="block block-meta" id="b-gegevens" data-gegevens${gegevensOpen ? " open" : ""}>
      <summary><span class="bnr">0</span><span><span class="btitle">Gegevens</span><span class="bsub">${esc(samenvatting)}</span></span></summary>
      <div class="grid">
        ${tekst("meta.vak", "Naam vak", { half: true, req: true, ph: "Bijv. Onderzoeksvaardigheden" })}
        ${tekst("meta.code", "Vakcode", { half: true })}
        ${tekst("meta.onderdeel", "Toetsonderdeel", { req: true, help: "Over welk deel van de toetsing gaat dit besluit? Bijv. paper, onderzoeksvoorstel, tentamen.", uitleg: "detailniveau", ph: "Bijv. Paper (eindopdracht)" })}
        ${kies("meta.niveau", C.niveaus, "Niveau", { half: true })}
        ${tekst("meta.weging", "Weging in het eindcijfer", { half: true, ph: "Bijv. 60%" })}
        ${tekst("meta.faculteit", "Faculteit", { half: true, ph: "Bijv. Faculteit der Sociale Wetenschappen" })}
        ${tekst("meta.opleiding", "Opleiding(en)", { half: true })}
        ${tekst("meta.periode", "Studiejaar en periode", { half: true, ph: "Bijv. 2026-2027, periode 3" })}
        ${tekst("meta.datum", "Datum", { half: true, type: "date" })}
        ${tekst("meta.opsteller", "Docent / vakcoördinator")}
      </div>
    </details>`;
  }

  // AI-check: de originele afbeelding van eduapp met klikbare bolletjes
  function aiCheck() {
    const kennis = L.isKortePad(state);
    const c = state.check;
    const nodig = C.aiCheck.dimensies.filter((d) => !kennis || d.id === "setting");
    const overzicht = nodig.map((d) => {
      const v = c[d.id];
      return `<li class="${v ? "sel-" + v : "sel-open"}"><b>${d.label}</b> ${v ? esc(d.niveaus[v].replace(/\u00AD/g, "")) : '<span class="muted">nog kiezen</span>'}</li>`;
    }).join("");
    let html = `<div class="ecw-wrap">${AIV.report.wiel(c, true)}
      <p class="credit">${esc(C.aiCheck.bron)}</p>
      <ul class="ecw-sum">${overzicht}</ul></div>`;
    if (c.setting && c.setting !== "rood") {
      html += `<div class="followup">${keuze("toezicht", C.toezicht, { kaarten: true, vraag: "Setting: is er toezicht op het moment dat het werk ontstaat?", req: true, help: "Dit bepaalt of een verbod te handhaven is." })}</div>`;
    }
    return html;
  }

  function kernvraag() {
    const sig = L.signaal(state);
    const sigHtml = sig
      ? `<p class="signaal sig-${sig}"><span>Uit A</span><b>${esc(L.SIGNAAL_TEKST[sig])}</b></p>`
      : `<p class="signaal"><span>Uit A</span><b class="muted">Vul output, context en proces in</b></p>`;
    return `<div class="part part-b kernvraag">
      <p class="part-label">B · De toets — validiteit</p>
      <p class="part-q">Kunnen we met deze toets nog vaststellen wat de student zelf beheerst?</p>
      ${tekst("aantonen", "Wat moet de student met dit toetsonderdeel aantonen?", { area: true, rows: 3, req: true, ph: "Bijv. zelfstandig een onderzoeksvraag uitwerken tot een passend design, de data analyseren en de resultaten kritisch interpreteren." })}
      ${sigHtml}
      ${keuze("validiteit", C.validiteit, { vraag: "Meten we met deze toets, zoals hij nu is, nog wat we willen meten als de student AI gebruikt?", req: true, kaarten: true, help: "Zonder aanvullende maatregelen: borging zoals een mondelinge verdediging komt in blok 2. Een kwetsbare opdracht (A) betekent niet vanzelf een lage validiteit, en andersom.", uitleg: "validiteit" })}
      <div class="grid">
        ${tekst("validiteitAI", "Wat kan AI overnemen?", { area: true, half: true, rows: 3, req: true, ph: "Bijv. een literatuuroverzicht schrijven, een methodesectie formuleren, analysecode schrijven, resultaten in tekst omzetten." })}
        ${tekst("validiteitZelf", "Wat blijft zichtbaar van de student zelf?", { area: true, half: true, rows: 3, req: true, ph: "Bijv. de keuze voor deze onderzoeksvraag en dit design, en de interpretatie van de eigen data." })}
      </div>
    </div>`;
  }

  function adviesKaart() {
    const a = L.advies(state);
    const k = a.uitkomst && L.find(C.besluit, a.uitkomst);
    return `<div class="advies${k ? " adv-" + a.uitkomst : ""}">
      <p class="eyebrow">Advies van de tool</p>
      <p class="adv-uit">${k ? esc(k.label) : "Nog geen advies"}</p>
      ${a.baan ? `<p class="small muted">${esc(L.BAAN_TEKST[a.baan])}</p>` : ""}
      <ul>${a.redenen.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      ${a.aandacht.length ? `<div class="attn"><b>Let op</b><ul>${a.aandacht.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
    </div>`;
  }

  // Toelichting bij een tentamen, afhankelijk van het beleid van faculteit of opleiding
  function kennisNoot() {
    const kad = (state.kader || {}).positie;
    const t = {
      geen: [`<b>Tentamen.</b> Er is niets aanvullends geregeld. Volgens het ${esc(C.regels.kaderKort)} werkt de student dan zonder AI, tenzij jij iets anders vermeldt. Wil je AI toestaan (bijv. bij een open-boektentamen), besluit dat dan hieronder expliciet.`, "soft"],
      toegestaan: [`<b>Tentamen.</b> ${esc(L.grootBegin(L.kaderNaam(state)))} staat AI toe. Volg dat, of besluit gemotiveerd strenger. Ga na of de toetsomgeving het besluit ondersteunt.`, "soft"],
      beperkt: [`<b>Tentamen.</b> ${esc(L.grootBegin(L.kaderNaam(state)))} staat AI beperkt toe. Die beperking is bindend: je kunt niet ruimer besluiten, wel strenger.`, "soft"],
      uitgesloten: [`<b>Tentamen.</b> ${esc(L.grootBegin(L.kaderNaam(state)))} sluit AI uit; dat is bindend. Wordt het tentamen afgenomen in een afgeschermde omgeving? Klik dan in de AI-check bij <i>Setting</i> op ‘op school’ en kies daarna de tentamenzaal of afgeschermde omgeving. Dan blijven er maar een paar vragen over.`, "warn"],
    }[kad] || [`<b>Tentamen.</b> Geef hierboven aan wat de faculteit of opleiding over AI zegt.`, "soft"];
    return noot(t[0], t[1]);
  }

  function blokBeslissen() {
    const kennis = L.isKortePad(state);
    const a = L.advies(state), b = state.besluit, h = L.handhaafbaarheid(state);
    const afwijking = b.keuze && a.uitkomst && b.keuze !== a.uitkomst;
    return `
    <section class="block" id="b-beslissen">
      <h2><span class="bnr">1</span>Beslissen</h2>
      <p class="lead-sm">Uitgangspunt van de VU: <b>zonder AI, tenzij expliciet vermeld</b>. Twee aspecten, apart beoordeeld: de kwetsbaarheid van de opdracht (A) en de validiteit van de toets (B).</p>
      ${keuze("kader.positie", C.kaderPositie, { vraag: `Wat zegt ${esc(L.kaderNaam(state))} aanvullend over AI?`, req: true, help: "Facultair of opleidingsbeleid binnen het VU-kader is bindend. Zegt het niets, dan geldt het VU-kader.", uitleg: "kader" })}
      ${keuze("type", C.examentype, { vraag: "Soort toetsonderdeel", req: true, kaarten: true, uitleg: "examentype" })}
      ${kennis ? noot(`<b>Tentamen.</b> ${esc(L.grootBegin(L.kaderNaam(state)))} sluit AI uit en het tentamen wordt afgeschermd afgenomen. ‘Zonder AI’ is dus vooraf geborgd. De vragen over de AI-check en de validiteit zijn niet nodig. Bevestig hieronder alleen nog het besluit.`, "ok") : L.isKennis(state) ? kennisNoot() : ""}
      <div class="part part-a">
        <p class="part-label">A · De opdracht — kwetsbaarheid</p>
        <p class="part-q">${kennis ? "Waar wordt het tentamen gemaakt, en is er toezicht?" : "Hoe kwetsbaar is de opdracht voor AI?"}</p>
        <fieldset class="q aicheck"><legend>AI-check<span class="req" aria-hidden="true">*</span></legend>
          <p class="help">${kennis ? "Kies alleen bij setting: waar wordt het tentamen gemaakt?" : "Klik per dimensie op een bolletje. Rood is kwetsbaar, groen is robuust. Output, context en proces samen geven het signaal voor B."}</p>
          ${uitleg("instrument")}
          ${aiCheck()}
        </fieldset>
      </div>
      ${kennis ? "" : kernvraag()}
      ${kennis ? "" : keuze("aiBeroep", C.aiBeroep, { vraag: "Hoort verantwoord AI-gebruik hier bij de leerdoelen of de onderzoekspraktijk?", req: true, help: "Gebruiken onderzoekers AI voor dit soort taken, en is AI-geletterdheid een leerdoel?", uitleg: "beroep" })}
      ${adviesKaart()}
      <fieldset class="q besluit"><legend>Besluit van de docent<span class="req" aria-hidden="true">*</span></legend>
        ${uitleg("besluit")}
        <div class="opts opts-cards">${C.besluit.map((x) => `<label class="opt${b.keuze === x.id ? " is-on" : ""}${a.uitkomst === x.id ? " is-advies" : ""}">
          <input type="radio" name="besluit" value="${x.id}" data-bind="besluit.keuze"${b.keuze === x.id ? " checked" : ""}>
          <span><small>${esc(x.sub)}</small><b>${esc(x.label)}</b>${a.uitkomst === x.id ? '<em class="adv-mark">advies</em>' : ""}</span></label>`).join("")}</div>
      </fieldset>
      ${h.status === "nee" ? noot(`<b>Niet handhaafbaar.</b> ${esc(h.tekst)}`, "stop") : h.status === "deels" ? noot(`<b>Maar deels handhaafbaar.</b> ${esc(h.tekst)}`, "warn") : ""}
      ${afwijking ? tekst("besluit.motivering", "Waarom wijk je af van het advies?", { area: true, req: true }) : ""}
      ${h.status === "nee" || h.status === "deels" ? tekst("besluit.handhaving", "Hoe wordt dit gehandhaafd, zonder achteraf AI-gebruik te moeten bewijzen?", { area: true, req: h.status === "nee" }) : ""}
    </section>`;
  }

  function blokBorgen() {
    const k = state.besluit.keuze, m = state.m;
    // ‘Dit doe je zelf’ één keer voorinvullen met wat in blok 1 is geschreven
    if (k && m.zelfDoen === undefined && (state.validiteitZelf || "").trim()) { m.zelfDoen = state.validiteitZelf; bewaar(); }
    if (!k) return `<section class="block is-locked" id="b-borgen"><h2><span class="bnr">2</span>Borgen</h2><p class="muted">Neem eerst een besluit in blok 1.</p></section>`;
    let specifiek = "";
    if (k === "toegestaan") {
      specifiek = `
        ${tekst("m.hulpmiddel", "Hier mag AI de student bij helpen (‘als hulpmiddel’)", { area: true, rows: 2, req: true, help: "Maak concreet wat ‘als hulpmiddel’ hier betekent.", ph: "Bijv. literatuur verkennen, feedback vragen op je opzet, je tekst redigeren en hulp bij de syntax van je analyse." })}
        ${tekst("m.zelfDoen", "Dit doet de student zelf", { area: true, rows: 2, req: true, help: "Voorgevuld uit blok 1. Schrijf het in de je-vorm, voor de student.", uitleg: "zelfDoen", ph: "Bijv. je onderzoeksvraag formuleren, je methode kiezen en verantwoorden, je resultaten interpreteren en je conclusies onderbouwen." })}
        ${tekst("m.aiTool", "Aanbevolen AI-tool (optioneel)", { help: "Je mag studenten niet verplichten een tool te gebruiken waarvoor de VU geen licentie heeft.", ph: "Bijv. Microsoft Copilot met je VU-account" })}
        ${chips("m.verantwoording", C.verantwoordingVormen, { vraag: "Hoe maakt de student het AI-gebruik kenbaar?", uitleg: "verantwoording" })}
        <h3 class="subkop">Hoe toont de student aan dat hij het werk beheerst?</h3>
        ${chips("m.borgingBestaand", C.borgingVormen, { vraag: "Welke borging zit al in de toets?", help: "Kies wat nu al in de studiehandleiding staat, bijv. een presentatie of tussenproducten. Hier verandert niets. Staat het er niet in? Kies dan niets en geef het hieronder aan bij ‘toevoegen’.", uitleg: "mastering" })}
        ${(m.borgingBestaand || []).length ? noot(`<b>Toetst dit ook of de student zijn eigen werk beheerst?</b> Dat gaat niet vanzelf. Neem in de instructie voor de examinator op:<ul class="tips">${m.borgingBestaand.map((id) => `<li><b>${esc(L.label(C.borgingVormen, id))}:</b> ${esc(C.borgingTips[id] || "")}</li>`).join("")}</ul>`, "warn") + keuze("m.bestaandStatus", C.bestaandStatus, { vraag: "Telt de bestaande borging mee?", req: true, kaarten: true }) : ""}
        ${keuze("m.borgingToevoegen", [{ id: "nee", label: "Nee" }, { id: "ja", label: "Ja" }], { vraag: "Voeg je extra borging toe aan de toets?", req: true, help: "Borging via beoordeling: dan hoeft niemand AI-gebruik te bewijzen." })}
        ${m.borgingToevoegen === "ja" ? `<div class="followup">
          ${chips("m.borging", C.borgingVormen, { vraag: "Welke borging voeg je toe?", req: true })}
          ${keuze("m.masteringStatus", C.masteringStatus, { vraag: "Telt de toegevoegde borging mee?", req: true, kaarten: true })}
        </div>` : ""}`;
    } else if (k === "beperkt") {
      specifiek = `<div class="grid">
        ${tekst("m.beperktWel", "Wat mag wel?", { area: true, req: true, ph: "Bijv. spelling- en grammaticacontrole, vertalen van bronnen" })}
        ${tekst("m.beperktNiet", "Wat mag niet?", { area: true, req: true, ph: "Bijv. tekst laten schrijven of herschrijven, de analyse laten uitvoeren" })}</div>
        ${chips("m.afdwingen", C.afdwingVormen, { vraag: "Hoe wordt het afgedwongen?", req: true, help: "Een overtreding moet waar te nemen zijn.", uitleg: "afdwingen" })}
        ${tekst("m.afdwingToel", "Anders of aanvullend, namelijk", { area: true, ph: "Bijv. tentamen op papier in de tentamenzaal." })}
        ${tekst("m.zelfDoen", "Dit doet de student zelf", { area: true, rows: 2, req: true, help: "Voorgevuld uit blok 1. Schrijf het in de je-vorm, voor de student.", uitleg: "zelfDoen" })}
        ${tekst("m.aiTool", "Toegestane AI-tool (optioneel)")}`;
    } else {
      specifiek = `
        ${tekst("m.geldtVoor", "Waarvoor geldt het verbod?", { area: true, rows: 2, req: true, ph: "Bijv. het volledige tentamen" })}
        ${chips("m.afdwingen", C.afdwingVormen, { vraag: "Hoe wordt het afgedwongen?", req: true, help: "Een overtreding moet waar te nemen zijn.", uitleg: "afdwingen" })}
        ${tekst("m.afdwingToel", "Anders of aanvullend, namelijk", { area: true, ph: "Bijv. tentamen op papier in de tentamenzaal." })}`;
    }
    return `
    <section class="block" id="b-borgen">
      <h2><span class="bnr">2</span>Borgen</h2>
      <p class="lead-sm">Besluit: <span class="tag tag-${k}">${esc(L.find(C.besluit, k).kort)}</span></p>
      ${specifiek}
      ${tekst("m.examinator", "Instructie voor beoordelaars (optioneel)", { area: true, rows: 3, help: "Alleen voor docent, tutoren en medebeoordelaars: aandachtspunten en voorbeeldvragen.", uitleg: "examinator", ph: "Bijv. vraag in het gesprek waarom de student voor deze analyse koos, en laat hem één tabel uit de resultatensectie uitleggen. Vergelijk bij twijfel met het onderzoeksvoorstel." })}
      ${keuze("uitv.apparaat", C.apparaat, { vraag: "Op welk apparaat werkt de student?" })}
      ${keuze("m.impact", [{ id: "nee", label: "Nee" }, { id: "ja", label: "Ja" }], { vraag: "Verandert hierdoor de toetsing (toetsvorm, weging, getoetste leerdoelen)?", req: true, uitleg: "impact" })}
      ${m.impact === "ja" ? tekst("m.impactToel", "Wat verandert er?", { area: true }) : ""}
      ${tekst("uitv.aandacht", "Aandachtspunten voor uitvoerbaarheid en privacy (optioneel)", { area: true, help: "Bijv. tijd voor gesprekken bij grote groepen, data van respondenten. Komt op de actielijst.", uitleg: "uitvoerbaarheid" })}
      ${tekst("m.leverancierVraag", "Vraag voor de examencommissie of opleiding (optioneel)", { area: true, help: "Komt op de actielijst.", uitleg: "leverancierVraag" })}
    </section>`;
  }

  const HEFBOOM = { afspraken: "Afspraken en studiehandleiding", afname: "Uitvoering", commissie: "Examencommissie en opleiding", overig: "Overig" };
  function blokVastleggen() {
    if (!state.besluit.keuze) return `<section class="block is-locked" id="b-vastleggen"><h2><span class="bnr">3</span>Vastleggen</h2><p class="muted">Neem eerst een besluit in blok 1.</p></section>`;
    const acts = L.acties(state);
    const groepen = Object.keys(HEFBOOM).map((h) => {
      const r = acts.filter((a) => a.hefboom === h);
      return r.length ? `<div class="actgroup"><h4>${HEFBOOM[h]}</h4><ul>${r.map((a) => `<li><span>${esc(a.tekst)}${a.punten ? `<ul class="subpunten">${a.punten.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}</span><em>${esc(a.eigenaar)}</em></li>`).join("")}</ul></div>` : "";
    }).join("");
    const edu = L.handleidingTekst(state);
    return `
    <section class="block" id="b-vastleggen">
      <h2><span class="bnr">3</span>Vastleggen</h2>
      <div class="sub"><h3>Afspraken voor de student</h3><p class="help">Pagina 2 van de PDF. Los af te drukken of op Canvas te zetten.</p><div class="oplegger-student" data-live="oplegger">${opleggerHtml()}</div></div>
      <div class="sub">${chips("m.communicatieVia", C.communicatieKanalen, { vraag: "Waar en wanneer zien studenten deze AI-afspraken?", req: true, help: "Het VU-kader vraagt dat het per vak duidelijk is. De kanalen komen in de instructie voor beoordelaars.", uitleg: "communicatie" })}
      ${tekst("m.communicatie", "Anders of aanvullend, namelijk", { ph: "Bijv. in de feedback op het onderzoeksvoorstel" })}</div>
      <div class="sub"><h3>Instructie voor beoordelaars</h3><p class="help">Pagina 3 van de PDF. Niet voor de student.</p><div class="oplegger opl-ex" data-live="examinator">${examinatorHtml()}</div></div>
      <div class="sub"><h3>Acties</h3><p class="help">Volgen uit de antwoorden. Vul de termijnen in op de afgedrukte actielijst.</p><div data-live="acties">${groepen}</div></div>
      <div class="sub"><h3>Tekst voor studiehandleiding en Canvas</h3><div class="copybox"><p data-live="handleiding">${esc(edu)}</p><button type="button" class="btn btn-sm" data-action="kopieer">Kopiëren</button></div></div>
      <div class="sub"><h3>Vaststelling</h3>
        ${keuze("vaststelling.status", [{ id: "concept", label: "Concept" }, { id: "vastgesteld", label: "Vastgesteld" }], { vraag: "Status" })}
        <div class="grid">${tekst("vaststelling.datum", "Datum vastgesteld", { type: "date", half: true })}${tekst("vaststelling.door", "Vastgesteld door (naam en rol)", { half: true, ph: "Bijv. dr. A. de Vries, vakcoördinator" })}</div>
        <p class="help">Geen handtekening nodig. Wel moet duidelijk zijn wie aanspreekbaar is. Alleen een afspraak die vóór de start van het vak bekend is gemaakt, geeft de examencommissie houvast bij een fraudevermoeden.</p>
      </div>
      <div class="sub"><h3>PDF</h3>
        <label class="chip${state.vaststelling.actiesInPdf === false ? "" : " is-on"}"><input type="checkbox" data-bool="vaststelling.actiesInPdf"${state.vaststelling.actiesInPdf === false ? "" : " checked"}><span>Actielijst als bijlage opnemen</span></label>
        <p class="help">Opbouw: 1 conclusie · 2 afspraken voor de student · 3 instructie voor beoordelaars · 4 verantwoording · bijlage actielijst. Elke pagina is los af te drukken.</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn-primary" data-action="print">PDF maken</button>
        <button type="button" class="btn" data-action="preview">Rapport bekijken</button>
        <button type="button" class="btn" data-action="download">Werkbestand downloaden</button>
        <button type="button" class="btn btn-ghost" data-action="volgend">+ Volgend onderdeel van dit vak</button>
      </div>
    </section>`;
  }
  const opleggerHtml = () => AIV.report.studentHtml(state, true);
  const examinatorHtml = () => L.examinatorTekst(state).map((b) => `<p><b>${esc(b.kop)}.</b> ${b.tekst.map(esc).join(" ")}</p>`).join("");

  /* ---------------- Zijpaneel ---------------- */
  function paneel() {
    const o = L.ontbreekt(state);
    const a = L.advies(state), b = state.besluit, h = L.handhaafbaarheid(state);
    const wacht = !b.keuze;
    const stap = (id, nr, titel, open, naBesluit) => {
      const klaar = !open.length && !(naBesluit && wacht);
      const sub = naBesluit && wacht ? "na het besluit" : open.length ? `${open.length} open` : "compleet";
      return `<li><a href="#b-${id}" class="${klaar ? "is-done" : ""}"><span class="pnr">${klaar ? "✓" : nr}</span><span><b>${titel}</b><small>${sub}</small></span></a></li>`;
    };
    const ak = a.uitkomst && L.find(C.besluit, a.uitkomst);
    const bk = b.keuze && L.find(C.besluit, b.keuze);
    return `
      <ol class="progress">
        ${stap("gegevens", "0", "Gegevens", o.gegevens)}
        ${stap("beslissen", "1", "Beslissen", o.beslissen)}
        ${stap("borgen", "2", "Borgen", o.borgen, true)}
        ${stap("vastleggen", "3", "Vastleggen", o.vastleggen, true)}
      </ol>
      <div class="pcard">
        <p class="eyebrow">Advies</p>
        <p>${ak ? `<span class="tag tag-${a.uitkomst}">${esc(ak.kort)}</span>` : '<span class="muted">Nog geen advies</span>'}</p>
        <p class="eyebrow">Besluit</p>
        <p>${bk ? `<span class="tag tag-${b.keuze}">${esc(bk.kort)}</span>${b.keuze !== a.uitkomst && a.uitkomst ? ' <span class="small muted">wijkt af</span>' : ""}` : '<span class="muted">Nog niet gekozen</span>'}</p>
        ${a.baan ? `<p class="eyebrow">Baan</p><p class="small">${esc(L.BAAN_TEKST[a.baan])}</p>` : ""}
        ${h.status === "nee" ? '<p class="ptag-stop">Niet handhaafbaar</p>' : h.status === "deels" ? '<p class="ptag-warn">Deels handhaafbaar</p>' : ""}
      </div>`;
  }

  /* ---------------- Render ---------------- */
  function render() {
    const y = window.scrollY;
    document.getElementById("brand-sub").textContent = [state.meta.vak, state.meta.onderdeel].filter(Boolean).join(" — ") || C.instelling.naam;
    document.getElementById("form").innerHTML = blokGegevens() + blokBeslissen() + blokBorgen() + blokVastleggen();
    document.getElementById("panel").innerHTML = paneel();
    document.querySelectorAll("textarea").forEach(groei);
    window.scrollTo({ top: y });
  }
  function live() {
    document.getElementById("panel").innerHTML = paneel();
    document.getElementById("brand-sub").textContent = [state.meta.vak, state.meta.onderdeel].filter(Boolean).join(" — ") || C.instelling.naam;
    const set = (k, html) => document.querySelectorAll(`[data-live="${k}"]`).forEach((el) => (el.innerHTML = html));
    set("oplegger", opleggerHtml());
    set("examinator", examinatorHtml());
    set("handleiding", esc(L.handleidingTekst(state)));
  }

  // Tekstvakken groeien mee met de inhoud
  function groei(el) {
    if (!el.offsetParent) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 2 + "px";
  }

  /* ---------------- Gebeurtenissen ---------------- */
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.tagName === "TEXTAREA") groei(t);
    if (t.dataset.bind && t.type !== "radio" && t.tagName !== "SELECT") { zet(t.dataset.bind, t.value); bewaar(); live(); }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "file-input") return openBestand(t);
    if (t.dataset.bool) { zet(t.dataset.bool, t.checked); bewaar(); render(); return; }
    if (t.dataset.bind && t.tagName === "SELECT") { zet(t.dataset.bind, t.value); bewaar(); render(); return; }
    if (t.dataset.bind && t.type === "radio") {
      zet(t.dataset.bind, t.value);
      bewaar(); render();
    } else if (t.dataset.arr) {
      const arr = (lees(t.dataset.arr) || []).filter((x) => x !== t.value);
      if (t.checked) arr.push(t.value);
      zet(t.dataset.arr, arr); bewaar(); render();
    }
  });
  document.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-check]");
    if (dot) {
      const dim = dot.dataset.check, niv = dot.dataset.niv;
      state.check[dim] = state.check[dim] === niv ? "" : niv;
      if (dim === "setting" && state.check.setting !== "groen" && state.check.setting !== "oranje") state.toezicht = "";
      bewaar(); render();
      const terug = document.querySelector(`[data-check="${dim}"][data-niv="${niv}"]`);
      if (terug) terug.focus({ preventScroll: true });
      return;
    }
    const a = e.target.closest("[data-action]");
    if (!a) return;
    const act = a.dataset.action;
    if (act === "nieuw") vraag(heeftInhoud() ? "Het huidige formulier wordt leeggemaakt. Download eerst een werkbestand als je het wilt bewaren." : null, () => { state = leeg(); gegevensOpen = true; bewaar(); render(); window.scrollTo({ top: 0 }); });
    else if (act === "voorbeeld") vraag(heeftInhoud() ? "Het huidige formulier wordt vervangen door het voorbeeld." : null, () => { state = normaliseer(JSON.parse(JSON.stringify(AIV.voorbeeld))); gegevensOpen = false; bewaar(); render(); window.scrollTo({ top: 0 }); });
    else if (act === "open") document.getElementById("file-input").click();
    else if (act === "download") download();
    else if (act === "print") { AIV.report.render(state); window.print(); }
    else if (act === "preview") { AIV.report.render(state); document.body.classList.add("is-preview"); window.scrollTo({ top: 0 }); }
    else if (act === "preview-sluit") { document.body.classList.remove("is-preview"); render(); }
    else if (act === "kopieer") {
      const t = L.handleidingTekst(state);
      try { navigator.clipboard.writeText(t).then(() => melding("Gekopieerd"), () => melding("Kopiëren lukt niet: selecteer de tekst")); } catch (err) { melding("Kopiëren lukt niet: selecteer de tekst"); }
    } else if (act === "volgend") {
      vraag("Je begint aan een volgend toetsonderdeel van hetzelfde vak. De gegevens van het vak en het beleid van de faculteit blijven staan, de rest wordt leeggemaakt. Heb je de PDF en het werkbestand van dit onderdeel bewaard?", () => {
        const meta = Object.assign({}, state.meta, { onderdeel: "" });
        const kad = Object.assign({}, state.kader);
        state = leeg(); state.meta = meta; state.kader = kad; bewaar(); render();
        gegevensOpen = true; render();
        document.getElementById("f-meta-onderdeel").focus();
      }, "Volgend onderdeel");
    }
  });
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d.dataset && d.dataset.uitleg) d.open ? openUitleg.add(d.dataset.uitleg) : openUitleg.delete(d.dataset.uitleg);
    if (d.dataset && "gegevens" in d.dataset) gegevensOpen = d.open;
    if (d.open) d.querySelectorAll("textarea").forEach(groei);
  }, true);
  window.addEventListener("beforeprint", () => AIV.report.render(state));
  const titel = document.title;
  window.addEventListener("afterprint", () => (document.title = titel));

  const heeftInhoud = () => !!(state.meta.vak || state.type || state.besluit.keuze);

  // Eigen dialoog (window.confirm werkt niet in elke ingesloten weergave)
  function vraag(t, ok, okLabel = "Doorgaan", alleenOk = false) {
    if (!t) return ok && ok();
    const d = document.createElement("div");
    d.className = "dlg-wrap";
    d.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t"><p id="dlg-t">${esc(t)}</p><div class="dlg-actions">
      ${alleenOk ? "" : '<button type="button" class="btn" data-dlg="nee">Annuleren</button>'}<button type="button" class="btn btn-primary" data-dlg="ja">${esc(alleenOk ? "OK" : okLabel)}</button></div></div>`;
    const sluit = (ja) => { d.remove(); document.removeEventListener("keydown", toets); if (ja && ok) ok(); };
    const toets = (e) => { if (e.key === "Escape") sluit(false); };
    d.addEventListener("click", (e) => { const b = e.target.closest("[data-dlg]"); if (b) { e.stopPropagation(); sluit(b.dataset.dlg === "ja"); } });
    document.addEventListener("keydown", toets);
    document.body.appendChild(d);
    d.querySelector('[data-dlg="ja"]').focus();
  }

  function download() {
    const n = (state.meta.code || state.meta.vak || "vak").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const o = (state.meta.onderdeel || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
    const blob = new Blob([JSON.stringify({ app: APP_ID, versie: C.versie, opgeslagen: new Date().toISOString(), state }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `ai-afspraken_${n}${o ? "_" + o : ""}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    melding("Werkbestand gedownload");
  }
  function openBestand(input) {
    const f = input.files && input.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d || d.app !== APP_ID || !d.state || d.state.units) throw new Error();
        state = normaliseer(d.state); gegevensOpen = false; bewaar(); render(); window.scrollTo({ top: 0 }); melding("Werkbestand geopend");
      } catch (err) { vraag("Dit bestand kan niet worden geopend. Kies een werkbestand (.json) dat met de VU-versie van deze tool is gemaakt. Werkbestanden van de mbo-versie openen hier niet.", null, "OK", true); }
      input.value = "";
    };
    r.readAsText(f);
  }

  AIV.state = () => state;
  laad();
  gegevensOpen = !state.meta.vak;
  render();
})();
