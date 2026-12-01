export interface ChapterMeta {
  id: string;
  index: number;
  title: string;
  tamilSubtitle?: string;
  durationVh: number;
  hasStickySpan?: boolean;
}

export const CHAPTERS: ChapterMeta[] = [
  { id: "lantern-opening", index: 0, title: "Sky Lanterns", durationVh: 110 },
  { id: "gopuram", index: 1, title: "Temple Entrance", durationVh: 135 },
  { id: "gopuram-ascent", index: 2, title: "The Ascent", durationVh: 150 },
  { id: "threshold", index: 3, title: "The Threshold", durationVh: 155 },
  { id: "pillar-hall", index: 4, title: "The Pillar Hall", durationVh: 190 },
  { id: "olai", index: 5, title: "Palm-Leaf Scroll", durationVh: 135 },
  { id: "families", index: 6, title: "The Two Families", durationVh: 195, hasStickySpan: true },
  { id: "our-story", index: 7, title: "Our Story", durationVh: 220, hasStickySpan: true },
  { id: "muhurtham", index: 8, title: "The Wedding Hour", durationVh: 185, hasStickySpan: true },
  { id: "celebrations", index: 9, title: "The Celebrations", durationVh: 165 },
  { id: "venue", index: 10, title: "The Venue", durationVh: 155 },
  { id: "feast", index: 11, title: "The Feast", durationVh: 165 },
  { id: "rsvp", index: 12, title: "Your Reply", durationVh: 175 },
  { id: "blessings", index: 13, title: "Shower Your Blessings", durationVh: 175 },
  { id: "thousand-lamps", index: 14, title: "A Thousand Lamps", durationVh: 180 },
];

export const WEDDING_EVENT = {
  coupleLine: "Srinu & Madhavi",
  groomName: "Srinu",
  brideName: "Madhavi",
  welcomeLine: "Under a sky full of wishes",
  dateLine: "11 FEBRUARY 2027 · HYDERABAD",
  fullDateLine: "THURSDAY · 11 FEBRUARY 2027 · HYDERABAD",
  eldersLine: "WITH THE BLESSINGS OF OUR ELDERS",
  inviteLine: "invite you to celebrate their wedding",
  // 11 February 2027, 07:30–09:00 Asia/Kolkata (UTC+05:30)
  startIso: "2027-02-11T07:30:00+05:30",
  endIso: "2027-02-11T09:00:00+05:30",
  timezone: "Asia/Kolkata",
  title: "Srinu & Madhavi — Wedding Celebration",
  description:
    "With the blessings of our elders, join Srinu & Madhavi for their sacred wedding ceremony at Sri Venkateswara Kalyana Mandapam, Hyderabad.",
  location: "Sri Venkateswara Kalyana Mandapam, Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033",
};

export const FAMILY_SCROLLS = {
  groom: {
    heading: "THE GROOM'S FAMILY",
    title: "Srinu",
    surname: "Rao",
    relation: "SON OF",
    parents: ["Sri. Ramesh Rao", "& Smt. Padma Rao"],
    grandRelation: "GRANDSON OF",
    grandparents: ["Late Sri. Venkata Rao", "& Smt. Annapurna Devi"],
  },
  bride: {
    heading: "THE BRIDE'S FAMILY",
    title: "Madhavi",
    surname: "Reddy",
    relation: "DAUGHTER OF",
    parents: ["Sri. Srinivasa Reddy", "& Smt. Kavitha Reddy"],
    grandRelation: "GRANDDAUGHTER OF",
    grandparents: ["Sri. Narasimha Reddy", "& Smt. Satyavati Devi"],
  },
};

export interface StoryMoment {
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  image: string;
  alt: string;
}

export const STORY_MOMENTS: StoryMoment[] = [
  {
    id: "first-glimpse",
    eyebrow: "HYDERABAD · 2023",
    title: "First light",
    copy: "A rainy evening concert in Jubilee Hills — two umbrellas sharing one doorstep.",
    image: "/images/story/story-1.jpg",
    alt: "Bride and groom walking down the aisle flanked by bridesmaids in green saris",
  },
  {
    id: "the-question",
    eyebrow: "ARAKU VALLEY · 2025",
    title: "The question",
    copy: "Above the misty hills at sunrise, he asked. She said yes before he finished.",
    image: "/images/story/story-2.jpg",
    alt: "Groom in cream sherwani kissing the bride in a green and ivory saree",
  },
  {
    id: "two-families",
    eyebrow: "HYDERABAD · 2026",
    title: "Two families",
    copy: "Turmeric, sandalwood, and warm filter coffee shared across three generations.",
    image: "/images/story/story-3.jpg",
    alt: "Bride and groom seated in ceremonial garlands offering namaskaram",
  },
  {
    id: "the-promise",
    eyebrow: "GOLCONDA · 2026",
    title: "The promise",
    copy: "A quiet morning beside the stone steps, choosing a life built on patience.",
    image: "/images/story/story-4.jpg",
    alt: "Bride and groom smiling together surrounded by family during wedding ceremony",
  },
  {
    id: "our-day",
    eyebrow: "HYDERABAD · 2027",
    title: "Forever begins",
    copy: "Now under temple bells and jasmine garlands, we step into one home.",
    image: "/images/story/story-5.jpg",
    alt: "Bride and groom holding hands inside a carved South Indian temple",
  },
];

export interface MedallionInfo {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  backTitle: string;
  backDetail: string;
  row: 1 | 2;
}

export const MUHURTHAM_MEDALLIONS: MedallionInfo[] = [
  {
    id: "day",
    label: "DAY",
    primary: "Thu",
    secondary: "Thursday",
    backTitle: "Auspicious Weekday",
    backDetail: "Blessed morning hour favoured for sacred wedding vows.",
    row: 1,
  },
  {
    id: "date",
    label: "DATE",
    primary: "11",
    secondary: "Eleventh",
    backTitle: "Sacred Lunar Morning",
    backDetail: "Waxing moon morning blessed by elders and temple priests.",
    row: 1,
  },
  {
    id: "month",
    label: "MONTH",
    primary: "Feb",
    secondary: "Magha",
    backTitle: "Auspicious Season",
    backDetail: "Harvest season welcoming bright new beginnings together.",
    row: 1,
  },
  {
    id: "year",
    label: "YEAR",
    primary: "2027",
    secondary: "MMXXVII",
    backTitle: "Sacred Calendar",
    backDetail: "Hyderabad temple calendar auspicious marriage hour.",
    row: 2,
  },
  {
    id: "muhurtham",
    label: "WEDDING HOUR",
    primary: "7:30",
    secondary: "to 9:00 AM",
    backTitle: "Sacred Morning Hour",
    backDetail: "Tying of the sacred wedding knot around the ceremonial fire.",
    row: 2,
  },
];

export interface CelebrationCard {
  id: string;
  name: string;
  meaning: string;
  date: string;
  time: string;
  venue: string;
  dressCode: string;
  swatches: { name: string; hex: string }[];
  tint: string;
  image: string;
}

export const CELEBRATIONS: CelebrationCard[] = [
  {
    id: "engagement",
    name: "Engagement",
    meaning: "The formal betrothal — families exchange plates of blessings.",
    date: "Tuesday, 9 February",
    time: "6:00 PM",
    venue: "Pavilion Courtyard, Jubilee Hills",
    dressCode: "Pastel silk sarees & traditional kurta",
    swatches: [
      { name: "Burgundy Silk", hex: "#681928" },
      { name: "Temple Gold", hex: "#d6ad5e" },
      { name: "Rose Petal", hex: "#d98b94" },
    ],
    tint: "#7a2334",
    image: "/images/celebrations/nichayathartham.jpg",
  },
  {
    id: "haldi",
    name: "Haldi",
    meaning: "Turmeric, laughter and playful blessings between the two families.",
    date: "Wednesday, 10 February",
    time: "10:00 AM",
    venue: "Lotus Verandah, Venkateswara Mandapam",
    dressCode: "Sunlit mustard, turmeric & leaf-green cottons",
    swatches: [
      { name: "Turmeric Gold", hex: "#e0a51d" },
      { name: "Banana Leaf", hex: "#3d6e35" },
      { name: "Marigold", hex: "#e87624" },
    ],
    tint: "#c47d1c",
    image: "/images/celebrations/nalangu.jpg",
  },
  {
    id: "groom-welcome",
    name: "Welcoming the Groom",
    meaning: "The groom's welcome — a joyful procession with music and lamps.",
    date: "Wednesday, 10 February",
    time: "6:30 PM",
    venue: "East Temple Avenue & Torchlight Hall",
    dressCode: "Crimson silk & heritage zari borders",
    swatches: [
      { name: "Crimson Silk", hex: "#8e1b24" },
      { name: "Antique Brass", hex: "#b8893c" },
      { name: "Lamp Amber", hex: "#f0a83a" },
    ],
    tint: "#8e2524",
    image: "/images/celebrations/mappillai-azhaippu.jpg",
  },
  {
    id: "wedding-ceremony",
    name: "Wedding Ceremony",
    meaning: "The sacred knot is tied at the auspicious hour.",
    date: "Thursday, 11 February",
    time: "7:30 AM",
    venue: "Main Hall, Sri Venkateswara Kalyana Mandapam",
    dressCode: "Traditional Pochampally silk, Pattu saree & silk dhoti",
    swatches: [
      { name: "Bridal Vermilion", hex: "#b42b23" },
      { name: "Turmeric Yellow", hex: "#e4b234" },
      { name: "Jasmine Ivory", hex: "#f4ebd7" },
    ],
    tint: "#c26c28",
    image: "/images/celebrations/muhurtham.jpg",
  },
  {
    id: "reception",
    name: "Reception",
    meaning: "An evening of music, dinner and blessings.",
    date: "Thursday, 11 February",
    time: "7:00 PM",
    venue: "Starlit Tank Courtyard, Hyderabad",
    dressCode: "Peacock teal, emerald & evening temple gold",
    swatches: [
      { name: "Peacock Teal", hex: "#14606b" },
      { name: "Zari Gold", hex: "#d6b064" },
      { name: "Night Indigo", hex: "#1b2747" },
    ],
    tint: "#1b6b7a",
    image: "/images/celebrations/reception.jpg",
  },
];

export const VENUE_DETAILS = {
  eyebrow: "THE VENUE",
  name: "Sri Venkateswara Kalyana Mandapam",
  address: "Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Road+No+36+Jubilee+Hills+Hyderabad+Telangana+500033",
  phoneHref: "tel:+919840055511",
  whatsappHref:
    "https://wa.me/919840055511?text=Namaste%20Arun%2C%20reaching%20out%20about%20Srinu%20%26%20Madhavi%27s%20wedding!",
  contactText: "Questions? Contact Arun (brother of the groom).",
  travelNotes: [
    "Rajiv Gandhi International Airport (HYD) is 35 minutes by cab; Secunderabad Railway Station is 25 minutes away.",
    "Valet parking and shuttle carts operate from the Main Mandapam Gate starting 6:00 AM.",
    "Recommended stays within 2 km: Taj Krishna, ITC Kohenur, and Park Hyatt Hyderabad.",
  ],
};

export interface FeastDish {
  id: string;
  name: string;
  description: string;
  position: [number, number, number]; // local space on banana leaf
  color: string;
  accentColor?: string;
  kind: "pinch" | "pickle" | "scoop" | "cup" | "vada" | "appalam" | "rice" | "curry" | "liquid";
}

export const FEAST_MENU: FeastDish[] = [
  {
    id: "salt",
    name: "Sea Salt",
    description: "Crystal sea salt — the quiet foundation of every blessing.",
    position: [-0.95, 0.03, -0.07],
    color: "#f5f4ef",
    kind: "pinch",
  },
  {
    id: "pickle",
    name: "Spiced Mango Pickle",
    description: "Tender mango pickle infused in warm gingelly oil.",
    position: [-0.72, 0.03, -0.22],
    color: "#b42b23",
    accentColor: "#631612",
    kind: "pickle",
  },
  {
    id: "poriyal",
    name: "Beans & Coconut Stir-Fry",
    description: "Crisp green beans tossed with mustard seeds and grated coconut.",
    position: [-0.42, 0.035, -0.28],
    color: "#6ea645",
    accentColor: "#eef2df",
    kind: "scoop",
  },
  {
    id: "kootu",
    name: "Ash Gourd Lentil Curry",
    description: "Ash gourd simmered in yellow lentils, cumin, and fresh coconut.",
    position: [-0.08, 0.035, -0.28],
    color: "#e2bf58",
    accentColor: "#b88928",
    kind: "scoop",
  },
  {
    id: "avial",
    name: "Sesame Yoghurt Relish",
    description: "Cool roasted sesame and yoghurt relish with curry leaves.",
    position: [0.30, 0.035, -0.28],
    color: "#f0e7cf",
    accentColor: "#241913",
    kind: "cup",
  },
  {
    id: "vada",
    name: "Crispy Lentil Fritter",
    description: "Crisp golden lentil ring, light inside with cracked pepper.",
    position: [-0.93, 0.04, 0.22],
    color: "#c77d34",
    accentColor: "#9c5618",
    kind: "vada",
  },
  {
    id: "appalam",
    name: "Roasted Crisp Papad",
    description: "Sun-dried black-gram crisp roasted until blistered and airy.",
    position: [-0.52, 0.025, 0.23],
    color: "#f1e4be",
    accentColor: "#d9c28a",
    kind: "appalam",
  },
  {
    id: "rice",
    name: "Steamed Rice & Ghee",
    description: "Steaming white rice crowned with fragrant warm cow ghee.",
    position: [0.16, 0.055, 0.21],
    color: "#f7f5f0",
    accentColor: "#e6a735",
    kind: "rice",
  },
  {
    id: "sambar",
    name: "Drumstick Lentil Stew",
    description: "Tamarind-lentil stew simmered with drumstick and spices.",
    position: [0.66, 0.035, 0.23],
    color: "#a85226",
    accentColor: "#4f7c2f",
    kind: "curry",
  },
  {
    id: "rasam",
    name: "Spiced Pepper Broth",
    description: "Warm pepper, tomato, and garlic broth infused with coriander.",
    position: [1.03, 0.03, 0.08],
    color: "#b4552b",
    accentColor: "#7e2e11",
    kind: "liquid",
  },
  {
    id: "payasam",
    name: "Sweet Vermicelli Kheer",
    description: "Sweet vermicelli simmered in cardamom milk — the last word.",
    position: [0.66, 0.04, -0.28],
    color: "#f5ebd3",
    accentColor: "#c88d3a",
    kind: "cup",
  },
];

export const DIETARY_CHOICES = [
  "Vegetarian",
  "Jain",
  "Vegan",
  "No onion & garlic",
] as const;

export const VISUAL_CREDITS = [
  {
    label: "Uthirakosamangai temple tower reference",
    credit: "Archéomatique (CC BY-NC 4.0)",
    url: "https://sketchfab.com/3d-models/uthirakosamangai-temple-india-7370565d936e4bad8682c73c645f2f54",
  },
  {
    label: "Sky Lantern Pack",
    credit: "Bayboose (CC Attribution)",
    url: "https://sketchfab.com/3d-models/sky-lantern-pack-976380999ca54737ae812e503de3f90b",
  },
  {
    label: "Partly Cloudy Pure Sky",
    credit: "Greg Zaal via Poly Haven (CC0)",
    url: "https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky",
  },
  {
    label: "Hindu Temple Pillar",
    credit: "rushat_saiyush via Zenodo (CC BY 4.0)",
    url: "https://zenodo.org/records/10272130",
  },
  {
    label: "Mahabalipuram Wall Relief",
    credit: "HAREX-STUDIO via Zenodo (CC BY-NC 1.0)",
    url: "https://zenodo.org/records/10312358",
  },
  {
    label: "Kutthu Vilakku Brass Lamp",
    credit: "nitheeshkumaarmv (CC BY 4.0)",
    url: "https://sketchfab.com/3d-models/kutthu-vilakku-aa1dd5a06d6f443ba9145e4183b2d7e7",
  },
  {
    label: "Wedding Photography Placeholders",
    credit: "Sabesh Photography LTD & One Horizon Productions via Unsplash",
    url: "https://unsplash.com/photos/TUmjuM2MZd4",
  },
];
