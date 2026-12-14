// Real Uzbekistan cities & districts with approximate coordinates
export interface UzLocation {
  region: string;
  city: string;
  district?: string;
  lat: number;
  lng: number;
}

export const UZ_LOCATIONS: UzLocation[] = [
  // Toshkent shahri — real tumanlar
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Chilonzor', lat: 41.2856, lng: 69.2033 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Yunusobod', lat: 41.3456, lng: 69.2872 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Mirzo Ulug‘bek', lat: 41.3244, lng: 69.3356 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Yakkasaroy', lat: 41.2886, lng: 69.2664 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Shayxontohur', lat: 41.3261, lng: 69.2297 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Olmazor', lat: 41.3558, lng: 69.2281 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Sergeli', lat: 41.2231, lng: 69.2200 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Mirobod', lat: 41.2833, lng: 69.2833 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Yashnobod', lat: 41.2961, lng: 69.3236 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Uchtepa', lat: 41.2764, lng: 69.1706 },
  { region: 'Toshkent shahri', city: 'Toshkent', district: 'Bektemir', lat: 41.2269, lng: 69.3258 },

  // Toshkent viloyati
  { region: 'Toshkent viloyati', city: 'Chirchiq', lat: 41.4689, lng: 69.5822 },
  { region: 'Toshkent viloyati', city: 'Angren', lat: 41.0167, lng: 70.1436 },
  { region: 'Toshkent viloyati', city: 'Olmaliq', lat: 40.8447, lng: 69.5986 },
  { region: 'Toshkent viloyati', city: 'Bekobod', lat: 40.2206, lng: 69.2714 },
  { region: 'Toshkent viloyati', city: 'Nurafshon', lat: 41.0167, lng: 69.3500 },

  // Samarqand
  { region: 'Samarqand', city: 'Samarqand', district: 'Registon', lat: 39.6547, lng: 66.9597 },
  { region: 'Samarqand', city: 'Samarqand', district: 'Siyob', lat: 39.6614, lng: 66.9733 },
  { region: 'Samarqand', city: 'Samarqand', district: 'Sattepo', lat: 39.6403, lng: 66.9436 },
  { region: 'Samarqand', city: 'Kattaqo‘rg‘on', lat: 39.8986, lng: 66.2561 },

  // Buxoro
  { region: 'Buxoro', city: 'Buxoro', district: 'Markaz', lat: 39.7747, lng: 64.4286 },
  { region: 'Buxoro', city: 'Buxoro', district: 'Minor', lat: 39.7736, lng: 64.4192 },
  { region: 'Buxoro', city: 'G‘ijduvon', lat: 40.1, lng: 64.6833 },

  // Qashqadaryo
  { region: 'Qashqadaryo', city: 'Qarshi', district: 'Markaz', lat: 38.8667, lng: 65.8 },
  { region: 'Qashqadaryo', city: 'G‘uzor', lat: 38.6167, lng: 66.25 },
  { region: 'Qashqadaryo', city: 'Shahrisabz', lat: 39.0572, lng: 66.8344 },

  // Farg‘ona
  { region: 'Farg‘ona', city: 'Farg‘ona', lat: 40.3864, lng: 71.7864 },
  { region: 'Farg‘ona', city: 'Qo‘qon', lat: 40.5286, lng: 70.9425 },
  { region: 'Farg‘ona', city: 'Marg‘ilon', lat: 40.4711, lng: 71.7247 },

  // Namangan
  { region: 'Namangan', city: 'Namangan', lat: 40.9983, lng: 71.6726 },
  { region: 'Namangan', city: 'Chust', lat: 40.9997, lng: 71.2342 },

  // Andijon
  { region: 'Andijon', city: 'Andijon', lat: 40.7833, lng: 72.35 },
  { region: 'Andijon', city: 'Asaka', lat: 40.6417, lng: 72.2358 },

  // Xorazm
  { region: 'Xorazm', city: 'Urganch', lat: 41.55, lng: 60.6333 },
  { region: 'Xorazm', city: 'Xiva', lat: 41.3778, lng: 60.3644 },

  // Navoiy
  { region: 'Navoiy', city: 'Navoiy', lat: 40.0844, lng: 65.3792 },
  { region: 'Navoiy', city: 'Zarafshon', lat: 41.5864, lng: 64.2022 },

  // Surxondaryo
  { region: 'Surxondaryo', city: 'Termiz', lat: 37.2242, lng: 67.2783 },
  { region: 'Surxondaryo', city: 'Denov', lat: 38.2667, lng: 67.9 },

  // Jizzax
  { region: 'Jizzax', city: 'Jizzax', lat: 40.1158, lng: 67.8422 },

  // Sirdaryo
  { region: 'Sirdaryo', city: 'Guliston', lat: 40.4897, lng: 68.7842 },
  { region: 'Sirdaryo', city: 'Yangiyer', lat: 40.2667, lng: 68.8167 },

  // Qoraqalpog‘iston
  { region: 'Qoraqalpog‘iston', city: 'Nukus', lat: 42.4531, lng: 59.6103 },
  { region: 'Qoraqalpog‘iston', city: 'Qo‘ng‘irot', lat: 43.0667, lng: 58.9 },
];

export const ALL_REGIONS = [...new Set(UZ_LOCATIONS.map(l => l.region))];
export const CITIES_BY_REGION: Record<string, string[]> = UZ_LOCATIONS.reduce((acc, l) => {
  if (!acc[l.region]) acc[l.region] = [];
  if (!acc[l.region].includes(l.city)) acc[l.region].push(l.city);
  return acc;
}, {} as Record<string, string[]>);
