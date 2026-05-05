import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const productSeoData = {
  th: {
    durian: {
      seoTitle: "ทุเรียนหมอนทองส่งออกจากไทย",
      origin: "สวนคัดเลือกในไทย โดยเน้นพื้นที่ที่มีประสบการณ์ส่งออกและควบคุมคุณภาพหลังเก็บเกี่ยวได้ดี",
      exportUse: "เหมาะสำหรับค้าส่งผลสด ร้านผลไม้นำเข้า ซูเปอร์มาร์เก็ต และช่องทางพรีเมียมในจีน",
      qualityPoints: ["คัดระดับความแก่และเนื้อ", "ควบคุมรอบตัดและการขนส่ง", "รองรับการวางแผนล็อตส่งออก"],
      faq: [
        { question: "ทุเรียนหมอนทองเหมาะกับตลาดจีนแบบไหน", answer: "เหมาะกับตลาดที่ต้องการทุเรียนไทยเกรดส่งออก เนื้อแน่น รสหวานมัน และภาพลักษณ์พรีเมียม" },
        { question: "สามารถวางแผนรอบส่งออกล่วงหน้าได้หรือไม่", answer: "สามารถประสานรอบผลผลิตและการขนส่งล่วงหน้าเพื่อให้สอดคล้องกับความต้องการของคู่ค้า" },
      ],
    },
    coconut: {
      seoTitle: "มะพร้าวน้ำหอมส่งออก",
      origin: "แหล่งผลิตในไทยที่มีชื่อเสียงด้านมะพร้าวน้ำหอมและการจัดการหลังเก็บเกี่ยว",
      exportUse: "เหมาะสำหรับร้านค้าปลีกพรีเมียม โรงงานเครื่องดื่ม และผู้จัดจำหน่ายผลไม้สด",
      qualityPoints: ["คัดขนาดสม่ำเสมอ", "เน้นความหอมและความหวาน", "จัดการบรรจุภัณฑ์ตามตลาดปลายทาง"],
      faq: [
        { question: "มะพร้าวน้ำหอมส่งออกต้องควบคุมอะไรเป็นพิเศษ", answer: "ควรควบคุมความสด ขนาด น้ำหนัก และบรรจุภัณฑ์เพื่อให้ถึงปลายทางในสภาพดี" },
        { question: "เหมาะกับการขายแบบใด", answer: "เหมาะทั้งขายสดและใช้ในธุรกิจเครื่องดื่มที่ต้องการวัตถุดิบคุณภาพสม่ำเสมอ" },
      ],
    },
    mango: {
      seoTitle: "มะม่วงน้ำดอกไม้ส่งออก",
      origin: "สวนไทยที่คัดพันธุ์และจัดการความสุกตามมาตรฐานส่งออก",
      exportUse: "เหมาะสำหรับผลสด ของหวาน ร้านค้าพรีเมียม และสินค้าแปรรูป",
      qualityPoints: ["สีทองสวย", "เนื้อเนียนเสี้ยนต่ำ", "จัดระดับความสุกตามการเดินทาง"],
      faq: [
        { question: "มะม่วงน้ำดอกไม้ควรส่งออกช่วงใด", answer: "ควรวางแผนตามฤดูกาลและรอบผลผลิตจริงเพื่อให้ได้รสชาติและสีที่ดีที่สุด" },
        { question: "ใช้กับสินค้าแปรรูปได้หรือไม่", answer: "ใช้ได้ทั้งผลสด น้ำผลไม้ มะม่วงอบแห้ง และเมนูของหวาน" },
      ],
    },
    mangosteen: {
      seoTitle: "มังคุดไทยส่งออก",
      origin: "แหล่งผลิตไทยที่ควบคุมการคัดขนาดและคุณภาพผิวผล",
      exportUse: "เหมาะสำหรับตลาดค้าส่งผลไม้สด ร้านนำเข้า และซูเปอร์มาร์เก็ต",
      qualityPoints: ["คัดผิวและขนาด", "เนื้อขาวสะอาด", "ควบคุมความสดหลังเก็บเกี่ยว"],
      faq: [
        { question: "มังคุดส่งออกควรดูคุณภาพจากอะไร", answer: "ควรดูผิวผล ขนาด ความสด และคุณภาพเนื้อภายใน" },
        { question: "เหมาะกับตลาดจีนหรือไม่", answer: "เหมาะกับตลาดจีนที่ต้องการผลไม้ไทยรสชาติสดชื่นและภาพลักษณ์พรีเมียม" },
      ],
    },
    jackfruit: {
      seoTitle: "ขนุนส่งออกจากไทย",
      origin: "สวนไทยที่คัดผลและจัดการเนื้อขนุนสำหรับตลาดส่งออก",
      exportUse: "เหมาะสำหรับผลไม้สด ขนมหวาน และสินค้าแปรรูปเช่นขนุนอบกรอบ",
      qualityPoints: ["เนื้อหนา", "สีเหลืองทอง", "กลิ่นหอมและรสหวานชัด"],
      faq: [
        { question: "ขนุนเหมาะกับการส่งออกแบบใด", answer: "เหมาะทั้งผลสดและการแปรรูป โดยขึ้นกับรูปแบบบรรจุภัณฑ์และตลาดปลายทาง" },
        { question: "ควรคัดเกรดอย่างไร", answer: "เน้นสี เนื้อ ความหวาน กลิ่น และความสม่ำเสมอของชิ้นผล" },
      ],
    },
    pineapple: {
      seoTitle: "สับปะรดส่งออก",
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
      seoTitle: "Thai Monthong Durian Export",
      origin: "Selected Thai orchards with export experience and disciplined post-harvest handling.",
      exportUse: "Best for fresh wholesale, premium fruit retailers, supermarkets, and China-focused import programs.",
      qualityPoints: ["Maturity and flesh grading", "Coordinated harvest and transport windows", "Export lot planning support"],
      faq: [
        { question: "Who is Thai Monthong durian best suited for?", answer: "It suits importers and retailers that need premium Thai durian with consistent texture, flavor, and market presentation." },
        { question: "Can export schedules be planned in advance?", answer: "Yes. Production and logistics windows can be coordinated in advance around buyer demand." },
      ],
    },
    coconut: {
      seoTitle: "Thai Aromatic Coconut Export",
      origin: "Thai coconut growing areas known for aromatic varieties and careful post-harvest handling.",
      exportUse: "Suitable for premium retail, beverage manufacturers, and fresh fruit distributors.",
      qualityPoints: ["Consistent sizing", "Natural aroma and sweetness", "Destination-ready packaging support"],
      faq: [
        { question: "What matters most for coconut export?", answer: "Freshness, size consistency, weight, and packaging all matter for stable arrival quality." },
        { question: "Can coconuts serve beverage buyers?", answer: "Yes. Aromatic coconuts suit both fresh retail and beverage businesses that need reliable raw material." },
      ],
    },
    mango: {
      seoTitle: "Thai Nam Dok Mai Mango Export",
      origin: "Thai orchards selected for variety control and export maturity handling.",
      exportUse: "Suitable for fresh fruit, desserts, premium retail, dried mango, and juice products.",
      qualityPoints: ["Golden appearance", "Smooth low-fiber flesh", "Maturity matched to transit time"],
      faq: [
        { question: "When should Nam Dok Mai mango be exported?", answer: "It should be planned around the actual production season to secure the best color and flavor." },
        { question: "Is it suitable for processing?", answer: "Yes. It is used for fresh fruit, juice, dried mango, and premium dessert programs." },
      ],
    },
    mangosteen: {
      seoTitle: "Thai Mangosteen Export",
      origin: "Thai production areas with size sorting and skin quality control.",
      exportUse: "Suitable for fresh wholesale markets, import retailers, and supermarket fruit displays.",
      qualityPoints: ["Skin and size sorting", "Clean white flesh", "Post-harvest freshness control"],
      faq: [
        { question: "How is export mangosteen quality judged?", answer: "Buyers usually review skin condition, size, freshness, and internal flesh quality." },
        { question: "Is mangosteen suitable for China?", answer: "Yes. It fits Chinese demand for refreshing premium Thai fruit." },
      ],
    },
    jackfruit: {
      seoTitle: "Thai Jackfruit Export",
      origin: "Thai orchards selected for flesh quality and export handling.",
      exportUse: "Suitable for fresh fruit, desserts, and processed products such as crispy jackfruit chips.",
      qualityPoints: ["Thick flesh", "Golden color", "Strong sweetness and aroma"],
      faq: [
        { question: "How can jackfruit be exported?", answer: "It can be supplied as fresh fruit or processed product depending on packaging and destination requirements." },
        { question: "What should be graded?", answer: "Color, flesh thickness, sweetness, aroma, and consistency should be checked." },
      ],
    },
    pineapple: {
      seoTitle: "Thai Pineapple Export",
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
      seoTitle: "泰国金枕头榴莲出口",
      origin: "来自具备出口经验的泰国果园，并重视采后品质管理。",
      exportUse: "适合鲜果批发、高端水果店、商超和面向中国市场的进口项目。",
      qualityPoints: ["成熟度与果肉分级", "采收与运输窗口协调", "支持出口批次规划"],
      faq: [
        { question: "金枕头榴莲适合哪些客户", answer: "适合需要稳定品质、浓郁口感和高端陈列形象的进口商与零售商。" },
        { question: "可以提前安排出口计划吗", answer: "可以根据产季、采购量和物流窗口提前协调。" },
      ],
    },
    coconut: {
      seoTitle: "泰国香椰出口",
      origin: "来自泰国香椰产区，重视采后处理与规格稳定。",
      exportUse: "适合高端零售、饮品企业和鲜果分销商。",
      qualityPoints: ["规格稳定", "香气与甜度明显", "可配合目的地包装需求"],
      faq: [
        { question: "香椰出口重点控制什么", answer: "重点控制新鲜度、规格、重量和包装，以保证到货状态稳定。" },
        { question: "适合饮品行业吗", answer: "适合，需要稳定原料的饮品客户可以采用泰国香椰。" },
      ],
    },
    mango: {
      seoTitle: "泰国水仙芒出口",
      origin: "来自泰国果园，并根据出口运输时间控制成熟度。",
      exportUse: "适合鲜果、甜品、高端零售、芒果干和果汁产品。",
      qualityPoints: ["金黄色泽", "细腻低纤维果肉", "成熟度匹配运输时间"],
      faq: [
        { question: "水仙芒什么时候适合出口", answer: "应根据实际产季安排，以获得更好的色泽และ风味。" },
        { question: "可以用于加工吗", answer: "可以用于鲜食、果汁、芒果干和甜品渠道。" },
      ],
    },
    mangosteen: {
      seoTitle: "泰国山竹出口",
      origin: "来自泰国山竹产区，注重规格筛选และ外观品质。",
      exportUse: "适合鲜果批发、进口水果店และ商超陈列。",
      qualityPoints: ["外观与规格筛选", "果肉洁白", "采后新鲜度控制"],
      faq: [
        { question: "山竹出口品质看什么", answer: "通常看外皮状态、规格、新鲜度และ内部果肉质量。" },
        { question: "适合中国市场吗", answer: "适合，中国市场对清爽型泰国高端水果有稳定需求。" },
      ],
    },
    jackfruit: {
      seoTitle: "泰国菠萝蜜出口",
      origin: "来自泰国果园，重视果肉品质และ出口处理。",
      exportUse: "适合鲜果、甜品และ菠萝蜜脆片等加工产品。",
      qualityPoints: ["果肉厚实", "金黄色泽", "甜度与香气明显"],
      faq: [
        { question: "菠萝蜜可以怎样出口", answer: "可根据包装และ目的地要求供应鲜果หรือ加工产品。" },
        { question: "分级时应看什么", answer: "应关注颜色、果肉厚度、甜度、香气และ稳定性。" },
      ],
    },
    pineapple: {
      seoTitle: "泰国菠萝出口",
      origin: "来自泰国产区，并在出口前控制规格และ成熟度。",
      exportUse: "适合鲜果进口、果汁加工และ罐头食品渠道。",
      qualityPoints: ["风味清爽", "果肉多汁", "规格与成熟度稳定"],
      faq: [
        { question: "出口菠萝可以用于哪些产品", answer: "可用于鲜果零售、果汁、切果และ罐头食品加工。" },
        { question: "运输时要控制什么", answer: "要根据运输距离控制成熟度、防撞และ温度。" },
      ],
    },
  },
};

const productKeyMap = {
  durian: ['ทุเรียน', 'Durian', '榴莲'],
  coconut: ['มะพร้าว', 'Coconut', '椰子'],
  mangosteen: ['มังคุด', 'Mangosteen', '山竹'],
  mango: ['มะม่วง', 'Mango', '芒果'],
  jackfruit: ['ขนุน', 'Jackfruit', '菠萝蜜'],
  pineapple: ['สับปะรด', 'Pineapple', '菠萝'],
};

async function migrate() {
  console.log('Starting migration...');

  // 1. Get all products and their translations to map names to IDs
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, product_translations(locale, name)');

  if (productsError) {
    console.error('Error fetching products:', productsError);
    return;
  }

  for (const product of products) {
    // Determine which product key this is (durian, coconut, etc.)
    let identifiedKey = null;
    for (const [key, names] of Object.entries(productKeyMap)) {
      if (product.product_translations.some(t => names.some(n => t.name.includes(n)))) {
        identifiedKey = key;
        break;
      }
    }

    if (!identifiedKey) {
      console.warn(`Could not identify product key for ID ${product.id}`);
      continue;
    }

    console.log(`Migrating SEO for ${identifiedKey} (ID: ${product.id})...`);

    for (const locale of ['th', 'en', 'zh']) {
      const seo = productSeoData[locale][identifiedKey];
      if (!seo) continue;

      const { error: updateError } = await supabase
        .from('product_translations')
        .update({
          seo_title: seo.seoTitle,
          origin: seo.origin,
          export_use: seo.exportUse,
          quality_points: seo.qualityPoints,
          faq: seo.faq,
          updated_at: new Date().toISOString(),
        })
        .eq('product_id', product.id)
        .eq('locale', locale);

      if (updateError) {
        console.error(`Error updating ${locale} translation for ${identifiedKey}:`, updateError);
      } else {
        console.log(`Updated ${locale} SEO for ${identifiedKey}`);
      }
    }
  }

  console.log('Migration complete.');
}

migrate();
