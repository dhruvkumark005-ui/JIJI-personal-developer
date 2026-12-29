import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";
  return {
    name: "JIJI Personal Developer",
    short_name: "JIJI",
    description: "A privacy-first developer portfolio.",
    start_url: `${basePath}/`,
    display: "standalone",
    background_color: "#090d0f",
    theme_color: "#090d0f",
    icons: [{ src: `${basePath}/favicon.svg`, sizes: "any", type: "image/svg+xml", purpose: "any" }]
  };
}
