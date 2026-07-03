/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  subdomain?: string;
  logoUrl?: string;
  bannerUrl?: string;
  primaryColor: string; // e.g., "#0f172a"
  secondaryColor: string; // e.g., "#3b82f6"
  plan: "basic" | "pro" | "premium";
  address: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  instagramUrl?: string;
  facebookUrl?: string;
  workingHours: {
    weekdays: string; // e.g., "08:00 - 18:00"
    saturdays: string; // e.g., "08:00 - 14:00"
    sundays: string; // e.g., "Fechado"
  };
  defaultServiceTime: number; // in minutes, e.g., 60
  currency: "BRL" | "USD";
  dateFormat: "DD/MM/YYYY" | "YYYY-MM-DD";
  timezone: string;
}

export interface User {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "financial" | "operator" | "worker" | "client";
  permissions: string[]; // e.g., ["dashboard", "sales", "os_edit", "settings"]
  active: boolean;
  password?: string;
}

export interface Client {
  id: string;
  tenantId: string;
  name: string;
  cpf?: string;
  email?: string;
  phone: string;
  address?: string;
  notes?: string;
  loyaltyPoints: number;
  active: boolean;
  createdAt: string;
  // Sleek Interface Extended Fields
  type?: "PF" | "PJ";
  companyName?: string;
  tradeName?: string;
  cnpj?: string;
  rg?: string;
  birthDate?: string;
  gender?: string;
  civilStatus?: string;
  whatsapp?: string;
  cep?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  country?: string;
  avatarUrl?: string;
  tags?: string[]; // VIP, Empresa, Parceiro, Inadimplente, etc.
  attachments?: { name: string; url: string; date: string }[];
}

export interface Vehicle {
  id: string;
  tenantId: string;
  clientId: string; // owner
  brand: string; // e.g., Toyota
  model: string; // e.g., Corolla
  plate: string; // e.g., ABC-1234 or ABC1D23
  color: string; // e.g., Preto
  year?: number;
  notes?: string;
  // Sleek Interface Extended Fields
  version?: string;
  modelYear?: number;
  fuelType?: string;
  chassis?: string;
  renavam?: string;
  mileage?: number;
  vehicleType?: "car" | "suv" | "motorcycle" | "truck" | "other";
  engineType?: string;
  gearbox?: string;
  mainPhoto?: string;
  additionalPhotos?: string[];
  observations?: string;
}

export interface ServiceItem {
  id: string;
  tenantId?: string;
  name: string;
  price: number;
  duration: number; // in minutes
  commissionRate: number; // percentage, e.g. 30 for 30%
  // Sleek Interface Extended Fields
  category?: string;
  code?: string;
  guaranteeDays?: number;
  productsConsumed?: string[];
  active?: boolean;
}

export interface ServicePackage {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  servicesInclusos: string[]; // ServiceItem IDs
  price: number;
  validUntil: string;
  imageUrl?: string;
  active: boolean;
}

export interface Booking {
  id: string;
  tenantId: string;
  clientId: string;
  vehicleId: string;
  serviceId?: string;
  packageId?: string;
  date: string;
  time: string;
  staffId?: string;
  boxId?: string; // e.g., "Box 1"
  status: "scheduled" | "confirmed" | "waiting" | "cancelled" | "completed";
  notes?: string;
  createdAt: string;
}

export interface VehicleDamage {
  id: string;
  type: string; // "scratch" | "dent" | "crack" | "tear" | "stain" | "other"
  description: string;
  location: string; // e.g., "Front door", "Left bumper"
  severity: "low" | "medium" | "high";
  photos?: string[];
  x: number; // visual coordinate x% (0 to 100)
  y: number; // visual coordinate y% (0 to 100)
  workerId?: string;
  createdAt: string;
}

export interface ProductItem {
  id: string;
  tenantId?: string;
  sku: string;
  category: string;
  name: string;
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
}

export interface OSItem {
  type: "service" | "product";
  itemId: string;
  name: string;
  quantity: number;
  price: number;
  workerId?: string; // staff assigned
}

export interface ChecklistItem {
  id: string;
  name: string;
  status: "ok" | "damaged" | "na" | "attention" | "absent";
  notes?: string;
}

export interface VehicleChecklist {
  id: string;
  tenantId: string;
  vehicleId: string;
  items: ChecklistItem[];
  photos: string[]; // Mock links or base64
  signatureUrl?: string;
  fuelLevel: "E" | "1/4" | "1/2" | "3/4" | "F";
  odometer?: number;
  observations?: string;
  createdAt: string;
  // Sleek Interface Extended Checklist Fields
  damages?: VehicleDamage[];
  signatureIP?: string;
  signatureDevice?: string;
  signatureGeo?: string;
  photosBefore?: string[];
  photosAfter?: string[];
  type?: "entrance" | "exit";
}

export interface ServiceOrder {
  id: string;
  tenantId: string;
  clientId: string;
  vehicleId: string;
  status: string; // Dynamic status phases
  items: OSItem[];
  checklistId?: string;
  subtotal: number;
  discount: number;
  total: number;
  paymentStatus: "pending" | "paid" | "partial";
  paymentMethod?: "money" | "credit_card" | "debit_card" | "pix" | "invoice";
  notes?: string;
  deliveryForecast?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialRecord {
  id: string;
  tenantId: string;
  type: "revenue" | "expense";
  category: string; // e.g., "Serviço", "Aluguel", "Produtos", "Água/Luz"
  description: string;
  amount: number;
  date: string;
  status: "paid" | "pending";
  paymentMethod?: string;
  orderId?: string; // if linked to a sales order
}

export interface Sale {
  id: string;
  tenantId: string;
  items: OSItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
}

export interface Coupon {
  id: string;
  tenantId: string;
  code: string;
  discountType: "percentage" | "fixed" | "free_shipping" | "free_product" | "free_service" | "cashback";
  value: number;
  minOrderValue?: number;
  expiryDate: string;
  active: boolean;
  // Extended fields for richer coupon configurations
  description?: string;
  imageUrl?: string;
  maxDiscountValue?: number;
  usageLimit?: number;
  usageCount?: number;
  limitPerClient?: number;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  isPublic?: boolean;
  isExclusive?: boolean;
  applicableTo?: "services" | "products" | "categories" | "all";
  applicableIds?: string[];
}

export interface LoyaltyCampaign {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  imageUrl?: string;
  status: "active" | "inactive";
  startDate: string;
  endDate: string;
  rewardValidityDays: number;
  type: "wash" | "service" | "product" | "value_spent" | "visits" | "points";
  targetQuantity: number;
  rewardType: string;
  rewardName: string;
  rewardValue?: number;
  rewardQty?: number;
  rewardValidity?: number; // Days
  rewardNotes?: string;
}

export interface LoyaltyCard {
  id: string;
  tenantId: string;
  clientId: string;
  campaignId: string;
  stampsCount: number;
  pointsAccumulated: number;
  valueSpent: number;
  visitsCount: number;
  createdAt: string;
  updatedAt: string;
  status: "active" | "completed";
}

export interface LoyaltyReward {
  id: string;
  tenantId: string;
  clientId: string;
  campaignId: string;
  rewardName: string;
  voucherCode: string;
  status: "available" | "redeemed" | "expired";
  createdAt: string;
  redeemedAt?: string;
  staffId?: string;
  orderId?: string;
  expiryDate?: string;
}

export interface CashbackCampaign {
  id: string;
  tenantId: string;
  name: string;
  minPurchase: number;
  cashbackPercentage: number;
  maxCashback?: number;
  validityDays: number;
  active: boolean;
}

export interface ClientCashback {
  id: string;
  tenantId: string;
  clientId: string;
  balance: number;
}

export interface LoyaltyHistoryItem {
  id: string;
  tenantId: string;
  clientId: string;
  type: "stamp" | "points" | "cashback_earn" | "cashback_spend" | "reward_earn" | "reward_spend" | "coupon_use";
  description: string;
  amount: number; // point change, cashback change, stamp change, etc.
  date: string;
  orderId?: string;
}

export interface Notification {
  id: string;
  tenantId: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  read: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  tenantId: string;
  subject: string;
  description: string;
  category: "finance" | "bug" | "feature" | "other";
  status: "open" | "in_progress" | "closed";
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  tenantId: string;
  userId: string;
  userName: string;
  action: string; // e.g., "Criou OS #1002"
  module: string; // e.g., "Financeiro", "PDV", "Clientes"
  ipAddress: string;
  createdAt: string;
}
