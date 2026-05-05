"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

const translations = {
  th: {
    brand: "เอโอที แอดมิน",
    tagline: "ระบบจัดการระดับพรีเมียม",
    menuHeader: "เมนูหลัก",
    dashboard: "แดชบอร์ด",
    home: "หน้าแรก",
    about: "เกี่ยวกับเรา",
    products: "สินค้า",
    logistics: "โลจิสติกส์",
    contact: "ติดต่อเรา",
    company: "เอเชียน โอเวอร์ซี เทรดดิ้ง",
    management: "ระบบจัดการหลังบ้าน",
    status: "ระบบทำงานปกติ",
    lastUpdated: "อัปเดตล่าสุด: เมื่อครู่",
    viewSite: "ดูหน้าเว็บไซต์ →",
    adminLabel: "ผู้ดูแลระบบ",
    logout: "ออกจากระบบ",
  },
  en: {
    brand: "AOT Admin",
    tagline: "Premium Management",
    menuHeader: "Main Menu",
    dashboard: "Dashboard",
    home: "Home Page",
    about: "About Us",
    products: "Products",
    logistics: "Logistics",
    contact: "Contact Us",
    legal: "Legal",
    company: "Asian Overseas Trading",
    management: "Admin Management",
    status: "System Online",
    lastUpdated: "Last updated: Just now",
    viewSite: "View Website →",
    adminLabel: "Administrator",
    logout: "Sign Out",
  },
  zh: {
    brand: "AOT 管理员",
    tagline: "优质管理系统",
    menuHeader: "主菜单",
    dashboard: "控制面板",
    home: "首页",
    about: "关于我们",
    products: "产品中心",
    logistics: "物流运输",
    contact: "联系我们",
    company: "亚洲海外贸易",
    management: "后台管理",
    status: "系统稳定",
    lastUpdated: "最后更新：刚刚",
    viewSite: "查看网站 →",
    adminLabel: "管理员",
    logout: "登出",
  }
};

const languages = [
  { code: "th", label: "TH", flag: "/images/locale-th.png" },
  { code: "en", label: "EN", flag: "/images/locale-en.png" },
  { code: "zh", label: "CN", flag: "/images/locale-zh.png" },
] as const;

type AdminLocale = "th" | "en" | "zh";

export function SuperAdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lang, setLang] = useState<AdminLocale>(() => {
    if (typeof window === "undefined") return "th";
    return (localStorage.getItem("admin_lang") as AdminLocale | null) ?? "th";
  });
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  
  const langRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setMounted(true);
    });

    const checkAuth = async () => {
      const session = localStorage.getItem("aot_admin_session");
      const expiresAt = Number(localStorage.getItem("aot_admin_session_expires_at") || "0");
      const isLoginPage = pathname === "/superadmin/login";
      const hasLocalSession = session === "active" && expiresAt > Date.now();
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const { authenticated } = await res.json();

      if (hasLocalSession && authenticated) {
        setAuthorized(true);
        if (isLoginPage) {
          router.replace("/superadmin");
        }
      } else {
        localStorage.removeItem("aot_admin_session");
        localStorage.removeItem("aot_admin_session_expires_at");
        setAuthorized(false);
        if (!isLoginPage) {
          router.replace("/superadmin/login");
        }
      }
    };

    checkAuth();
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, router]);

  const handleLogout = () => {
    localStorage.removeItem("aot_admin_session");
    localStorage.removeItem("aot_admin_session_expires_at");
    void fetch("/api/admin/session", { method: "DELETE" });
    setAuthorized(false);
    router.replace("/superadmin/login");
  };

  const t = translations[lang] || translations.th;
  const currentLang = languages.find(l => l.code === lang) || languages[0];

  // Language Menu Outside Click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const menuItems = [
    { key: 'dashboard', name: t.dashboard, href: "/superadmin" },
    { key: 'home', name: t.home, href: "/superadmin/home" },
    { key: 'about', name: t.about, href: "/superadmin/about" },
    { key: 'products', name: t.products, href: "/superadmin/products" },
    { key: 'logistics', name: t.logistics, href: "/superadmin/logistics" },
    { key: 'contact', name: t.contact, href: "/superadmin/contact" },
    { key: 'legal', name: lang === "th" ? "กฎหมาย" : lang === "zh" ? "法律" : "Legal", href: "/superadmin/legal" },
  ];

  const getCurrentPageTitle = () => {
    const currentItem = menuItems.find(item => item.href === pathname);
    return currentItem ? currentItem.name : t.dashboard;
  };

  // Prevent flash and wait for mount
  if (!mounted) return null;

  // Login Page special case
  if (pathname === "/superadmin/login") {
    return <div className="font-kanit admin-theme">{children}</div>;
  }

  // Not authorized and not on login page
  if (!authorized) {
    return (
      <div className="font-kanit admin-theme min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#002D52]/10 border-t-[#D4AF37] rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-[#002D52] uppercase tracking-[0.2em]">Checking Security...</p>
        </div>
      </div>
    );
  }

  // Authorized Admin View
  return (
    <div className="font-kanit admin-theme min-h-screen bg-[#F3F6FB] flex antialiased text-slate-800 text-[16px]">
      
      {/* Sidebar Overlay (Mobile) */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 lg:hidden transition-opacity duration-330"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-[#002D52]/95 backdrop-blur-xl flex-shrink-0 flex flex-col z-50 transition-all duration-[330ms] cubic-bezier(0.4, 0, 0.2, 1) lg:relative lg:translate-x-0 ${
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="p-10 border-b border-white/5 relative z-10">
          <div className="flex items-center gap-5">
            <div className="relative h-11 w-11 overflow-hidden rounded-full border border-white/20 shrink-0 shadow-xl">
              <Image 
                src="/images/admin-avatar.jpg" 
                alt="Admin" 
                fill 
                sizes="44px"
                className="object-cover" 
                unoptimized 
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-[15px] font-semibold text-white tracking-[0.1em] leading-none uppercase">{t.brand}</h1>
              <p className="text-[10px] text-white/40 font-medium uppercase tracking-[0.25em]">{t.management}</p>
            </div>
          </div>
          <button className="absolute top-10 right-4 lg:hidden text-white/50" onClick={() => setIsSidebarOpen(false)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="1.5" /></svg>
          </button>
        </div>

        <nav className="flex-1 px-5 py-10 space-y-2 overflow-y-auto admin-sidebar-scroll">
          <div className="space-y-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} className={`flex items-center px-8 py-4 transition-all duration-300 ease-in-out relative rounded-xl ${
                  isActive ? "bg-white/10 text-white shadow-lg" : "text-white/60 hover:text-white hover:bg-white/5"
                }`}>
                  <span className="text-[17px] font-medium tracking-wide">{item.name}</span>
                  {isActive && <div className="absolute left-0 w-1.5 h-6 bg-[#D4AF37] rounded-r-full shadow-[0_0_15px_rgba(212,175,55,0.5)]"></div>}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-8 border-t border-white/5">
          <button onClick={handleLogout} className="w-full py-4 rounded-xl border border-white/10 text-white/40 hover:text-white hover:bg-red-500/10 hover:border-red-500/20 transition-all duration-300 ease-in-out font-semibold text-[12px] uppercase tracking-[0.25em]">
            {t.logout}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#F3F6FB] text-[16px]">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-8 md:px-12 flex-shrink-0 z-20 transition-all duration-300 ease-in-out sticky top-0">
          <div className="flex items-center gap-8">
            <button className="lg:hidden p-2.5 -ml-2 text-[#002D52] bg-slate-100 rounded-xl" onClick={() => setIsSidebarOpen(true)}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline text-[13px] font-semibold uppercase tracking-[0.2em] text-slate-400">{t.company}</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="text-[17px] font-bold text-[#002D52] tracking-tight">{getCurrentPageTitle()}</span>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div ref={langRef} className="relative">
              <button onClick={() => setIsLangOpen(!isLangOpen)} className="flex items-center gap-3 group transition-all duration-300 ease-in-out py-2.5 px-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-100">
                <div className="relative h-6 w-6 overflow-hidden rounded-full border border-slate-200 shadow-sm">
                  <Image src={currentLang.flag} alt={currentLang.label} fill sizes="24px" className="object-cover" />
                </div>
                <span className="text-[12px] font-bold uppercase tracking-[0.15em] text-[#002D52]">{currentLang.label}</span>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-300 ${isLangOpen ? "rotate-180" : ""}`}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
              </button>
              <div className={`absolute right-0 top-full mt-2 min-w-[150px] bg-white p-2 rounded-2xl border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-300 ease-in-out ${
                isLangOpen ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95 pointer-events-none"
              }`}>
                {languages.map((l) => (
                  <button key={l.code} onClick={() => { setLang(l.code); localStorage.setItem("admin_lang", l.code); setIsLangOpen(false); window.dispatchEvent(new Event("admin_lang_changed")); }} className={`flex w-full items-center gap-4 px-5 py-3.5 transition-all duration-200 rounded-xl ${lang === l.code ? "bg-[#F3F6FB] text-[#002D52]" : "text-slate-500 hover:bg-slate-50 hover:text-[#002D52]"}`}>
                    <div className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full border border-slate-200 shadow-inner"><Image src={l.flag} alt={l.label} fill sizes="20px" className="object-cover" /></div>
                    <span className="text-[12px] font-bold tracking-widest">{l.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 md:p-14 lg:p-16 bg-[#F3F6FB] custom-scrollbar">
          <div className="w-full animate-in fade-in slide-in-from-bottom-3 duration-700 ease-out">{children}</div>
        </div>
      </main>
    </div>
  );
}
