"use client";

import { useEffect, useState } from "react";
import { AdminPortal } from "@/components/admin-portal";
import { CmsAssetUploadButton } from "@/components/cms-asset-upload-button";
import { CmsLanguageTabs } from "@/components/cms-language-tabs";
import { CmsSaveToast, type CmsSaveStatus } from "@/components/cms-save-toast";
import { supabase } from "@/lib/supabase";
import { savePageContent } from "@/lib/actions";

type Locale = "th" | "en" | "zh";

interface HomeLanguageContent {
  heroTitle: string[];
  heroBody: string;
  primaryCta: string;
  secondaryCta: string;
  categoriesTitle: string;
  overviewTitle: string[];
  overviewBody: string;
  overviewDetails: Array<{
    id: string;
    title: string;
    description: string;
    points: string[];
    image: string;
  }>;
}

interface HomeContent {
  th: HomeLanguageContent;
  en: HomeLanguageContent;
  zh: HomeLanguageContent;
  images: {
    hero: string;
    overview: string;
  };
}

const defaultContent: HomeContent = {
  th: {
    heroTitle: ["ส่งตรงผลไม้สด", "คุณภาพพรีเมียม"],
    heroBody:
      "เอเชียน โอเวอร์ซี เทรดดิ้ง เชื่อมโยงผลไม้คุณภาพจากไทยและภูมิภาคใกล้เคียงสู่ตลาดจีนอย่างเป็นระบบ พร้อมมาตรฐานการคัดเลือก ขนส่ง และกระจายสินค้าที่เชื่อถือได้",
    primaryCta: "ดูสินค้า",
    secondaryCta: "เกี่ยวกับเรา",
    categoriesTitle: "หมวดหมู่สินค้า",
    overviewTitle: ["เริ่มต้นจากความเข้าใจในคุณภาพ", "ผลไม้เขตร้อน"],
    overviewBody:
      "เราก่อตั้งขึ้นเพื่อเป็นสะพานเชื่อมโยงผลไม้เขตร้อนคุณภาพจากแหล่งผลิตสู่คู่ค้าในประเทศจีน โดยให้ความสำคัญกับคุณภาพ ความสด และความพร้อมทางการตลาดในทุกขั้นตอน",
    overviewDetails: [
      {
        id: "sourcing",
        title: "คัดสรรจากแหล่งปลูกคุณภาพ",
        description: "รายละเอียดเชิงลึกของการคัดเลือกแหล่งปลูก",
        points: ["มาตรฐานแหล่งปลูก", "ตรวจคุณภาพก่อนเก็บเกี่ยว", "ทำงานร่วมกับเกษตรกร", "คัดกรองก่อนส่งออก"],
        image: "/images/home-story-origin.jpg",
      },
      {
        id: "logistics",
        title: "ควบคุมความสดตลอดเส้นทาง",
        description: "รายละเอียดเชิงลึกของการควบคุมความสด",
        points: ["ควบคุมอุณหภูมิ", "ติดตามการขนส่ง", "ลดเวลาขนถ่าย", "วางแผนเส้นทาง"],
        image: "/images/team-logistics-port.jpg",
      },
      {
        id: "market",
        title: "รองรับตลาดปลายทางในจีน",
        description: "รายละเอียดเชิงลึกของการเชื่อมตลาดปลายทาง",
        points: ["เครือข่ายตลาดค้าส่ง", "ทีมประสานงานปลายทาง", "ติดตามแนวโน้มตลาด", "วางแผนพอร์ตสินค้า"],
        image: "/images/hero-home.jpg",
      },
    ],
  },
  en: {
    heroTitle: ["Premium Fresh Fruit", "Delivered Direct"],
    heroBody:
      "Asian Overseas Trading connects quality fruit from Thailand and nearby regions to China through disciplined sourcing, quality control, and export-focused transportation.",
    primaryCta: "View Products",
    secondaryCta: "About Us",
    categoriesTitle: "Product Categories",
    overviewTitle: ["Built on a clear understanding", "of tropical fruit quality"],
    overviewBody:
      "We were founded to connect durian, coconut, mango, mangosteen, jackfruit, and pineapple with the Chinese market by managing the crucial points of export operations from orchard selection and temperature control to delivery coordination.",
    overviewDetails: [
      {
        id: "sourcing",
        title: "Strong Sourcing",
        description: "Direct coordination with premium orchards.",
        points: ["Orchard certification", "Pre-harvest quality audit", "Direct farmer relations", "Export-grade screening"],
        image: "/images/home-story-origin.jpg",
      },
      {
        id: "logistics",
        title: "Freshness Protected",
        description: "Advanced logistics for perishable goods.",
        points: ["Temperature monitoring", "Real-time tracking", "Reduced handling time", "Optimized routing"],
        image: "/images/team-logistics-port.jpg",
      },
      {
        id: "market",
        title: "Market Coordination",
        description: "Deep roots in China's wholesale markets.",
        points: ["Wholesale network", "On-ground coordination", "Market trend analysis", "Portfolio planning"],
        image: "/images/hero-home.jpg",
      },
    ],
  },
  zh: {
    heroTitle: ["直送高品质鲜果", "稳定进入中国市场"],
    heroBody:
      "亚洲海外贸易通过严谨的甄选、品控与出口运输体系，把来自泰国及周边地区的优质水果稳定送往中国市场。",
    primaryCta: "查看产品",
    secondaryCta: "关于我们",
    categoriesTitle: "产品分类",
    overviewTitle: ["始于对热带水果品质", "的深入理解"],
    overviewBody:
      "我们成立的初衷，是将榴莲、椰子、芒果、山竹、菠萝蜜与菠萝稳定带入中国市场，并管理จาก果园选择、温控安排到交付协调的每一个关键节点。",
    overviewDetails: [
      {
        id: "sourcing",
        title: "优质产地甄选",
        description: "直接与优质果园协调。",
        points: ["果园认证", "采收前品质审核", "农民直接联系", "出口级筛选"],
        image: "/images/home-story-origin.jpg",
      },
      {
        id: "logistics",
        title: "运输新鲜保障",
        description: "生鲜产品的高级物流。",
        points: ["温度监控", "实时跟踪", "减少装卸时间", "优化路线"],
        image: "/images/team-logistics-port.jpg",
      },
      {
        id: "market",
        title: "中国市场端协调",
        description: "深耕中国批发市场。",
        points: ["批发 network", "地面协调团队", "市场趋势分析", "投资组合规划"],
        image: "/images/hero-home.jpg",
      },
    ],
  },
  images: {
    hero: "/images/home-hero-durian-v2.jpg",
    overview: "/images/home-story-origin.jpg",
  },
};

export default function HomeManagement() {
  const [activeLang, setActiveLang] = useState<Locale>("th");
  const [content, setContent] = useState<HomeContent>(defaultContent);
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<CmsSaveStatus>("idle");
  const [adminLang, setAdminLang] = useState<string>("th");

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [activeDetailIndex, setActiveDetailIndex] = useState<number>(0);

  useEffect(() => {
    const getLang = () => {
      if (typeof window !== "undefined") {
        return localStorage.getItem("admin_lang") || "th";
      }
      return "th";
    };
    setAdminLang(getLang());
    const handleLangChange = () => setAdminLang(getLang());
    window.addEventListener("admin_lang_changed", handleLangChange);
    return () => window.removeEventListener("admin_lang_changed", handleLangChange);
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await supabase
          .from("page_content")
          .select("content")
          .eq("page_name", "home")
          .single();

        if (data?.content) {
          setContent({
            ...defaultContent,
            ...data.content,
            th: { ...defaultContent.th, ...data.content.th },
            en: { ...defaultContent.en, ...data.content.en },
            zh: { ...defaultContent.zh, ...data.content.zh },
            images: { ...defaultContent.images, ...(data.content.images || {}) },
          });
        }
      } catch (error) {
        console.error("Error fetching home content:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const updateLang = <K extends keyof HomeLanguageContent>(key: K, value: HomeLanguageContent[K]) => {
    setContent((prev) => ({
      ...prev,
      [activeLang]: { ...prev[activeLang], [key]: value },
    }));
  };

  const updateHeroTitle = (index: number, value: string) => {
    const next = [...content[activeLang].heroTitle];
    next[index] = value;
    updateLang("heroTitle", next);
  };

  const updateOverviewTitle = (index: number, value: string) => {
    const next = [...content[activeLang].overviewTitle];
    next[index] = value;
    updateLang("overviewTitle", next);
  };

  const handleEditDetail = (index: number) => {
    setActiveDetailIndex(index);
    setIsDetailModalOpen(true);
  };

  const updateDetail = <K extends keyof HomeLanguageContent["overviewDetails"][number]>(
    index: number,
    key: K,
    value: HomeLanguageContent["overviewDetails"][number][K],
  ) => {
    const next = [...content[activeLang].overviewDetails];
    next[index] = { ...next[index], [key]: value };
    updateLang("overviewDetails", next);
  };

  const updatePoint = (detailIndex: number, pointIndex: number, value: string) => {
    const nextDetails = [...content[activeLang].overviewDetails];
    const nextPoints = [...nextDetails[detailIndex].points];
    nextPoints[pointIndex] = value;
    nextDetails[detailIndex] = { ...nextDetails[detailIndex], points: nextPoints };
    updateLang("overviewDetails", nextDetails);
  };

  const updateImage = (key: keyof HomeContent["images"], value: string) => {
    setContent((prev) => ({
      ...prev,
      images: { ...prev.images, [key]: value },
    }));
  };

  const handleSave = async () => {
    setSaveStatus("saving");
    const result = await savePageContent("home", content);
    setSaveStatus(result.success ? "success" : "error");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] font-kanit">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#002548]/20 border-t-[#002548] rounded-full animate-spin" />
          <p className="text-slate-400 font-medium animate-pulse">Loading content...</p>
        </div>
      </div>
    );
  }

  const langContent = content[activeLang];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 font-kanit text-[16px]">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-800 tracking-tight text-[32px]">
            จัดการ <span className="text-[#002548]">หน้าแรก</span>
          </h2>
          <p className="text-slate-400 font-medium mt-3 text-lg">
            ควบคุมเนื้อหา Hero, ผลไม้เด่น และเสาหลักคุณภาพ
          </p>
        </div>
      </section>

      <button
        onClick={handleSave}
        className="fixed bottom-4 right-4 md:bottom-6 md:right-6 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center shadow-2xl z-50 transition-all hover:-translate-y-2 active:scale-90 bg-[#002548] text-white hover:bg-slate-800"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
      </button>

      <CmsSaveToast
        status={saveStatus}
        onClear={() => setSaveStatus("idle")}
        messages={{
          saving: { th: "กำลังบันทึก...", en: "Saving...", zh: "正在保存..." }[adminLang as "th" | "en" | "zh"] || "Saving...",
          success: { th: "บันทึกเรียบร้อย", en: "Saved successfully.", zh: "保存成功。" }[adminLang as "th" | "en" | "zh"] || "Saved.",
          error: { th: "เกิดข้อผิดพลาด", en: "Error saving content.", zh: "保存失败。" }[adminLang as "th" | "en" | "zh"] || "Error.",
        }}
      />

      <CmsLanguageTabs activeLang={activeLang} onChange={setActiveLang} />

      <div className="space-y-10">
        <section className="bg-white border border-slate-100 rounded-[2rem] md:rounded-[3rem] shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-50 bg-slate-50/30">
            <h3 className="text-xl font-bold text-slate-800">1. Hero</h3>
          </div>
          <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold" value={langContent.heroTitle[0]} onChange={(e) => updateHeroTitle(0, e.target.value)} placeholder="Line 1" />
                <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold" value={langContent.heroTitle[1]} onChange={(e) => updateHeroTitle(1, e.target.value)} placeholder="Line 2" />
              </div>
              <textarea className="w-full px-5 py-4 bg-slate-50 rounded-2xl min-h-[140px]" value={langContent.heroBody} onChange={(e) => updateLang("heroBody", e.target.value)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl" value={langContent.primaryCta} onChange={(e) => updateLang("primaryCta", e.target.value)} />
                <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl" value={langContent.secondaryCta} onChange={(e) => updateLang("secondaryCta", e.target.value)} />
              </div>
            </div>
            <CmsAssetUploadButton src={content.images.hero} onUploaded={(url) => updateImage("hero", url)} pathPrefix="home" />
          </div>
        </section>

        <section className="bg-white border border-slate-100 rounded-[2rem] md:rounded-[3rem] shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-50 bg-slate-50/30">
            <h3 className="text-xl font-bold text-slate-800">2. Categories</h3>
          </div>
          <div className="p-6 md:p-8">
            <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-xl font-bold" value={langContent.categoriesTitle} onChange={(e) => updateLang("categoriesTitle", e.target.value)} />
          </div>
        </section>

        <section className="bg-white border border-slate-100 rounded-[2rem] md:rounded-[3rem] shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-50 bg-slate-50/30">
            <h3 className="text-xl font-bold text-slate-800">3. เสาหลักแห่งคุณภาพ (Pillars of Excellence)</h3>
          </div>
          <div className="p-6 md:p-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold" value={langContent.overviewTitle[0]} onChange={(e) => updateOverviewTitle(0, e.target.value)} />
                  <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold" value={langContent.overviewTitle[1]} onChange={(e) => updateOverviewTitle(1, e.target.value)} />
                </div>
                <textarea className="w-full px-5 py-4 bg-slate-50 rounded-2xl min-h-[160px]" value={langContent.overviewBody} onChange={(e) => updateLang("overviewBody", e.target.value)} />
              </div>
              <div className="space-y-2">
                <CmsAssetUploadButton src={content.images.overview} onUploaded={(url) => updateImage("overview", url)} pathPrefix="home" aspectClassName="aspect-square" />
                <p className="text-center text-[11px] font-semibold text-[#002548]/70">ขนาดแนะนำ: 1200 x 1200 px</p>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-50">
              <label className="mb-6 block px-2 text-[10px] font-bold uppercase tracking-widest text-[#002548]">การจัดการกล่องเนื้อหาหลัก (Interactive Pillars)</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {langContent.overviewDetails.map((detail, idx) => (
                  <div key={detail.id} onClick={() => handleEditDetail(idx)} className="group cursor-pointer relative overflow-hidden rounded-3xl bg-slate-50 border border-slate-100 p-6 transition-all hover:bg-white hover:shadow-xl hover:-translate-y-1">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center font-black text-[#002548]">{idx + 1}</div>
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center group-hover:bg-[#002548] group-hover:text-white"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></div>
                    </div>
                    <h5 className="font-bold text-slate-800">{detail.title}</h5>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">{detail.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <AdminPortal>
            <div className={`fixed inset-0 z-[99999] flex items-center justify-center p-4 transition-all duration-500 ${isDetailModalOpen ? "visible opacity-100" : "invisible opacity-0"}`}>
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsDetailModalOpen(false)} />
              <div className={`relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl transition-all duration-700 ${isDetailModalOpen ? "translate-y-0 scale-100" : "translate-y-12 scale-95"}`}>
                <div className="p-8 md:p-10 border-b border-slate-50 flex items-center justify-between">
                  <h4 className="text-2xl font-bold text-slate-800">แก้ไขข้อมูลเสาหลัก</h4>
                  <button onClick={() => setIsDetailModalOpen(false)} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
                </div>
                <div className="p-8 md:p-10 max-h-[65vh] overflow-y-auto space-y-8 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <input className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold" value={langContent.overviewDetails[activeDetailIndex]?.title} onChange={(e) => updateDetail(activeDetailIndex, "title", e.target.value)} placeholder="หัวข้อกล่อง" />
                      <textarea className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm min-h-[100px]" value={langContent.overviewDetails[activeDetailIndex]?.description} onChange={(e) => updateDetail(activeDetailIndex, "description", e.target.value)} placeholder="คำอธิบายสั้น" />
                    </div>
                    <CmsAssetUploadButton src={langContent.overviewDetails[activeDetailIndex]?.image} onUploaded={(url) => updateDetail(activeDetailIndex, "image", url)} pathPrefix="home" />
                  </div>
                  <div className="pt-6 border-t border-slate-50">
                    <label className="mb-4 block px-2 text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">รายละเอียดรายข้อ</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {langContent.overviewDetails[activeDetailIndex]?.points.map((pt, pIdx) => (
                        <input key={pIdx} className="w-full px-5 py-3 bg-slate-50 rounded-xl text-sm" value={pt} onChange={(e) => updatePoint(activeDetailIndex, pIdx, e.target.value)} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-8 border-t border-slate-50 flex justify-end">
                  <button onClick={() => setIsDetailModalOpen(false)} className="px-12 py-4 bg-[#002548] text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em]">Apply Changes</button>
                </div>
              </div>
            </div>
          </AdminPortal>
        </section>
      </div>
    </div>
  );
}
