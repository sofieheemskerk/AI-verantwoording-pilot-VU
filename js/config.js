/*
 * CONFIGURATIE — VU-versie (vak Onderzoeksvaardigheden)
 * ------------------------------------------------------------------
 * Alle teksten, verwijzingen en keuzelijsten staan in dit bestand.
 * Uitgangspunt VU-kader: zonder AI, tenzij expliciet vermeld.
 */
window.AIV = window.AIV || {};

AIV.config = {
  versie: "VU-0.1 (concept)",

  instelling: {
    naam: "Vrije Universiteit Amsterdam",
    kort: "VU",
    tool: "AI-afspraken per toetsonderdeel",
  },

  // Verwijzingen naar regelgeving en kaders. Pas aan als je faculteit eigen regels heeft.
  regels: {
    kader: "VU-kader Generatieve AI in het onderwijs (april 2025)",
    kaderKort: "VU-kader generatieve AI",
    uitgangspunt: "zonder AI, tenzij expliciet vermeld",
    oer: "de Onderwijs- en examenregeling (OER) van de opleiding",
    rr: "de Regels en Richtlijnen van de examencommissie",
    fraude: "art. 7.12b lid 2 WHW",
    tweebaans: "tweebaansbenadering (Liu & Bridgeman, University of Sydney), zoals beschreven door het VU Centre for Teaching & Learning",
  },

  niveaus: ["Bachelor", "Master", "Bachelor en master"],

  /* ---------------------------------------------------------------- */
  /* Blok 1 — Beslissen                                                */
  /* ---------------------------------------------------------------- */

  // Wat zegt de faculteit of opleiding? Facultair beleid binnen het VU-kader is bindend voor de docent.
  kaderPositie: [
    { id: "geen", label: "Niets aanvullends" },
    { id: "toegestaan", label: "AI toegestaan" },
    { id: "beperkt", label: "AI beperkt" },
    { id: "uitgesloten", label: "AI uitgesloten" },
  ],

  examentype: [
    { id: "kennis", label: "Tentamen", help: "Schriftelijk of digitaal tentamen in een zaal, bijv. methoden- en statistiekkennis." },
    { id: "proces", label: "Onder toezicht", help: "Het werk ontstaat waar de docent bij is: mondeling, verdediging, presentatie, werkcollege." },
    { id: "product", label: "Schriftelijk product", help: "De student maakt (deels) buiten zicht een product: paper, onderzoeksvoorstel, verslag, analyse." },
  ],

  // AI-check van eduapp: vijf dimensies, drie niveaus.
  // 'telt' = dimensie telt mee in het signaal of AI het werk kan overnemen.
  aiCheck: {
    bron: "AI-check © eduapp — gebruikt met bronvermelding",
    afbeelding: "img/ai-check-eduapp.jpg",
    breedte: 1280,
    hoogte: 720,
    diameter: 62,
    zichtbaar: [195, 1045],
    posities: {
      output: { rood: [550, 235], oranje: [503, 171], groen: [456, 108] },
      context: { rood: [512, 362], oranje: [439, 392], groen: [366, 421] },
      proces: { rood: [620, 437], oranje: [620, 515], groen: [620, 594] },
      setting: { rood: [728, 362], oranje: [801, 392], groen: [873, 421] },
      veilig: { rood: [696, 237], oranje: [747, 177], groen: [798, 117] },
    },
    dimensies: [
      { id: "output", label: "Output", vraag: "Wat wordt er ingeleverd?", telt: true,
        niveaus: { rood: "Tekst", oranje: "Video of audio", groen: "Mondeling" } },
      { id: "context", label: "Context", vraag: "Waar gaat de opdracht over?", telt: true,
        niveaus: { rood: "Algemeen", oranje: "Toegespitst op praktijk", groen: "Uniek" } },
      { id: "proces", label: "Proces", vraag: "Hoe komt het werk tot stand?", telt: true,
        niveaus: { rood: "Geen inzicht", oranje: "Bronnen", groen: "Bronnen en prompts" } },
      { id: "setting", label: "Setting", vraag: "Waar wordt het werk gemaakt?",
        niveaus: { rood: "Thuis", oranje: "Samenwerken", groen: "Op school" } },
      { id: "veilig", label: "Veilig", vraag: "Hoe wordt omgegaan met data?",
        niveaus: { rood: "Persoons­gegevens", oranje: "Afhankelijk van onderwerp", groen: "Anoniem" } },
    ],
  },

  // Vervolgvraag op ‘setting’: bepaalt of een verbod te handhaven is (baan 1 of baan 2).
  toezicht: [
    { id: "afgeschermd", label: "Ja, in een tentamenzaal of afgeschermde digitale toetsomgeving", controle: "volledig" },
    { id: "examinator", label: "Ja, de docent is erbij (mondeling, verdediging, werkcollege)", controle: "volledig" },
    { id: "deels", label: "Deels: een deel ontstaat buiten zicht", controle: "deels" },
    { id: "geen", label: "Nee", controle: "geen" },
  ],

  validiteit: [
    { id: "ja", label: "Ja", help: "Ook met AI blijft zichtbaar wat de student zelf kan." },
    { id: "deels", label: "Deels", help: "Een deel van wat we meten kan AI overnemen, de kern blijft zichtbaar." },
    { id: "nee", label: "Nee", help: "AI kan de kern van wat we meten overnemen." },
  ],

  // Hoort verantwoord AI-gebruik bij de leerdoelen of de onderzoekspraktijk?
  aiBeroep: [
    { id: "ja", label: "Ja" },
    { id: "deels", label: "Deels" },
    { id: "nee", label: "Nee" },
  ],

  // Volgorde: het VU-uitgangspunt eerst.
  besluit: [
    { id: "uitgesloten", label: "Zonder AI", kort: "Zonder AI", sub: "Uitgangspunt VU-kader" },
    { id: "beperkt", label: "AI beperkt toegestaan", kort: "Beperkt", sub: "Expliciet vermelden" },
    { id: "toegestaan", label: "AI toegestaan als hulpmiddel", kort: "Toegestaan", sub: "Expliciet vermelden" },
  ],

  /* ---------------------------------------------------------------- */
  /* Blok 2 — Borgen                                                   */
  /* ---------------------------------------------------------------- */

  verantwoordingVormen: [
    "AI-verantwoording in de paper",
    "Promptlog of chatlinks als bijlage",
    "Mondelinge toelichting",
  ],

  borgingVormen: [
    { id: "mastering", label: "Mondelinge verdediging" },
    { id: "presentatie", label: "Presentatie met vragen" },
    { id: "demonstratie", label: "Live analyse of demonstratie" },
    { id: "scenario", label: "Scenariovraag" },
    { id: "verificatie", label: "Procescontrole met tussenproducten" },
  ],

  borgingTips: {
    mastering: "Vraag door op de eigen paper: waarom deze onderzoeksvraag, waarom deze methode, wat zegt deze uitkomst precies? Laat de student een tabel of passage ter plekke uitleggen.",
    presentatie: "Laat het niet bij een ingestudeerd verhaal. Vraag buiten de presentatie om: welke alternatieven heb je overwogen, wat zijn de beperkingen, wat als de data anders waren uitgevallen?",
    demonstratie: "Laat de student een (deel van de) analyse ter plekke uitvoeren of een output van de statistische software interpreteren. Past dat bij wat in de paper staat?",
    scenario: "Verander een gegeven: een andere steekproef, een niet-significant resultaat, een extra variabele. Hoe past de student de aanpak of conclusie aan? Dat lukt alleen als de student het werk zelf beheerst.",
    verificatie: "Vergelijk de eindversie met de tussenproducten (onderzoeksvoorstel, concepten, feedback). Een paper die niet aansluit op het eigen proces is een reden voor een gesprek. Let op: dit toont aan dat het proces klopt, niet dat de student het beheerst. Combineer het zo mogelijk met een gesprek.",
  },

  communicatieKanalen: [
    "Studiehandleiding",
    "Canvas-pagina van het vak",
    "Toelichting in het eerste college",
    "In de opdrachtbeschrijving",
  ],

  masteringStatus: [
    { id: "beoordeling", label: "Telt mee in het cijfer", help: "Dit verandert de toetsing. Leg het vast in de studiehandleiding vóór de start van het vak, en ga na wat de OER hierover zegt." },
    { id: "voorwaarde", label: "Telt niet mee: voorwaarde (go/no-go)", help: "Telt niet mee in het cijfer. Toont de student de beheersing niet aan, dan wordt de paper niet beoordeeld." },
  ],

  bestaandStatus: [
    { id: "beoordeling", label: "Telt mee in het cijfer", help: "Zo staat het in de studiehandleiding. Er verandert niets." },
    { id: "voorwaarde", label: "Telt niet mee: voorwaarde (go/no-go)", help: "Het is al een voorwaarde. Toont de student de beheersing niet aan, dan wordt de paper niet beoordeeld." },
  ],

  // 'oii' = moet door de toetsorganisatie worden ingericht
  afdwingVormen: [
    { id: "afgeschermd", label: "Afgeschermde digitale toetsomgeving", oii: true },
    { id: "examenpc", label: "Tentamen op papier of op een zaal-pc zonder internet", oii: true },
    { id: "surveillance", label: "Surveillance in de tentamenzaal", oii: false },
    { id: "observatie", label: "Docent is erbij", oii: false },
  ],

  apparaat: [
    { id: "byod", label: "Eigen laptop" },
    { id: "onderwijspc", label: "VU-computer" },
    { id: "examenpc", label: "Afgeschermd / tentamen-pc" },
    { id: "nvt", label: "Geen apparaat" },
  ],

  /* ---------------------------------------------------------------- */
  /* Uitleg (uitklapbaar bij de vragen). HTML is toegestaan.           */
  /* ---------------------------------------------------------------- */
  uitleg: {
    detailniveau: `<p>Vul de tool in per <b>toetsonderdeel</b>, niet per vak. Een vak met een onderzoeksvoorstel, een paper en een tentamen heeft vaak drie verschillende afspraken: AI mag misschien wel bij het verbeteren van je tekst, maar niet bij het tentamen.</p>
      <p>Gebruik aan het eind ‘Volgend onderdeel van dit vak’. De gegevens van het vak blijven dan staan.</p>`,

    kader: `<p>Het ${"VU-kader Generatieve AI in het onderwijs"} geeft de hoofdlijn. Faculteiten en opleidingen kunnen het nader invullen. Kijk in het facultaire AI-beleid, de OER of de Regels en Richtlijnen van de examencommissie, of vraag het na bij de examencommissie.</p>
      <ul>
        <li><b>Niets aanvullends:</b> dan geldt het VU-kader. Studenten gaan er dan van uit dat ze zonder AI werken, tenzij jij iets anders vermeldt. Wil je AI toestaan, dan moet je dat dus expliciet opnemen.</li>
        <li><b>AI beperkt of uitgesloten:</b> je kunt als docent niet zelfstandig ruimer besluiten. Wil je dat toch, overleg dan met de opleiding of de examencommissie.</li>
        <li><b>AI toegestaan:</b> je mag strenger besluiten, maar ga na of dat te handhaven is.</li>
      </ul>`,

    examentype: `<p><b>Tentamen.</b> Toetst kennis onder toezicht, bijvoorbeeld van methoden en statistiek. Dit is baan 1 van de tweebaansbenadering: vaststellen wat de student zelfstandig kan. Let op: AI is niet alleen via een telefoon bereikbaar. Bij een digitaal tentamen kan een student AI gebruiken in een browsertabblad, tenzij de toetsomgeving afgeschermd is.</p>
      <p><b>Onder toezicht.</b> Mondeling, verdediging, presentatie of werk tijdens een werkcollege. Ook baan 1. Hier kun je goed zien wat de student zelf begrijpt, en is een verbod te handhaven.</p>
      <p><b>Schriftelijk product.</b> Paper, onderzoeksvoorstel, verslag of analyse, (deels) thuis gemaakt. Volgens het VU Centre for Teaching & Learning bestaat een ‘AI-proof’ thuisopdracht niet: controleren of een student AI gebruikt is buiten toezicht vrijwel onmogelijk. Dit is baan 2. Borging loopt hier via het proces en via een gesprek over het werk (mastering), niet via een verbod.</p>
      <p><b>Twijfel je?</b> Kijk waar het werk ontstaat dat beoordeeld wordt: onder het oog van de docent of daarbuiten.</p>
      <p class="bron">Bron: VU CTL, ‘AI-bewust toetsen met de tweebaansbenadering’.</p>`,

    instrument: `<p>Deel A gaat over de <b>opdracht</b>: hoe kwetsbaar is die voor AI? Klik per dimensie het bolletje aan dat het best past. Rood is kwetsbaar, groen is robuust.</p>
      <ul>
        <li><b>Output</b> — wat levert de student in? Een paper kan AI goed schrijven, een mondelinge verdediging nauwelijks.</li>
        <li><b>Context</b> — hoe algemeen is de opdracht? ‘Schrijf een literatuurreview over thema X’ kan AI makkelijk. Een opdracht met eigen data, een eigen veldwerkcontext of een eigen dataset is lastiger.</li>
        <li><b>Proces</b> — hoeveel inzicht heb je in hoe het werk tot stand komt? Geen inzicht, alleen bronnen, of bronnen én prompts en tussenproducten.</li>
        <li><b>Setting</b> — waar wordt het werk gemaakt? Thuis, in een groep of op de universiteit. Kies je samenwerken of op school (universiteit), dan volgt een vraag over toezicht.</li>
        <li><b>Veilig</b> — welke data spelen er? Bij onderzoeksvaardigheden gaat het vaak om <b>data van respondenten</b>. Volgens het VU-kader mogen persoonsgegevens en vertrouwelijke onderzoeksinformatie niet in AI-tools worden verwerkt.</li>
      </ul>
      <p>Output, context en proces geven samen het signaal voor deel B.</p>
      <p class="bron">AI-check © eduapp.</p>`,

    validiteit: `<p>Deel B gaat over de <b>student</b>: meten we nog wat we willen meten als de student AI gebruikt?</p>
      <p><b>Het verschil met A.</b> A beoordeelt de opdracht, B de toets als meetinstrument. Een kwetsbare opdracht hoeft de validiteit niet aan te tasten, bijvoorbeeld als het cijfer vooral bepaald wordt door een verdediging. Andersom kan een opdracht robuust lijken terwijl AI juist het deel overneemt waar het om draait, zoals het interpreteren van de resultaten.</p>
      <p><b>Zoals de toets nu is.</b> Beantwoord de vraag zonder aanvullende maatregelen. Wie al uitgaat van een mondelinge verdediging, antwoordt te snel ‘ja’. Maatregelen komen in blok 2.</p>`,

    beroep: `<p>Gebruiken onderzoekers AI al voor dit soort taken, bijvoorbeeld bij het zoeken naar literatuur, het schrijven van code voor een analyse of het redigeren van tekst? En is AI-geletterdheid onderdeel van de leerdoelen? Het VU-kader vraagt docenten bij te dragen aan de AI-geletterdheid van studenten.</p>
      <p>Dan verschuift de vraag naar: kan de student beoordelen wat AI oplevert, het verbeteren en het verantwoorden?</p>`,

    besluit: `<p>Het VU-kader gaat uit van <b>zonder AI, tenzij expliciet vermeld</b>. Per vak moet duidelijk zijn óf AI is toegestaan en in welke vorm, welke afspraken gelden voor opdrachten en toetsing, en hoe studenten hun AI-gebruik verantwoorden.</p>
      <ul>
        <li><b>Zonder AI</b> — het uitgangspunt. Werkt alleen als het werk onder toezicht ontstaat (baan 1).</li>
        <li><b>Beperkt</b> — AI mag alleen voor benoemde doelen, bijvoorbeeld taalcorrectie. Wat wel en niet mag, moet concreet in de studiehandleiding staan.</li>
        <li><b>Toegestaan als hulpmiddel</b> — AI mag, binnen de afspraken. Je legt vast wat de student zelf doet en hoe die laat zien dat hij het werk beheerst (baan 2).</li>
      </ul>
      <p><b>Handhaafbaarheid.</b> AI-gebruik is achteraf niet aan te tonen. Volgens het VU-kader zijn AI-detectoren onbetrouwbaar en mogen ze niet worden gebruikt. Een verbod op werk dat thuis ontstaat, is daarom een afspraak die je niet kunt handhaven. Het ‘zonder AI’-uitgangspunt van de VU verandert daar niets aan.</p>
      <p>De tool geeft een advies. Jij besluit, en motiveert een afwijking van het advies.</p>`,

    verantwoording: `<p>Het VU-kader vraagt dat studenten transparant zijn over hun AI-gebruik en kritisch reflecteren op wat AI oplevert. Leg vast hoe: bijvoorbeeld een korte AI-verantwoording in de methodesectie of een bijlage, en welke tools waarvoor zijn gebruikt.</p>
      <p>Bepaal ook of prompts, output of chatlinks moeten worden bewaard of ingeleverd, bijvoorbeeld tot het cijfer definitief is.</p>`,

    zelfDoen: `<p>De tegenhanger van ‘als hulpmiddel’: wat moet de student écht zelf doen? Bij onderzoeksvaardigheden bijvoorbeeld de onderzoeksvraag formuleren, de methode kiezen en verantwoorden, de resultaten interpreteren en de conclusies onderbouwen.</p>
      <p>Het veld is voorgevuld met wat je in blok 1 schreef. Herschrijf het in de je-vorm: het komt letterlijk in de afspraken voor de student, onder ‘Dit doe je zelf’.</p>`,

    communicatie: `<p>Een afspraak die de student niet kent, kun je niet handhaven. Omdat het VU-uitgangspunt ‘zonder AI’ is, moet toestemming bovendien expliciet vermeld worden. De afspraken voor de student (pagina 2 van de PDF) zijn de basis. Kies daarnaast waar en wanneer de student ze ziet.</p>`,

    examinator: `<p>Deze tekst komt in de instructie voor beoordelaars (pagina 3 van de PDF), bijvoorbeeld voor tutoren of medebeoordelaars. De student ziet hem niet.</p>
      <p>Denk aan: waar let je op bij het nakijken; voorbeeldvragen die een student niet kan voorbereiden, zoals <em>‘Welke suggestie van AI heb je bewust niet overgenomen, en waarom?’</em> of <em>‘Wat zou je concluderen als dit effect niet significant was geweest?’</em>. Vaste vragen beperken verschillen tussen beoordelaars.</p>`,

    leverancierVraag: `<p>Loop je tegen iets aan dat de examencommissie of de opleiding moet beslissen of verduidelijken? Bijvoorbeeld of een mondelinge check als voorwaarde mag worden toegevoegd. Noteer het hier; het komt op de actielijst.</p>`,

    mastering: `<p><b>Mastering</b> houdt in dat de student verantwoordelijk is voor wat hij inlevert. Hij kent de opbouw en inhoud van de paper, kan zijn keuzes toelichten alsof hij alles zelf had geschreven, en kan het werk aanpassen als de omstandigheden veranderen. Dit sluit aan bij baan 1 van de tweebaansbenadering: een moment onder toezicht waarop je vaststelt wat de student zelf kan.</p>
      <p>Vormen die passen bij onderzoeksvaardigheden:</p>
      <ul>
        <li>korte mondelinge verdediging van de paper;</li>
        <li>live analyse: de student voert een stap uit de analyse ter plekke uit of interpreteert een output;</li>
        <li>scenariovraag: wat verandert er als een gegeven anders is?</li>
        <li>procescontrole: tussenproducten en feedbackmomenten, zoals het VU-kader aanbeveelt in plaats van detectie.</li>
      </ul>
      <p><b>Zit het al in de toets, of voeg je het toe?</b> Heeft het vak al een presentatie of verdediging, dan is dat bestaande borging. Let wel op: zo'n onderdeel toetst niet vanzelf of de student zijn eigen paper beheerst; de beoordelaar moet daar gericht op doorvragen.</p>
      <p><b>Voorwaarde of meetellen?</b> Als voorwaarde (go/no-go) telt het niet mee in het cijfer: toont de student de beheersing niet aan, dan wordt de paper niet beoordeeld. Telt het wel mee, dan verandert de toetsing. Dat moet in de studiehandleiding staan vóór de start van het vak.</p>`,

    afdwingen: `<p>Een beperking of verbod werkt alleen als een overtreding <b>waar te nemen</b> is: een aangetroffen apparaat, een geopende AI-toepassing, een waarneming van de surveillant of docent. Kies maatregelen die vooraf werken, niet maatregelen die achteraf iets moeten bewijzen.</p>
      <p>Surveillance en ‘telefoons weg’ voorkomen niet dat een student bij een digitaal tentamen AI gebruikt in een browsertabblad. Daarvoor is een afgeschermde toetsomgeving nodig. Overleg met de toetsorganisatie van je faculteit.</p>`,

    impact: `<p>Verandert de toetsing door dit besluit, bijvoorbeeld de toetsvorm, de weging of welke leerdoelen worden getoetst? Dan moet dat in de studiehandleiding staan voordat het vak start. Ga na wat de OER zegt over wijzigingen, en overleg zo nodig met de opleiding of de examencommissie.</p>`,

    uitvoerbaarheid: `<p>Werkt de student op een eigen laptop, een VU-computer of in een afgeschermde omgeving? Is er tijd voor gesprekken met alle studenten, ook bij grote groepen?</p>
      <p>Denk ook aan privacy: studenten mogen niet verplicht worden een AI-tool te gebruiken waarvoor de VU geen licentie heeft, en persoonsgegevens of vertrouwelijke onderzoeksdata mogen niet in AI-tools.</p>`,
  },

  /* ---------------------------------------------------------------- */
  /* Afspraken voor de student: vaste teksten, korte zinnen, je-vorm   */
  /* ---------------------------------------------------------------- */
  student: {
    kop: {
      toegestaan: "Je mag AI gebruiken. Maar niet voor alles.",
      toegestaanZonderZelf: "Je mag AI gebruiken als hulpmiddel.",
      beperkt: "Je mag AI alleen voor een paar dingen gebruiken.",
      uitgesloten: "Je werkt zonder AI.",
    },
    titels: {
      hulp: "Hier mag AI je mee helpen",
      zelf: "Dit doe je zelf",
      wel: "Dit mag wel",
      niet: "Dit mag niet",
      geldtVoor: "Dit geldt voor",
      inleveren: "Dit lever je in",
      daarna: "Na het inleveren",
      tijdens: "Tijdens de toets",
      letop: "Let op",
      regels: "Houd je je niet aan deze afspraken?",
    },
    verantwoording: {
      "AI-verantwoording in de paper": "een korte AI-verantwoording in je paper: welke tool je waarvoor hebt gebruikt en wat je met de output hebt gedaan",
      "Promptlog of chatlinks als bijlage": "je prompts of chatlinks als bijlage",
      "Mondelinge toelichting": "",
    },
    borging: {
      mastering: "Je hebt een gesprek met je docent. Je laat zien dat je je paper kent en je keuzes kunt uitleggen.",
      presentatie: "Je presenteert je werk en beantwoordt vragen.",
      demonstratie: "Je voert een deel van je analyse ter plekke uit, of legt een output uit.",
      scenario: "Je krijgt een vraag waarin een gegeven verandert. Jij legt uit hoe je je aanpak of conclusie aanpast.",
      verificatie: "Je levert tussenproducten in. Je docent vergelijkt je eindversie met je eerdere werk en de feedback.",
    },
    bestaandBeoordeling: "Dit hoort al bij de toets en telt mee voor je cijfer.",
    bestaandVoorwaarde: "Dit hoort al bij de toets. Lukt het niet om te laten zien dat je je werk kent? Dan wordt je paper niet beoordeeld.",
    extra: "Extra:",
    verantwoordingGesprek: "Je licht in een gesprek toe hoe je AI hebt gebruikt.",
    voorwaarde: "Lukt het niet om te laten zien dat je je werk kent? Dan wordt je paper niet beoordeeld.",
    beoordeling: "Dit telt mee voor je cijfer.",
    twijfel: "Twijfelt je docent of je het werk zelf beheerst? Dan kun je worden uitgenodigd voor een gesprek.",
    afdwingen: {
      afgeschermd: "Je werkt in een afgeschermde digitale toetsomgeving.",
      examenpc: "Je werkt op papier of op een computer zonder internet.",
      surveillance: "Er is surveillance in de zaal.",
      observatie: "Je docent is erbij.",
    },
    apparaten: "Je telefoon, smartwatch en andere apparaten staan uit en zitten in je tas.",
    apparaat: {
      byod: "Je werkt op je eigen laptop.",
      onderwijspc: "Je werkt op een computer van de VU.",
      examenpc: "Je werkt op een tentamencomputer.",
    },
    privacy: "Zet nooit persoonsgegevens of onderzoeksdata van respondenten in een AI-tool.",
    tool: "Gebruik bij voorkeur deze AI-tool:",
    fraude: "Gebruik je AI op een manier die niet mag, of vermeld je je AI-gebruik niet? Dan kan de examencommissie dat als fraude behandelen.",
    fraudeVerbod: "Gebruik je toch AI? Dan kan de examencommissie dat als fraude behandelen.",
  },

  twijfelClausule:
    "Als de docent twijfelt of je het werk zelf beheerst, kan een aanvullend gesprek worden gevoerd. Daarin laat je zien dat je de opbouw en inhoud kent, je keuzes kunt toelichten en het werk kunt aanpassen.",
};
