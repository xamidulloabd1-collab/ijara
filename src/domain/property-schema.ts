import { z } from 'zod';

export const PropertyCategory = z.enum([
  'apartment','studio','private_house','courtyard_house','villa','room',
  'office','shop','retail','warehouse','commercial_building','coworking',
]);
export type PropertyCategory = z.infer<typeof PropertyCategory>;

export const StatusSchema = z.enum([
  'draft','published','available','reserved','rented','paused','archived',
]);
export type ListingStatus = z.infer<typeof StatusSchema>;

const Base = z.object({
  id: z.string(),
  ownerId: z.string(),
  title: z.string().min(3).max(120),
  description: z.string().max(4000),
  category: PropertyCategory,
  country: z.literal('UZ'),
  region: z.string().min(1),
  district: z.string().optional(),
  city: z.string().min(1),
  publicAddress: z.string().optional(),
  privateAddress: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  locationPrecision: z.enum(['approximate','neighborhood','exact']).default('approximate'),
  areaTotal: z.number().positive(),
  rentalPrice: z.number().positive(),
  currency: z.enum(['UZS','USD','EUR','RUB','KZT']),
  rentalPeriod: z.enum(['daily','weekly','monthly','annual']),
  deposit: z.number().nonnegative().default(0),
  commission: z.number().nonnegative().default(0),
  utilityEstimate: z.number().nonnegative().default(0),
  maintenance: z.number().nonnegative().default(0),
  minDuration: z.number().int().positive().default(1),
  availabilityDate: z.string(),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  status: StatusSchema.default('draft'),
  isSample: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const ResidentialSchema = Base.extend({
  kind: z.literal('residential'),
  rooms: z.number().int().nonnegative().optional(),
  bedrooms: z.number().int().nonnegative().optional(),
  bathrooms: z.number().int().nonnegative().optional(),
  floor: z.number().int().optional(),
  totalFloors: z.number().int().optional(),
  furnishing: z.enum(['unfurnished','semi','furnished']).optional(),
  hasBalcony: z.boolean().optional(),
  hasGarden: z.boolean().optional(),
  hasElevator: z.boolean().optional(),
});

export const CommercialSchema = Base.extend({
  kind: z.literal('commercial'),
  workspaces: z.number().int().nonnegative().optional(),
  entranceType: z.enum(['street','lobby','yard','dedicated']).optional(),
  hasReception: z.boolean().optional(),
  hasStorage: z.boolean().optional(),
  internetInfrastructure: z.enum(['none','fiber','shared']).optional(),
});

export const PropertySchema = z.discriminatedUnion('kind', [ResidentialSchema, CommercialSchema]);
export type Property = z.infer<typeof PropertySchema>;
export type ResidentialProperty = z.infer<typeof ResidentialSchema>;
export type CommercialProperty  = z.infer<typeof CommercialSchema>;

export const isResidential = (p: Property): p is ResidentialProperty => p.kind === 'residential';
export const isCommercial  = (p: Property): p is CommercialProperty  => p.kind === 'commercial';
