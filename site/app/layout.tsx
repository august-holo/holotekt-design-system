import type { Metadata } from "next";
// globals.css declares the cascade layers and imports the package's all.css, base.css and fonts.css,
// then this site's own additions. It is imported before any CSS Module so the layer order is met first.
import "./globals.css";
import { REPO_URL, SITE_URL, version } from "@/lib/data";
import { SiteNav } from "./site-nav";
import { PORTFOLIO_LIVE, PORTFOLIO_URL } from "@/lib/flags";
import { Container, FooterBar, Stack } from "../../src/components";
import { THEME_KEY } from "@/lib/theme";
import styles from "./shell.module.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "holotekt design system", template: "%s · holotekt design system" },
  description: "A design system for systemic designers.",
};

// Applies the visitor's stored theme before first paint, and opens the reference <details> when
// the page is reached at #reference. Runs once, inline, so there is no flash.
const headScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}
addEventListener("hashchange",function(){var d=location.hash&&document.querySelector(location.hash);if(d&&d.tagName==="DETAILS")d.open=true});
addEventListener("DOMContentLoaded",function(){var d=location.hash&&document.querySelector(location.hash);if(d&&d.tagName==="DETAILS"){d.open=true;d.scrollIntoView()}});`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const v = version();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <Container className={styles.page}>
          <Stack gap="section" className={styles.column}>
            <SiteNav brand="holotekt design system" />
            <main className={styles.main}>{children}</main>
            <FooterBar name={`holotekt design system · v${v}`}>
              {PORTFOLIO_LIVE ? (
                <>
                  In use at <a href={PORTFOLIO_URL}>augustinevontrapp.com</a> · <a href={REPO_URL}>Source on GitHub</a>
                </>
              ) : (
                <a href={REPO_URL}>Source on GitHub</a>
              )}
            </FooterBar>
          </Stack>
        </Container>
      </body>
    </html>
  );
}
