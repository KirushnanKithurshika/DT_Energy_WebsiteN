import type { ProductId } from "./products";

export interface Partner {
  name: string;
  logo: string;
}

export interface EquipmentBrand extends Partner {
  productId: ProductId;
}

export const equipmentBrands: readonly EquipmentBrand[] = [
  { name: "JA Solar", logo: "ja-solar.webp", productId: "solar-panels" },
  { name: "Ulica Solar", logo: "ulica-solar.webp", productId: "solar-panels" },
  { name: "Phono Solar", logo: "phono-solar.webp", productId: "solar-panels" },
  { name: "Solis", logo: "solis.webp", productId: "inverters" },
  { name: "SF Batteries", logo: "sf-batteries.webp", productId: "batteries" },
  { name: "Panasonic", logo: "panasonic.webp", productId: "batteries" },
  { name: "FoxESS", logo: "foxess.webp", productId: "inverters" },
  { name: "Energynet", logo: "energynet.webp", productId: "batteries" },
  { name: "Huawei", logo: "huawei.webp", productId: "inverters" },
  { name: "Midea", logo: "midea.webp", productId: "air-conditioners" },
];

export const banks: readonly Partner[] = [
  { name: "Commercial Bank", logo: "commercial-bank.webp" },
  { name: "Bank of Ceylon", logo: "bank-of-ceylon.webp" },
  { name: "Hatton National Bank", logo: "hnb.webp" },
  { name: "People's Bank", logo: "peoples-bank.webp" },
  { name: "Sampath Bank", logo: "sampath-bank.webp" },
  { name: "NDB Bank", logo: "ndb.webp" },
  { name: "SDB Bank", logo: "sdb-bank.webp" },
  { name: "Seylan Bank", logo: "seylan-bank.webp" },
  { name: "HSBC", logo: "hsbc.webp" },
];

export const authorities: readonly Partner[] = [
  { name: "Sri Lanka Sustainable Energy Authority", logo: "slsea.webp" },
  { name: "Ceylon Electricity Board", logo: "ceb.webp" },
];
