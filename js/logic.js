/*
 * BESLISLOGICA — VU-versie
 * ------------------------------------------------------------------
 * Advies, handhaafbaarheid, acties en gegenereerde teksten.
 * Pure functies op de state, geen interface.
 * Uitgangspunt VU-kader: zonder AI, tenzij expliciet vermeld.
 */
(function () {
  const C = AIV.config;
  const R = C.regels;

  const find = (list, id) => list.find((x) => x.id === id);
  const label = (list, id) => (find(list, id) || {}).label || "";

  const BEHOUD = ["Copilot", "Microsoft", "Canvas", "AI", "VU", "OER", "SPSS"];
  const lc = (s) => String(s || "").replace(/(^|[\s(\/-])([A-ZÀ-Ý])([a-zà-ÿ]+)/g, (m, voor, a, rest) =>
    BEHOUD.includes(a + rest) ? m : voor + a.toLowerCase() + rest);
  const kleinBegin = (t) => { t = String(t || "").trim(); return /^[A-ZÀ-Ý][A-ZÀ-Ý]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); };
  const grootBegin = (t) => { t = String(t || "").trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
  const lijst = (arr) => {
    const a = arr.filter(Boolean);
    return a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " en " + a[a.length - 1];
  };
  const zin = (s) => { s = (s || "").trim(); return !s ? "" : /[.!?]$/.test(s) ? s : s + "."; };

  // Wie het aanvullende beleid maakt: de faculteit (als ingevuld) of ‘de faculteit of opleiding’
  const kaderNaam = (s) => {
    const f = ((s.meta || {}).faculteit || "").trim();
    return f ? f : "de faculteit of opleiding";
  };

  /* -------------------------------------------------------------- */
  /* Afgeleide waarden                                               */
  /* -------------------------------------------------------------- */
  const isKennis = (s) => s.type === "kennis";

  function controle(s) {
    const set = (s.check || {}).setting;
    if (set === "rood") return "geen";
    if (!set || !s.toezicht) return null;
    return (find(C.toezicht, s.toezicht) || {}).controle || null;
  }
  // Baan in de tweebaansbenadering: 1 = onder toezicht, 2 = open
  const BAAN = { volledig: "1", deels: "1+2", geen: "2" };
  const BAAN_TEKST = {
    "1": "Baan 1 — onder toezicht",
    "1+2": "Baan 1 en 2 — deels onder toezicht",
    "2": "Baan 2 — buiten toezicht",
  };
  const baan = (s) => BAAN[controle(s)] || null;

  // Korte route: tentamen, faculteit sluit AI uit, afgeschermde afname
  const isKortePad = (s) => isKennis(s) && (s.kader || {}).positie === "uitgesloten" && s.toezicht === "afgeschermd" && (s.check || {}).setting && s.check.setting !== "rood";

  const digitaalOpen = (s) => {
    const app = (s.uitv || {}).apparaat, afdw = (s.m || {}).afdwingen || [];
    return (app === "byod" || app === "onderwijspc") && s.toezicht !== "afgeschermd" && !afdw.includes("afgeschermd") && !afdw.includes("examenpc");
  };

  function signaal(s) {
    const c = s.check || {};
    const dims = C.aiCheck.dimensies.filter((d) => d.telt);
    if (dims.some((d) => !c[d.id])) return null;
    const punten = dims.reduce((t, d) => t + ({ rood: 2, oranje: 1, groen: 0 }[c[d.id]]), 0);
    return punten >= 4 ? "hoog" : punten >= 2 ? "middel" : "laag";
  }
  const SIGNAAL_TEKST = {
    hoog: "AI kan dit werk grotendeels maken",
    middel: "AI kan een deel van dit werk maken",
    laag: "AI kan dit werk nauwelijks maken",
  };

  /* -------------------------------------------------------------- */
  /* ADVIES                                                          */
  /* -------------------------------------------------------------- */
  function advies(s) {
    const kad = (s.kader || {}).positie;
    const ctrl = controle(s);
    const res = { uitkomst: null, baan: baan(s), redenen: [], aandacht: [], validiteitsrisico: false };

    if (!s.type) { res.redenen.push("Kies het soort toetsonderdeel."); return res; }
    if (!ctrl) { res.redenen.push("Vul bij de AI-check in waar het werk wordt gemaakt en of er toezicht is."); return res; }

    if (kad === "uitgesloten") {
      res.uitkomst = "uitgesloten";
      res.redenen.push(`${grootBegin(kaderNaam(s))} sluit AI uit. Dat is bindend voor dit vak.`);
      if (isKortePad(s)) res.redenen.push("Het tentamen wordt afgeschermd afgenomen, dus het verbod is vooraf geborgd.");
      if (ctrl !== "volledig") res.aandacht.push("Dit verbod is zonder toezicht niet te handhaven. Bespreek met de examencommissie hoe dit geborgd wordt.");
      return afronden(res, s);
    }

    if (isKennis(s)) {
      res.redenen.push(kad === "toegestaan" || kad === "beperkt"
        ? `Tentamen: ${kaderNaam(s)} staat AI ${kad === "beperkt" ? "beperkt " : ""}toe.`
        : `Tentamen: er is niets aanvullends geregeld. Volgens het ${R.kaderKort} werkt de student dan zonder AI, tenzij jij iets anders vermeldt.`);
    }

    const val = s.validiteit;
    if (!val) { res.redenen.push("Beantwoord de kernvraag: meten we nog wat we willen meten?"); return res; }
    if (!s.aiBeroep) { res.redenen.push("Geef aan of verantwoord AI-gebruik bij de leerdoelen of de onderzoekspraktijk hoort."); return res; }
    const ov = { ja: "nee", deels: "deels", nee: "grotendeels" }[val];
    res.redenen.push({
      ja: "Validiteit (B): ook als de student AI gebruikt, meten we nog wat we willen meten.",
      deels: "Validiteit (B): AI kan een deel van wat we meten overnemen, de kern blijft zichtbaar.",
      nee: "Validiteit (B): AI kan de kern van wat we meten overnemen. De validiteit staat onder druk.",
    }[val]);
    const sig = signaal(s);
    if ((sig === "hoog" && val === "ja") || (sig === "laag" && val === "nee")) {
      res.aandacht.push(`De kwetsbaarheid van de opdracht (A: ${lc(SIGNAAL_TEKST[sig])}) wijkt sterk af van het validiteitsoordeel (B). Onderbouw dat in de toelichting.`);
    }

    if (ov === "nee") {
      res.uitkomst = "toegestaan";
      res.redenen.push("AI hoeft dus niet beperkt te worden.");
    } else if (s.aiBeroep === "ja") {
      res.uitkomst = "toegestaan";
      res.redenen.push("Verantwoord AI-gebruik hoort bij de leerdoelen of de onderzoekspraktijk. De vraag is dan of de student de AI-output beheerst en kan verantwoorden.");
    } else if (ctrl === "volledig") {
      res.uitkomst = ov === "grotendeels" ? "uitgesloten" : "beperkt";
      res.redenen.push(digitaalOpen(s)
        ? `Het werk ontstaat onder toezicht (baan 1), maar op een eigen laptop of VU-computer. ${ov === "grotendeels" ? "Zonder AI" : "Een beperking"} is alleen goed te handhaven met een afgeschermde toetsomgeving.`
        : `Het werk ontstaat onder toezicht (baan 1), dus ${ov === "grotendeels" ? "‘zonder AI’" : "een beperking"} is te handhaven.`);
    } else if (ctrl === "deels") {
      res.uitkomst = "toegestaan";
      res.redenen.push("Een deel ontstaat buiten zicht (baan 2). Daar is een verbod niet te handhaven.");
      res.aandacht.push("Wil je AI uitsluiten voor het deel onder toezicht? Vul de tool dan apart in voor dat onderdeel.");
    } else {
      res.uitkomst = "toegestaan";
      res.redenen.push("Het werk ontstaat buiten zicht (baan 2). Een verbod is niet te handhaven: AI-gebruik is achteraf niet aan te tonen en AI-detectoren mogen volgens het VU-kader niet worden gebruikt. Borg daarom via het proces en via een gesprek over het werk (mastering).");
      if (ov === "grotendeels") {
        res.validiteitsrisico = true;
        res.aandacht.push("AI kan de kern van deze toets overnemen. Zonder stevige borging meet de toets niet meer wat hij moet meten. Voeg een onderdeel onder toezicht toe (baan 1), zoals een mondelinge verdediging.");
      }
    }

    if (kad === "beperkt" && res.uitkomst === "toegestaan") {
      res.uitkomst = "beperkt";
      res.redenen.push(`${grootBegin(kaderNaam(s))} staat AI alleen beperkt toe. Dat is bindend voor dit vak.`);
    }
    if (kad !== "toegestaan" && (res.uitkomst === "toegestaan" || res.uitkomst === "beperkt")) {
      res.redenen.push(`Het ${R.kaderKort} gaat uit van ‘${R.uitgangspunt}’. Neem de afspraak daarom expliciet op in de studiehandleiding en op Canvas.`);
    }
    return afronden(res, s);
  }

  function afronden(res, s) {
    const kad = (s.kader || {}).positie;
    const thuisEnKwetsbaar = isKennis(s) && controle(s) !== "volledig" && s.validiteit && s.validiteit !== "ja";
    if (isKennis(s) && res.uitkomst === "toegestaan" && kad !== "toegestaan" && !thuisEnKwetsbaar) {
      res.aandacht.push("Een tentamen toetst meestal wat de student zelfstandig weet en kan. Klopt het dat AI hier niets afdoet aan wat getoetst wordt? Zo niet, kies dan ‘zonder AI’ of ‘beperkt’.");
    }
    if (thuisEnKwetsbaar) {
      res.aandacht.push("Dit tentamen wordt (deels) buiten toezicht gemaakt, terwijl AI wat getoetst wordt kan overnemen. Neem het af in een afgeschermde omgeving; dan is ‘zonder AI’ wel te handhaven.");
    } else if (isKennis(s) && res.uitkomst && res.uitkomst !== "toegestaan" && s.toezicht !== "afgeschermd") {
      res.aandacht.push("Neem een tentamen zonder of met beperkte AI bij voorkeur af in een afgeschermde omgeving.");
    }
    if (res.uitkomst && res.uitkomst !== "toegestaan" && digitaalOpen(s)) {
      res.aandacht.push("De student werkt op een eigen laptop of VU-computer zonder afgeschermde omgeving. Toezicht voorkomt niet dat AI in een browsertabblad wordt gebruikt.");
    }
    if (kad === "toegestaan" && res.uitkomst && res.uitkomst !== "toegestaan") {
      res.aandacht.push(`${grootBegin(kaderNaam(s))} staat AI toe; dit advies is strenger. Dat mag, mits het te handhaven is.`);
    }
    const v = (s.check || {}).veilig;
    if (v === "rood") res.aandacht.push("Er spelen persoonsgegevens of vertrouwelijke onderzoeksdata. Volgens het VU-kader mogen die niet in AI-tools worden verwerkt.");
    else if (v === "oranje") res.aandacht.push("Of er persoonsgegevens spelen, hangt af van het onderwerp. Maak een afspraak over data van respondenten: niet in AI-tools.");
    return res;
  }

  /* -------------------------------------------------------------- */
  /* HANDHAAFBAARHEID                                                */
  /* -------------------------------------------------------------- */
  function handhaafbaarheid(s) {
    const keuze = (s.besluit || {}).keuze;
    if (!keuze || keuze === "toegestaan") return { status: "ok", tekst: "" };
    const ctrl = controle(s);
    const wat = keuze === "beperkt" ? "Deze beperking" : "‘Zonder AI’";
    if (ctrl === "geen") return { status: "nee", tekst: `${wat} is niet te handhaven: het werk ontstaat buiten zicht, AI-gebruik is achteraf niet aan te tonen en AI-detectoren mogen niet worden gebruikt. Het blijft een afspraak op vertrouwen.` };
    if (ctrl === "volledig" && digitaalOpen(s)) return { status: "deels", tekst: `${wat} is maar deels te handhaven: de student werkt op een eigen laptop of VU-computer zonder afgeschermde omgeving, en kan AI dan in een browsertabblad gebruiken. Kies bij ‘Hoe wordt het afgedwongen?’ een afgeschermde toetsomgeving of een tentamen op papier.` };
    if (ctrl === "deels") return { status: "deels", tekst: `${wat} is alleen te handhaven voor het deel onder toezicht. Beschrijf precies waarvoor het geldt.` };
    return { status: "ok", tekst: `${wat} is te handhaven: het werk ontstaat onder toezicht.` };
  }

  /* -------------------------------------------------------------- */
  /* WAT ONTBREEKT NOG                                               */
  /* -------------------------------------------------------------- */
  function ontbreekt(s) {
    const o = { gegevens: [], beslissen: [], borgen: [], vastleggen: [] };
    const b = s.besluit || {}, m = s.m || {}, c = s.check || {};
    if (!s.meta.vak) o.gegevens.push("naam vak");
    if (!s.meta.onderdeel) o.gegevens.push("toetsonderdeel");
    if (!(s.kader || {}).positie) o.beslissen.push("beleid faculteit/opleiding");
    if (!s.type) o.beslissen.push("soort toetsonderdeel");
    if (!isKortePad(s) && !s.aantonen) o.beslissen.push("wat de student moet aantonen");
    if (!isKortePad(s)) C.aiCheck.dimensies.forEach((d) => { if (!c[d.id]) o.beslissen.push("AI-check: " + lc(d.label)); });
    if (isKortePad(s) && !c.setting) o.beslissen.push("AI-check: setting");
    if (c.setting && c.setting !== "rood" && !s.toezicht) o.beslissen.push("toezicht");
    if (!isKortePad(s) && !s.validiteit) o.beslissen.push("validiteit (B)");
    if (!isKortePad(s) && s.validiteit && !s.validiteitAI) o.beslissen.push("wat AI kan overnemen");
    if (!isKortePad(s) && s.validiteit && !s.validiteitZelf) o.beslissen.push("wat van de student zelf blijft");
    if (!isKortePad(s) && !s.aiBeroep) o.beslissen.push("AI en de leerdoelen");
    if (!b.keuze) o.beslissen.push("besluit");
    const adv = advies(s).uitkomst;
    if (b.keuze && adv && b.keuze !== adv && !b.motivering) o.beslissen.push("motivering afwijking");
    if (handhaafbaarheid(s).status === "nee" && !b.handhaving) o.beslissen.push("toelichting handhaving");
    if (b.keuze === "toegestaan" && !m.hulpmiddel) o.borgen.push("wat ‘als hulpmiddel’ betekent");
    if (b.keuze === "beperkt" && (!m.beperktWel || !m.beperktNiet)) o.borgen.push("wat wel/niet mag");
    if (b.keuze === "uitgesloten" && !m.geldtVoor) o.borgen.push("waarvoor ‘zonder AI’ geldt");
    if (b.keuze && b.keuze !== "toegestaan" && !(m.afdwingen || []).length && !(m.afdwingToel || "").trim()) o.borgen.push("hoe het wordt afgedwongen");
    if (b.keuze && b.keuze !== "uitgesloten" && !(m.zelfDoen || "").trim() && !isKortePad(s)) o.borgen.push("wat de student zelf doet");
    if (b.keuze && b.keuze !== "uitgesloten" && !(m.verantwoording || []).length) o.borgen.push("hoe de student AI-gebruik verantwoordt");
    if (b.keuze && !(m.communicatieVia || []).length && !(m.communicatie || "").trim()) o.vastleggen.push("communicatie aan studenten");
    if (b.keuze === "toegestaan" && (m.borgingBestaand || []).length && !m.bestaandStatus) o.borgen.push("of de bestaande borging meetelt");
    if (b.keuze === "toegestaan" && !m.borgingToevoegen) o.borgen.push("of er borging wordt toegevoegd");
    if (b.keuze === "toegestaan" && m.borgingToevoegen === "ja" && !toeg(m).length) o.borgen.push("welke borging wordt toegevoegd");
    if (b.keuze === "toegestaan" && toeg(m).length && !m.masteringStatus) o.borgen.push("of de toegevoegde borging meetelt");
    if (b.keuze && !m.impact) o.borgen.push("verandering van de toetsing");
    if ((s.vaststelling || {}).status !== "vastgesteld") o.vastleggen.push("vaststelling");
    return o;
  }

  /* -------------------------------------------------------------- */
  /* ACTIES                                                          */
  /* -------------------------------------------------------------- */
  const DOCENT = "Docent";
  const TOETS = "Toetsorganisatie";
  const toeg = (m) => (m.borgingToevoegen === "nee" ? [] : (m.borging || []));
  function acties(s) {
    const out = [];
    const add = (hefboom, eigenaar, tekst) => out.push({ hefboom, eigenaar, tekst });
    const kad = (s.kader || {}).positie;
    const b = s.besluit || {}, m = s.m || {};
    const h = handhaafbaarheid(s);

    if (!kad || kad === "geen") add("commissie", DOCENT, "Ga na of de faculteit of opleiding aanvullend AI-beleid heeft (facultair beleid, OER, Regels en Richtlijnen van de examencommissie). Leg vast wat je vond.");
    if (!b.keuze) return out;

    add("afspraken", DOCENT, "Neem de AI-afspraken op in de studiehandleiding en op Canvas, vóór de start van het vak.");
    const kanalen = (m.communicatieVia || []).concat((m.communicatie || "").trim() ? [m.communicatie.trim()] : []);
    if (kanalen.length) add("afspraken", DOCENT, `Informeer studenten via: ${lc(lijst(kanalen))}.`);
    if ((m.leverancierVraag || "").trim()) add("commissie", DOCENT, `Leg voor aan de examencommissie of opleiding: ${zin(m.leverancierVraag)}`);

    const streng = { toegestaan: 1, beperkt: 2, uitgesloten: 3 };
    if (streng[kad] && streng[b.keuze] < streng[kad]) add("commissie", DOCENT, `Je besluit is ruimer dan het beleid van ${kaderNaam(s)}. Leg het voor aan de examencommissie. Tot die akkoord geeft, geldt het facultaire beleid.`);

    const borg = toeg(m).map((id) => label(C.borgingVormen, id));
    if (borg.length && b.keuze !== "uitgesloten") {
      add("afspraken", DOCENT, m.masteringStatus === "beoordeling"
        ? `${lijst(borg)} gaat meetellen in het cijfer. Neem dit op in de studiehandleiding vóór de start van het vak en ga na wat de OER hierover zegt.`
        : `Neem ${lc(lijst(borg))} als voorwaarde (go/no-go) op in de studiehandleiding.`);
      add("afname", DOCENT, `Plan ${lc(lijst(borg))}: tijd per student, vaste vragen voor beoordelaars en vastlegging van de bevindingen.`);
      if (toeg(m).includes("verificatie")) add("afname", DOCENT, "Plan de tussenproducten en feedbackmomenten in het vakrooster, en spreek af hoe ze worden bewaard.");
    }
    if (m.impact === "ja") add("commissie", DOCENT, "De toetsing verandert. Pas de studiehandleiding aan en overleg met de opleiding of examencommissie als de OER dat vraagt.");

    const afdw = m.afdwingen || [];
    const oii = afdw.filter((id) => (find(C.afdwingVormen, id) || {}).oii).map((id) => label(C.afdwingVormen, id));
    if (b.keuze !== "toegestaan" && oii.length) add("afname", TOETS, `Regel: ${lc(lijst(oii))}.`);
    if (b.keuze !== "toegestaan" && afdw.includes("surveillance")) add("afname", TOETS, "Instrueer surveillanten over de AI-afspraak: geen AI, apparaten uit en opgeborgen.");
    if (isKennis(s) && s.toezicht !== "afgeschermd" && (b.keuze !== "toegestaan" || (s.validiteit && s.validiteit !== "ja"))) add("afname", TOETS, "Neem dit tentamen af in een afgeschermde omgeving.");
    if (h.status !== "ok") add("commissie", DOCENT, `De afspraak is ${h.status === "nee" ? "niet" : "maar deels"} te handhaven. Herzie het besluit, of voeg een onderdeel onder toezicht toe (baan 1).`);
    if (advies(s).validiteitsrisico && b.keuze === "toegestaan") add("commissie", DOCENT, "AI kan de kern van deze toets overnemen. Herzie de toetsopzet: voeg een onderdeel onder toezicht toe, zoals een mondelinge verdediging.");
    const v = (s.check || {}).veilig;
    if ((v === "rood" || v === "oranje") && b.keuze !== "uitgesloten") add("afspraken", DOCENT, "Spreek af hoe studenten omgaan met data van respondenten: geen persoonsgegevens of vertrouwelijke onderzoeksdata in AI-tools.");
    if ((s.uitv || {}).aandacht) add("afname", DOCENT, `Uitvoerbaarheid: ${s.uitv.aandacht}`);

    add("overig", DOCENT, "Informeer medebeoordelaars en tutoren over de afspraken en geef ze de instructie voor beoordelaars.");

    const eigen = out.filter((x) => x.eigenaar === DOCENT);
    const door = out.filter((x) => x.eigenaar !== DOCENT);
    if (door.length) {
      eigen.push({ hefboom: "overig", eigenaar: DOCENT, tekst: "Geef het besluit door aan de toetsorganisatie van je faculteit, met deze punten:",
        punten: door.map((x) => grootBegin(x.tekst)) });
    }
    return eigen;
  }

  /* -------------------------------------------------------------- */
  /* TEKST NAAR OPSOMMING                                            */
  /* -------------------------------------------------------------- */
  const LIJSTTEKEN = /^\s*(?:[-*•·–—▪◦‣]|\d+[.)]|[a-z][.)])\s+/i;
  function schoonPunt(t, zin_) {
    t = String(t || "").replace(LIJSTTEKEN, "").replace(/\s+/g, " ").trim().replace(/[;,]+$/, "").trim();
    if (!t) return "";
    if (!zin_) { t = t.replace(/\.$/, ""); t = kleinBegin(t); }
    return t;
  }
  function punten(tekst) {
    const t = String(tekst || "").trim();
    if (!t) return [];
    const regels = t.split(/\n+/).map((r) => r.trim()).filter(Boolean);
    if (regels.length > 1) {
      return regels.filter((r, i) => !(i === 0 && /:$/.test(r))).map((r) => schoonPunt(r, /[.!?]$/.test(r) && r.split(/\s+/).length > 4)).filter(Boolean);
    }
    let een = regels[0];
    const zinnen = een.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý"'‘(])/).map((z) => z.trim()).filter(Boolean);
    if (zinnen.length > 1) return zinnen.map((z) => schoonPunt(z, true)).filter(Boolean);
    let inleiding = "";
    const dubbelepunt = een.indexOf(":");
    if (dubbelepunt > 0 && dubbelepunt < een.length - 3) { inleiding = een.slice(0, dubbelepunt); een = een.slice(dubbelepunt + 1); }
    const zonderPunt = een.replace(/[.!?]\s*$/, "");
    const delen = zonderPunt.split(/\s*[,;]\s*/);
    if (delen.length >= 2) {
      const laatste = delen.pop();
      const m = /^(?:en|of)\s/i.test(laatste) ? null : laatste.match(/^(.*\S)\s+(?:en|of)\s+(.+)$/);
      if (m) delen.push(m[1], m[2]); else delen.push(laatste.replace(/^(?:en|of)\s+/i, ""));
      if (!inleiding && delen.length >= 3) {
        const gem = delen.slice(1).reduce((n, d) => n + d.split(/\s+/).length, 0) / (delen.length - 1);
        const eerste = delen[0];
        const v = eerste.match(/^.*?\b(?:met|bij|voor|om|aan|zoals|namelijk)\s+(.+)$/i);
        if (v && eerste.split(/\s+/).length > gem * 2) delen[0] = v[1];
      }
      const p = delen.map((d) => schoonPunt(d, false)).filter(Boolean);
      if (p.length >= 2 && p.every((x) => x.split(/\s+/).length <= 14)) return p;
    }
    return [schoonPunt(regels[0], true)];
  }

  /* -------------------------------------------------------------- */
  /* AFSPRAKEN VOOR DE STUDENT                                       */
  /* -------------------------------------------------------------- */
  function studentOplegger(s) {
    const b = s.besluit || {}, m = s.m || {}, ST = C.student;
    if (!b.keuze) return null;
    const blokken = [];
    const blok = (titel, items, soort) => { const it = (items || []).filter(Boolean); if (it.length) blokken.push({ titel, items: it, soort: soort || "lijst" }); };
    const zelf = punten(m.zelfDoen);
    const afdw = (m.afdwingen || []).map((id) => ST.afdwingen[id]).filter(Boolean).concat((m.afdwingToel || "").trim() ? [zin(grootBegin(m.afdwingToel))] : []);
    const zitting = s.toezicht === "afgeschermd" || (m.afdwingen || []).includes("surveillance");

    if (b.keuze === "toegestaan") {
      blok(ST.titels.hulp, punten(m.hulpmiddel));
      blok(ST.titels.zelf, zelf);
    } else if (b.keuze === "beperkt") {
      blok(ST.titels.wel, punten(m.beperktWel));
      blok(ST.titels.niet, punten(m.beperktNiet));
      blok(ST.titels.zelf, zelf);
    } else {
      blok(ST.titels.geldtVoor, punten(m.geldtVoor));
    }

    if (b.keuze !== "uitgesloten") {
      const inl = (m.verantwoording || []).map((v) => ST.verantwoording[v]).filter(Boolean);
      blok(ST.titels.inleveren, inl);
      const na = (m.borgingBestaand || []).map((id) => ST.borging[id]).filter(Boolean);
      if (na.length) na.push(m.bestaandStatus === "voorwaarde" ? ST.bestaandVoorwaarde : ST.bestaandBeoordeling);
      na.push(...toeg(m).map((id) => ST.borging[id] ? `${ST.extra} ${ST.borging[id]}` : "").filter(Boolean));
      if ((m.verantwoording || []).includes("Mondelinge toelichting")) na.unshift(ST.verantwoordingGesprek);
      if (toeg(m).length) na.push(m.masteringStatus === "beoordeling" ? ST.beoordeling : ST.voorwaarde);
      na.push(ST.twijfel);
    }
    if (b.keuze !== "toegestaan") {
      const tijdens = afdw.slice();
      if (b.keuze === "uitgesloten" && zitting) tijdens.push(ST.apparaten);
      blok(ST.titels.tijdens, tijdens, "tekst");
    }

    const letop = [];
    if ((m.aiTool || "").trim() && b.keuze !== "uitgesloten") letop.push(`${ST.tool} ${m.aiTool.trim()}.`.replace(/\.\.$/, "."));
    const v = (s.check || {}).veilig;
    if ((v === "rood" || v === "oranje") && b.keuze !== "uitgesloten") letop.push(ST.privacy);
    const app = (s.uitv || {}).apparaat;
    if (app && ST.apparaat[app] && !(b.keuze !== "toegestaan" && app === "examenpc" && (m.afdwingen || []).includes("examenpc"))) letop.push(ST.apparaat[app]);

    const kop = b.keuze === "toegestaan" ? (zelf.length ? ST.kop.toegestaan : ST.kop.toegestaanZonderZelf) : ST.kop[b.keuze];
    const voetnoot = `Deze afspraken gelden voor dit toetsonderdeel, volgens het ${R.kader}. Staat iets hier niet genoemd, dan werk je zonder AI. ${b.keuze === "uitgesloten" ? ST.fraudeVerbod : ST.fraude}`;
    return { soort: b.keuze, kop, blokken, voetnoot };
  }

  // Instructie voor beoordelaars (docent, tutoren, medebeoordelaars). Niet voor de student.
  function examinatorTekst(s) {
    const b = s.besluit || {}, m = s.m || {};
    if (!b.keuze) return [];
    const blokken = [];
    const kort = { toegestaan: "AI is toegestaan als hulpmiddel.", beperkt: "AI is beperkt toegestaan.", uitgesloten: "De student werkt zonder AI." }[b.keuze];
    blokken.push({ kop: "Besluit", tekst: [kort + (s.aantonen ? ` De student moet aantonen: ${zin(kleinBegin(s.aantonen))}` : "")] });
    if (b.keuze === "beperkt") blokken.push({ kop: "Wat mag wel en niet", tekst: [m.beperktWel ? `Wel: ${zin(m.beperktWel)}` : "", m.beperktNiet ? `Niet: ${zin(m.beperktNiet)}` : ""].filter(Boolean) });
    if ((m.zelfDoen || "").trim() && b.keuze !== "uitgesloten") blokken.push({ kop: "Wat de student zelf moet doen", tekst: [zin(grootBegin(m.zelfDoen))] });
    const borg = toeg(m).map((id) => label(C.borgingVormen, id));
    const bestaand = (m.borgingBestaand || []).map((id) => label(C.borgingVormen, id));
    if ((borg.length || bestaand.length) && b.keuze !== "uitgesloten") {
      blokken.push({ kop: "Borging van beheersing", tekst: [
        bestaand.length ? `Al onderdeel van de toets: ${lc(lijst(bestaand))}. ${m.bestaandStatus === "voorwaarde" ? "Voorwaarde (go/no-go): telt niet mee in het cijfer." : m.bestaandStatus === "beoordeling" ? "Telt mee in het cijfer, volgens de bestaande criteria." : ""} ${(m.borgingBestaand || []).map((id) => `${label(C.borgingVormen, id)}: ${kleinBegin(C.borgingTips[id] || "")}`).join(" ")}` : "",
        borg.length ? `Toegevoegd: ${lc(lijst(borg))}. ${m.masteringStatus === "beoordeling" ? "Telt mee in het cijfer." : "Voorwaarde (go/no-go): de paper wordt pas beoordeeld als de student de beheersing heeft aangetoond. Telt niet mee in het cijfer."} ${toeg(m).map((id) => `${label(C.borgingVormen, id)}: ${kleinBegin(C.borgingTips[id] || "")}`).join(" ")}` : "",
        "Leg de bevindingen vast bij de beoordeling.",
      ].filter(Boolean) });
    }
    const vv = m.verantwoording || [];
    if (vv.length && b.keuze !== "uitgesloten") blokken.push({ kop: "Controleer de verantwoording", tekst: [`De student levert aan: ${lc(lijst(vv))}. Lees die kritisch: past wat de student beschrijft bij het werk? Ontbreekt een verplichte verantwoording, bespreek dat dan met de student en meld het zo nodig bij de examencommissie.`] });
    const afdw = (m.afdwingen || []).map((id) => label(C.afdwingVormen, id));
    if (b.keuze !== "toegestaan" && (afdw.length || (m.afdwingToel || "").trim())) blokken.push({ kop: "Toezicht", tekst: [afdw.length ? grootBegin(lc(lijst(afdw))) + "." : "", zin(m.afdwingToel)].filter(Boolean) });
    if ((m.examinator || "").trim()) blokken.push({ kop: "Aanwijzingen en voorbeeldvragen", tekst: [m.examinator.trim()] });
    const kanalen = (m.communicatieVia || []).concat((m.communicatie || "").trim() ? [m.communicatie.trim()] : []);
    if (kanalen.length) blokken.push({ kop: "Zo is de student geïnformeerd", tekst: [`${grootBegin(lc(lijst(kanalen)))}.`] });
    blokken.push({ kop: "Bij twijfel of een vermoeden", tekst: b.keuze === "uitgesloten"
      ? ["Leg waarnemingen vast (wat, wanneer, welk apparaat of welke toepassing) en meld een vermoeden van fraude bij de examencommissie. Gebruik geen AI-detector: volgens het VU-kader zijn die onbetrouwbaar en mogen ze niet worden gebruikt."]
      : ["Twijfel je of de student het werk beheerst? Voer een gesprek. Niet aangetoonde beheersing is een beoordelingsuitkomst, geen fraudezaak. Meld een vermoeden van fraude op basis van waarnemingen bij de examencommissie. Gebruik geen AI-detector: volgens het VU-kader zijn die onbetrouwbaar en mogen ze niet worden gebruikt."] });
    return blokken;
  }

  function commissieTekst(s) {
    const b = s.besluit || {}, m = s.m || {};
    const p = [];
    if (b.keuze === "toegestaan") {
      p.push("AI is toegestaan: niemand hoeft AI-gebruik vast te stellen.");
      if (toeg(m).length) p.push("Toont de student de beheersing niet aan, dan is dat een beoordelingsuitkomst, geen fraudezaak.");
      p.push(`Fraude (${R.fraude}) speelt alleen bij een waarneembare overtreding, bijvoorbeeld een verplichte verantwoording die ontbreekt of aantoonbaar onjuist is.`);
    } else if (b.keuze) {
      p.push("De examencommissie stelt een overtreding vast op basis van wat is waargenomen (surveillant, docent), bijvoorbeeld een aangetroffen apparaat of een geopende AI-toepassing.");
      p.push("Achteraf aan het werk bewijzen dat AI is gebruikt, is niet nodig en niet mogelijk.");
    }
    p.push("AI-detectoren zijn onbetrouwbaar en mogen volgens het VU-kader niet worden gebruikt.");
    return p;
  }

  // Tekst voor studiehandleiding en Canvas: óf AI mag, in welke vorm, en hoe je het verantwoordt (eisen VU-kader)
  function handleidingTekst(s) {
    const b = s.besluit || {}, m = s.m || {};
    if (!b.keuze) return "";
    const naam = s.meta.onderdeel || s.meta.vak || "Dit toetsonderdeel";
    const t = [];
    t.push(`${naam}: ${{ toegestaan: "generatieve AI is toegestaan als hulpmiddel", beperkt: "generatieve AI is beperkt toegestaan", uitgesloten: "je werkt zonder generatieve AI" }[b.keuze]}.`);
    if (b.keuze === "toegestaan" && m.hulpmiddel) t.push(`AI mag je helpen bij: ${zin(kleinBegin(m.hulpmiddel))}`);
    if (b.keuze === "beperkt") { if (m.beperktWel) t.push(`Wel toegestaan: ${zin(kleinBegin(m.beperktWel))}`); if (m.beperktNiet) t.push(`Niet toegestaan: ${zin(kleinBegin(m.beperktNiet))}`); }
    if (b.keuze !== "uitgesloten" && (m.zelfDoen || "").trim()) t.push(`Zelf doe je: ${zin(kleinBegin(m.zelfDoen))}`);
    if (b.keuze !== "uitgesloten" && (m.verantwoording || []).length) t.push(`Je verantwoordt je AI-gebruik via: ${lc(lijst(m.verantwoording))}.`);
    if (b.keuze === "uitgesloten" && m.geldtVoor) t.push(`Dit geldt voor: ${zin(kleinBegin(m.geldtVoor))}`);
    const borgAlles = (m.borgingBestaand || []).concat(toeg(m)).map((id) => label(C.borgingVormen, id));
    const voorwaarde = (toeg(m).length && m.masteringStatus === "voorwaarde") || ((m.borgingBestaand || []).length && m.bestaandStatus === "voorwaarde");
    if (b.keuze !== "uitgesloten" && borgAlles.length) t.push(`Je laat zien dat je je werk zelf beheerst via: ${lc(lijst(borgAlles))}.${voorwaarde ? " Dit is een voorwaarde: lukt dat niet, dan wordt je werk niet beoordeeld." : ""}`);
    const v = (s.check || {}).veilig;
    if ((v === "rood" || v === "oranje") && b.keuze !== "uitgesloten") t.push("Zet geen persoonsgegevens of onderzoeksdata van respondenten in een AI-tool.");
    t.push("Zie de volledige AI-afspraken op Canvas.");
    return t.join(" ");
  }

  AIV.logic = { toeg, punten, studentOplegger, lc, kleinBegin, grootBegin, kaderNaam, examinatorTekst, find, label, controle, baan, BAAN_TEKST, signaal, SIGNAAL_TEKST, isKennis, isKortePad, advies, handhaafbaarheid, ontbreekt, acties, commissieTekst, handleidingTekst };
})();
