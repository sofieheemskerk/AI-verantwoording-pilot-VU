/*
 * RAPPORT (PDF via afdrukken) en AI-check-visual
 */
(function () {
  const C = AIV.config;
  const L = AIV.logic;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = (s) => esc(s).replace(/\n/g, "<br>");
  const KLEUR = { rood: "#C4432F", oranje: "#E3A13B", groen: "#3E8E63", leeg: "#E4E2DE" };
  const NIVEAU = { rood: "Kwetsbaar", oranje: "Deels robuust", groen: "Robuust" };

  /*
   * AI-check van eduapp: de originele afbeelding, met een markering op de gekozen bolletjes.
   * interactief = true geeft klikbare knoppen (formulier); false een vaste weergave (rapport).
   */
  function wiel(check, interactief) {
    check = check || {};
    const A = C.aiCheck;
    const pct = (v, t) => ((v / t) * 100).toFixed(3) + "%";
    const d = ((A.diameter / A.breedte) * 100).toFixed(3) + "%";
    let knoppen = "";
    A.dimensies.forEach((dim) => {
      ["rood", "oranje", "groen"].forEach((niv) => {
        const [x, y] = A.posities[dim.id][niv];
        const gekozen = check[dim.id] === niv;
        const anderGekozen = check[dim.id] && !gekozen;
        const cls = `ecw-dot${gekozen ? " is-on" : ""}${anderGekozen ? " is-off" : ""}`;
        const st = `left:${pct(x, A.breedte)};top:${pct(y, A.hoogte)};width:${d}`;
        const lab = `${dim.label}: ${dim.niveaus[niv].replace(/\u00AD/g, "")}`;
        knoppen += interactief
          ? `<button type="button" class="${cls}" style="${st}" data-check="${dim.id}" data-niv="${niv}" aria-pressed="${gekozen}" aria-label="${esc(lab)}" title="${esc(lab)}"></button>`
          : `<span class="${cls}" style="${st}"></span>`;
      });
    });
    const alt = "AI-check van eduapp: vijf dimensies (output, context, proces, setting, veilig) met elk drie niveaus van rood naar groen.";
    // Alleen de lege witruimte links en rechts valt buiten beeld; de afbeelding zelf blijft ongewijzigd.
    const [z0, z1] = A.zichtbaar || [0, A.breedte];
    const crop = `width:${((A.breedte / (z1 - z0)) * 100).toFixed(3)}%;margin-left:${((-z0 / (z1 - z0)) * 100).toFixed(3)}%`;
    return `<div class="ecw-crop"><div class="ecw${interactief ? " is-interactief" : ""}" style="${crop}"><img src="${esc(A.afbeelding)}" alt="${alt}" width="${A.breedte}" height="${A.hoogte}">${knoppen}</div></div>`;
  }

  // Oplegger voor de student: groot besluit bovenaan, daarna korte blokken met opsommingen
  const ICOON = { toegestaan: "✔", beperkt: "!", uitgesloten: "✖" };
  function studentHtml(s, metVoetnoot) {
    const o = L.studentOplegger(s);
    if (!o) return '<p class="muted"><em>Nog geen besluit.</em></p>';
    const blokken = o.blokken.map((bl) => `<div class="so-blok so-${bl.soort}"><h4>${esc(bl.titel)}</h4>${
      bl.soort === "lijst" ? `<ul>${bl.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : bl.items.map((i) => `<p>${esc(i)}</p>`).join("")}</div>`).join("");
    return `<div class="so so-${o.soort}"><div class="so-kop"><span class="so-icoon" aria-hidden="true">${ICOON[o.soort]}</span><span>${esc(o.kop)}</span></div>${blokken}
      ${metVoetnoot ? `<p class="so-voet">${esc(o.voetnoot)}</p>` : ""}</div>`;
  }

  const rij = (k, v) => (v ? `<tr><th>${esc(k)}</th><td>${v}</td></tr>` : "");
  const lst = (arr) => (arr && arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
  const HEFBOOM = { afspraken: "Afspraken en studiehandleiding", afname: "Uitvoering", commissie: "Examencommissie en opleiding", overig: "Overig" };

  function render(s) {
    const el = document.getElementById("rapport");
    const meta = s.meta || {}, v = s.vaststelling || {}, kad = s.kader || {};
    const b = s.besluit || {}, m = s.m || {}, c = s.check || {};
    const a = L.advies(s), h = L.handhaafbaarheid(s);
    const vast = v.status === "vastgesteld";
    const datumNL = (d) => (d ? new Date(d + "T12:00:00").toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" }) : "");
    const status = vast ? `Vastgesteld${v.datum ? " op " + datumNL(v.datum) : ""}${v.door ? " · " + esc(v.door) : ""}` : "CONCEPT — nog niet vastgesteld";
    const titelInstr = esc([meta.vak, meta.code].filter(Boolean).join(" · ") || "Vak") + (meta.onderdeel ? `<br><span class="r-ond">${esc(meta.onderdeel)}</span>` : "");
    const kop = (nr, titel, voor) => `<header class="r-head"><div class="r-inst">${esc(C.instelling.naam)}</div><div class="r-deel">${nr}${voor ? " · " + voor : ""}</div>
      <h1>${titel}</h1><div class="r-instr">${titelInstr}</div><div class="r-status${vast ? " is-vast" : ""}">${status}</div></header>`;
    const lab = (list, id) => esc(L.label(list, id));
    const kennis = L.isKortePad(s);
    const borg = L.toeg(m).map((id) => L.label(C.borgingVormen, id));
    const bestaand = (m.borgingBestaand || []).map((id) => L.label(C.borgingVormen, id));
    const afdw = (m.afdwingen || []).map((id) => L.label(C.afdwingVormen, id));
    const kanalen = (m.communicatieVia || []).concat((m.communicatie || "").trim() ? [m.communicatie.trim()] : []);
    const besluitTxt = b.keuze ? esc(L.find(C.besluit, b.keuze).label) : "Nog geen besluit";
    const acts = L.acties(s);
    const comActies = acts.filter((x) => x.hefboom === "commissie");

    /* 1 · Conclusie */
    const kernzinnen = [];
    if (!kennis && s.validiteit) kernzinnen.push(`<b>Validiteit:</b> ${lab(C.validiteit, s.validiteit).toLowerCase()} — ${esc(L.kleinBegin(L.find(C.validiteit, s.validiteit).help))}`);
    if (kennis) kernzinnen.push("<b>Tentamen:</b> de faculteit of opleiding sluit AI uit en de afname is afgeschermd. ‘Zonder AI’ is vooraf geborgd.");
    if (a.baan) kernzinnen.push(`<b>Tweebaansbenadering:</b> ${esc(L.BAAN_TEKST[a.baan].toLowerCase())}`);
    if (b.keuze === "toegestaan" && m.hulpmiddel) kernzinnen.push(`<b>AI mag helpen bij:</b> ${esc(m.hulpmiddel)}`);
    if (b.keuze === "beperkt") kernzinnen.push(`<b>Wel:</b> ${esc(m.beperktWel || "—")} · <b>Niet:</b> ${esc(m.beperktNiet || "—")}`);
    if (b.keuze === "uitgesloten" && m.geldtVoor) kernzinnen.push(`<b>Zonder AI geldt voor:</b> ${esc(m.geldtVoor)}`);
    if ((m.zelfDoen || "").trim() && b.keuze !== "uitgesloten") kernzinnen.push(`<b>De student doet zelf:</b> ${esc(m.zelfDoen)}`);
    if (bestaand.length && b.keuze !== "uitgesloten") kernzinnen.push(`<b>Borging al in de toets:</b> ${esc(L.lc(bestaand.join(", ")))}${m.bestaandStatus ? " (" + esc(L.lc(L.label(C.bestaandStatus, m.bestaandStatus))) + ")" : ""}`);
    if (borg.length && b.keuze !== "uitgesloten") kernzinnen.push(`<b>${bestaand.length ? "Toegevoegde borging" : "Borging (toegevoegd)"}:</b> ${esc(L.lc(borg.join(", ")))}${m.masteringStatus ? " (" + esc(L.lc(L.label(C.masteringStatus, m.masteringStatus))) + ")" : ""}`);
    if (b.keuze !== "toegestaan" && (afdw.length || m.afdwingToel)) kernzinnen.push(`<b>Afgedwongen via:</b> ${esc([afdw.join(", "), m.afdwingToel].filter(Boolean).join(". "))}`);
    if (h.status !== "ok") kernzinnen.push(`<b>Let op:</b> ${esc(h.tekst)}`);
    if (b.keuze && a.uitkomst && b.keuze !== a.uitkomst) kernzinnen.push(`<b>Afwijking van het advies</b> (${esc(L.find(C.besluit, a.uitkomst).kort.toLowerCase())}): ${esc(b.motivering || "motivering ontbreekt")}`);
    const conclusie = `<section class="r-part">${kop("1", "Conclusie", "docent en examencommissie")}
      <div class="r-besluit r-tag-${b.keuze || "leeg"}"><span>Besluit</span><b>${besluitTxt}</b></div>
      <p class="r-intro">Uitgangspunt (${esc(C.regels.kader)}): ${esc(C.regels.uitgangspunt)}. Per vak moet duidelijk zijn of AI is toegestaan en in welke vorm, welke afspraken gelden voor de toetsing en hoe studenten hun AI-gebruik verantwoorden.</p>
      ${kernzinnen.length ? `<ul class="r-kort">${kernzinnen.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}
      <table class="r-kv">
        ${rij("Aanvullend beleid faculteit/opleiding", lab(C.kaderPositie, kad.positie))}
        ${rij("Punten voor examencommissie of opleiding", comActies.length ? String(comActies.length) + " (zie actielijst)" : "Geen")}
        ${rij("Docent", esc(meta.opsteller))}
        ${rij("Status", esc(status))}
      </table>
      <p class="r-foot">Opbouw: 1 conclusie · 2 afspraken voor de student · 3 instructie voor beoordelaars · 4 verantwoording${v.actiesInPdf === false ? "" : " · bijlage actielijst"}. Elke pagina is los af te drukken.</p>
    </section>`;

    /* 2 · Oplegger voor de student */
    const student = `<section class="r-part r-break">${kop("2", "AI bij dit toetsonderdeel", "voor de student")}
      ${studentHtml(s, false)}
      <p class="r-foot">${esc((L.studentOplegger(s) || {}).voetnoot || "")} ${status}.</p></section>`;

    /* 3 · Instructie voor beoordelaars */
    const ex = L.examinatorTekst(s);
    const examinator = `<section class="r-part r-break">${kop("3", "Instructie: generatieve AI bij dit toetsonderdeel", "voor beoordelaars")}
      ${ex.length ? ex.map((x) => `<div class="r-exblok"><p class="r-sub">${esc(x.kop)}</p>${x.tekst.map((t) => `<p>${nl(t)}</p>`).join("")}</div>`).join("") : "<p><em>Nog geen besluit.</em></p>"}
      <p class="r-foot">Niet bestemd voor de student. ${status}.</p></section>`;

    /* 4 · Verantwoording: alle antwoorden */
    const checkRijen = C.aiCheck.dimensies.filter((d) => !kennis || d.id === "setting").map((d) => {
      const n = c[d.id];
      return `<tr><th>${esc(d.label)}</th><td><span class="dot" style="background:${KLEUR[n || "leeg"]}"></span>${n ? esc(d.niveaus[n].replace(/­/g, "")) + ` <span class="muted">(${NIVEAU[n]})</span>` : "—"}</td></tr>`;
    }).join("") + rij("Toezicht", lab(C.toezicht, s.toezicht) || (c.setting === "rood" ? "Nee (thuis)" : ""));
    const verantwoording = `<section class="r-part r-break">${kop("4", "Verantwoording", "dossier docent en examencommissie")}
      <h2>Gegevens</h2><table class="r-kv">
        ${rij("Faculteit", esc(meta.faculteit))}${rij("Opleiding(en)", esc(meta.opleiding))}
        ${rij("Niveau", esc(meta.niveau))}${rij("Toetsonderdeel", esc(meta.onderdeel))}${rij("Weging", esc(meta.weging))}
        ${rij("Studiejaar en periode", esc(meta.periode))}
        ${rij("Docent / vakcoördinator", esc(meta.opsteller))}${rij("Datum", esc(datumNL(meta.datum)))}</table>
      <h2>Beslissen</h2><table class="r-kv">
        ${rij("Aanvullend beleid faculteit/opleiding", lab(C.kaderPositie, kad.positie) || "<em>niet ingevuld</em>")}
        ${rij("Soort toetsonderdeel", lab(C.examentype, s.type))}
        ${rij("Baan (tweebaansbenadering)", a.baan ? esc(L.BAAN_TEKST[a.baan]) : "")}</table>
      <h4>${kennis ? "Afnamesituatie" : "A · De opdracht — kwetsbaarheid voor AI (AI-check)"}</h4>
      ${kennis ? "" : `<div class="r-ecw">${wiel(c, false)}<p class="r-credit">${esc(C.aiCheck.bron)}</p></div>`}
      <div class="r-check"><table class="r-kv">${checkRijen}${kennis ? "" : rij("Signaal voor B", L.signaal(s) ? esc(L.SIGNAAL_TEKST[L.signaal(s)]) : "")}</table></div>
      ${kennis ? "" : `<div class="r-kern"><p class="r-sub">B · Validiteit: meten we met deze toets, zoals hij nu is, nog wat we willen meten als de student AI gebruikt?</p>
        <table class="r-kv">
          ${rij("Wat de student moet aantonen", nl(s.aantonen))}
          ${rij("Oordeel docent", `<b>${lab(C.validiteit, s.validiteit) || "niet beantwoord"}</b>`)}
          ${rij("Wat AI kan overnemen", nl(s.validiteitAI || s.validiteitToel))}
          ${rij("Wat van de student zelf blijft", nl(s.validiteitZelf))}
          ${rij("Hoort AI bij leerdoelen/onderzoekspraktijk", lab(C.aiBeroep, s.aiBeroep))}</table></div>`}
      <div class="r-advies"><p class="r-sub">Advies van de tool: ${a.uitkomst ? esc(L.find(C.besluit, a.uitkomst).label) : "geen (onvoldoende ingevuld)"}</p>${lst(a.redenen)}
        ${a.aandacht.length ? `<p class="r-sub">Let op</p>${lst(a.aandacht)}` : ""}</div>
      <table class="r-kv">
        ${rij("Besluit", `<b>${besluitTxt}</b>`)}
        ${rij("Wijkt af van advies", b.keuze && a.uitkomst ? (b.keuze !== a.uitkomst ? "Ja" : "Nee") : "")}
        ${rij("Motivering afwijking", nl(b.motivering))}
        ${rij("Handhaafbaarheid", esc(h.tekst))}
        ${rij("Toelichting handhaving", nl(b.handhaving))}</table>
      ${b.keuze ? `<h2>Borgen</h2><table class="r-kv">
        ${rij("AI mag helpen bij", nl(m.hulpmiddel))}
        ${rij("Wel toegestaan", nl(m.beperktWel))}${rij("Niet toegestaan", nl(m.beperktNiet))}
        ${rij("Zonder AI geldt voor", nl(m.geldtVoor))}
        ${rij("De student doet zelf", b.keuze !== "uitgesloten" ? nl(m.zelfDoen) : "")}
        ${rij("Aanbevolen AI-tool", esc(m.aiTool))}
        ${rij("Afgedwongen via", esc(afdw.join(", ")) + (m.afdwingToel ? (afdw.length ? "<br>" : "") + nl(m.afdwingToel) : ""))}
        ${rij("Verantwoording student", esc((m.verantwoording || []).join(", ")))}
        ${rij("Borging al in de toets", bestaand.length ? esc(bestaand.join(", ")) + (m.bestaandStatus ? ` — ${esc(L.lc(L.label(C.bestaandStatus, m.bestaandStatus)))}` : "") : "")}
        ${rij("Toegevoegde borging", borg.length ? esc(borg.join(", ")) + (m.masteringStatus ? ` — ${esc(L.lc(L.label(C.masteringStatus, m.masteringStatus)))}` : "") : "")}
        ${rij("Communicatie aan studenten", esc(kanalen.join(", ")))}
        ${rij("Instructie voor beoordelaars", nl(m.examinator))}
        ${rij("Apparaat", lab(C.apparaat, (s.uitv || {}).apparaat))}
        ${rij("Toetsing verandert", m.impact ? (m.impact === "ja" ? "Ja" : "Nee") + (m.impactToel ? " — " + nl(m.impactToel) : "") : "")}
        ${rij("Uitvoerbaarheid en privacy", nl((s.uitv || {}).aandacht))}
        ${rij("Vraag voor examencommissie of opleiding", nl(m.leverancierVraag))}</table>
      <div class="r-tec"><p class="r-sub">Wat betekent dit voor de examencommissie?</p>${lst(L.commissieTekst(s))}</div>` : ""}
      ${L.handleidingTekst(s) ? `<h2>Tekst voor studiehandleiding en Canvas</h2><p class="r-box">${esc(L.handleidingTekst(s))}</p>` : ""}
      <div class="r-vast"><h2>Vaststelling</h2><table class="r-kv">
        ${rij("Status", vast ? "Vastgesteld" : "Concept")}
        <tr><th>Datum vastgesteld</th><td>${esc(datumNL(v.datum)) || "&nbsp;"}</td></tr>
        <tr><th>Vastgesteld door</th><td>${esc(v.door) || "&nbsp;"}</td></tr></table></div>
      <p class="r-foot">Bronnen: ${esc(C.regels.kader)}; ${esc(C.regels.tweebaans)}; ${esc(C.aiCheck.bron)}. Gemaakt met ‘${esc(C.instelling.tool)}’ (versie ${esc(C.versie)}), een hulpmiddel voor docenten; geen officieel VU-document. Facultair beleid, de OER en de Regels en Richtlijnen van de examencommissie gaan voor.</p>
    </section>`;

    /* Bijlage · Actielijst (werkdocument) */
    const rijen = Object.keys(HEFBOOM).map((k) => {
      const r = acts.filter((x) => x.hefboom === k);
      return r.length ? `<tr class="r-group"><th colspan="4">${HEFBOOM[k]}</th></tr>` + r.map((x) => `<tr><td class="r-vink">☐</td><td>${esc(x.tekst)}${x.punten ? `<ul class="r-subpunten">${x.punten.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>` : ""}</td><td>${esc(x.eigenaar)}</td><td></td></tr>`).join("") : "";
    }).join("");
    const bijlage = v.actiesInPdf === false ? "" : `<section class="r-part r-break">${kop("Bijlage", "Actielijst", "werkdocument")}
      <table class="r-table r-acties"><thead><tr><th></th><th>Actie</th><th>Eigenaar</th><th>Termijn</th></tr></thead><tbody>${rijen || '<tr><td colspan="4"><em>Geen acties.</em></td></tr>'}</tbody></table></section>`;

    el.innerHTML = conclusie + student + examinator + verantwoording + bijlage;
    document.title = `AI-afspraken ${[meta.code, meta.onderdeel || meta.vak].filter(Boolean).join(" ")}`.trim();
  }

  AIV.report = { wiel, render, studentHtml };
})();
