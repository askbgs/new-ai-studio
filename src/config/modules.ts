import {
  Clapperboard, Image as ImageIcon, LayoutTemplate, type LucideIcon, Megaphone, Package, Palette, Sparkles,
} from "lucide-react";

export type ModuleKey = "image" | "video" | "poster" | "social" | "product" | "prompts" | "brand";

export interface StudioModule {
  key: ModuleKey;
  name: string;
  action: string;
  href: string;
  icon: LucideIcon;
  summary: string;
  planned: string[];
  /** Feature flag. Turn on only when the module works end to end with a real provider. */
  enabled: boolean;
}

export const modules: StudioModule[] = [
  {
    key: "image", name: "Image studio", action: "Generate image", href: "/dashboard/image-studio", icon: ImageIcon,
    summary: "Turn a prompt or a reference photo into finished images.",
    planned: ["Text to image and image to image", "Background removal and replacement", "Variations, upscaling and enhancement", "Six aspect ratios and eleven style presets"],
    enabled: false,
  },
  {
    key: "video", name: "Video studio", action: "Generate video", href: "/dashboard/video-studio", icon: Clapperboard,
    summary: "Describe a scene, or start from a still, and get a short clip.",
    planned: ["Text to video and image to video", "Camera, motion and lighting fields", "Durations and resolutions set by each model", "Live job status while the clip renders"],
    enabled: false,
  },
  {
    key: "poster", name: "Poster studio", action: "Create ad poster", href: "/dashboard/poster-studio", icon: LayoutTemplate,
    summary: "AI artwork behind type that is set exactly as you wrote it.",
    planned: ["English, Tamil and Sinhala text", "Your logo and prices placed without distortion", "Sizes for Instagram, Facebook, YouTube and LinkedIn", "Edit the words after the artwork is made"],
    enabled: false,
  },
  {
    key: "social", name: "Social studio", action: "Create social post", href: "/dashboard/social-studio", icon: Megaphone,
    summary: "Captions, hashtags and matching visuals for each platform.",
    planned: ["Captions matched to platform, tone and language", "Hashtag and campaign ideas", "A matching creative for every post"],
    enabled: false,
  },
  {
    key: "product", name: "Product photography", action: "Shoot a product", href: "/dashboard/product-photography", icon: Package,
    summary: "Put a phone photo of your product in a proper studio scene.",
    planned: ["White, luxury and lifestyle backgrounds", "Food photography scenes", "Mockups and e-commerce crops"],
    enabled: false,
  },
  {
    key: "prompts", name: "Prompt library", action: "Improve a prompt", href: "/dashboard/prompt-library", icon: Sparkles,
    summary: "Rewrite a rough idea as a detailed prompt and keep the good ones.",
    planned: ["Prompt rewriting for image and video", "Camera, lighting and style suggestions", "Prompt history and saved prompts"],
    enabled: false,
  },
  {
    key: "brand", name: "Brand kit", action: "Set up brand kit", href: "/dashboard/brand-kit", icon: Palette,
    summary: "Keep your logo, colours and contact details ready for every design.",
    planned: ["Logos and brand colours", "Fonts and contact details", "Applied automatically in the poster studio"],
    enabled: false,
  },
];

export const getModule = (key: ModuleKey) => modules.find((m) => m.key === key)!;
