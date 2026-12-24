export const COMPANY = {
  name: 'Broton Exports & Imports Pvt. Ltd.',
  short: 'Broton',
  phone: '+91 94468 25588',
  phoneRaw: '919446825588',
  email: 'info@brotonexports.com',
  address: '13/893/A, Kodamullil Shopping Arcade, Thodupuzha, Idukki, Kerala 685607, India',
  city: 'Thodupuzha, Idukki, Kerala',
};

export type Category = 'Spices' | 'Agro Produce';

export interface Product {
  name: string;
  botanical: string;
  category: Category;
  desc: string;
  forms: string[];
  /** placeholder tone shown until a photo is added */
  tone: string;
  /** file name inside src/assets/img/ – leave '' to show the placeholder */
  photo: string;
}

export const PRODUCTS: Product[] = [
  { name: 'Green Cardamom', botanical: 'Elettaria cardamomum', category: 'Spices', tone: '#5E6B4C', photo: 'cardamom.jpg',
    forms: ['6–8mm+ bold', 'Whole'], desc: 'Aromatic Idukki cardamom, hand-picked and graded by size.' },
  { name: 'Black Pepper', botanical: 'Piper nigrum', category: 'Spices', tone: '#2E2A26', photo: 'pepper.jpg',
    forms: ['Whole', 'Crushed', 'Powder'], desc: 'Bold, pungent Kerala pepper, cleaned and sorted for export.' },
  { name: 'Turmeric', botanical: 'Curcuma longa', category: 'Spices', tone: '#9C6F24', photo: 'turmeric.jpg',
    forms: ['Fingers', 'Powder'], desc: 'Richly coloured turmeric with a deep, earthy aroma.' },
  { name: 'Clove', botanical: 'Syzygium aromaticum', category: 'Spices', tone: '#4E3328', photo: 'clove.jpg',
    forms: ['Whole'], desc: 'Sun-dried, oil-rich cloves with a strong natural aroma.' },
  { name: 'Ginger', botanical: 'Zingiber officinale', category: 'Spices', tone: '#8C7350', photo: 'ginger.jpg',
    forms: ['Whole', 'Dried', 'Powder'], desc: 'Pungent Kerala ginger, supplied fresh or dried.' },
  { name: 'Cinnamon', botanical: 'Cinnamomum verum', category: 'Spices', tone: '#7A4E33', photo: 'cinnamon.jpg',
    forms: ['Quills', 'Cut', 'Powder'], desc: 'Fragrant quills and cut pieces for food and beverage use.' },
  { name: 'Chilli', botanical: 'Capsicum annuum', category: 'Spices', tone: '#7A2A22', photo: 'chilli.jpg',
    forms: ['Whole', 'Powder'], desc: 'Dried red chillies across a range of heat and colour values.' },
  { name: 'Coconut Oil', botanical: 'Cocos nucifera', category: 'Agro Produce', tone: '#8F8366', photo: 'coconut-oil.jpg',
    forms: ['Bulk', 'Retail packs'], desc: 'Pure Kerala coconut oil, bulk or retail packed.' },
  { name: 'Onion', botanical: 'Allium cepa', category: 'Agro Produce', tone: '#5E3245', photo: 'onion.jpg',
    forms: ['Fresh'], desc: 'Fresh, firm onions sorted and packed for export.' },
  { name: 'Shallot', botanical: 'Allium cepa var. aggregatum', category: 'Agro Produce', tone: '#74403A', photo: 'shallot.jpg',
    forms: ['Fresh'], desc: 'Small red shallots, a South Indian kitchen essential.' },
  { name: 'Pineapple', botanical: 'Ananas comosus', category: 'Agro Produce', tone: '#7D6E2A', photo: 'pineapple.jpg',
    forms: ['Fresh'], desc: 'Sweet, juicy pineapples from the farms of Kerala.' },
];

/** Section photos (files in src/assets/img/). Leave '' to show the placeholder. */
export const PHOTOS = {
  about: 'about-cardamom-harvest.jpg', // cardamom harvest, India
  logistics: '',  // e.g. 'port.jpg' – container port or ship
};

export const WHY = [
  { title: 'Direct from farmers', text: 'We source straight from growers in Idukki and across Kerala for freshness and fair, transparent pricing.', icon: 'leaf' },
  { title: 'Hand-picked quality', text: 'Every lot is selected, cleaned and checked before it is packed.', icon: 'search' },
  { title: 'Flexible packing', text: 'We pack in bulk bags, vacuum packs or your own private-label retail packs.', icon: 'box' },
  { title: 'Robust logistics', text: 'Containers are planned, booked and tracked so your cargo arrives on time.', icon: 'ship' },
  { title: 'Compliance handled', text: 'We prepare export documentation and meet destination requirements for you.', icon: 'doc' },
  { title: 'One point of contact', text: 'You get quick quotes, samples on request and direct WhatsApp support.', icon: 'chat' },
];

export const STEPS = [
  { title: 'Farm sourcing', text: 'Spices are hand-picked with partner farmers in the Western Ghats.', icon: 'leaf' },
  { title: 'Processing', text: 'They are cleaned, graded, quality-checked and packed to your spec.', icon: 'search' },
  { title: 'Containerised', text: 'Goods are loaded, sealed and trucked to port with full documents.', icon: 'box' },
  { title: 'Shipped worldwide', text: 'Your cargo sails to your destination port, tracked all the way.', icon: 'ship' },
];

/** lon/lat waypoints that follow real sea lanes out of Kochi. */
export const KOCHI: [number, number] = [76.2, 9.9];
const TO_SUEZ: [number, number][] = [[74, 11], [64, 13], [52, 13.2], [45, 12.4], [43.4, 12.7], [40, 16], [37, 21], [34.4, 26.8], [32.6, 29.6], [32.4, 31.4]];
const MED_TO_GIB: [number, number][] = [[28, 33.6], [20, 35], [12, 37.4], [5, 37.5], [-2, 36.3], [-5.6, 35.95], [-9.5, 36.8]];
export const ROUTES: { name: string; points: [number, number][]; labelDx?: number; labelDy?: number }[] = [
  { name: 'Middle East', points: [KOCHI, [73, 13], [65, 19], [59, 23.5], [56.6, 26.4], [55, 25.4]], labelDx: -6, labelDy: -10 },
  { name: 'Europe', points: [KOCHI, ...TO_SUEZ, ...MED_TO_GIB, [-10, 41], [-9.6, 44.5], [-5.5, 48.2], [0, 50], [3.8, 51.9]], labelDx: 8, labelDy: -6 },
  { name: 'United Kingdom', points: [KOCHI, ...TO_SUEZ, ...MED_TO_GIB, [-10, 41], [-9.6, 44.5], [-6, 48.5], [-3.5, 49.9], [-1.4, 50.6]], labelDx: -86, labelDy: -10 },
  { name: 'North America', points: [KOCHI, ...TO_SUEZ, ...MED_TO_GIB, [-20, 36.5], [-40, 38.5], [-60, 39.6], [-71, 40.2], [-74, 40.5]], labelDx: -40, labelDy: -12 },
  { name: 'South-East Asia', points: [KOCHI, [76.5, 7.2], [80.4, 5.6], [86, 5.8], [94, 6.2], [97.6, 5.4], [100.6, 3], [103.8, 1.2]], labelDx: 8, labelDy: -8 },
  { name: 'Australia', points: [KOCHI, [77.5, 6], [85, -2], [97, -15], [108, -26], [113.4, -32.5], [116, -35.3], [124, -35.5], [134, -36.6], [141, -39.4], [146.5, -39.6], [150.4, -37.4], [151.3, -33.9]], labelDx: -70, labelDy: -10 },
];
