export const SPORTS = [
  'Skiing', 'Snowboarding', 'Climbing', 'Bouldering', 'Running',
  'Cycling', 'Gym', 'Hiking', 'Diving', 'Trampolining',
  'Camping', 'Sauna/Recovery', 'General'
] as const;

export const CATEGORIES = [
  'Skis', 'Boots', 'Bindings', 'Poles', 'Helmet', 'Goggles',
  'Board', 'Harness', 'Rope', 'Carabiner', 'Shoes', 'Backpack',
  'Jacket', 'Pants', 'Gloves', 'Watch', 'GPS', 'Headlamp',
  'Tent', 'Sleeping Bag', 'Stove', 'Mask', 'Fins', 'Wetsuit',
  'Belt', 'Straps', 'Chalk Bag', 'Mat', 'Accessories', 'Other'
] as const;

export const EQUIPMENT_STATUSES = [
  'Ready', 'Needs service', 'Overdue', 'Broken', 'Missing', 'Retired', 'Loaned out'
] as const;

export const CONDITION_GRADES = [
  'New', 'Excellent', 'Good', 'Worn', 'Needs repair', 'Unsafe'
] as const;

export const SERVICE_TYPES = [
  'Ski edge sharpening', 'Ski wax', 'Binding check', 'Bike tune-up',
  'Climbing shoe resole', 'Helmet replacement check', 'Harness inspection',
  'Running shoe mileage review', 'Watch service', 'General safety check',
  'General maintenance', 'Repair', 'Full service', 'Cleaning', 'Other'
] as const;

export const VENDOR_TYPES = [
  'Retailer', 'Online Store', 'Service Shop', 'Manufacturer', 'Rental', 'Other'
] as const;

export const CURRENCIES = [
  'EUR', 'USD', 'GBP', 'CHF', 'AUD', 'CAD', 'NOK', 'SEK', 'DKK'
] as const;

export const STATUS_COLORS: Record<string, { bg: string; text: string; glow: string; dot: string }> = {
  'Ready': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', glow: 'shadow-emerald-500/20', dot: 'bg-emerald-400' },
  'Needs service': { bg: 'bg-amber-500/10', text: 'text-amber-400', glow: 'shadow-amber-500/20', dot: 'bg-amber-400' },
  'Overdue': { bg: 'bg-red-500/10', text: 'text-red-400', glow: 'shadow-red-500/20', dot: 'bg-red-400' },
  'Broken': { bg: 'bg-red-600/10', text: 'text-red-500', glow: 'shadow-red-600/20', dot: 'bg-red-500' },
  'Missing': { bg: 'bg-purple-500/10', text: 'text-purple-400', glow: 'shadow-purple-500/20', dot: 'bg-purple-400' },
  'Retired': { bg: 'bg-zinc-500/10', text: 'text-zinc-400', glow: 'shadow-zinc-500/20', dot: 'bg-zinc-400' },
  'Loaned out': { bg: 'bg-blue-500/10', text: 'text-blue-400', glow: 'shadow-blue-500/20', dot: 'bg-blue-400' },
};

export const CONDITION_COLORS: Record<string, { bg: string; text: string }> = {
  'New': { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  'Excellent': { bg: 'bg-emerald-500/10', text: 'text-emerald-300' },
  'Good': { bg: 'bg-sky-500/10', text: 'text-sky-400' },
  'Worn': { bg: 'bg-amber-500/10', text: 'text-amber-400' },
  'Needs repair': { bg: 'bg-orange-500/10', text: 'text-orange-400' },
  'Unsafe': { bg: 'bg-red-500/10', text: 'text-red-400' },
};

export type Sport = typeof SPORTS[number];
export type Category = typeof CATEGORIES[number];
export type EquipmentStatus = typeof EQUIPMENT_STATUSES[number];
export type ConditionGrade = typeof CONDITION_GRADES[number];
export type ServiceType = typeof SERVICE_TYPES[number];
export type VendorType = typeof VENDOR_TYPES[number];
export type Currency = typeof CURRENCIES[number];
