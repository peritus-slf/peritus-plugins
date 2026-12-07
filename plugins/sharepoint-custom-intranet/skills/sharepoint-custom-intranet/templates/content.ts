// CONTENT: everything a viewer reads that does not come from SharePoint.
// Replace this file to rebrand or relocalise the intranet. All sample data is fictional.

export interface INewsItem {
  title: string;
  summary: string;
  url: string;
  image?: string;
  date: Date;
  body?: string[];
  author?: string;
  sample?: boolean;
}

export interface IDocItem {
  name: string;
  url: string;
  modified: Date;
  editor: string;
  category: string;
  sample?: boolean;
}

export interface IEvent {
  date: Date;
  title: string;
  time: string;
  place: string;
}

export interface IPerson {
  name: string;
  role: string;
  dept: string;
  office: string;
  ext: string;
  isNew?: boolean;
}

export const DAYS = ['sunnudagur', 'mánudagur', 'þriðjudagur', 'miðvikudagur', 'fimmtudagur', 'föstudagur', 'laugardagur'];
export const DAYS_SHORT = ['Mán', 'Þri', 'Mið', 'Fim', 'Fös', 'Lau', 'Sun'];
export const MONTHS = ['janúar', 'febrúar', 'mars', 'apríl', 'maí', 'júní', 'júlí', 'ágúst', 'september', 'október', 'nóvember', 'desember'];

export const NAV = [
  { route: 'frettir', label: 'Fréttir' },
  { route: 'skjol', label: 'Skjöl' },
  { route: 'vidburdir', label: 'Viðburðir' },
  { route: 'folk', label: 'Fólkið' },
  { route: 'mannaudur', label: 'Mannauður' },
  { route: 'tolvuadstod', label: 'Tölvuaðstoð' }
];

// url starting with '#/' is an in-app subpage; anything else opens in a new tab.
export const QUICK_LINKS = [
  { label: 'Póstur', icon: '✉', url: 'https://outlook.office.com/mail/' },
  { label: 'Teams', icon: '◉', url: 'https://teams.microsoft.com/' },
  { label: 'Mannauður', icon: '☺', url: '#/mannaudur' },
  { label: 'Launaseðlar', icon: '₪', url: '#/mannaudur' },
  { label: 'Tölvuaðstoð', icon: '⚙', url: '#/tolvuadstod' },
  { label: 'Bókun funda', icon: '▦', url: 'https://outlook.office.com/calendar/' }
];

export const LUNCH = 'Plokkfiskur með rúgbrauði · grænmetissúpa';

export const SAMPLE_NEWS: INewsItem[] = [
  {
    title: 'Ný skrifstofa opnar á Akureyri',
    summary: 'Í janúar flytur norðurteymið í nýtt húsnæði við Glerárgötu. Opið hús verður föstudaginn 16. janúar.',
    url: '',
    date: new Date(2026, 11, 4),
    author: 'Guðrún Jónsdóttir',
    body: [
      'Norðurteymið hefur stækkað hratt á árinu og er nú tólf manna hópur. Frá og með 12. janúar flytur teymið í bjart og rúmgott húsnæði á þriðju hæð við Glerárgötu.',
      'Nýja skrifstofan er með fjórum fundarherbergjum, kyrrðarrými og eldhúsi með útsýni yfir Pollinn. Fjarfundabúnaður er í öllum herbergjum svo auðvelt er að vinna þvert á starfsstöðvar.',
      'Opið hús verður föstudaginn 16. janúar frá kl. 15 til 17. Allt starfsfólk er velkomið og rúta fer frá Reykjavík um morguninn fyrir þau sem vilja koma norður.'
    ],
    sample: true
  },
  {
    title: 'Jólagleði starfsfólks 12. desember',
    summary: 'Hlaðborð, happdrætti og lifandi tónlist. Skráning lýkur á miðvikudag.',
    url: '',
    date: new Date(2026, 11, 1),
    author: 'Skemmtinefndin',
    body: [
      'Jólagleðin verður haldin í matsalnum laugardaginn 12. desember og hefst kl. 17:00. Boðið verður upp á jólahlaðborð, happdrætti með veglegum vinningum og lifandi tónlist fram eftir kvöldi.',
      'Makar eru velkomnir. Skráning fer fram hjá skemmtinefndinni og lýkur á miðvikudag.'
    ],
    sample: true
  },
  {
    title: 'Nýtt verklag við orlofsbeiðnir',
    summary: 'Frá og með áramótum fara allar orlofsbeiðnir í gegnum Mannauð. Leiðbeiningar eru komnar inn.',
    url: '',
    date: new Date(2026, 10, 27),
    author: 'Mannauðssvið',
    body: [
      'Frá 1. janúar verða allar orlofsbeiðnir sendar inn í gegnum Mannauð í stað tölvupósts til yfirmanns. Yfirmaður fær tilkynningu og samþykkir beiðnina þar.',
      'Með þessu fá allir betri yfirsýn yfir orlofsstöðu sína og teymið sér hver er í fríi hvenær. Leiðbeiningar eru undir Mannauður á innri vefnum.'
    ],
    sample: true
  },
  {
    title: 'Copilot-námskeið fyrir allt starfsfólk',
    summary: 'Stutt og hagnýtt námskeið um gervigreind í daglegu starfi, á Teams 16. desember.',
    url: '',
    date: new Date(2026, 10, 20),
    author: 'Tæknisvið',
    body: [
      'Tæknisvið býður upp á klukkutíma námskeið um hvernig Copilot nýtist í Outlook, Word og Teams. Farið verður yfir dæmi úr okkar eigin verkefnum.',
      'Námskeiðið verður tekið upp fyrir þau sem komast ekki.'
    ],
    sample: true
  },
  {
    title: 'Hjólað í vinnuna: niðurstöður',
    summary: 'Við lentum í 3. sæti í okkar flokki og hjóluðum samtals 4.180 km.',
    url: '',
    date: new Date(2026, 10, 12),
    author: 'Skemmtinefndin',
    body: [
      'Þátttakan í ár var frábær: 31 starfsmaður skráði ferðir og samtals voru hjólaðir 4.180 kílómetrar. Það skilaði okkur 3. sæti í flokki fyrirtækja með 50–150 starfsmenn.',
      'Takk öll sem tókuð þátt. Verðlaunin verða afhent á jólagleðinni.'
    ],
    sample: true
  }
];

export const SAMPLE_DOCS: IDocItem[] = [
  { name: 'Starfsmannahandbók 2027.pdf', url: '', modified: new Date(2026, 11, 5), editor: 'Guðrún Jónsdóttir', category: 'Handbækur', sample: true },
  { name: 'Ferðareglur og dagpeningar.docx', url: '', modified: new Date(2026, 11, 3), editor: 'Ari Pétursson', category: 'Reglur', sample: true },
  { name: 'Ársáætlun – yfirlit.xlsx', url: '', modified: new Date(2026, 10, 30), editor: 'Sigrún Björk', category: 'Fjármál', sample: true },
  { name: 'Öryggisstefna upplýsingakerfa.pdf', url: '', modified: new Date(2026, 10, 24), editor: 'Kári Sveinsson', category: 'Öryggi', sample: true },
  { name: 'Kostnaðaruppgjör – sniðmát.xlsx', url: '', modified: new Date(2026, 10, 18), editor: 'Sigrún Björk', category: 'Sniðmát', sample: true },
  { name: 'Bréfsefni.dotx', url: '', modified: new Date(2026, 10, 11), editor: 'Hildur Baldursdóttir', category: 'Sniðmát', sample: true },
  { name: 'Jafnlaunastefna.pdf', url: '', modified: new Date(2026, 9, 29), editor: 'Guðrún Jónsdóttir', category: 'Reglur', sample: true },
  { name: 'Móttaka nýliða – gátlisti.docx', url: '', modified: new Date(2026, 9, 14), editor: 'Guðrún Jónsdóttir', category: 'Handbækur', sample: true },
  { name: 'Viðbragðsáætlun vegna netatvika.pdf', url: '', modified: new Date(2026, 8, 30), editor: 'Kári Sveinsson', category: 'Öryggi', sample: true },
  { name: 'Kynning – sniðmát.pptx', url: '', modified: new Date(2026, 8, 2), editor: 'Ólafur Gunnarsson', category: 'Sniðmát', sample: true }
];

export const EVENTS: IEvent[] = [
  { date: new Date(2026, 11, 12), title: 'Jólagleði starfsfólks', time: 'Kl. 17:00', place: 'Matsalur' },
  { date: new Date(2026, 11, 16), title: 'Copilot í daglegu starfi', time: 'Kl. 09:00', place: 'Teams' },
  { date: new Date(2026, 11, 18), title: 'Litlu jólin hjá norðurteyminu', time: 'Kl. 15:00', place: 'Akureyri' },
  { date: new Date(2026, 11, 23), title: 'Skötuveisla í hádeginu', time: 'Kl. 11:30', place: 'Matsalur' },
  { date: new Date(2027, 0, 8), title: 'Starfsmannafundur – stefna 2027', time: 'Kl. 10:00', place: 'Salur 2' },
  { date: new Date(2027, 0, 16), title: 'Opið hús á Akureyri', time: 'Kl. 15:00', place: 'Glerárgata' },
  { date: new Date(2027, 0, 22), title: 'Bóndadagur – þorramatur', time: 'Kl. 11:30', place: 'Matsalur' }
];

export const PEOPLE: IPerson[] = [
  { name: 'Hildur Baldursdóttir', role: 'Verkefnastjóri', dept: 'Þjónusta', office: 'Reykjavík', ext: '214', isNew: true },
  { name: 'Ólafur Gunnarsson', role: 'Sérfræðingur í gagnagreiningu', dept: 'Tækni', office: 'Reykjavík', ext: '231', isNew: true },
  { name: 'Guðrún Jónsdóttir', role: 'Mannauðsstjóri', dept: 'Mannauður', office: 'Reykjavík', ext: '201' },
  { name: 'Ari Pétursson', role: 'Framkvæmdastjóri', dept: 'Stjórnun', office: 'Reykjavík', ext: '200' },
  { name: 'Sigrún Björk Einarsdóttir', role: 'Fjármálastjóri', dept: 'Fjármál', office: 'Reykjavík', ext: '205' },
  { name: 'Kári Sveinsson', role: 'Öryggisstjóri upplýsingakerfa', dept: 'Tækni', office: 'Reykjavík', ext: '230' },
  { name: 'Embla Rós Hauksdóttir', role: 'Teymisstjóri norðurteymis', dept: 'Þjónusta', office: 'Akureyri', ext: '410' },
  { name: 'Jón Ingi Magnússon', role: 'Söluráðgjafi', dept: 'Sala', office: 'Akureyri', ext: '412' },
  { name: 'Freyja Lind Ólafsdóttir', role: 'Bókari', dept: 'Fjármál', office: 'Reykjavík', ext: '207' },
  { name: 'Davíð Þór Arnarson', role: 'Kerfisstjóri', dept: 'Tækni', office: 'Reykjavík', ext: '233' },
  { name: 'Tinna María Kristinsdóttir', role: 'Sölustjóri', dept: 'Sala', office: 'Reykjavík', ext: '240' },
  { name: 'Bjarki Steinn Halldórsson', role: 'Þjónustufulltrúi', dept: 'Þjónusta', office: 'Akureyri', ext: '415' }
];

export const HR_FAQ = [
  { q: 'Hvernig sæki ég um orlof?', a: 'Í Mannauði undir „Orlof“. Yfirmaður fær tilkynningu og samþykkir. Sumarorlof þarf að skrá fyrir 1. apríl.' },
  { q: 'Hvað geri ég ef ég veikist?', a: 'Láttu yfirmann vita fyrir kl. 9 og skráðu veikindin í Mannauð. Eftir þrjá daga þarf læknisvottorð.' },
  { q: 'Hvenær eru laun greidd?', a: 'Síðasta virka dag hvers mánaðar. Launaseðlar birtast í Mannauði og í heimabanka.' },
  { q: 'Er í boði líkamsræktarstyrkur?', a: 'Já, 60.000 kr. á ári gegn framvísun kvittunar. Sótt er um í Mannauði.' },
  { q: 'Má ég vinna heima?', a: 'Já, allt að tvo daga í viku í samráði við teymið. Sjá fjarvinnustefnu í Skjölum.' }
];

export const IT_STATUS = [
  { name: 'Tölvupóstur (Outlook)', state: 'ok', note: 'Virkar eðlilega' },
  { name: 'Teams', state: 'ok', note: 'Virkar eðlilega' },
  { name: 'VPN', state: 'warn', note: 'Viðhald í kvöld kl. 22–23' },
  { name: 'Bókhaldskerfi', state: 'ok', note: 'Virkar eðlilega' },
  { name: 'Prentari 3. hæð', state: 'down', note: 'Bilaður, viðgerðarmaður kemur á morgun' }
];

export const POLL = {
  question: 'Hvar viltu halda vorferðina?',
  options: [
    { label: 'Snæfellsnes', pct: 46 },
    { label: 'Vestmannaeyjar', pct: 33 },
    { label: 'Mývatn', pct: 21 }
  ]
};
