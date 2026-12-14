import "./../styles/global.css";
import { headers } from "next/headers";
import { azarMehr, rokh } from "../fonts/localFonts";

export const metadata = {
  metadataBase: new URL("https://metarang.com"),
  openGraph: {},
  other: {
    "google-site-verification": "lmf8kBJQgLHew_wXcxGQwJQWiOSFy8odEBRTLOoX7Q4",
  },
};

export default async function RootLayout({
  children,
}) {
  // The locale is forwarded by middleware so the document language is
  // rendered correctly in the initial HTML response, not patched client-side.
  const requestHeaders = await headers();
  const lang = requestHeaders.get("x-metarang-locale") || "fa";

  return (
    <html className="dark" lang={lang} suppressHydrationWarning>
      <head>
        <script
          id="sidebar-state-init"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var v = localStorage.getItem('sidebarClosed');
                document.documentElement.setAttribute(
                  'data-sidebar-state',
                  v === 'false' ? 'open' : 'closed'
                );
              } catch (e) {
                document.documentElement.setAttribute('data-sidebar-state', 'closed');
              }
            `,
          }}
        />
      </head>
      <body
        className={`${azarMehr.variable} ${rokh.variable} font-azarMehr h-screen light-scrollbar dark:dark-scrollbar`}
      >
        {children}
      </body>
    </html>
  );
}
