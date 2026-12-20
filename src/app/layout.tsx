import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Innoverse AI Organiser",
  description: "Turn messy notes into clear summaries and organised action items.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
