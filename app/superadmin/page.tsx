"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const dashboardTranslations = {
  th: {
    welcome: "ยินดีต้อนรับสู่ศูนย์บริหารจัดการ",
    company: "เอเชียน โอเวอร์ซี เทรดดิ้ง",
    tagline: "ระบบบริหารจัดการเนื้อหาและภาพลักษณ์องค์กรระดับพรีเมียม เพื่อการส่งออกสู่ตลาดโลกอย่างมีประสิทธิภาพ",
    stats: [
      { label: "รายการผลิตภัณฑ์", value: "08", unit: "รายการ" },
      { label: "ข้อความติดต่อ", value: "12", unit: "ข้อความ" },
      { label: "ความเสถียรระบบ", value: "99.9", unit: "%" },
      { label: "ภาษาที่รองรับ", value: "03", unit: "ภาษา" },
    ],
    managementTitle: "การบริหารจัดการ",
    managementSub: "เลือกส่วนงานที่ต้องการบริหารจัดการเพื่ออัปเดตข้อมูลบนหน้าเว็บไซต์ทันที",
    modules: [
      { title: "หน้าแรกและเรื่องราว", desc: "จัดการภาพลักษณ์หน้าแรกและข้อมูลต้อนรับ", path: "/superadmin/home", tag: "ส่วนหน้าแรก" },
      { title: "รายการผลิตภัณฑ์", desc: "จัดการรายละเอียดสินค้า ฤดูกาล และข้อมูลสินค้า", path: "/superadmin/products", tag: "แคตตาล็อก" },
      { title: "เครือข่ายโลจิสติกส์", desc: "ควบคุมเส้นทางการขนส่งและแผนที่ตลาดส่งออก", path: "/superadmin/logistics", tag: "โลจิสติกส์" },
      { title: "ข้อมูลองค์กร", desc: "จัดการประวัติบริษัท พันธกิจ และรายชื่อทีมงาน", path: "/superadmin/about", tag: "เกี่ยวกับเรา" },
    ],
    recentTitle: "กิจกรรมล่าสุดในระบบ",
    viewAll: "ดูทั้งหมด",
    supportTitle: "การสนับสนุนระดับองค์กร",
    supportDesc: "ระบบจัดการข้อมูลดิจิทัลที่ออกแบบมาเพื่อความคล่องตัวของธุรกิจส่งออก",
    supportBtn: "คู่มือการใช้งานระบบ",
    activityNames: {
      inquiry: "สอบถามสินค้า: ทุเรียน",
      update: "อัปเดตเส้นทาง: ปักกิ่ง",
      status: "เปลี่ยนสถานะ: มะม่วง"
    },
    timeLabels: {
      now: "เมื่อครู่",
      hour: "1 ชม. ที่แล้ว",
      hours: "3 ชม. ที่แล้ว"
    }
  },
  en: {
    welcome: "Welcome to Executive Control",
    company: "Asian Overseas Trading",
    tagline: "Premium content and brand management platform for effective global export coordination.",
    stats: [
      { label: "Product Items", value: "08", unit: "Items" },
      { label: "Client Inquiries", value: "12", unit: "Messages" },
      { label: "System Uptime", value: "99.9", unit: "%" },
      { label: "Localization", value: "03", unit: "Locales" },
    ],
    managementTitle: "Management",
    managementSub: "Select a department to manage and sync your corporate assets in real-time.",
    modules: [
      { title: "Landing & Story", desc: "Manage homepage visuals and welcoming content", path: "/superadmin/home", tag: "Main Page" },
      { title: "Product Catalog", desc: "Manage product details, seasons, and specifications", path: "/superadmin/products", tag: "Catalog" },
      { title: "Logistics Hub", desc: "Control export routes and destination market maps", path: "/superadmin/logistics", tag: "Logistics" },
      { title: "Corporate About", desc: "Manage corporate history, mission, and team members", path: "/superadmin/about", tag: "Company" },
    ],
    recentTitle: "System Activities",
    viewAll: "View All",
    supportTitle: "Enterprise Support",
    supportDesc: "Digital asset management system engineered for high-performance export businesses.",
    supportBtn: "Technical Documentation",
    activityNames: {
      inquiry: "Product Inquiry: Durian",
      update: "Route Sync: Beijing Node",
      status: "Stock Status: Mango"
    },
    timeLabels: {
      now: "Just now",
      hour: "1h ago",
      hours: "3h ago"
    }
  },
  zh: {
    welcome: "欢迎进入高级管理中心",
    company: "亚洲海外贸易",
    tagline: "面向全球出口协调的高级内容与品牌管理平台，助力业务高效运作。",
    stats: [
      { label: "产品项目", value: "08", unit: "项" },
      { label: "客户咨询", value: "12", unit: "条消息" },
      { label: "系统稳定性", value: "99.9", unit: "%" },
      { label: "支持语言", value: "03", unit: "种" },
    ],
    managementTitle: "行政管理",
    managementSub: "选择管理部门以实时同步您的企业资产和网站内容。",
    modules: [
      { title: "首页与故事", desc: "管理首页视觉效果与欢迎词内容", path: "/superadmin/home", tag: "首页管理" },
      { title: "产品目录", desc: "管理产品详情、产季与规格参数", path: "/superadmin/products", tag: "产品中心" },
      { title: "物流中心", desc: "控制出口路线规划与目的地市场地图", path: "/superadmin/logistics", tag: "物流网络" },
      { title: "关于我们", desc: "管理企业发展历程、使命与团队成员", path: "/superadmin/about", tag: "公司简介" },
    ],
    recentTitle: "系统运行动态",
    viewAll: "查看全部",
    supportTitle: "企业级支持",
    supportDesc: "专为高效出口业务设计的数字资产管理系统。",
    supportBtn: "技术文档手册",
    activityNames: {
      inquiry: "产品咨询：榴莲",
      update: "航线同步：北京节点",
      status: "库存状态：芒果"
    },
    timeLabels: {
      now: "刚刚",
      hour: "1 小时前",
      hours: "3 小时前"
    }
  }
};

type DashboardLocale = "th" | "en" | "zh";

export default function SuperAdminDashboard() {
  const [lang, setLang] = useState<DashboardLocale>("th");

  useEffect(() => {
    const initialLangTimer = window.setTimeout(() => {
      const savedLang = localStorage.getItem("admin_lang") as DashboardLocale | null;
      if (savedLang) setLang(savedLang);
    }, 0);

    const syncLang = () => {
      const current = localStorage.getItem("admin_lang") as DashboardLocale | null;
      if (current) setLang(current);
    };

    window.addEventListener("admin_lang_changed", syncLang);
    return () => {
      window.clearTimeout(initialLangTimer);
      window.removeEventListener("admin_lang_changed", syncLang);
    };
  }, []);

  const t = dashboardTranslations[lang] || dashboardTranslations.th;
  
  const activityData = [
    { name: "Zhang Wei", info: t.activityNames.inquiry, time: t.timeLabels.now, path: "/superadmin/contact" },
    { name: "System", info: t.activityNames.update, time: t.timeLabels.hour, path: "/superadmin/logistics" },
    { name: "Admin", info: t.activityNames.status, time: t.timeLabels.hours, path: "/superadmin/products" },
  ];

  return (
    <div className="space-y-16 animate-in fade-in duration-1000 font-kanit text-[16px] pb-24">
      
      {/* 1. HERO HUB */}
      <section className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,37,72,0.05)]">
        <div className="p-12 md:p-20 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-16 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-2/5 h-full bg-[#F8FAFC] -skew-x-12 translate-x-1/4"></div>
           
           <div className="relative z-10 flex-1 space-y-8">
              <div className="space-y-3">
                 <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#002D52] tracking-tight leading-none uppercase">
                   {t.company}
                 </h1>
              </div>
              <p className="text-slate-500 font-medium text-lg md:text-xl max-w-3xl leading-relaxed">
                {t.tagline}
              </p>
           </div>
        </div>
      </section>

      {/* 2. ANALYTICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full text-[16px]">
        {t.stats.map((stat, i) => (
          <div key={i} className="group rounded-lg border border-slate-200 bg-white p-12 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-[#D4AF37]/30 hover:shadow-[0_15px_40px_rgba(0,0,0,0.04)]">
             <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-6">{stat.label}</p>
             <div className="flex items-baseline gap-3">
                <h4 className="text-5xl font-bold text-[#002D52] tracking-tighter">{stat.value}</h4>
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-widest">{stat.unit}</span>
             </div>
          </div>
        ))}
      </div>

      {/* 3. MANAGEMENT SUITE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 w-full text-[16px]">
        <div className="lg:col-span-8 space-y-10 text-[16px]">
          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-500 hover:shadow-[0_15px_45px_rgba(0,0,0,0.03)]">
            <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
               <div>
                  <h3 className="text-lg font-bold uppercase tracking-[0.2em] text-[#002D52]">{t.managementTitle}</h3>
                  <p className="text-xs text-slate-400 mt-1 font-medium">{t.managementSub}</p>
               </div>
            </div>
            
            <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              {t.modules.map((item, i) => (
                <Link key={i} href={item.path} className="group flex flex-col rounded-lg border border-slate-200 bg-white p-10 shadow-sm transition-all duration-300 ease-in-out hover:border-[#D4AF37]/40 hover:bg-[#F8FAFC]/50 hover:shadow-lg">
                  <div className="flex items-center justify-between mb-8">
                     <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-[0.25em]">{item.tag}</span>
                     <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:translate-x-0 translate-x-2 transition-all duration-300">
                        <ArrowRight className="w-4 h-4 text-[#002D52]" />
                     </div>
                  </div>
                  <h4 className="text-[17px] font-bold text-[#002D52] tracking-wide mb-3 uppercase">{item.title}</h4>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-4 space-y-12 text-[16px]">
          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-500">
            <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
              <h3 className="text-lg font-bold uppercase tracking-[0.15em] text-[#002D52]">{t.recentTitle}</h3>
              <Link href="/superadmin/contact" className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest hover:underline transition-all">
                {t.viewAll}
              </Link>
            </div>
            
            <div className="p-10 space-y-10">
              {activityData.map((item, i) => (
                <Link key={i} href={item.path} className="flex gap-5 group cursor-pointer">
                  <div className="w-2 h-2 rounded-full mt-2 shrink-0 bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.4)]"></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center w-full gap-4">
                      <p className="text-sm font-bold text-[#002D52] uppercase tracking-wider truncate">{item.name}</p>
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest whitespace-nowrap">{item.time}</span>
                    </div>
                    <p className="text-[13px] text-slate-400 font-medium mt-1.5 truncate">{item.info}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="group relative overflow-hidden rounded-lg border border-slate-200 bg-[#002D52] p-12 text-white shadow-sm shadow-[#002D52]/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
            <div className="relative z-10 space-y-8">
              <div className="w-12 h-[2px] bg-[#D4AF37]"></div>
              <div className="space-y-3">
                <h4 className="text-[17px] font-bold uppercase tracking-[0.2em]">{t.supportTitle}</h4>
                <p className="text-sm text-white/50 leading-relaxed font-medium">{t.supportDesc}</p>
              </div>
              <button className="w-full py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[11px] font-bold uppercase tracking-[0.3em] transition-all duration-300">
                {t.supportBtn}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
