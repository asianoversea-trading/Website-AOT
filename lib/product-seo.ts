import { type Locale } from "@/lib/locale";
import { type ProductKey } from "@/lib/product-keys";

type ProductSeoContent = {
  title: string;
  seoTitle: string;
  description: string;
  origin: string;
  exportUse: string;
  qualityPoints: string[];
  faq: { question: string; answer: string }[];
};

export const productSeoByLocale: Record<Locale, Record<ProductKey, ProductSeoContent>> = {
  th: {
    durian: {
      title: "ทุเรียนหมอนทอง",
      seoTitle: "ทุเรียนหมอนทองส่งออกจากไทย",
      description: "ทุเรียนหมอนทองคัดเกรดส่งออก เนื้อแน่น สีสวย กลิ่นชัด และเหมาะสำหรับคู่ค้าจีนที่ต้องการผลไม้ไทยคุณภาพสม่ำเสมอ",
      origin: "สวนคัดเลือกในไทย โดยเน้นพื้นที่ที่มีประสบการณ์ส่งออกและควบคุมคุณภาพหลังเก็บเกี่ยวได้ดี",
      exportUse: "เหมาะสำหรับค้าส่งผลสด ร้านผลไม้นำเข้า ซูเปอร์มาร์เก็ต และช่องทางพรีเมียมในจีน",
      qualityPoints: ["คัดระดับความแก่และเนื้อ", "ควบคุมรอบตัดและการขนส่ง", "รองรับการวางแผนล็อตส่งออก"],
      faq: [
        { question: "ทุเรียนหมอนทองเหมาะกับตลาดจีนแบบไหน", answer: "เหมาะกับตลาดที่ต้องการทุเรียนไทยเกรดส่งออก เนื้อแน่น รสหวานมัน และภาพลักษณ์พรีเมียม" },
        { question: "สามารถวางแผนรอบส่งออกล่วงหน้าได้หรือไม่", answer: "สามารถประสานรอบผลผลิตและการขนส่งล่วงหน้าเพื่อให้สอดคล้องกับความต้องการของคู่ค้า" },
      ],
    },
    coconut: {
      title: "มะพร้าวน้ำหอม",
      seoTitle: "มะพร้าวน้ำหอมส่งออก",
      description: "มะพร้าวน้ำหอมคัดเกรด รสหวาน กลิ่นหอมธรรมชาติ เหมาะสำหรับธุรกิจนำเข้าผลไม้สดและเครื่องดื่ม",
      origin: "แหล่งผลิตในไทยที่มีชื่อเสียงด้านมะพร้าวน้ำหอมและการจัดการหลังเก็บเกี่ยว",
      exportUse: "เหมาะสำหรับร้านค้าปลีกพรีเมียม โรงงานเครื่องดื่ม และผู้จัดจำหน่ายผลไม้สด",
      qualityPoints: ["คัดขนาดสม่ำเสมอ", "เน้นความหอมและความหวาน", "จัดการบรรจุภัณฑ์ตามตลาดปลายทาง"],
      faq: [
        { question: "มะพร้าวน้ำหอมส่งออกต้องควบคุมอะไรเป็นพิเศษ", answer: "ควรควบคุมความสด ขนาด น้ำหนัก และบรรจุภัณฑ์เพื่อให้ถึงปลายทางในสภาพดี" },
        { question: "เหมาะกับการขายแบบใด", answer: "เหมาะทั้งขายสดและใช้ในธุรกิจเครื่องดื่มที่ต้องการวัตถุดิบคุณภาพสม่ำเสมอ" },
      ],
    },
    mango: {
      title: "มะม่วงน้ำดอกไม้",
      seoTitle: "มะม่วงน้ำดอกไม้ส่งออก",
      description: "มะม่วงน้ำดอกไม้สีทอง เนื้อเนียน รสหวานหอม เหมาะกับตลาดพรีเมียมและการแปรรูป",
      origin: "สวนไทยที่คัดพันธุ์และจัดการความสุกตามมาตรฐานส่งออก",
      exportUse: "เหมาะสำหรับผลสด ของหวาน ร้านค้าพรีเมียม และสินค้าแปรรูป",
      qualityPoints: ["สีทองสวย", "เนื้อเนียนเสี้ยนต่ำ", "จัดระดับความสุกตามการเดินทาง"],
      faq: [
        { question: "มะม่วงน้ำดอกไม้ควรส่งออกช่วงใด", answer: "ควรวางแผนตามฤดูกาลและรอบผลผลิตจริงเพื่อให้ได้รสชาติและสีที่ดีที่สุด" },
        { question: "ใช้กับสินค้าแปรรูปได้หรือไม่", answer: "ใช้ได้ทั้งผลสด น้ำผลไม้ มะม่วงอบแห้ง และเมนูของหวาน" },
      ],
    },
    mangosteen: {
      title: "มังคุด",
      seoTitle: "มังคุดไทยส่งออก",
      description: "มังคุดไทยคัดขนาด ผิวสวย เนื้อขาว รสหวานอมเปรี้ยว เหมาะสำหรับตลาดผลไม้สดนำเข้า",
      origin: "แหล่งผลิตไทยที่ควบคุมการคัดขนาดและคุณภาพผิวผล",
      exportUse: "เหมาะสำหรับตลาดค้าส่งผลไม้สด ร้านนำเข้า และซูเปอร์มาร์เก็ต",
      qualityPoints: ["คัดผิวและขนาด", "เนื้อขาวสะอาด", "ควบคุมความสดหลังเก็บเกี่ยว"],
      faq: [
        { question: "มังคุดส่งออกควรดูคุณภาพจากอะไร", answer: "ควรดูผิวผล ขนาด ความสด และคุณภาพเนื้อภายใน" },
        { question: "เหมาะกับตลาดจีนหรือไม่", answer: "เหมาะกับตลาดจีนที่ต้องการผลไม้ไทยรสชาติสดชื่นและภาพลักษณ์พรีเมียม" },
      ],
    },
    jackfruit: {
      title: "ขนุน",
      seoTitle: "ขนุนส่งออกจากไทย",
      description: "ขนุนเนื้อหนา สีเหลืองทอง รสหวานหอม เหมาะสำหรับผลสดและสินค้าแปรรูป",
      origin: "สวนไทยที่คัดผลและจัดการเนื้อขนุนสำหรับตลาดส่งออก",
      exportUse: "เหมาะสำหรับผลไม้สด ขนมหวาน และสินค้าแปรรูปเช่นขนุนอบกรอบ",
      qualityPoints: ["เนื้อหนา", "สีเหลืองทอง", "กลิ่นหอมและรสหวานชัด"],
      faq: [
        { question: "ขนุนเหมาะกับการส่งออกแบบใด", answer: "เหมาะทั้งผลสดและการแปรรูป โดยขึ้นกับรูปแบบบรรจุภัณฑ์และตลาดปลายทาง" },
        { question: "ควรคัดเกรดอย่างไร", answer: "เน้นสี เนื้อ ความหวาน กลิ่น และความสม่ำเสมอของชิ้นผล" },
      ],
    },
    pineapple: {
      title: "สับปะรด",
      seoTitle: "สับปะรดส่งออก",
      description: "สับปะรดรสหวานอมเปรี้ยว เนื้อฉ่ำ สีเหลืองสวย เหมาะสำหรับขายสด น้ำผลไม้ และอุตสาหกรรมอาหาร",
      origin: "แหล่งผลิตไทยที่มีการคัดขนาดและควบคุมความสุกก่อนส่งออก",
      exportUse: "เหมาะสำหรับตลาดสดนำเข้า โรงงานน้ำผลไม้ และสินค้าอาหารแปรรูป",
      qualityPoints: ["รสชาติสดชื่น", "เนื้อฉ่ำ", "ขนาดและความสุกสม่ำเสมอ"],
      faq: [
        { question: "สับปะรดส่งออกใช้ทำอะไรได้บ้าง", answer: "ใช้ได้ทั้งขายสด น้ำผลไม้ ผลไม้ตัดแต่ง และอุตสาหกรรมอาหารกระป๋อง" },
        { question: "ต้องควบคุมอะไรในการขนส่ง", answer: "ควรควบคุมความสุก แรงกระแทก และอุณหภูมิให้เหมาะกับระยะทาง" },
      ],
    },
  },
  en: {
    durian: {
      title: "Monthong Durian",
      seoTitle: "Thai Monthong Durian Export",
      description: "Export-grade Thai Monthong durian selected for firm flesh, rich flavor, consistent quality, and premium fruit import channels in China.",
      origin: "Selected Thai orchards with export experience and disciplined post-harvest handling.",
      exportUse: "Best for fresh wholesale, premium fruit retailers, supermarkets, and China-focused import programs.",
      qualityPoints: ["Maturity and flesh grading", "Coordinated harvest and transport windows", "Export lot planning support"],
      faq: [
        { question: "Who is Thai Monthong durian best suited for?", answer: "It suits importers and retailers that need premium Thai durian with consistent texture, flavor, and market presentation." },
        { question: "Can export schedules be planned in advance?", answer: "Yes. Production and logistics windows can be coordinated in advance around buyer demand." },
      ],
    },
    coconut: {
      title: "Aromatic Coconut",
      seoTitle: "Thai Aromatic Coconut Export",
      description: "Thai aromatic coconuts with natural sweetness, clean flavor, and export-ready sizing for fresh retail and beverage programs.",
      origin: "Thai coconut growing areas known for aromatic varieties and careful post-harvest handling.",
      exportUse: "Suitable for premium retail, beverage manufacturers, and fresh fruit distributors.",
      qualityPoints: ["Consistent sizing", "Natural aroma and sweetness", "Destination-ready packaging support"],
      faq: [
        { question: "What matters most for coconut export?", answer: "Freshness, size consistency, weight, and packaging all matter for stable arrival quality." },
        { question: "Can coconuts serve beverage buyers?", answer: "Yes. Aromatic coconuts suit both fresh retail and beverage businesses that need reliable raw material." },
      ],
    },
    mango: {
      title: "Nam Dok Mai Mango",
      seoTitle: "Thai Nam Dok Mai Mango Export",
      description: "Golden Thai Nam Dok Mai mangoes with smooth flesh, sweet aroma, and strong appeal for premium fresh fruit and processed products.",
      origin: "Thai orchards selected for variety control and export maturity handling.",
      exportUse: "Suitable for fresh fruit, desserts, premium retail, dried mango, and juice products.",
      qualityPoints: ["Golden appearance", "Smooth low-fiber flesh", "Maturity matched to transit time"],
      faq: [
        { question: "When should Nam Dok Mai mango be exported?", answer: "It should be planned around the actual production season to secure the best color and flavor." },
        { question: "Is it suitable for processing?", answer: "Yes. It is used for fresh fruit, juice, dried mango, and premium dessert programs." },
      ],
    },
    mangosteen: {
      title: "Thai Mangosteen",
      seoTitle: "Thai Mangosteen Export",
      description: "Thai mangosteen selected for clean skin, white flesh, balanced sweet-tangy flavor, and fresh import markets.",
      origin: "Thai production areas with size sorting and skin quality control.",
      exportUse: "Suitable for fresh wholesale markets, import retailers, and supermarket fruit displays.",
      qualityPoints: ["Skin and size sorting", "Clean white flesh", "Post-harvest freshness control"],
      faq: [
        { question: "How is export mangosteen quality judged?", answer: "Buyers usually review skin condition, size, freshness, and internal flesh quality." },
        { question: "Is mangosteen suitable for China?", answer: "Yes. It fits Chinese demand for refreshing premium Thai fruit." },
      ],
    },
    jackfruit: {
      title: "Thai Jackfruit",
      seoTitle: "Thai Jackfruit Export",
      description: "Thai jackfruit with thick golden flesh, sweet aroma, and export potential for fresh and processed fruit categories.",
      origin: "Thai orchards selected for flesh quality and export handling.",
      exportUse: "Suitable for fresh fruit, desserts, and processed products such as crispy jackfruit chips.",
      qualityPoints: ["Thick flesh", "Golden color", "Strong sweetness and aroma"],
      faq: [
        { question: "How can jackfruit be exported?", answer: "It can be supplied as fresh fruit or processed product depending on packaging and destination requirements." },
        { question: "What should be graded?", answer: "Color, flesh thickness, sweetness, aroma, and consistency should be checked." },
      ],
    },
    pineapple: {
      title: "Thai Pineapple",
      seoTitle: "Thai Pineapple Export",
      description: "Thai pineapple with sweet-tangy flavor, juicy yellow flesh, and applications across fresh retail, juice, and food processing.",
      origin: "Thai production areas with size sorting and maturity control before export.",
      exportUse: "Suitable for fresh import markets, juice processors, and canned or prepared food channels.",
      qualityPoints: ["Refreshing flavor", "Juicy flesh", "Consistent size and maturity"],
      faq: [
        { question: "What can export pineapple be used for?", answer: "It can serve fresh retail, juice products, cut fruit, and canned food manufacturing." },
        { question: "What needs control during transport?", answer: "Maturity, impact protection, and temperature should match the transit distance." },
      ],
    },
  },
  zh: {
    durian: {
      title: "泰国金枕头榴莲",
      seoTitle: "泰国金枕头榴莲出口",
      description: "出口级泰国金枕头榴莲，果肉饱满，口感浓郁，适合中国高端水果进口与批发渠道。",
      origin: "来自具备出口经验的泰国果园，并重视采后品质管理。",
      exportUse: "适合鲜果批发、高端水果店、商超和面向中国市场的进口项目。",
      qualityPoints: ["成熟度与果肉分级", "采收与运输窗口协调", "支持出口批次规划"],
      faq: [
        { question: "金枕头榴莲适合哪些客户", answer: "适合需要稳定品质、浓郁口感和高端陈列形象的进口商与零售商。" },
        { question: "可以提前安排出口计划吗", answer: "可以根据产季、采购量和物流窗口提前协调。" },
      ],
    },
    coconut: {
      title: "泰国香椰",
      seoTitle: "泰国香椰出口",
      description: "泰国香椰口感清甜、香气自然，适合鲜果零售、饮品和进口分销渠道。",
      origin: "来自泰国香椰产区，重视采后处理与规格稳定。",
      exportUse: "适合高端零售、饮品企业和鲜果分销商。",
      qualityPoints: ["规格稳定", "香气与甜度明显", "可配合目的地包装需求"],
      faq: [
        { question: "香椰出口重点控制什么", answer: "重点控制新鲜度、规格、重量和包装，以保证到货状态稳定。" },
        { question: "适合饮品行业吗", answer: "适合，需要稳定原料的饮品客户可以采用泰国香椰。" },
      ],
    },
    mango: {
      title: "泰国水仙芒",
      seoTitle: "泰国水仙芒出口",
      description: "泰国水仙芒色泽金黄、果肉细腻、香甜度高，适合高端鲜果和加工产品。",
      origin: "来自泰国果园，并根据出口运输时间控制成熟度。",
      exportUse: "适合鲜果、甜品、高端零售、芒果干和果汁产品。",
      qualityPoints: ["金黄色泽", "细腻低纤维果肉", "成熟度匹配运输时间"],
      faq: [
        { question: "水仙芒什么时候适合出口", answer: "应根据实际产季安排，以获得更好的色泽和风味。" },
        { question: "可以用于加工吗", answer: "可以用于鲜食、果汁、芒果干和甜品渠道。" },
      ],
    },
    mangosteen: {
      title: "泰国山竹",
      seoTitle: "泰国山竹出口",
      description: "泰国山竹外皮洁净、果肉雪白、酸甜平衡，适合鲜果进口市场。",
      origin: "来自泰国山竹产区，注重规格筛选和外观品质。",
      exportUse: "适合鲜果批发、进口水果店和商超陈列。",
      qualityPoints: ["外观与规格筛选", "果肉洁白", "采后新鲜度控制"],
      faq: [
        { question: "山竹出口品质看什么", answer: "通常看外皮状态、规格、新鲜度和内部果肉质量。" },
        { question: "适合中国市场吗", answer: "适合，中国市场对清爽型泰国高端水果有稳定需求。" },
      ],
    },
    jackfruit: {
      title: "泰国菠萝蜜",
      seoTitle: "泰国菠萝蜜出口",
      description: "泰国菠萝蜜果肉厚实、色泽金黄、甜香明显，适合鲜果和加工产品。",
      origin: "来自泰国果园，重视果肉品质和出口处理。",
      exportUse: "适合鲜果、甜品和菠萝蜜脆片等加工产品。",
      qualityPoints: ["果肉厚实", "金黄色泽", "甜度与香气明显"],
      faq: [
        { question: "菠萝蜜可以怎样出口", answer: "可根据包装和目的地要求供应鲜果或加工产品。" },
        { question: "分级时应看什么", answer: "应关注颜色、果肉厚度、甜度、香气和稳定性。" },
      ],
    },
    pineapple: {
      title: "泰国菠萝",
      seoTitle: "泰国菠萝出口",
      description: "泰国菠萝酸甜清爽、果肉多汁，适合鲜果零售、果汁和食品加工。",
      origin: "来自泰国产区，并在出口前控制规格和成熟度。",
      exportUse: "适合鲜果进口、果汁加工和罐头食品渠道。",
      qualityPoints: ["风味清爽", "果肉多汁", "规格与成熟度稳定"],
      faq: [
        { question: "出口菠萝可以用于哪些产品", answer: "可用于鲜果零售、果汁、切果和罐头食品加工。" },
        { question: "运输时要控制什么", answer: "要根据运输距离控制成熟度、防撞和温度。" },
      ],
    },
  },
};

export function getProductSeo(locale: Locale, key: ProductKey) {
  return productSeoByLocale[locale][key] ?? productSeoByLocale.en[key];
}
