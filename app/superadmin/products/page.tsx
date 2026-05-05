"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { CmsAssetUploadButton } from "@/components/cms-asset-upload-button";
import { CmsHeroMediaUpload, type HeroMediaType } from "@/components/cms-hero-media-upload";
import { CmsLanguageTabs } from "@/components/cms-language-tabs";
import { CmsSaveButton } from "@/components/cms-save-button";
import { CmsSaveToast, type CmsSaveStatus } from "@/components/cms-save-toast";
import { GripVertical, Plus, ShoppingBasket, Trash2, X } from "lucide-react";
import {
  createBrand,
  reorderBrands,
  reorderProducts,
  savePageContent,
  saveProduct,
  updateBrand,
} from "@/lib/actions";

// --- Types ---

type Locale = "th" | "en" | "zh";
const locales: Locale[] = ["th", "en", "zh"];

interface ProductTranslation {
  name: string;
  description: string;
  highlights: string[];
  price_range?: string;
  seo_title?: string;
  origin?: string;
  export_use?: string;
  quality_points?: string[];
  faq?: Array<{ question: string; answer: string }>;
}

interface Product {
  id: string;
  image_url: string;
  status: "Active" | "Draft" | "Out of Stock";
  is_in_season: boolean;
  sort_order: number;
  th: ProductTranslation;
  en: ProductTranslation;
  zh: ProductTranslation;
  key: string;
}

type ProductRow = Omit<Product, "th" | "en" | "zh" | "key"> & {
  product_translations: Array<{
    locale: Locale;
    name: string;
    description: string;
    highlights: string[];
    price_range?: string;
    seo_title?: string;
    origin?: string;
    export_use?: string;
    quality_points?: string[];
    faq?: Array<{ question: string; answer: string }>;
  }>;
  key?: string;
};

type ShowcaseItem = {
  id?: string;
  title: string;
  body: string;
  imageBg: string;
  image?: string;
};

type BrandLocaleContent = {
  title: string;
  body: string;
};

type BrandCmsItem = {
  id: string;
  image_url: string;
  image_bg: string;
  sort_order: number;
  is_active: boolean;
  translations: Record<Locale, BrandLocaleContent>;
};

type BrandRow = {
  id: string;
  image_url: string;
  image_bg: string;
  sort_order: number;
  is_active: boolean;
  brand_translations: Array<{
    locale: Locale;
    title: string;
    body: string;
  }>;
};

type ProductsPageLanguageContent = {
  heroTitle: string[];
  heroBody: string;
  primaryCta: string;
  secondaryCta: string;
  categoriesTitle: string;
  flagshipTitle: string;
  flagshipBody: string;
  flagshipPoints: string[];
  showcaseTitle: string;
  showcaseBody: string;
  showcaseItems: ShowcaseItem[];
};

type ProductsPageContent = Record<Locale, ProductsPageLanguageContent> & {
  images: {
    hero: string;
    heroVideo: string;
    heroMediaType: HeroMediaType;
    flagship: string;
    showcaseOne: string;
    showcaseTwo: string;
  };
  marqueeGap?: number;
  marqueeSpeed?: number;
};

// --- Translations ---

const uiTranslations = {
  th: {
    title: "จัดการสินค้าและหน้า Products",
    desc: "ควบคุมเนื้อหา Hero และรายละเอียดสินค้าแต่ละชนิดอย่างครบถ้วน",
    section1: "1. ส่วนภาพลักษณ์หลัก (Hero Section)",
    section2: "2. สินค้าหลักและหมวดหมู่ (Flagship)",
    section3: "3. แบรนด์สินค้า (Brands Showcase)",
    section4: "4. แดชบอร์ดสต็อกสินค้า (Inventory)",
    labelLine1: "หัวข้อบรรทัดที่ 1",
    labelLine2: "หัวข้อบรรทัดที่ 2",
    labelBody: "คำบรรยาย",
    labelCategories: "ชื่อหมวดหมู่สินค้า",
    labelFlagshipHeadline: "หัวข้อสินค้าหลัก",
    labelFlagshipDesc: "รายละเอียดสินค้าหลัก",
    labelFeatures: "จุดเด่นสินค้า",
    labelBrandsTitle: "หัวข้อส่วนแบรนด์",
    labelBrandsDesc: "รายละเอียดส่วนแบรนด์",
    labelDragDrop: "ลากเพื่อจัดลำดับ",
    labelAddBrand: "เพิ่มแบรนด์",
    labelCreateBrand: "สร้างแบรนด์",
    labelCancel: "ยกเลิก",
    labelDeleteBrand: "ลบแบรนด์",
    labelBrandName: "ชื่อแบรนด์",
    labelBrandDesc: "สโลแกน / รายละเอียด",
    labelBrandImage: "โลโก้แบรนด์ (PNG/SVG)",
    labelInventory: "รายการสินค้าทั้งหมด",
    btnEdit: "แก้ไข",
    btnSync: "อัปเดตข้อมูล",
    saving: "กำลังบันทึก...",
    saved: "บันทึกเรียบร้อย",
    error: "เกิดข้อผิดพลาด",
    recommendHero: "แนะนำ: วิดีโอ 16:9 (1920x1080) หรือภาพความละเอียดสูง",
    recommendFlagship: "แนะนำ: ภาพสินค้าคุณภาพสูงพื้นหลังคลีน (1200x800)",
    recommendBrand: "แนะนำ: โลโก้โปร่งแสง (1200x800)",
    marqueeGap: "ระยะห่างระหว่างแบรนด์ (Gap)",
    marqueeSpeed: "ความเร็วการเลื่อน (Speed)",
  },
  en: {
    title: "Product & Page Management",
    desc: "Control hero content and detailed product information.",
    section1: "1. Hero Section",
    section2: "2. Flagship & Categories",
    section3: "3. Brand Showcase",
    section4: "4. Product Inventory",
    labelLine1: "Title Line 1",
    labelLine2: "Title Line 2",
    labelBody: "Description",
    labelCategories: "Category Section Title",
    labelFlagshipHeadline: "Flagship Headline",
    labelFlagshipDesc: "Flagship Description",
    labelFeatures: "Key Features",
    labelBrandsTitle: "Brands Title",
    labelBrandsDesc: "Brands Description",
    labelDragDrop: "Drag to reorder",
    labelAddBrand: "Add Brand",
    labelCreateBrand: "Create Brand",
    labelCancel: "Cancel",
    labelDeleteBrand: "Delete Brand",
    labelBrandName: "Brand Name",
    labelBrandDesc: "Slogan / Description",
    labelBrandImage: "Brand Logo (PNG/SVG)",
    labelInventory: "All Products",
    btnEdit: "Edit",
    btnSync: "Sync Changes",
    saving: "Saving...",
    saved: "Saved Successfully",
    error: "Save Error",
    recommendHero: "Recommended: 16:9 Video or High-res Image",
    recommendFlagship: "Recommended: Clean background product photo (1200x800)",
    recommendBrand: "Recommended: Transparent logo (500x500)",
    marqueeGap: "Marquee Gap",
    marqueeSpeed: "Marquee Speed",
  },
  zh: {
    title: "产品与页面管理",
    desc: "管理 Hero 内容和详细的产品信息。",
    section1: "1. 主视觉部分",
    section2: "2. 旗舰产品与分类",
    section3: "3. 品牌展示",
    section4: "4. 产品库存",
    labelLine1: "标题第 1 行",
    labelLine2: "标题第 2 行",
    labelBody: "描述",
    labelCategories: "分类部分标题",
    labelFlagshipHeadline: "旗舰标题",
    labelFlagshipDesc: "旗舰描述",
    labelFeatures: "主要特点",
    labelBrandsTitle: "品牌标题",
    labelBrandsDesc: "品牌描述",
    labelDragDrop: "拖动排序",
    labelAddBrand: "添加品牌",
    labelCreateBrand: "创建品牌",
    labelCancel: "取消",
    labelDeleteBrand: "删除品牌",
    labelBrandName: "品牌名称",
    labelBrandDesc: "标语 / 描述",
    labelBrandImage: "品牌徽标 (PNG/SVG)",
    labelInventory: "所有产品",
    btnEdit: "编辑",
    btnSync: "同步更改",
    saving: "保存中...",
    saved: "保存成功",
    error: "保存错误",
    recommendHero: "建议：16:9 视频或高清图像",
    recommendFlagship: "建议：干净背景的产品照片 (1200x800)",
    recommendBrand: "建议：透明徽标 (500x500)",
    marqueeGap: "滚动间距",
    marqueeSpeed: "滚动速度",
  },
};

// --- Defaults ---

const defaultPageContent: ProductsPageContent = {
  th: {
    heroTitle: ["คุณภาพระดับพรีเมียม", "เพื่อตลาดโลก"],
    heroBody: "เราคัดสรรผลไม้ที่ดีที่สุดจากสวนที่ได้มาตรฐาน เพื่อส่งมอบความสดใหม่และรสชาติที่เป็นเลิศให้กับลูกค้าทั่วโลก",
    primaryCta: "ขอคำปรึกษา",
    secondaryCta: "ดูหมวดหมู่สินค้า",
    categoriesTitle: "หมวดหมู่ผลไม้ส่งออกหลัก",
    flagshipTitle: "ทุเรียนหมอนทอง เกรดพรีเมียม",
    flagshipBody: "ราชาแห่งผลไม้ไทยที่ได้รับความนิยมสูงสุดในตลาดต่างประเทศ ด้วยเนื้อสัมผัสที่เนียนนุ่มและรสชาติที่หวานมันเป็นเอกลักษณ์",
    flagshipPoints: ["คัดเฉพาะเกรดส่งออก (Export Grade)", "ตรวจสอบคุณภาพทุกลูก", "แพ็กกิ้งตามมาตรฐานสากล"],
    showcaseTitle: "แบรนด์ของเรา",
    showcaseBody: "ความภูมิใจในการส่งออกผลไม้ไทยภายใต้มาตรฐานแบรนด์ระดับสากล",
    showcaseItems: [],
  },
  en: {
    heroTitle: ["Premium Quality", "for Global Markets"],
    heroBody: "We select the best fruits from certified orchards to deliver freshness and excellent taste to customers worldwide.",
    primaryCta: "Get Consultation",
    secondaryCta: "View Categories",
    categoriesTitle: "Main Export Fruit Categories",
    flagshipTitle: "Premium Monthong Durian",
    flagshipBody: "The King of Thai fruits, most popular in international markets, with its unique creamy texture and rich flavor.",
    flagshipPoints: ["Export Grade Selection", "Every piece quality checked", "International standard packing"],
    showcaseTitle: "Our Brands",
    showcaseBody: "The pride of exporting Thai fruits under international brand standards.",
    showcaseItems: [],
  },
  zh: {
    heroTitle: ["优质品质", "服务全球市场"],
    heroBody: "我们从认证果园中挑选最优质的水果，为全球客户提供新鲜和卓越的口感。",
    primaryCta: "获取咨询",
    secondaryCta: "查看分类",
    categoriesTitle: "主要出口水果分类",
    flagshipTitle: "优质金枕头榴莲",
    flagshipBody: "泰国水果之王，在国际市场上最受欢迎，具有独特的奶油质地和浓郁的风味。",
    flagshipPoints: ["出口级精选", "每一件都经过质量检查", "国际标准包装"],
    showcaseTitle: "我们的品牌",
    showcaseBody: "在国际品牌标准下出口泰国水果的骄傲。",
    showcaseItems: [],
  },
  images: {
    hero: "/images/products-hero-bright.jpg",
    heroVideo: "",
    heroMediaType: "image",
    flagship: "/images/products-flagship-durian.jpg",
    showcaseOne: "/images/products-program-one.jpg",
    showcaseTwo: "/images/products-program-two.jpg",
  },
  marqueeGap: 32,
  marqueeSpeed: 40,
};

const defaultBrandImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%23CBD5E1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='3' rx='2' ry='2'%3E%3C/rect%3E%3Ccircle cx='9' cy='9' r='2'%3E%3C/circle%3E%3Cpath d='m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'%3E%3C/path%3E%3C/svg%3E";

type ShowcaseDraft = Record<Locale, ShowcaseItem>;

function createShowcaseDraft(id: string): ShowcaseDraft {
  const item = { id, title: "", body: "", image: "", imageBg: "" };
  return { th: { ...item }, en: { ...item }, zh: { ...item } };
}

// --- Helpers ---

function brandRowsToCmsItems(rows: BrandRow[]): BrandCmsItem[] {
  return rows.map((row) => {
    const translations: Record<Locale, BrandLocaleContent> = {
      th: { title: "", body: "" },
      en: { title: "", body: "" },
      zh: { title: "", body: "" },
    };
    row.brand_translations.forEach((t) => {
      translations[t.locale] = { title: t.title, body: t.body };
    });
    return {
      id: row.id,
      image_url: row.image_url,
      image_bg: row.image_bg,
      sort_order: row.sort_order,
      is_active: row.is_active,
      translations,
    };
  });
}

function productRowsToCmsItems(rows: ProductRow[]): Product[] {
  return rows.map((row) => {
    const translations: Record<Locale, ProductTranslation> = {
      th: { name: "", description: "", highlights: [] },
      en: { name: "", description: "", highlights: [] },
      zh: { name: "", description: "", highlights: [] },
    };
    row.product_translations.forEach((translation) => {
      translations[translation.locale] = {
        name: translation.name,
        description: translation.description,
        highlights: translation.highlights || [],
        price_range: translation.price_range || "",
        seo_title: translation.seo_title || "",
        origin: translation.origin || "",
        export_use: translation.export_use || "",
        quality_points: translation.quality_points || [],
        faq: translation.faq || [],
      };
    });
    return {
      id: row.id,
      image_url: row.image_url,
      status: row.status,
      is_in_season: row.is_in_season,
      sort_order: row.sort_order,
      key: row.key || row.id,
      ...translations,
    };
  });
}

// --- Main Component ---

export default function ProductManagement() {
  const [activeLang, setActiveLang] = useState<Locale>("th");
  const [isLoading, setIsLoading] = useState(true);
  const [pageContent, setPageContent] = useState<ProductsPageContent>(defaultPageContent);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<BrandCmsItem[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<CmsSaveStatus>("idle");
  const [productSaveStatus, setProductSaveStatus] = useState<CmsSaveStatus>("idle");
  const [autoSaveStatus, setAutoSaveStatus] = useState<CmsSaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [draggedIndex, setDragIndex] = useState<number | null>(null);
  const [draggedBrandIndex, setDraggedBrandIndex] = useState<number | null>(null);
  const [adminLang, setAdminLang] = useState<Locale>("th");
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [brandModalLang, setBrandModalLang] = useState<Locale>("th");
  const [brandDraft, setBrandDraft] = useState<ShowcaseDraft>(() =>
    createShowcaseDraft("brand-draft")
  );

  const fetchData = useCallback(async () => {
    try {
      setLoadError(null);
      // Fetch page content
      const { data: pData } = await supabase
        .from("page_content")
        .select("content")
        .eq("page_name", "products_page")
        .single();

      if (pData?.content) {
        setPageContent({
          ...defaultPageContent,
          ...pData.content,
          th: { ...defaultPageContent.th, ...pData.content.th },
          en: { ...defaultPageContent.en, ...pData.content.en },
          zh: { ...defaultPageContent.zh, ...pData.content.zh },
          images: { ...defaultPageContent.images, ...(pData.content.images || {}) },
        });
      }

      // Fetch products
      const { data: prodData, error: prodError } = await supabase
        .from("products")
        .select(
          "id,image_url,status,sort_order,is_in_season,created_at,updated_at,product_translations(locale,name,description,highlights,price_range,seo_title,origin,export_use,quality_points,faq)"
        )
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (prodError) throw prodError;
      if (prodData) setProducts(productRowsToCmsItems(prodData as ProductRow[]));

      // Fetch brands
      const { data: brandData, error: brandError } = await supabase
        .from("brands")
        .select("id,image_url,image_bg,sort_order,is_active,brand_translations(locale,title,body)")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (brandError) throw brandError;
      setBrands(brandRowsToCmsItems((brandData || []) as BrandRow[]));
    } catch (e) {
      console.error(e);
      setLoadError(e instanceof Error ? e.message : "Unable to load CMS data from Supabase");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const getLang = () =>
      typeof window !== "undefined"
        ? (localStorage.getItem("admin_lang") as Locale) || "th"
        : "th";
    setAdminLang(getLang());
    const handleLangChange = () => setAdminLang(getLang());
    window.addEventListener("admin_lang_changed", handleLangChange);
    fetchData();
    return () => window.removeEventListener("admin_lang_changed", handleLangChange);
  }, [fetchData]);

  const ui = uiTranslations[adminLang] || uiTranslations.th;

  // Handlers
  const updatePageField = <K extends keyof ProductsPageLanguageContent>(
    key: K,
    value: ProductsPageLanguageContent[K]
  ) => {
    setPageContent((prev) => ({
      ...prev,
      [activeLang]: { ...prev[activeLang], [key]: value },
    }));
  };

  const updateHeroTitle = (idx: number, val: string) => {
    const next = [...pageContent[activeLang].heroTitle];
    next[idx] = val;
    updatePageField("heroTitle", next);
  };

  const openBrandModal = (brand?: BrandCmsItem) => {
    if (brand) {
      setBrandDraft({
        th: {
          ...brand.translations.th,
          id: brand.id,
          image: brand.image_url,
          imageBg: brand.image_bg,
        },
        en: {
          ...brand.translations.en,
          id: brand.id,
          image: brand.image_url,
          imageBg: brand.image_bg,
        },
        zh: {
          ...brand.translations.zh,
          id: brand.id,
          image: brand.image_url,
          imageBg: brand.image_bg,
        },
      });
    } else {
      const id = `brand-new-${Date.now()}`;
      setBrandDraft(createShowcaseDraft(id));
    }
    setBrandModalLang(activeLang);
    setIsBrandModalOpen(true);
  };

  const updateBrandDraft = (locale: Locale, key: keyof ShowcaseItem, val: string) => {
    setBrandDraft((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], [key]: val },
    }));
  };

  const updateBrandDraftShared = (key: "image" | "imageBg", val: string) => {
    setBrandDraft((prev) => {
      const next = { ...prev };
      locales.forEach((locale) => {
        next[locale] = { ...next[locale], [key]: val };
      });
      return next;
    });
  };

  const handleSaveBrand = async () => {
    setAutoSaveStatus("saving");
    const isEditing = brandDraft.th.id && !brandDraft.th.id.startsWith("brand-new-");
    
    const brandData = {
      id: isEditing ? brandDraft.th.id! : undefined,
      image_url: brandDraft.th.image || defaultBrandImage,
      image_bg: brandDraft.th.imageBg,
      translations: {
        th: { title: brandDraft.th.title, body: brandDraft.th.body },
        en: { title: brandDraft.en.title, body: brandDraft.en.body },
        zh: { title: brandDraft.zh.title, body: brandDraft.zh.body },
      },
    };

    try {
      if (isEditing) {
        const res = await updateBrand({ ...brandData, id: brandData.id!, is_active: true });
        if (!res.success) throw new Error(res.error);
        setBrands(prev => prev.map(b => b.id === brandData.id ? { ...b, image_url: brandData.image_url, image_bg: brandData.image_bg, translations: brandData.translations } : b));
      } else {
        const res = await createBrand(brandData);
        if (!res.success || !res.id) throw new Error(res.error);
        setBrands(prev => [...prev, {
          id: res.id!,
          image_url: brandData.image_url,
          image_bg: brandData.image_bg,
          sort_order: prev.length,
          is_active: true,
          translations: brandData.translations
        }]);
      }
      setIsBrandModalOpen(false);
      setAutoSaveStatus("success");
    } catch (err) {
      console.error(err);
      setAutoSaveStatus("error");
    }
    setTimeout(() => setAutoSaveStatus("idle"), 1500);
  };

  const removeShowcaseItem = (idx: number) => {
    const brand = brands[idx];
    if (!brand || !confirm(ui.labelDeleteBrand + "?")) return;
    setAutoSaveStatus("saving");
    updateBrand({
      id: brand.id,
      image_url: brand.image_url,
      image_bg: brand.image_bg,
      is_active: false,
      translations: brand.translations,
    }).then((res) => {
      if (!res.success) {
        setAutoSaveStatus("error");
        return;
      }
      setBrands((prev) => prev.filter((_, itemIdx) => itemIdx !== idx));
      setAutoSaveStatus("success");
      setTimeout(() => setAutoSaveStatus("idle"), 1500);
    });
  };

  const handleSavePage = async () => {
    setSaveStatus("saving");
    setErrorMessage(null);
    try {
      const pageResult = await savePageContent("products_page", pageContent);
      if (!pageResult.success) {
        setSaveStatus("error");
        setErrorMessage(pageResult.error || "Failed to save page content");
        return;
      }

      const brandResults = await Promise.all(
        brands.map((brand) =>
          updateBrand({
            id: brand.id,
            image_url: brand.image_url,
            image_bg: brand.image_bg,
            is_active: brand.is_active,
            translations: brand.translations,
          })
        )
      );

      const allBrandsSuccess = brandResults.every((res) => res.success);
      if (!allBrandsSuccess) {
        setSaveStatus("error");
        setErrorMessage("One or more brands failed to update");
        return;
      }

      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (e) {
      console.error("[CMS] Page save critical failure:", e);
      setSaveStatus("error");
      setErrorMessage(e instanceof Error ? e.message : "A critical error occurred while saving");
    }
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(JSON.parse(JSON.stringify(product)));
    setIsModalOpen(true);
    setProductSaveStatus("idle");
    setErrorMessage(null);
  };

  const handleUpdateProduct = <K extends keyof ProductTranslation>(
    key: K,
    val: ProductTranslation[K],
    lang: Locale,
  ) => {
    if (!editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      [lang]: { ...editingProduct[lang], [key]: val },
    });
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    setProductSaveStatus("saving");
    setErrorMessage(null);
    try {
      const res = await saveProduct({
        id: editingProduct.id,
        is_in_season: editingProduct.is_in_season,
        th: editingProduct.th,
        en: editingProduct.en,
        zh: editingProduct.zh,
        image_url: editingProduct.image_url,
      });
      if (res.success) {
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? editingProduct : p)));
        setProductSaveStatus("success");
        setTimeout(() => {
          setIsModalOpen(false);
          setProductSaveStatus("idle");
        }, 1000);
      } else {
        setProductSaveStatus("error");
        setErrorMessage(res.error || "Failed to save product");
      }
    } catch (e) {
      console.error("[CMS] Product save critical failure:", e);
      setProductSaveStatus("error");
      setErrorMessage(e instanceof Error ? e.message : "A critical error occurred");
    }
  };

  // Drag & Drop
  const onDragStart = (e: React.DragEvent, idx: number) => {
    setDragIndex(idx);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDrop = async (e: React.DragEvent, targetIdx: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIdx) return;
    const next = [...products];
    const [item] = next.splice(draggedIndex, 1);
    next.splice(targetIdx, 0, item);
    setProducts(next);
    setDragIndex(null);

    setAutoSaveStatus("saving");
    try {
      const orders = next.map((p, i) => ({ id: p.id, sort_order: i }));
      const res = await reorderProducts(orders);
      setAutoSaveStatus(res.success ? "success" : "error");
    } catch (err) {
      console.error(err);
      setAutoSaveStatus("error");
    }
    setTimeout(() => setAutoSaveStatus("idle"), 1500);
  };

  const onDragStartBrand = (e: React.DragEvent, idx: number) => {
    setDraggedBrandIndex(idx);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDropBrand = async (e: React.DragEvent, targetIdx: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedBrandIndex === null || draggedBrandIndex === targetIdx) return;
    const next = [...brands];
    const [item] = next.splice(draggedBrandIndex, 1);
    next.splice(targetIdx, 0, item);
    setBrands(next);
    setDraggedBrandIndex(null);

    setAutoSaveStatus("saving");
    try {
      const orders = next.map((brand, i) => ({ id: brand.id, sort_order: i }));
      const res = await reorderBrands(orders);
      setAutoSaveStatus(res.success ? "success" : "error");
    } catch (err) {
      console.error(err);
      setAutoSaveStatus("error");
    }
    setTimeout(() => setAutoSaveStatus("idle"), 1500);
  };

  const page = pageContent[activeLang];
  const updateImageLoc = (key: keyof ProductsPageContent["images"], val: string) => {
    setPageContent((prev) => ({
      ...prev,
      images: { ...prev.images, [key]: val },
    }));
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#002D52] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 font-kanit text-[16px] pb-24">
      {loadError ? (
        <div className="rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm font-semibold text-red-600">
          {loadError}
        </div>
      ) : null}

      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h2 className="text-3xl font-bold text-[#002D52] tracking-tight uppercase">
            {ui.title}
          </h2>
          <p className="text-slate-500 font-medium mt-3 text-lg">{ui.desc}</p>
        </div>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <CmsLanguageTabs activeLang={activeLang} onChange={setActiveLang} />
          <CmsSaveButton
            onClick={handleSavePage}
            saving={saveStatus === "saving"}
            label="Save"
            title="Save"
          />
        </div>
      </section>

      {/* Toasts */}
      <CmsSaveToast
        status={saveStatus}
        onClear={() => setSaveStatus("idle")}
        messages={{ saving: ui.saving, success: ui.saved, error: ui.error }}
        detailedError={errorMessage}
      />
      <CmsSaveToast
        status={autoSaveStatus}
        onClear={() => setAutoSaveStatus("idle")}
        messages={{ saving: "Updating...", success: "Synced", error: "Error" }}
      />
      <CmsSaveToast
        status={productSaveStatus}
        onClear={() => setProductSaveStatus("idle")}
        messages={{ saving: ui.saving, success: ui.saved, error: ui.error }}
        detailedError={errorMessage}
      />

      <div className="hidden">
        <CmsLanguageTabs activeLang={activeLang} onChange={setActiveLang} />
      </div>

      <div className="space-y-16 w-full">
        {/* Section 1: Hero */}
        <section className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)]">
          <div className="p-10 border-b border-slate-100 bg-slate-50/40">
            <h3 className="text-base font-bold uppercase tracking-widest text-[#002D52]">
              {ui.section1}
            </h3>
          </div>
          <div className="p-10 md:p-14 grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    {ui.labelLine1}
                  </label>
                  <input
                    className="w-full px-5 py-4 rounded-xl border border-slate-100 font-medium"
                    value={page.heroTitle[0]}
                    onChange={(e) => updateHeroTitle(0, e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    {ui.labelLine2}
                  </label>
                  <input
                    className="w-full px-5 py-4 rounded-xl border border-slate-100 font-medium"
                    value={page.heroTitle[1]}
                    onChange={(e) => updateHeroTitle(1, e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  {ui.labelBody}
                </label>
                <textarea
                  className="w-full px-5 py-4 rounded-xl border border-slate-100 min-h-[140px] leading-relaxed"
                  value={page.heroBody}
                  onChange={(e) => updatePageField("heroBody", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-6">
              <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Hero Media
              </label>
              <CmsHeroMediaUpload
                imageSrc={pageContent.images.hero}
                videoSrc={pageContent.images.heroVideo}
                mediaType={pageContent.images.heroMediaType || "image"}
                onImageUploaded={(u) => updateImageLoc("hero", u)}
                onVideoUploaded={(u) => updateImageLoc("heroVideo", u)}
                onMediaTypeChange={(t) => updateImageLoc("heroMediaType", t)}
                pathPrefix="products"
                aspectClassName="aspect-video"
              />
              <p className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {ui.recommendHero}
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Flagship */}
        <section className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)]">
          <div className="p-10 border-b border-slate-100 bg-slate-50/40">
            <h3 className="text-base font-bold uppercase tracking-widest text-[#002D52]">
              {ui.section2}
            </h3>
          </div>
          <div className="p-10 md:p-14 grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="space-y-8">
              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  {ui.labelCategories}
                </label>
                <input
                  className="w-full px-5 py-4 rounded-xl border border-slate-100 font-bold text-[#002D52]"
                  value={page.categoriesTitle}
                  onChange={(e) => updatePageField("categoriesTitle", e.target.value)}
                />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  {ui.labelFlagshipHeadline}
                </label>
                <input
                  className="w-full px-5 py-4 rounded-xl border border-slate-100 font-medium"
                  value={page.flagshipTitle}
                  onChange={(e) => updatePageField("flagshipTitle", e.target.value)}
                />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  {ui.labelFlagshipDesc}
                </label>
                <textarea
                  className="w-full px-5 py-4 rounded-xl border border-slate-100 min-h-[120px]"
                  value={page.flagshipBody}
                  onChange={(e) => updatePageField("flagshipBody", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-6">
              <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Flagship Image
              </label>
              <CmsAssetUploadButton
                src={pageContent.images.flagship}
                aspectClassName="aspect-video"
                onUploaded={(u) => updateImageLoc("flagship", u)}
                pathPrefix="products"
              />
              <p className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {ui.recommendFlagship}
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Brands - ORIGINAL LARGE UI */}
        <section className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-[0_25px_60px_rgba(0,0,0,0.06)] w-full">
          <div className="p-10 border-b border-slate-100 bg-slate-50/40 flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1 space-y-10">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold uppercase tracking-widest text-[#002D52]">
                  {ui.section3}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    {ui.labelBrandsTitle}
                  </label>
                  <input
                    className="w-full px-5 py-4 rounded-xl border border-slate-100 font-bold text-[#002D52]"
                    value={page.showcaseTitle}
                    onChange={(e) => updatePageField("showcaseTitle", e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    {ui.labelBrandsDesc}
                  </label>
                  <textarea
                    className="w-full px-5 py-4 rounded-xl border border-slate-100 min-h-[80px] leading-relaxed"
                    value={page.showcaseBody}
                    onChange={(e) => updatePageField("showcaseBody", e.target.value)}
                  />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openBrandModal();
              }}
              className="inline-flex h-fit items-center justify-center gap-3 rounded-2xl bg-[#002D52] px-8 py-5 text-[13px] font-black uppercase tracking-[0.2em] text-white shadow-2xl hover:bg-[#013b6b] transition-all shrink-0"
            >
              <Plus className="h-5 w-5" />
              {ui.labelAddBrand}
            </button>
          </div>

          <div className="p-10 md:p-14 bg-slate-50/20">
            {/* VALUE HIGHLIGHTS - FULL WIDTH DASHBOARD STYLE FOR BRANDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {brands.map((item, idx) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => onDragStartBrand(e, idx)}
                  onDragEnd={() => setDraggedBrandIndex(null)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                  }}
                  onDrop={(e) => onDropBrand(e, idx)}
                  onClick={() => openBrandModal(item)}
                  className="group relative overflow-hidden rounded-[2.5rem] bg-white border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all duration-700 hover:shadow-[0_20px_50px_rgba(0,37,72,0.08)] hover:-translate-y-2 active:scale-[0.98] cursor-pointer"
                >
                  {/* Premium Preview Logo */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50">
                    <Image 
                      src={item.image_url || defaultBrandImage} 
                      alt={item.translations[activeLang].title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 400px"
                      className="object-contain p-12 transition-transform duration-1000 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#002D52]/80 via-[#002D52]/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    
                    {/* Floating Badge (Index) */}
                    <div className="absolute left-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 font-black text-[#002D52] shadow-xl backdrop-blur-xl transition-transform duration-500 group-hover:scale-110 group-hover:bg-[#D4AF37] group-hover:text-white">
                      {idx + 1}
                    </div>

                    {/* Drag Handle (Specific) */}
                    <div className="absolute right-6 top-6 h-10 w-10 flex items-center justify-center rounded-xl bg-white/40 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
                         onClick={(e) => e.stopPropagation()}
                    >
                      <GripVertical className="h-5 w-5" />
                    </div>

                    {/* Hover Label */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-500 group-hover:opacity-100">
                      <div className="translate-y-4 rounded-full bg-white px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#002D52] shadow-2xl transition-transform duration-500 group-hover:translate-y-0">
                        Customize Brand
                      </div>
                    </div>
                  </div>

                  {/* Refined Content Preview */}
                  <div className="p-8">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="h-1 w-8 rounded-full bg-[#D4AF37]" />
                      <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D4AF37]">
                        Brand Module {idx + 1}
                      </label>
                    </div>
                    <h5 className="mb-3 text-xl font-bold text-[#002D52] leading-tight group-hover:text-[#013b6b] transition-colors line-clamp-1">
                      {item.translations[activeLang].title || "Untitled Brand"}
                    </h5>
                    <p className="line-clamp-2 text-balance text-sm font-medium leading-relaxed text-slate-400">
                      {item.translations[activeLang].body || "Click to add description and slogan..."}
                    </p>
                    
                    <div className="mt-8 flex items-center justify-between border-t border-slate-50 pt-6">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#002D52]">
                        <span>Edit Details</span>
                      </div>
                      <button
                         type="button"
                         onClick={(e) => {
                           e.preventDefault();
                           e.stopPropagation();
                           removeShowcaseItem(idx);
                         }}
                         className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-400 transition-all hover:bg-red-500 hover:text-white"
                      >
                         <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Inventory */}
        <section className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] w-full">
          <div className="p-10 border-b border-slate-100 bg-slate-50/40">
            <h3 className="text-base font-bold uppercase tracking-widest text-[#002D52]">
              {ui.section4}
            </h3>
          </div>
          <div className="p-10 md:p-14 bg-slate-50/20">
            {/* VALUE HIGHLIGHTS STYLE FOR INVENTORY */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {products.map((product, idx) => (
                <div
                  key={product.id}
                  draggable
                  onDragStart={(e) => onDragStart(e, idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => onDrop(e, idx)}
                  onClick={() => openEditModal(product)}
                  className={`group relative overflow-hidden rounded-[2.5rem] bg-white border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all duration-700 hover:shadow-[0_20px_50px_rgba(0,37,72,0.08)] hover:-translate-y-2 active:scale-[0.98] cursor-pointer ${
                    draggedIndex === idx ? "opacity-30 scale-95" : ""
                  }`}
                >
                  {/* Premium Product Image */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50">
                    <Image
                      src={product.image_url}
                      alt={product[activeLang].name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"
                      className="object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#002D52]/80 via-[#002D52]/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    
                    {/* Status Badge */}
                    <div className={`absolute left-6 top-6 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl backdrop-blur-md transition-all ${
                      product.status === "Active"
                        ? "bg-green-500/90 text-white"
                        : "bg-slate-800/80 text-white"
                    }`}>
                      {product.status}
                    </div>

                    {/* Drag Handle */}
                    <div className="absolute right-6 top-6 h-10 w-10 flex items-center justify-center rounded-xl bg-white/40 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
                         onClick={(e) => e.stopPropagation()}
                    >
                      <GripVertical className="h-5 w-5" />
                    </div>

                    {/* Index Badge */}
                    <div className="absolute bottom-6 right-6 h-10 w-10 flex items-center justify-center rounded-xl bg-white/90 text-[#002D52] text-[11px] font-black shadow-lg">
                      {idx + 1}
                    </div>

                    {/* Hover Label */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-500 group-hover:opacity-100">
                      <div className="translate-y-4 rounded-full bg-white px-8 py-4 text-[11px] font-black uppercase tracking-[0.2em] text-[#002D52] shadow-2xl transition-transform duration-500 group-hover:translate-y-0">
                        Manage Product
                      </div>
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="p-10">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="h-1 w-8 rounded-full bg-[#D4AF37]" />
                      <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D4AF37]">
                        Inventory Module
                      </label>
                    </div>
                    <h5 className="mb-3 text-2xl font-bold text-[#002D52] leading-tight group-hover:text-[#013b6b] transition-colors line-clamp-1">
                      {product[activeLang].name}
                    </h5>
                    <p className="line-clamp-2 text-balance text-sm font-medium leading-relaxed text-slate-400">
                      {product[activeLang].description}
                    </p>

                    <div className="mt-8 flex items-center justify-between border-t border-slate-50 pt-8">
                       <div className="flex items-center gap-3">
                         <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                         <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#002D52]">
                           Live Control
                         </span>
                       </div>
                       <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400 group-hover:bg-[#002D52] group-hover:text-white transition-all">
                         <Plus className="h-5 w-5" />
                       </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Product Modal */}
      {isModalOpen && editingProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
          <div className="w-full max-w-5xl max-h-[90vh] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-[#002D52] rounded-2xl flex items-center justify-center text-white shadow-lg">
                  <ShoppingBasket className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-[#002D52]">Edit Product Details</h3>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">
                    Language: {activeLang.toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-red-500 transition-all shadow-sm"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 md:p-14">
              <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_2fr] gap-16">
                {/* Left Col: Media & Status */}
                <div className="space-y-10">
                  <div className="space-y-4">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                      Product Visual
                    </label>
                    <CmsAssetUploadButton
                      src={editingProduct.image_url}
                      onUploaded={(u) => setEditingProduct({ ...editingProduct, image_url: u })}
                      aspectClassName="aspect-square"
                      pathPrefix="products"
                    />
                  </div>

                  <div className="p-8 bg-slate-50 rounded-2xl space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#002D52]">Active Status</span>
                      <select
                        className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none"
                        value={editingProduct.status}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            status: e.target.value as Product["status"],
                          })
                        }
                      >
                        <option value="Active">Active</option>
                        <option value="Draft">Draft</option>
                        <option value="Out of Stock">Out of Stock</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#002D52]">Is In Season</span>
                      <input
                        type="checkbox"
                        checked={editingProduct.is_in_season}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            is_in_season: e.target.checked,
                          })
                        }
                        className="w-6 h-6 accent-[#002D52]"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Col: Fields */}
                <div className="space-y-10">
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        Display Name
                      </label>
                      <input
                        className="w-full px-5 py-4 rounded-xl border border-slate-100 font-bold text-xl text-[#002D52] outline-none"
                        value={editingProduct[activeLang].name}
                        onChange={(e) =>
                          handleUpdateProduct("name", e.target.value, activeLang)
                        }
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                          Origin (Thai/Chonburi)
                        </label>
                        <input
                          className="w-full px-5 py-4 rounded-xl border border-slate-100 outline-none"
                          value={editingProduct[activeLang].origin || ""}
                          onChange={(e) =>
                            handleUpdateProduct("origin", e.target.value, activeLang)
                          }
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                          Price Range
                        </label>
                        <input
                          className="w-full px-5 py-4 rounded-xl border border-slate-100 outline-none"
                          value={editingProduct[activeLang].price_range}
                          onChange={(e) =>
                            handleUpdateProduct("price_range", e.target.value, activeLang)
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        Export Standard
                      </label>
                      <input
                        className="w-full px-5 py-4 rounded-xl border border-slate-100 outline-none"
                        value={editingProduct[activeLang].export_use || ""}
                        onChange={(e) =>
                          handleUpdateProduct("export_use", e.target.value, activeLang)
                        }
                      />
                    </div>

                    <div className="pt-8 border-t border-slate-100">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-6">
                        Quality Highlights (One per line)
                      </label>
                      <textarea
                        className="w-full px-5 py-4 rounded-xl min-h-[120px] text-sm border border-slate-100 outline-none"
                        value={(editingProduct[activeLang].quality_points || []).join("\n")}
                        onChange={(e) =>
                          handleUpdateProduct("quality_points", e.target.value.split("\n"), activeLang)
                        }
                        placeholder="Premium Orchard&#10;GAP Certified..."
                      />
                    </div>

                    <div className="pt-8 border-t border-slate-100 space-y-8">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        Interactive FAQ
                      </label>
                      {(editingProduct[activeLang].faq || []).map((item, qIdx) => (
                        <div key={qIdx} className="p-8 bg-slate-50 rounded-2xl space-y-4 relative group">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const next = [...(editingProduct[activeLang].faq || [])];
                              next.splice(qIdx, 1);
                              handleUpdateProduct("faq", next, activeLang);
                            }}
                            className="absolute top-6 right-6 text-slate-300 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <input
                            className="w-full bg-transparent border-b border-slate-200 pb-3 font-bold text-[#002D52] outline-none"
                            value={item.question}
                            placeholder="Question"
                            onChange={(e) => {
                              const next = [...(editingProduct[activeLang].faq || [])];
                              next[qIdx] = { ...next[qIdx], question: e.target.value };
                              handleUpdateProduct("faq", next, activeLang);
                            }}
                          />
                          <textarea
                            className="w-full bg-transparent border-none text-sm text-slate-500 leading-relaxed outline-none"
                            value={item.answer}
                            placeholder="Answer"
                            onChange={(e) => {
                              const next = [...(editingProduct[activeLang].faq || [])];
                              next[qIdx] = { ...next[qIdx], answer: e.target.value };
                              handleUpdateProduct("faq", next, activeLang);
                            }}
                          />
                        </div>
                      ))}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const next = [
                            ...(editingProduct[activeLang].faq || []),
                            { question: "", answer: "" },
                          ];
                          handleUpdateProduct("faq", next, activeLang);
                        }}
                        className="w-full py-5 border-2 border-dashed border-slate-200 rounded-2xl text-[11px] font-black uppercase text-slate-400 hover:border-[#002D52] hover:text-[#002D52] transition-all"
                      >
                        + New FAQ Item
                      </button>
                    </div>

                    <div className="pt-8 border-t border-slate-100">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                          Product Description
                        </label>
                        <textarea
                          className="w-full px-5 py-4 rounded-xl min-h-[200px] leading-relaxed border border-slate-100 outline-none"
                          value={editingProduct[activeLang].description}
                          onChange={(e) =>
                            handleUpdateProduct("description", e.target.value, activeLang)
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-10 border-t border-slate-100 flex justify-end">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveProduct();
                  }}
                  className="px-12 py-5 bg-[#002D52] text-white rounded-xl text-[12px] font-bold uppercase tracking-[0.2em] shadow-2xl hover:bg-[#171A20] transition-all"
                >
                  {productSaveStatus === "saving" ? "Processing..." : ui.btnSync}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Brand Modal */}
      {isBrandModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
          <div className="w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-[#002D52] rounded-2xl flex items-center justify-center text-white shadow-lg">
                  {brandDraft.th.id && !brandDraft.th.id.startsWith("brand-new-") ? (
                    <ShoppingBasket className="w-6 h-6" />
                  ) : (
                    <Plus className="w-6 h-6" />
                  )}
                </div>
                <h3 className="text-2xl font-bold text-[#002D52]">
                  {brandDraft.th.id && !brandDraft.th.id.startsWith("brand-new-") 
                    ? "Edit Brand" 
                    : ui.labelAddBrand}
                </h3>
              </div>
              <button
                onClick={() => setIsBrandModalOpen(false)}
                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-red-500 transition-all shadow-sm"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-10 md:p-14 space-y-12 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-4">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                    {ui.labelBrandImage}
                  </label>
                  <CmsAssetUploadButton
                    src={brandDraft.th.image || defaultBrandImage}
                    onUploaded={(u) => updateBrandDraftShared("image", u)}
                    aspectClassName="aspect-square"
                    pathPrefix="brands"
                  />
                  <p className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-300">
                    {ui.recommendBrand}
                  </p>
                </div>
                <div className="space-y-8">
                  <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit mb-4">
                    {locales.map((l) => (
                      <button
                        key={l}
                        onClick={() => setBrandModalLang(l)}
                        className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition-all ${
                          brandModalLang === l ? "bg-white text-[#002D52] shadow-sm" : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                      {ui.labelBrandName}
                    </label>
                    <input
                      className="w-full px-5 py-4 rounded-xl border border-slate-100 font-bold text-xl outline-none focus:border-[#002D52]"
                      value={brandDraft[brandModalLang].title}
                      onChange={(e) => updateBrandDraft(brandModalLang, "title", e.target.value)}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                      {ui.labelBrandDesc}
                    </label>
                    <textarea
                      className="w-full px-5 py-4 rounded-xl border border-slate-100 min-h-[120px] outline-none focus:border-[#002D52]"
                      value={brandDraft[brandModalLang].body}
                      onChange={(e) => updateBrandDraft(brandModalLang, "body", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-10 border-t border-slate-100 flex justify-end bg-slate-50/30 gap-4">
              <button
                onClick={() => setIsBrandModalOpen(false)}
                className="px-8 py-4 text-slate-400 font-bold uppercase tracking-widest text-xs hover:text-slate-600 transition-all"
              >
                {ui.labelCancel}
              </button>
              <button
                onClick={handleSaveBrand}
                className="px-10 py-4 bg-[#002D52] text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-[#013b6b] transition-all"
              >
                {brandDraft.th.id && !brandDraft.th.id.startsWith("brand-new-") 
                  ? ui.btnSync 
                  : ui.labelCreateBrand}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
