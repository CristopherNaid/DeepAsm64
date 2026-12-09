import "./globals.css";

export const metadata = {
  title: "DeepAsm 64 · Neurona en ensamblador x86-64",
  icons: { icon: "/favicon-deepasm64.png" },
  description:
    "Una neurona artificial programada en ensamblador x86-64 que aprende dentro de los registros XMM del procesador. FICCT - UAGRM.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b2e5c",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Serif:ital,wght@0,400;0,600;1,400&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
