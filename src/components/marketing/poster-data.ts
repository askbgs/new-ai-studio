export type Lang = "en" | "ta" | "si";
export type TemplateKey = "food" | "jewellery" | "festival" | "sale";
export type SizeKey = "square" | "portrait" | "story" | "wide";

export const languages: { key: Lang; label: string }[] = [
  { key: "en", label: "English" }, { key: "ta", label: "தமிழ்" }, { key: "si", label: "සිංහල" },
];

export const sizes: { key: SizeKey; label: string; ratio: number; pixels: string }[] = [
  { key: "square", label: "Square", ratio: 1, pixels: "1080 × 1080" },
  { key: "portrait", label: "Portrait", ratio: 4 / 5, pixels: "1080 × 1350" },
  { key: "story", label: "Story", ratio: 9 / 16, pixels: "1080 × 1920" },
  { key: "wide", label: "Wide", ratio: 1.91, pixels: "1200 × 628" },
];

interface Copy { headline: string; line: string; offer?: string }
export interface Template { key: TemplateKey; label: string; business: string; bg: string; ink: string; pop: string; popInk: string; copy: Record<Lang, Copy> }

export const templates: Template[] = [
  {
    key: "food", label: "Restaurant", business: "Nila Kitchen", bg: "#c4311a", ink: "#fff4de", pop: "#ffc02e", popInk: "#4a1206",
    copy: {
      en: { headline: "Kottu roti", line: "Tonight from 6 pm", offer: "Rs. 950" },
      ta: { headline: "கொத்து ரொட்டி", line: "இன்று மாலை 6 மணி முதல்", offer: "ரூ. 950" },
      si: { headline: "කොත්තු රොටි", line: "අද සවස 6 සිට", offer: "රු. 950" },
    },
  },
  {
    key: "jewellery", label: "Jewellery", business: "Maragatham Jewels", bg: "#0b3d30", ink: "#fbeecb", pop: "#e2b04a", popInk: "#0b2a21",
    copy: {
      en: { headline: "New gold necklaces", line: "On making charges, this week", offer: "20% off" },
      ta: { headline: "புதிய தங்க மாலைகள்", line: "செய்கூலியில், இந்த வாரம் மட்டும்", offer: "20% தள்ளுபடி" },
      si: { headline: "නව රන් මාල", line: "සාදන ගාස්තුවට, මේ සතියේ පමණි", offer: "20% වට්ටම්" },
    },
  },
  {
    key: "festival", label: "Festival", business: "Sivam Stores", bg: "#33106b", ink: "#fff3e4", pop: "#ff8a3c", popInk: "#2a0b14",
    copy: {
      en: { headline: "Happy Thai Pongal", line: "From all of us" },
      ta: { headline: "இனிய பொங்கல் நல்வாழ்த்துகள்", line: "எங்கள் அனைவரின் சார்பாக" },
      si: { headline: "සුබ තෛපොංගල් දිනයක්", line: "අප සැමගෙන්" },
    },
  },
  {
    key: "sale", label: "Sale", business: "Harbour Mart", bg: "#ffbf24", ink: "#1d1630", pop: "#1f4fe0", popInk: "#ffffff",
    copy: {
      en: { headline: "Weekend sale", line: "Saturday and Sunday", offer: "30% off" },
      ta: { headline: "வார இறுதி விற்பனை", line: "சனி மற்றும் ஞாயிறு", offer: "30% தள்ளுபடி" },
      si: { headline: "සති අන්ත අලෙවිය", line: "සෙනසුරාදා සහ ඉරිදා", offer: "30% වට්ටම්" },
    },
  },
];
