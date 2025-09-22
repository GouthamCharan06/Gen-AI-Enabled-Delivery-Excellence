import type { Metadata } from "next";
import "./globals.css";
import Providers from "./Provider";
import AuthProvider from "./SessionProvider";

export const metadata: Metadata = {
  title: "Leave Management System",
  description: "...",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="">
        <AuthProvider>
          <Providers
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
          </Providers>
        </AuthProvider>
      </body>
    </html>
  );
}
