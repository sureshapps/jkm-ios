import {
  faBasketShopping, faBlender, faBook, faBreadSlice, faBriefcase, faBullhorn, faCar, faCoins, faCouch, faDumbbell, faFileInvoiceDollar, faGem,
  faGlasses, faHotel, faMobileScreen, faMoneyBillTransfer, faPaw, faPlug, faPills, faScissors, faSeedling, faShapes, faShieldHalved, faShirt,
  faSoap, faSpa, faStethoscope, faTicket, faMobileRetro, faUtensils, type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import type { Lang } from '.';

type Item = { id: string; icon: IconDefinition; ms: string; zh: string; ta: string };
const item = (id: string, icon: IconDefinition, ms: string, zh: string, ta: string): Item => ({ id, icon, ms, zh, ta });

/** Same names and order as the live app. */
export const CATEGORIES = [
  item('Automotive & Motorcycle', faCar, 'Automotif & Motosikal', '汽车与摩托车', 'வாகனங்கள்'),
  item('Bakeries', faBreadSlice, 'Kedai Roti', '烘焙坊', 'பேக்கரிகள்'),
  item('Books, Stationery & Printing', faBook, 'Buku, Alat Tulis & Cetakan', '书籍、文具与印刷', 'புத்தகம் & அச்சு'),
  item('Budget Hotels', faHotel, 'Hotel Bajet', '经济型酒店', 'மலிவு விடுதிகள்'),
  item('Car Wash', faSoap, 'Cuci Kereta', '洗车', 'கார் கழுவுதல்'),
  item('Electronics', faPlug, 'Elektronik', '电子产品', 'மின்னணு'),
  item('Florist & Gifts', faSeedling, 'Bunga & Hadiah', '花店与礼品', 'பூக்கள் & பரிசு'),
  item('Food & Dining', faUtensils, 'Makanan & Minuman', '美食餐饮', 'உணவு'),
  item('Furniture & Home Living', faCouch, 'Perabot & Rumah', '家具与家居', 'தளபாடங்கள்'),
  item('Gadget Shops', faMobileScreen, 'Kedai Gajet', '数码店', 'கேஜெட் கடைகள்'),
  item('Groceries', faBasketShopping, 'Barangan Runcit', '杂货', 'மளிகை'),
  item('Hair & Beauty', faScissors, 'Rambut & Kecantikan', '美发美容', 'முடி & அழகு'),
  item('Healthcare', faStethoscope, 'Kesihatan', '医疗保健', 'மருத்துவம்'),
  item('Home Appliances', faBlender, 'Perkakas Rumah', '家用电器', 'வீட்டு உபகரணம்'),
  item('Jewellery & Precious Metals', faGem, 'Barang Kemas & Logam Berharga', '珠宝与贵金属', 'நகைகள்'),
  item('Optical & Eyewear', faGlasses, 'Optik & Cermin Mata', '眼镜', 'கண்ணாடிகள்'),
  item('Pet Grooming', faPaw, 'Dandanan Haiwan', '宠物美容', 'செல்லப்பிராணி'),
  item('Pharmacy & Health Products', faPills, 'Farmasi & Produk Kesihatan', '药房与保健品', 'மருந்தகம்'),
  item('Professional Services', faBriefcase, 'Perkhidmatan Profesional', '专业服务', 'தொழில்முறை சேவை'),
  item('Spa & Wellness', faSpa, 'Spa & Kesejahteraan', '水疗养生', 'ஸ்பா & நலம்'),
  item('Sports, Fitness & Outdoor', faDumbbell, 'Sukan, Kecergasan & Luar', '运动健身与户外', 'விளையாட்டு'),
  item('Textile & Fashion', faShirt, 'Tekstil & Fesyen', '纺织与时装', 'ஆடை & ஃபேஷன்'),
  item('Others', faShapes, 'Lain-lain', '其他', 'மற்றவை'),
];
export const HOME_CATEGORIES = ['Food & Dining', 'Bakeries', 'Groceries', 'Textile & Fashion', 'Hair & Beauty', 'Healthcare', 'Gadget Shops'];
export const SERVICES = [
  item('Top Up', faMobileRetro, 'Tambah Nilai', '充值', 'டாப் அப்'),
  item('Insurance', faShieldHalved, 'Insurans', '保险', 'காப்பீடு'),
  item('Marketing', faBullhorn, 'Pemasaran', '营销', 'சந்தைப்படுத்தல்'),
  item('Bills', faFileInvoiceDollar, 'Bil', '账单', 'பில்கள்'),
  item('Gold', faCoins, 'Emas', '黄金', 'தங்கம்'),
  item('Voucher', faTicket, 'Baucar', '优惠券', 'வவுச்சர்'),
  item('Remittance', faMoneyBillTransfer, 'Kiriman Wang', '汇款', 'பணம் அனுப்புதல்'),
];
const byId = new Map([...CATEGORIES, ...SERVICES].map((c) => [c.id, c]));
export const itemLabel = (id: string, lang: Lang) => (lang === 'en' ? id : (byId.get(id)?.[lang] ?? id));
export const itemIcon = (id: string) => byId.get(id)?.icon ?? faShapes;
