import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_CONFIG.brandName} · ${SITE_CONFIG.shortChurchName}`,
    short_name: SITE_CONFIG.brandName,
    description: SITE_CONFIG.description,
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#020617",
    orientation: "portrait",
    icons: [
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Year-End Youth Dinner",
        short_name: "Dinner",
        url: "/dinner",
      },
      {
        name: "Bible Studies Archive",
        short_name: "Studies",
        url: "/studies",
      },
      {
        name: "Prayer Request Wall",
        short_name: "Prayer",
        url: "/prayer",
      },
    ],
  };
}
