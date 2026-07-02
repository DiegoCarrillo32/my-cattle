import type { MetadataRoute } from "next";
import { DEFAULT_LOCALE, translate } from "@/lib/i18n/translate";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: translate(DEFAULT_LOCALE, "app.title"),
    short_name: "Ganadera",
    description: translate(DEFAULT_LOCALE, "app.accountKind"),
    start_url: "/",
    display: "standalone",
    background_color: "#f9f7f7",
    theme_color: "#3f72af",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
