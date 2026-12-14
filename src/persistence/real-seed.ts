import { db } from './db';
import { hashPassword } from '@/auth/password';
import { UZ_LOCATIONS } from '@/design/real-locations';
import { galleryFor, coverFor } from '@/design/property-images';
import type { Property, PropertyCategory } from '@/domain/property-schema';

const TITLES: Record<PropertyCategory, { uz: string; ru: string; en: string }[]> = {
  apartment: [
    { uz: 'Zamonaviy 2 xonali kvartira', ru: 'Современная 2-комнатная квартира', en: 'Modern 2-room apartment' },
    { uz: 'Yorug‘ 3 xonali kvartira', ru: 'Светлая 3-комнатная квартира', en: 'Bright 3-room apartment' },
    { uz: 'Premium kvartira markazda', ru: 'Премиум квартира в центре', en: 'Premium apartment in center' },
    { uz: 'Keng 4 xonali kvartira', ru: 'Просторная 4-комнатная квартира', en: 'Spacious 4-room apartment' },
  ],
  studio: [
    { uz: 'Zamonaviy studiya', ru: 'Современная студия', en: 'Modern studio' },
    { uz: 'Kompakt studiya markazda', ru: 'Компактная студия в центре', en: 'Compact studio in center' },
    { uz: 'Yorug‘ studiya', ru: 'Светлая студия', en: 'Bright studio' },
  ],
  private_house: [
    { uz: 'Xususiy uy', ru: 'Частный дом', en: 'Private house' },
    { uz: '2 qavatli uy', ru: '2-этажный дом', en: '2-story house' },
    { uz: 'Hovli bilan uy', ru: 'Дом с двором', en: 'House with yard' },
    { uz: 'Yangi qurilgan uy', ru: 'Новопостроенный дом', en: 'Newly built house' },
  ],
  courtyard_house: [
    { uz: 'An’anaviy hovli uy', ru: 'Традиционный дом с двором', en: 'Traditional courtyard house' },
    { uz: 'Katta hovli', ru: 'Большой двор', en: 'Large courtyard' },
    { uz: 'Bog‘li hovli uy', ru: 'Дом с садом', en: 'House with garden' },
  ],
  villa: [
    { uz: 'Premium villa', ru: 'Премиум вилла', en: 'Premium villa' },
    { uz: 'Basseynli villa', ru: 'Вилла с бассейном', en: 'Villa with pool' },
    { uz: 'Zamonaviy villa', ru: 'Современная вилла', en: 'Modern villa' },
    { uz: 'Hashamatli villa', ru: 'Роскошная вилла', en: 'Luxury villa' },
  ],
  room: [
    { uz: 'Yorug‘ xona', ru: 'Светлая комната', en: 'Bright room' },
    { uz: 'Kompakt xona', ru: 'Компактная комната', en: 'Compact room' },
    { uz: 'Talabalar uchun xona', ru: 'Комната для студентов', en: 'Room for students' },
  ],
  office: [
    { uz: 'Zamonaviy ofis', ru: 'Современный офис', en: 'Modern office' },
    { uz: 'Ochiq reja ofis', ru: 'Офис открытой планировки', en: 'Open-plan office' },
    { uz: 'Markazdagi ofis', ru: 'Офис в центре', en: 'Office in center' },
    { uz: 'Premium ofis', ru: 'Премиум офис', en: 'Premium office' },
  ],
  shop: [
    { uz: 'Do‘kon maydoni', ru: 'Торговая площадь', en: 'Shop space' },
    { uz: 'Savdo nuqtasi', ru: 'Торговая точка', en: 'Retail point' },
    { uz: 'Markazdagi do‘kon', ru: 'Магазин в центре', en: 'Shop in center' },
  ],
  retail: [
    { uz: 'Savdo maydoni', ru: 'Торговая площадь', en: 'Retail space' },
    { uz: 'Retail maydon', ru: 'Retail зона', en: 'Retail area' },
    { uz: 'Savdo markazi', ru: 'Торговый центр', en: 'Shopping center' },
  ],
  warehouse: [
    { uz: 'Ombor', ru: 'Склад', en: 'Warehouse' },
    { uz: 'Katta ombor', ru: 'Большой склад', en: 'Large warehouse' },
    { uz: 'Logistika ombori', ru: 'Логистический склад', en: 'Logistics warehouse' },
  ],
  commercial_building: [
    { uz: 'Tijorat binosi', ru: 'Коммерческое здание', en: 'Commercial building' },
    { uz: 'Biznes markaz', ru: 'Бизнес-центр', en: 'Business center' },
    { uz: 'Markaziy bino', ru: 'Центральное здание', en: 'Central building' },
  ],
  coworking: [
    { uz: 'Coworking joy', ru: 'Coworking место', en: 'Coworking spot' },
    { uz: 'Zamonaviy coworking', ru: 'Современный coworking', en: 'Modern coworking' },
    { uz: 'Premium coworking', ru: 'Премиум coworking', en: 'Premium coworking' },
  ],
};

const COMMERCIAL = new Set<PropertyCategory>([
  'office','shop','retail','warehouse','commercial_building','coworking',
]);

const AMENITIES_RES = ['wifi','furniture','heating','air_conditioning','balcony','parking','elevator','washing_machine','refrigerator','kitchen_appliances'];
const AMENITIES_COM = ['internet','parking','reception','storage','separate_entrance','restroom','loading_area','fiber','meeting_room'];

function uid() { return globalThis.crypto?.randomUUID?.() ?? (Math.random().toString(36).slice(2) + Date.now().toString(36)); }
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function pickN<T>(arr: T[], n: number): T[] { return [...arr].sort(() => Math.random() - 0.5).slice(0, n); }
function rInt(a: number, b: number) { return Math.floor(Math.random() * (b - a + 1)) + a; }

export async function seedRealWorkspace() {
  const count = await db.properties.count();
  if (count > 0) return;

  // Demo users
  const demos = [
    { email: 'demo-owner@ijarabot.uz', name: 'Demo Owner', role: 'owner' as const, password: 'Owner1234' },
    { email: 'demo-tenant@ijarabot.uz', name: 'Demo Tenant', role: 'tenant' as const, password: 'Tenant1234' },
  ];
  for (const d of demos) {
    const exists = await db.users.where('email').equals(d.email).first();
    if (!exists) {
      const passwordHash = await hashPassword(d.password);
      const id = uid();
      await db.users.add({
        id, email: d.email, name: d.name, passwordHash, role: d.role,
        language: 'uz', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        emailVerified: false,
      });
      if (d.role === 'owner') {
        await db.ownerProfiles.add({ id: uid(), userId: id, name: d.name, description: '', lang: 'uz', createdAt: new Date().toISOString() });
      } else {
        await db.tenantProfiles.add({ id: uid(), userId: id, name: d.name, preferredLocations: [], categories: [], amenities: [], language: 'uz', createdAt: new Date().toISOString() });
      }
    }
  }


  const owners = Array.from({ length: 15 }, (_, i) => ({
    id: uid(),
    name: `IjaraBot Owner ${i + 1}`,
    description: 'Realistic sample owner profile for demo.',
    lang: 'uz' as const,
    createdAt: new Date().toISOString(),
  }));
  await db.ownerProfiles.bulkAdd(owners);

  const tenants = Array.from({ length: 10 }, (_, i) => ({
    id: uid(),
    name: `Tenant ${i + 1}`,
    preferredLocations: ['Toshkent', 'Samarqand'],
    categories: ['apartment','studio'],
    amenities: ['wifi','furniture'],
    language: 'uz' as const,
    createdAt: new Date().toISOString(),
  }));
  await db.tenantProfiles.bulkAdd(tenants);

  const allCats: PropertyCategory[] = [
    'apartment','studio','private_house','courtyard_house','villa','room',
    'office','shop','retail','warehouse','commercial_building','coworking',
  ];

  const properties: Property[] = [];
  for (let i = 0; i < 120; i++) {
    const loc = pick(UZ_LOCATIONS);
    const cat = pick(allCats);
    const isComm = COMMERCIAL.has(cat);
    const titleObj = pick(TITLES[cat]);
    const area = isComm ? rInt(30, 400) : rInt(25, 300);
    const price = isComm ? rInt(2, 25) * 1_000_000 : rInt(2, 15) * 1_000_000;

    // Category-matched gallery — unique per listing via seed `i`
    const images = galleryFor(cat, i);

    const base = {
      id: uid(),
      ownerId: pick(owners).id,
      title: `${titleObj.uz} — ${loc.city}${loc.district ? ', ' + loc.district : ''}`,
      description: `${titleObj.uz} ${loc.city}${loc.district ? ' tumani ' + loc.district : ''}da joylashgan. ${loc.region}. ${isComm ? 'Tijorat maqsadida foydalanish uchun qulay.' : 'Oila yoki yakka shaxs uchun qulay.'} Barcha asosiy qulayliklar mavjud.`,
      category: cat,
      country: 'UZ' as const,
      region: loc.region,
      district: loc.district,
      city: loc.city,
      latitude: loc.lat + (Math.random() - 0.5) * 0.008,
      longitude: loc.lng + (Math.random() - 0.5) * 0.008,
      locationPrecision: 'approximate' as const,
      areaTotal: area,
      rentalPrice: price,
      currency: 'UZS' as const,
      rentalPeriod: 'monthly' as const,
      deposit: price,
      commission: Math.round(price * 0.5),
      utilityEstimate: rInt(300, 800) * 1000,
      maintenance: isComm ? rInt(200, 500) * 1000 : 0,
      minDuration: rInt(1, 6),
      availabilityDate: new Date(Date.now() + rInt(1, 30) * 86400000).toISOString(),
      amenities: isComm ? pickN(AMENITIES_COM, rInt(3, 6)) : pickN(AMENITIES_RES, rInt(3, 7)),
      images,
      status: pick(['available','available','available','published','reserved'] as const),
      isSample: true,
      createdAt: new Date(Date.now() - rInt(1, 60) * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isComm) {
      properties.push({
        ...base, kind: 'commercial',
        workspaces: rInt(1, 50),
        entranceType: pick(['street','lobby','yard','dedicated'] as const),
        hasReception: Math.random() > 0.4,
        hasStorage: Math.random() > 0.5,
        internetInfrastructure: pick(['none','fiber','shared'] as const),
      });
    } else {
      properties.push({
        ...base, kind: 'residential',
        rooms: rInt(1, 6), bedrooms: rInt(1, 5), bathrooms: rInt(1, 3),
        floor: rInt(1, 12), totalFloors: rInt(3, 16),
        furnishing: pick(['unfurnished','semi','furnished'] as const),
        hasBalcony: Math.random() > 0.4,
        hasGarden: cat === 'courtyard_house' || cat === 'villa' || Math.random() > 0.8,
        hasElevator: Math.random() > 0.5,
      });
    }
  }
  await db.properties.bulkAdd(properties);
  console.log('Seeded', properties.length, 'realistic properties with matched images');
}
