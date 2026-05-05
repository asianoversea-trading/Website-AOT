import React, { Suspense } from "react";
import localFont from "next/font/local";
import { Prompt } from "next/font/google";
import { connection } from "next/server";
import { SuperAdminLayoutClient } from "@/components/superadmin-layout-client";
import { BackToTop } from "@/components/back-to-top";

// Apple-style Thai font pairing
const prompt = Prompt({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-prompt",
  display: "swap",
});

// Local SF Pro font for that premium Apple feel
const sfPro = localFont({
  src: [
    {
      path: "../../SFWindows-main/SF Pro/SF-Pro-Display-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../SFWindows-main/SF Pro/SF-Pro-Display-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../SFWindows-main/SF Pro/SF-Pro-Display-Semibold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../SFWindows-main/SF Pro/SF-Pro-Display-Bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sf-pro",
  display: "swap",
});

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  return (
    <div className={`${sfPro.variable} ${prompt.variable} font-admin-suite`}>
      <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
        <SuperAdminLayoutClient>{children}</SuperAdminLayoutClient>
      </Suspense>
      <BackToTop />
    </div>
  );
}
