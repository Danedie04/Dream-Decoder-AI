import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DreamDecoder — Unveil the Language of Your Unconscious",
  description: "AI-powered dream interpretation with 3D visualization. Decode the symbols hidden in your dreams.",
  keywords: ["dream interpretation", "AI", "Jungian psychology", "symbols", "unconscious"],
  openGraph: {
    title: "DreamDecoder",
    description: "Decode the hidden language of your dreams with AI",
    type: "website",
  },
  themeColor: "#000008",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body style={{ margin: 0, padding: 0, background: "#000008", overflow: "hidden" }}>
        {children}
      </body>
    </html>
  );
}
