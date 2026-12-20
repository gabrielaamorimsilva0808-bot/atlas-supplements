import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atlas Supplements | Sua evolução começa aqui",
  description: "Suplementos e produtos fitness selecionados para acompanhar sua evolução.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}