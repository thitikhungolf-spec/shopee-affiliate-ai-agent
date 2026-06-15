import type { ContentBundle, ProductScore, ShopeeProduct } from "@/lib/types";
import { clampScore } from "@/lib/utils";

const techTerms = ["rtx", "gpu", "laptop", "lenovo", "loq", "esp32", "wifi", "bluetooth", "gaming", "ssd"];
const lifestyleTerms = ["พัดลม", "พกพา", "ครัว", "บ้าน", "ความงาม", "เสื้อ", "กระเป๋า", "ของใช้"];

function hasAny(keyword: string, terms: string[]) {
  const lower = keyword.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

export function buildFallbackContent(keyword: string, product: ShopeeProduct): {
  content: ContentBundle;
  score: ProductScore;
} {
  const title = product.title || keyword;
  const isTech = hasAny(keyword, techTerms);
  const isLifestyle = hasAny(keyword, lifestyleTerms);

  const sellingPoints = isTech
    ? [
        "สเปกคุ้มสำหรับคนอยากอัปเกรดโดยไม่จ่ายเกินจำเป็น",
        "เหมาะกับงานประจำ เรียนออนไลน์ เล่นเกม หรือทำโปรเจกต์",
        "ค้นหาเปรียบเทียบราคาได้ง่ายบน Shopee",
        "ทำคอนเทนต์รีวิวเชิงทดสอบจริงได้หลายมุม",
        "มีโอกาสปิดการขายจากกลุ่มที่กำลังตัดสินใจซื้อ"
      ]
    : [
        "สินค้าใช้งานง่าย เห็นประโยชน์ชัดตั้งแต่แรกเห็น",
        "เหมาะกับคอนเทนต์สั้นแบบก่อนใช้และหลังใช้",
        "ราคาเปรียบเทียบได้ไว ช่วยกระตุ้นการคลิก",
        "เข้ากับพฤติกรรมซื้อของใช้ประจำวันบน Shopee",
        "เล่าเป็นโพสต์ขายของหรือคลิปสาธิตได้ไม่ยาก"
      ];

  const targetAudience = isTech
    ? ["นักเรียนและนักศึกษา", "คนทำงานสายไอที", "เกมเมอร์งบคุ้ม", "ครีเอเตอร์มือใหม่"]
    : ["คนทำงานที่ชอบของใช้สะดวก", "นักช้อปออนไลน์", "ผู้ซื้อของเข้าบ้าน", "คนชอบสินค้าราคาเข้าถึงง่าย"];

  const baseDemand = isTech ? 82 : isLifestyle ? 78 : 70;
  const shortVideo = isLifestyle ? 86 : isTech ? 76 : 72;
  const repeat = isLifestyle ? 72 : isTech ? 48 : 60;
  const commission = isTech ? 58 : 65;
  const price = product.price ? 76 : 68;
  const total = clampScore(baseDemand * 0.28 + shortVideo * 0.22 + repeat * 0.18 + commission * 0.17 + price * 0.15);

  return {
    content: {
      facebookPost: `กำลังมองหา "${title}" อยู่ใช่ไหม?\n\nตัวนี้น่าสนใจสำหรับคนที่อยากได้ของคุ้ม ใช้งานจริง และเช็กราคาก่อนตัดสินใจได้ง่ายบน Shopee จุดเด่นคือเอาไปทำคอนเทนต์รีวิวได้หลายแบบ ทั้งโพสต์เล่าประสบการณ์ คลิปสั้น หรือเปรียบเทียบก่อนซื้อ\n\nลองกดดูราคาและโปรล่าสุดก่อน สินค้าแนวนี้ราคาเปลี่ยนไวมาก`,
      tiktokScript: `0-3 วิ: เปิดด้วยปัญหา "ใครกำลังหา ${title} แบบคุ้ม ๆ หยุดดูก่อน"\n4-10 วิ: โชว์จุดเด่น 2 อย่างที่คนซื้ออยากรู้\n11-20 วิ: เล่า use case จริง เช่น ใช้เรียน ทำงาน เดินทาง หรือใช้ในบ้าน\n21-26 วิ: เทียบความคุ้มกับราคาและรีวิวใน Shopee\n27-30 วิ: ปิดด้วย CTA "กดลิงก์ไปเช็กราคาและโปรวันนี้"`,
      shortCaption: `${title} น่าหยิบมาทำคอนเทนต์ affiliate เพราะคนค้นหาง่าย เล่าเป็นคลิปสั้นได้ และเช็กราคาได้ทันที`,
      sellingPoints,
      targetAudience,
      hashtags: ["#ShopeeTH", "#ShopeeAffiliate", "#ของดีบอกต่อ", "#รีวิวของใช้", "#ช้อปออนไลน์", "#โปรดีบอกต่อ"],
      imagePrompt: `สร้างภาพอินโฟกราฟิกภาษาไทยสำหรับสินค้า "${title}" สไตล์ dashboard marketing สะอาด ทันสมัย แสดงจุดขาย 3-5 ข้อ พื้นหลังสว่าง มีพื้นที่วางราคาและปุ่ม call to action สีส้มแบบ Shopee`
    },
    score: {
      total,
      priceAttractiveness: price,
      marketDemand: baseDemand,
      shortVideoFit: shortVideo,
      repeatPurchaseChance: repeat,
      commissionPotential: commission,
      rationale:
        "ประเมินจาก keyword และประเภทสินค้า เนื่องจากยังไม่มีข้อมูลราคา ยอดขาย หรือค่าคอมมิชชันจริงจาก Shopee API"
    }
  };
}
