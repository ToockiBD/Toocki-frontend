import { NavigationItem } from "@/components/layout/navigation-item";
import { SocialIcon } from "@/components/layout/social-icons";
import { SITE_NAME } from "@/constants/site";
import { SOCIAL_LINKS } from "@/constants/social-links";

const iconClass = "h-5 w-5";
// Round brand-coloured buttons, as on the reference footer.
const ringClass = "flex h-12 w-12 items-center justify-center rounded-full text-white transition-transform hover:scale-105";
const BRAND_BG: Record<string, string> = { Facebook: "bg-[#1877f2]", X: "bg-black", Instagram: "bg-[#e1306c]", LinkedIn: "bg-[#0a66c2]", YouTube: "bg-[#ff0000]" };

const X_PATH =
  "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z";
const LINKEDIN_PATH =
  "M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm1.5 8.5V19h3V9.500zM6 4.5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.500zM10 9.5V19h3v-4.8c0-1.3.6-2 1.7-2s1.8.7 1.8 2V19h3v-5.600c0-2.600-1.400-4.100-3.600-4.100-1.300 0-2.300.600-2.900 1.500V9.500z";
const YOUTUBE_PATH =
  "M5 4.500h14a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4zM9.500 8.500v7l6.500-3.500z";

function Glyph({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true" focusable="false" className={iconClass}>
      <path d={path} />
    </svg>
  );
}

const NETWORKS = [
  { name: "Facebook", icon: <SocialIcon name="facebook" className={iconClass} /> },
  { name: "X", icon: <Glyph path={X_PATH} /> },
  { name: "Instagram", icon: <SocialIcon name="instagram" className={iconClass} /> },
  { name: "LinkedIn", icon: <Glyph path={LINKEDIN_PATH} /> },
  { name: "YouTube", icon: <Glyph path={YOUTUBE_PATH} /> },
];

/** A network links out once it is added to SOCIAL_LINKS; until then it says "coming soon". */
export function FooterSocial() {
  return (
    <ul className="mt-5 flex flex-wrap gap-3">
      {NETWORKS.map(({ name, icon }) => {
        const link = SOCIAL_LINKS.find((entry) => entry.name === name);
        return (
          <li key={name}>
            {link ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${SITE_NAME} on ${name}`} className={`${ringClass} ${BRAND_BG[name]}`}>
                {icon}
              </a>
            ) : (
              <NavigationItem label={name} comingSoon className={`${ringClass} ${BRAND_BG[name]}`}>
                {icon}
                <span className="sr-only">{name}</span>
              </NavigationItem>
            )}
          </li>
        );
      })}
    </ul>
  );
}
