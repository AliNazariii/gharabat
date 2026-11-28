export const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const fa = (n) =>
  String(n ?? "").replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
export const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[يك]/g, (c) => (c === "ي" ? "ی" : "ک"))
    .replace(/[\u064b-\u065f\u0670\u200cـ]/g, "")
    .trim();
const paths = {
  arrow: '<path d="M20 12H4m6 6-6-6 6-6"/>',
  book: '<path d="M12 6C8 3 5 3 2.5 4v14c3-1 6-.5 9.5 2 3.5-2.5 6.5-3 9.5-2V4c-2.5-1-5.5-1-9.5 2zM12 6v14"/>',
  bridge:
    '<path d="M2 19h20M4 18V6m16 12V6M2 9c3.5 0 5.5-2 6-5m8 0c.5 3 2.5 5 6 5M4 11c5 5 11 5 16 0M8 14v4m4-3v3m4-4v4"/>',
  paths:
    '<path d="M12 20v-4c0-4 6-3 6-8V4m-6 13v-5c0-3-6-3-6-7V3m9 4 3-3 3 3M3 6l3-3 3 3"/>',
  feather:
    '<path d="M4 21l11-12M7 16c-1-5 3-12 12-13 3 7-3 15-10 15M12 12h5m-6 1v-4"/>',
  evidence:
    '<path d="M5 3h11l3 3v6M5 3v17h7m-4-9h5m-5-4h7"/><circle cx="16.5" cy="16.5" r="3.5"/><path d="m19 19 3 3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  rewrite: '<path d="m4 15-1 6 6-1L21 8l-5-5L4 15Zm10-10 5 5M4 15l5 5"/>',
  dialogue: '<path d="M3 4h14v10H8l-5 4V4Zm14 4h4v13l-4-3h-5v-4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  layers: '<path d="m2 8 10-5 10 5-10 5L2 8Zm1 5 9 4 9-4M3 17l9 4 9-4"/>',
  shuffle:
    '<path d="M3 6h3c4 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c1.5 0 3-1.7 4.1-3.3m3.5-5C15 7.5 16.2 6 18 6h3m-4-4 4 4-4 4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
};
export const icon = (name, cls = "") =>
  `<svg class="ic ${esc(cls)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.book}</svg>`;
export const workshopItems = [
  {
    id: "bridge",
    title: "بیتِ پل",
    category: "play",
    icon: "bridge",
    color: "jade",
    text: "میان دو بیت، بیت سومی را پیدا کن که به هر دو معنا پیوند بخورد.",
  },
  {
    id: "paths",
    title: "مسیرهای معنا",
    category: "discover",
    icon: "paths",
    color: "clay",
    text: "از یک فکر مشترک آغاز کن و ببین شعرها به چه نتیجه‌هایی می‌رسند.",
  },
  {
    id: "reading",
    title: "کارگاه بیت‌خوانی",
    category: "play",
    icon: "feather",
    color: "blue",
    text: "خوانش واژه‌ها و ترتیب جمله را امتحان کن تا معنای بیت روشن شود.",
  },
  {
    id: "evidence",
    title: "شاهدِ بیت",
    category: "play",
    icon: "evidence",
    color: "gold",
    text: "برداشتت را انتخاب کن و واژه‌ای را نشان بده که دلیلت در آن است.",
  },
  {
    id: "search",
    title: "برای این حرف چه بیتی هست؟",
    category: "discover",
    icon: "search",
    color: "blue",
    text: "فکرت را به زبان امروز بنویس و در میان بیت‌ها دنبال هم‌معنایش بگرد.",
  },
  {
    id: "rewrite",
    title: "تصویری دیگر",
    category: "create",
    icon: "rewrite",
    color: "clay",
    text: "معنای بیت را نگه دار و آن را با تصویری از زندگی خودت بازگو کن.",
  },
  {
    id: "dialogue",
    title: "با یک بیت جواب بده",
    category: "create",
    icon: "dialogue",
    color: "jade",
    text: "گفت‌وگو را با بیتی آغاز کن و برای دوستت بفرست تا با شعر پاسخ بدهد.",
  },
];
export const categories = {
  all: "همه",
  play: "تمرین",
  discover: "کشف معنا",
  create: "نوشتن و گفت‌وگو",
};
export function cardsList(items) {
  return items
    .map(
      (w) => `<a class="work-card ${w.color}" href="#/${w.id}">
    <div class="card-line"><span class="tile-icon">${icon(w.icon)}</span><span class="type-label">${categories[w.category]}</span></div>
    <h3>${w.title}</h3><p>${w.text}</p><span class="card-arrow">${icon("arrow")}</span></a>`,
    )
    .join("");
}
