import type { BlogPost, TiptapNode } from "@/types/blog";

/**
 * DRAFT articles, shown only while developing so the blog can be seen before any
 * article is published from the admin. Never served in production or listed in
 * the sitemap. Check the facts and rewrite in your own voice before publishing.
 */
const heading = (text: string): TiptapNode => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
const paragraph = (text: string): TiptapNode => ({ type: "paragraph", content: [{ type: "text", text }] });

function post(
  slug: string,
  title: string,
  excerpt: string,
  date: string,
  sections: [string, string][],
  coverImage?: string,
): BlogPost {
  return {
    id: slug,
    slug,
    title,
    excerpt,
    category: "Charging Tips",
    coverImage,
    author: "Toocki Bangladesh",
    publishedAt: date,
    content: { type: "doc", content: sections.flatMap(([h, body]) => [heading(h), paragraph(body)]) },
  };
}

export const SAMPLE_POSTS: BlogPost[] = [
  post(
    "how-to-choose-a-power-bank",
    "How to Choose a Power Bank That Fits Your Day",
    "Capacity, output and size matter more than the number printed largest on the box.",
    "2026-12-01",
    [
      ["Start with capacity", "A power bank loses some energy while charging, so you get less than the printed figure. As a rough guide, expect around two thirds of it to reach your phone."],
      ["Check the output", "A higher wattage output charges faster, but only if your phone and cable support it."],
      ["Think about carrying it", "A larger capacity means a heavier unit. Pick the one you will actually take with you."],
    ],
    "/art/hero-power-banks.svg",
  ),
  post(
    "power-bank-not-charging",
    "Power Bank Not Charging? Things to Check First",
    "Work through the cable, the adapter and the port before assuming the power bank has failed.",
    "2026-11-24",
    [
      ["Swap one part at a time", "Try another cable, then another adapter, then another wall socket. This shows which part is at fault."],
      ["Look at the port", "Dust or lint can stop a plug sitting fully. Do not push metal objects into a port."],
      ["When to stop", "If the unit is swollen, leaking or unusually hot, stop using it and contact support."],
    ],
  ),
  post(
    "what-does-fast-charging-mean",
    "What Does Fast Charging Really Mean?",
    "Fast charging needs the phone, the charger and the cable to agree with each other.",
    "2026-11-16",
    [
      ["Three parts, one speed", "The slowest of the phone, charger and cable sets the pace."],
      ["Watts in simple terms", "Watts describe how quickly power can be delivered. More watts than your phone accepts brings no extra speed."],
    ],
    "/art/hero-chargers.svg",
  ),
  post(
    "looking-after-charging-cables",
    "How to Make a Charging Cable Last Longer",
    "Most cables fail where they bend. A few habits help.",
    "2026-11-08",
    [
      ["Hold the plug, not the wire", "Pulling the wire strains the joint behind the plug."],
      ["Coil loosely", "Tight knots and sharp folds wear the wires inside."],
    ],
    "/art/hero-cables.svg",
  ),
];
