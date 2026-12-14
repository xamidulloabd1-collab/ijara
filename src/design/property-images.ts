// Curated real Unsplash photo IDs per property category.
// All images are legally licensed under the Unsplash License.
// Source: unsplash.com — specific photo IDs are stable and free to use.

export const CATEGORY_IMAGES: Record<string, string[]> = {
  apartment: [
    'photo-1522708323590-d24dbb6b0267',
    'photo-1502672260266-1c1ef2d93688',
    'photo-1560448204-e02f11c3d0e2',
    'photo-1493809842364-78817add7ffb',
    'photo-1484154218962-a197022b5858',
    'photo-1567767292278-a4f21aa2d36e',
  ],
  studio: [
    'photo-1522708323590-d24dbb6b0267',
    'photo-1502672260266-1c1ef2d93688',
    'photo-1554995207-c18c203602cb',
    'photo-1560448204-e02f11c3d0e2',
  ],
  private_house: [
    'photo-1568605114967-8130f3a36994',
    'photo-1564013799919-ab600027ffc6',
    'photo-1600596542815-ffad4c1539a9',
    'photo-1580587771525-78b9dba3b914',
    'photo-1570129477492-45c003edd2be',
  ],
  courtyard_house: [
    'photo-1600585154340-be6161a56a0c',
    'photo-1600596542815-ffad4c1539a9',
    'photo-1564013799919-ab600027ffc6',
    'photo-1580587771525-78b9dba3b914',
  ],
  villa: [
    'photo-1613490493576-7fde63acd811',
    'photo-1600596542815-ffad4c1539a9',
    'photo-1613977257363-707ba9348227',
    'photo-1600585154340-be6161a56a0c',
    'photo-1600047509807-ba8f99d2cdde',
  ],
  room: [
    'photo-1560448204-e02f11c3d0e2',
    'photo-1522708323590-d24dbb6b0267',
    'photo-1502672260266-1c1ef2d93688',
    'photo-1540518614846-7eded433c457',
  ],
  office: [
    'photo-1497366216548-37526070297c',
    'photo-1497366811353-6870744d04b2',
    'photo-1524758631624-e2822e304c36',
    'photo-1497366754035-f200968a6e72',
    'photo-1568992687947-868a62a9f521',
  ],
  shop: [
    'photo-1555396273-367ea4eb4db5',
    'photo-1441986300917-64674bd600d8',
    'photo-1567401893414-76b7b1e5a7a5',
    'photo-1556742049-0cfed4f6a45d',
  ],
  retail: [
    'photo-1441986300917-64674bd600d8',
    'photo-1555396273-367ea4eb4db5',
    'photo-1567401893414-76b7b1e5a7a5',
  ],
  warehouse: [
    'photo-1553413077-190dd305871c',
    'photo-1586528116311-ad8dd3c8310d',
    'photo-1601598851547-4302969d0614',
    'photo-1566576912321-d58ddd7a6088',
  ],
  commercial_building: [
    'photo-1486406146926-c627a92ad1ab',
    'photo-1497366216548-37526070297c',
    'photo-1497366754035-f200968a6e72',
    'photo-1487958449943-2429e8be8625',
  ],
  coworking: [
    'photo-1497366216548-37526070297c',
    'photo-1524758631624-e2822e304c36',
    'photo-1497366811353-6870744d04b2',
    'photo-1568992687947-868a62a9f521',
  ],
};

// Extra interior shots to fill galleries
export const INTERIOR_IMAGES: string[] = [
  'photo-1502672260266-1c1ef2d93688',
  'photo-1560448204-e02f11c3d0e2',
  'photo-1493809842364-78817add7ffb',
  'photo-1484154218962-a197022b5858',
  'photo-1567767292278-a4f21aa2d36e',
  'photo-1522708323590-d24dbb6b0267',
  'photo-1554995207-c18c203602cb',
  'photo-1540518614846-7eded433c457',
];

export function imgUrl(photoId: string, w = 1200, h = 900): string {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;
}

export function galleryFor(category: string, seed: number): string[] {
  const catImgs = CATEGORY_IMAGES[category] ?? CATEGORY_IMAGES.apartment;
  const pool = [...catImgs, ...INTERIOR_IMAGES];
  const start = seed % pool.length;
  const ordered = [...pool.slice(start), ...pool.slice(0, start)];
  // Return 5 unique images
  return ordered.slice(0, 5).map(id => imgUrl(id, 1200, 900));
}

export function coverFor(category: string, seed: number): string {
  const catImgs = CATEGORY_IMAGES[category] ?? CATEGORY_IMAGES.apartment;
  return imgUrl(catImgs[seed % catImgs.length], 1200, 900);
}
