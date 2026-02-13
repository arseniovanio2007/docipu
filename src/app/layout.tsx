import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { ClientLayout } from "@/components/ClientLayout";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocIpu - Sistema de Gestão de Arquivos",
  description: "Sistema de Gestão de Arquivos do IPU",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt">
      <body>
        <AuthProvider>
          <ClientLayout>
            {children}
          </ClientLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
