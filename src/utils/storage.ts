/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Tenant,
  Client,
  Vehicle,
  ServiceItem,
  ProductItem,
  ServiceOrder,
  FinancialRecord,
  Coupon,
  Notification,
  SupportTicket,
  ActivityLog,
  User,
  VehicleChecklist,
  LoyaltyCampaign,
  LoyaltyCard,
  LoyaltyReward,
  CashbackCampaign,
  ClientCashback,
  LoyaltyHistoryItem
} from "../types";

// Key for LocalStorage
const STORAGE_KEY = "erp_automotive_db_v1";

interface DatabaseState {
  tenants: Tenant[];
  clients: Client[];
  vehicles: Vehicle[];
  services: ServiceItem[];
  products: ProductItem[];
  serviceOrders: ServiceOrder[];
  checklists: VehicleChecklist[];
  financials: FinancialRecord[];
  coupons: Coupon[];
  notifications: Notification[];
  supportTickets: SupportTicket[];
  activityLogs: ActivityLog[];
  currentUser: User | null;
  users: User[];
  loyaltyCampaigns: LoyaltyCampaign[];
  loyaltyCards: LoyaltyCard[];
  loyaltyRewards: LoyaltyReward[];
  cashbackCampaigns: CashbackCampaign[];
  clientCashbacks: ClientCashback[];
  loyaltyHistory: LoyaltyHistoryItem[];
}

const defaultTenants: Tenant[] = [
  {
    id: "tenant-1",
    name: "Elite Car Detailing",
    slug: "elite",
    logoUrl: "",
    bannerUrl: "",
    primaryColor: "#0f172a", // Slate 900
    secondaryColor: "#3b82f6", // Blue 500
    plan: "premium",
    address: "Av. das Nações Unidas, 12500 - Brooklin, São Paulo - SP",
    phone: "(11) 98765-4321",
    email: "contato@elitedetailing.com.br",
    whatsappNumber: "5511987654321",
    instagramUrl: "https://instagram.com/elitedetailing",
    facebookUrl: "https://facebook.com/elitedetailing",
    workingHours: {
      weekdays: "08:00 - 18:00",
      saturdays: "08:00 - 16:00",
      sundays: "Fechado"
    },
    defaultServiceTime: 90,
    currency: "BRL",
    dateFormat: "DD/MM/YYYY",
    timezone: "America/Sao_Paulo"
  },
  {
    id: "tenant-2",
    name: "Lava Jato Express",
    slug: "express",
    logoUrl: "",
    bannerUrl: "",
    primaryColor: "#1e3a8a", // Blue 900
    secondaryColor: "#10b981", // Emerald 500
    plan: "pro",
    address: "Rua das Amoreiras, 450 - Centro, Campinas - SP",
    phone: "(19) 99888-7766",
    email: "suporte@lavaexpress.com",
    whatsappNumber: "5519998887766",
    workingHours: {
      weekdays: "07:30 - 18:00",
      saturdays: "07:30 - 17:00",
      sundays: "08:00 - 12:00"
    },
    defaultServiceTime: 45,
    currency: "BRL",
    dateFormat: "DD/MM/YYYY",
    timezone: "America/Sao_Paulo"
  }
];

const defaultUsers: User[] = [
  {
    id: "user-admin-1",
    tenantId: "tenant-1",
    name: "Guilherme Santos",
    email: "admin@elite.com",
    role: "admin",
    permissions: ["dashboard", "calendar", "clients", "vehicles", "os", "checklist", "finance", "pdv", "inventory", "staff", "crm", "reports", "settings", "support"],
    active: true,
    password: "admin123"
  },
  {
    id: "user-admin-2",
    tenantId: "tenant-2",
    name: "Marcos Oliveira",
    email: "admin@express.com",
    role: "admin",
    permissions: ["dashboard", "calendar", "clients", "vehicles", "os", "checklist", "finance", "pdv", "inventory", "staff", "crm", "reports", "settings", "support"],
    active: true,
    password: "admin123"
  }
];

const defaultClients: Client[] = [
  // Tenant 1 (Elite)
  { id: "c-1", tenantId: "tenant-1", name: "José Carlos Silva", cpf: "123.456.789-00", email: "jose@email.com", phone: "(11) 99999-1111", address: "Rua Pamplona, 1020 - Jardins, São Paulo", loyaltyPoints: 120, active: true, createdAt: "2026-06-01" },
  { id: "c-2", tenantId: "tenant-1", name: "Mariana Medeiros", cpf: "234.567.890-11", email: "mariana@email.com", phone: "(11) 99999-2222", address: "Al. Lorena, 450 - Jardins, São Paulo", loyaltyPoints: 350, active: true, createdAt: "2026-06-05" },
  { id: "c-3", tenantId: "tenant-1", name: "Ricardo Almeida", cpf: "345.678.901-22", email: "ricardo@email.com", phone: "(11) 99999-3333", address: "Rua Augusta, 1800 - Consolação, São Paulo", loyaltyPoints: 40, active: true, createdAt: "2026-06-10" },
  { id: "c-4", tenantId: "tenant-1", name: "Patrícia Costa", cpf: "456.789.012-33", email: "patricia@email.com", phone: "(11) 98888-4444", address: "Av. Paulista, 200 - Bela Vista, São Paulo", loyaltyPoints: 0, active: false, createdAt: "2026-06-15" },
  { id: "c-5", tenantId: "tenant-1", name: "Bruno Henrique", cpf: "567.890.123-44", email: "bruno@email.com", phone: "(11) 98888-5555", address: "Rua Fradique Coutinho, 89 - Pinheiros, São Paulo", loyaltyPoints: 80, active: true, createdAt: "2026-06-20" },

  // Tenant 2 (Express)
  { id: "c-6", tenantId: "tenant-2", name: "Alexandre Reis", cpf: "678.901.234-55", email: "alexandre@email.com", phone: "(19) 97777-6666", address: "Av. Francisco Glicério, 1420 - Centro, Campinas", loyaltyPoints: 50, active: true, createdAt: "2026-06-02" },
  { id: "c-7", tenantId: "tenant-2", name: "Vanessa Camargo", cpf: "789.012.345-66", email: "vanessa@email.com", phone: "(19) 97777-7777", address: "Rua Barão de Jaguara, 310 - Centro, Campinas", loyaltyPoints: 100, active: true, createdAt: "2026-06-08" }
];

const defaultVehicles: Vehicle[] = [
  // Tenant 1 (Elite)
  { id: "v-1", tenantId: "tenant-1", clientId: "c-1", brand: "Toyota", model: "Corolla Altis", plate: "BRA2E19", color: "Prata", year: 2022, notes: "Sem riscos aparentes, vitrificado anteriormente" },
  { id: "v-2", tenantId: "tenant-1", clientId: "c-2", brand: "BMW", model: "320i M Sport", plate: "ELT8D20", color: "Preto", year: 2023, notes: "Roda dianteira esquerda ralada na borda" },
  { id: "v-3", tenantId: "tenant-1", clientId: "c-3", brand: "Jeep", model: "Compass Longitude", plate: "JEP5C33", color: "Branco", year: 2021, notes: "Massa de asfalto na parte inferior das portas" },
  { id: "v-4", tenantId: "tenant-1", clientId: "c-5", brand: "Honda", model: "Civic Touring", plate: "HND9F99", color: "Cinza", year: 2020, notes: "Possui película protetora nos faróis" },

  // Tenant 2 (Express)
  { id: "v-5", tenantId: "tenant-2", clientId: "c-6", brand: "Chevrolet", model: "Onix LTZ", plate: "ONX4B12", color: "Vermelho", year: 2019, notes: "Friso lateral solto" },
  { id: "v-6", tenantId: "tenant-2", clientId: "c-7", brand: "Volkswagen", model: "T-Cross Highline", plate: "VWX8G78", color: "Azul", year: 2022, notes: "Pequeno amassado na tampa do porta-malas" }
];

const defaultServices: ServiceItem[] = [
  // Tenant 1 (Elite)
  { id: "s-101", name: "Lavagem Detalhada Premium", price: 180, duration: 120, commissionRate: 30 },
  { id: "s-102", name: "Polimento Técnico de Pintura", price: 750, duration: 360, commissionRate: 40 },
  { id: "s-103", name: "Vitrificação de Pintura Gyeon (3 Anos)", price: 1500, duration: 480, commissionRate: 35 },
  { id: "s-104", name: "Higienização Interna Completa + Ozonização", price: 380, duration: 180, commissionRate: 30 },
  { id: "s-105", name: "Limpeza e Hidratação de Bancos de Couro", price: 150, duration: 60, commissionRate: 25 },
  { id: "s-106", name: "Martelinho de Ouro (Por Peça)", price: 250, duration: 120, commissionRate: 50 },

  // Tenant 2 (Express)
  { id: "s-201", name: "Lavagem Simples + Pretinho", price: 50, duration: 30, commissionRate: 20 },
  { id: "s-202", name: "Lavagem Completa (Chassis e Motor)", price: 90, duration: 60, commissionRate: 25 },
  { id: "s-203", name: "Cera Líquida + Aspiração Interna", price: 75, duration: 45, commissionRate: 20 },
  { id: "s-204", name: "Higienização Simples de Bancos", price: 180, duration: 120, commissionRate: 30 }
];

const defaultProducts: ProductItem[] = [
  // Tenant 1 (Elite)
  { id: "p-101", sku: "VNX-BLEND-100", category: "Insumos", name: "Cera de Carnaúba Vonixx Blend 100ml", price: 89.90, costPrice: 45.00, stock: 15, minStock: 5 },
  { id: "p-102", sku: "VNX-PLASTIC-20", category: "Insumos", name: "Vitrificador de Pintura V-Plastic 20ml", price: 189.00, costPrice: 110.00, stock: 8, minStock: 3 },
  { id: "p-103", sku: "SHY-500", category: "Insumos", name: "Pretinho de Pneu Premium Shiny 500ml", price: 45.00, costPrice: 20.00, stock: 2, minStock: 4 }, // Alerta de baixo estoque!
  { id: "p-104", sku: "ELT-VANILLA-SPR", category: "Vitrine", name: "Aromatizante Spray Vanilla Elite", price: 19.90, costPrice: 8.00, stock: 45, minStock: 10 },
  { id: "p-105", sku: "MCF-4040-350", category: "Insumos", name: "Microfibra Premium 40x40 350GSM", price: 15.00, costPrice: 6.00, stock: 80, minStock: 20 },

  // Tenant 2 (Express)
  { id: "p-201", sku: "ATS-SILICONE-200", category: "Vitrine", name: "Silicone em Gel AutoShine 200g", price: 24.90, costPrice: 10.00, stock: 20, minStock: 5 },
  { id: "p-202", sku: "ATS-LAVANDA-GEL", category: "Vitrine", name: "Aromatizante Gel Lavanda", price: 9.90, costPrice: 4.00, stock: 12, minStock: 10 },
  { id: "p-203", sku: "XMP-NEUTRO-5L", category: "Insumos", name: "Xampu Automotivo Neutro 5L", price: 59.90, costPrice: 25.00, stock: 4, minStock: 3 }
];

// Seed some historic financials to make the graphs look spectacular (June/July 2026)
const defaultFinancials: FinancialRecord[] = [
  // Tenant 1 (Elite)
  { id: "f-1", tenantId: "tenant-1", type: "revenue", category: "Serviço", description: "OS #1001 - Corolla Altis", amount: 180.00, date: "2026-06-25", status: "paid", paymentMethod: "pix" },
  { id: "f-2", tenantId: "tenant-1", type: "revenue", category: "Serviço", description: "OS #1002 - BMW 320i", amount: 2250.00, date: "2026-06-26", status: "paid", paymentMethod: "credit_card" },
  { id: "f-3", tenantId: "tenant-1", type: "expense", category: "Aluguel", description: "Aluguel do Galpão Comercial", amount: 2500.00, date: "2026-06-05", status: "paid", paymentMethod: "invoice" },
  { id: "f-4", tenantId: "tenant-1", type: "expense", category: "Insumos", description: "Compra de Shampoos e Toalhas Vonixx", amount: 650.00, date: "2026-06-10", status: "paid", paymentMethod: "credit_card" },
  { id: "f-5", tenantId: "tenant-1", type: "revenue", category: "Venda Direta", description: "Venda de Cera Blend e Microfibra", amount: 104.90, date: "2026-06-28", status: "paid", paymentMethod: "money" },
  { id: "f-6", tenantId: "tenant-1", type: "expense", category: "Água/Luz", description: "Conta de Energia Elétrica", amount: 480.00, date: "2026-06-12", status: "paid", paymentMethod: "pix" },
  
  // July 2026 (Recent)
  { id: "f-7", tenantId: "tenant-1", type: "revenue", category: "Serviço", description: "OS #1003 - Jeep Compass", amount: 750.00, date: "2026-07-01", status: "paid", paymentMethod: "pix" },
  { id: "f-8", tenantId: "tenant-1", type: "revenue", category: "Serviço", description: "OS #1004 - Honda Civic", amount: 380.00, date: "2026-07-02", status: "paid", paymentMethod: "debit_card" },
  { id: "f-9", tenantId: "tenant-1", type: "revenue", category: "Venda Direta", description: "Venda de Aromatizantes Spray (x5)", amount: 99.50, date: "2026-07-02", status: "paid", paymentMethod: "pix" },
  { id: "f-10", tenantId: "tenant-1", type: "expense", category: "Comissão", description: "Comissão Polidor Carlos - OS #1003", amount: 300.00, date: "2026-07-01", status: "paid", paymentMethod: "pix" },
  { id: "f-11", tenantId: "tenant-1", type: "expense", category: "Marketing", description: "Anúncios Meta Ads Campanha de Férias", amount: 400.00, date: "2026-07-02", status: "paid", paymentMethod: "credit_card" },
  { id: "f-12", tenantId: "tenant-1", type: "revenue", category: "Serviço", description: "OS #1005 - BMW 320i", amount: 1650.00, date: "2026-07-03", status: "paid", paymentMethod: "credit_card" },
  { id: "f-13", tenantId: "tenant-1", type: "revenue", category: "Serviço", description: "OS #1006 - Corolla Altis", amount: 150.00, date: "2026-07-03", status: "pending", paymentMethod: "pix" },
  { id: "f-14", tenantId: "tenant-1", type: "expense", category: "Água/Luz", description: "Conta de Água Sabesp", amount: 320.00, date: "2026-07-03", status: "pending" },

  // Tenant 2 (Express)
  { id: "f-15", tenantId: "tenant-2", type: "revenue", category: "Serviço", description: "Lavagem Completa Simples #501", amount: 50.00, date: "2026-07-02", status: "paid", paymentMethod: "pix" },
  { id: "f-16", tenantId: "tenant-2", type: "revenue", category: "Serviço", description: "Lavagem Chassis + Motor #502", amount: 90.00, date: "2026-07-03", status: "paid", paymentMethod: "money" },
  { id: "f-17", tenantId: "tenant-2", type: "expense", category: "Produtos", description: "Compra de xampu neutro galão 5L", amount: 59.90, date: "2026-07-02", status: "paid", paymentMethod: "debit_card" }
];

const defaultServiceOrders: ServiceOrder[] = [
  // Tenant 1 (Elite)
  {
    id: "os-1001",
    tenantId: "tenant-1",
    clientId: "c-1",
    vehicleId: "v-1",
    status: "delivered",
    items: [
      { type: "service", itemId: "s-101", name: "Lavagem Detalhada Premium", quantity: 1, price: 180, workerId: "colab-1" }
    ],
    checklistId: "chk-1",
    subtotal: 180,
    discount: 0,
    total: 180,
    paymentStatus: "paid",
    paymentMethod: "pix",
    notes: "Carro lavado com cera líquida adicional. Cliente elogiou muito.",
    deliveryForecast: "2026-06-25T17:00",
    createdAt: "2026-06-25T10:00:00",
    updatedAt: "2026-06-25T16:30:00"
  },
  {
    id: "os-1002",
    tenantId: "tenant-1",
    clientId: "c-2",
    vehicleId: "v-2",
    status: "delivered",
    items: [
      { type: "service", itemId: "s-102", name: "Polimento Técnico de Pintura", quantity: 1, price: 750, workerId: "colab-2" },
      { type: "service", itemId: "s-103", name: "Vitrificação de Pintura Gyeon (3 Anos)", quantity: 1, price: 1500, workerId: "colab-2" }
    ],
    checklistId: "chk-2",
    subtotal: 2250,
    discount: 0,
    total: 2250,
    paymentStatus: "paid",
    paymentMethod: "credit_card",
    notes: "Serviço de alta complexidade. Vitrificador curado em estufa.",
    deliveryForecast: "2026-06-27T18:00",
    createdAt: "2026-06-26T09:00:00",
    updatedAt: "2026-06-27T17:45:00"
  },
  {
    id: "os-1003",
    tenantId: "tenant-1",
    clientId: "c-3",
    vehicleId: "v-3",
    status: "completed",
    items: [
      { type: "service", itemId: "s-102", name: "Polimento Técnico de Pintura", quantity: 1, price: 750, workerId: "colab-2" }
    ],
    checklistId: "chk-3",
    subtotal: 750,
    discount: 0,
    total: 750,
    paymentStatus: "paid",
    paymentMethod: "pix",
    notes: "Feito polimento para remoção de marcas de asfalto.",
    deliveryForecast: "2026-07-01T17:00",
    createdAt: "2026-07-01T08:30:00",
    updatedAt: "2026-07-01T16:00:00"
  },
  {
    id: "os-1004",
    tenantId: "tenant-1",
    clientId: "c-5",
    vehicleId: "v-4",
    status: "delivered",
    items: [
      { type: "service", itemId: "s-104", name: "Higienização Interna Completa + Ozonização", quantity: 1, price: 380, workerId: "colab-3" }
    ],
    checklistId: "chk-4",
    subtotal: 380,
    discount: 0,
    total: 380,
    paymentStatus: "paid",
    paymentMethod: "debit_card",
    notes: "Odor de cigarro removido totalmente com o gerador de ozônio.",
    deliveryForecast: "2026-07-02T16:00",
    createdAt: "2026-07-02T09:00:00",
    updatedAt: "2026-07-02T15:30:00"
  },
  {
    id: "os-1005",
    tenantId: "tenant-1",
    clientId: "c-2",
    vehicleId: "v-2",
    status: "in_progress",
    items: [
      { type: "service", itemId: "s-103", name: "Vitrificação de Pintura Gyeon (3 Anos)", quantity: 1, price: 1500, workerId: "colab-2" },
      { type: "service", itemId: "s-105", name: "Limpeza e Hidratação de Bancos de Couro", quantity: 1, price: 150, workerId: "colab-1" }
    ],
    checklistId: "chk-5",
    subtotal: 1650,
    discount: 0,
    total: 1650,
    paymentStatus: "paid",
    paymentMethod: "credit_card",
    notes: "Vitrificador aplicando na lataria agora. Bancos já hidratados.",
    deliveryForecast: "2026-07-04T12:00",
    createdAt: "2026-07-03T08:00:00",
    updatedAt: "2026-07-03T11:00:00"
  },
  {
    id: "os-1006",
    tenantId: "tenant-1",
    clientId: "c-1",
    vehicleId: "v-1",
    status: "pending",
    items: [
      { type: "service", itemId: "s-105", name: "Limpeza e Hidratação de Bancos de Couro", quantity: 1, price: 150, workerId: "colab-1" }
    ],
    subtotal: 150,
    discount: 0,
    total: 150,
    paymentStatus: "pending",
    notes: "Carro aguardando entrada na rampa de lavagem secundária.",
    deliveryForecast: "2026-07-03T18:00",
    createdAt: "2026-07-03T09:30:00",
    updatedAt: "2026-07-03T09:30:00"
  }
];

const defaultChecklists: VehicleChecklist[] = [
  {
    id: "chk-1",
    tenantId: "tenant-1",
    vehicleId: "v-1",
    items: [
      { id: "ch-1", name: "Pintura Externa", status: "ok" },
      { id: "ch-2", name: "Riscos ou Amassados", status: "ok" },
      { id: "ch-3", name: "Rodas e Calotas", status: "ok" },
      { id: "ch-4", name: "Estofado Interno", status: "ok" },
      { id: "ch-5", name: "Painel e Multimídia", status: "ok" },
      { id: "ch-6", name: "Vidros e Retrovisores", status: "ok" },
      { id: "ch-7", name: "Acessórios e Ferramentas", status: "ok" }
    ],
    photos: ["https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=600&auto=format&fit=crop&q=60"],
    fuelLevel: "1/2",
    odometer: 45000,
    observations: "Frente impecável",
    createdAt: "2026-06-25T10:05:00"
  },
  {
    id: "chk-2",
    tenantId: "tenant-1",
    vehicleId: "v-2",
    items: [
      { id: "ch-1", name: "Pintura Externa", status: "ok" },
      { id: "ch-2", name: "Riscos ou Amassados", status: "damaged", notes: "Micro riscos no capô" },
      { id: "ch-3", name: "Rodas e Calotas", status: "damaged", notes: "Dianteira esquerda raspada" },
      { id: "ch-4", name: "Estofado Interno", status: "ok" },
      { id: "ch-5", name: "Painel e Multimídia", status: "ok" },
      { id: "ch-6", name: "Vidros e Retrovisores", status: "ok" },
      { id: "ch-7", name: "Acessórios e Ferramentas", status: "ok" }
    ],
    photos: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&auto=format&fit=crop&q=60"],
    fuelLevel: "3/4",
    odometer: 12400,
    observations: "Roda raspada no meio-fio já documentada.",
    createdAt: "2026-06-26T09:10:00"
  }
];

const defaultCoupons: Coupon[] = [
  { id: "cp-1", tenantId: "tenant-1", code: "BENVINDO10", discountType: "percentage", value: 10, minOrderValue: 100, expiryDate: "2026-12-31", active: true },
  { id: "cp-2", tenantId: "tenant-1", code: "SABADOVIP50", discountType: "fixed", value: 50, minOrderValue: 300, expiryDate: "2026-08-31", active: true },
  { id: "cp-3", tenantId: "tenant-2", code: "LAVAMAIS", discountType: "percentage", value: 15, expiryDate: "2026-10-31", active: true }
];

const defaultNotifications: Notification[] = [
  // Tenant 1
  { id: "n-1", tenantId: "tenant-1", title: "Novo Agendamento Recebido", message: "Mariana Medeiros agendou uma Lavagem Premium para amanhã às 09:30.", type: "success", read: false, createdAt: "2026-07-03T06:45:00" },
  { id: "n-2", tenantId: "tenant-1", title: "Alerta de Estoque Baixo", message: "O produto 'Pretinho de Pneu Premium' atingiu o limite mínimo de estoque (2 unidades restantes).", type: "warning", read: false, createdAt: "2026-07-03T07:00:00" },
  { id: "n-3", tenantId: "tenant-1", title: "Ordem de Serviço Concluída", message: "OS #1003 do Jeep Compass de Ricardo Almeida foi concluída com sucesso.", type: "success", read: true, createdAt: "2026-07-01T16:00:00" },
  { id: "n-4", tenantId: "tenant-1", title: "Meta de Faturamento Próxima", message: "Faltam apenas R$ 1.500,00 para atingir a meta mensal estipulada de R$ 10.000,00!", type: "info", read: true, createdAt: "2026-07-01T12:00:00" }
];

const defaultSupportTickets: SupportTicket[] = [
  { id: "t-1", tenantId: "tenant-1", subject: "Como configurar domínio próprio", description: "Gostaria de saber como vincular meu subdomínio customizado de estética automotiva.", category: "other", status: "open", createdAt: "2026-07-02T15:00:00" },
  { id: "t-2", tenantId: "tenant-1", subject: "Dúvida sobre emissão de nota fiscal", description: "Consigo integrar com a prefeitura de SP para emitir NFS-e automaticamente?", category: "finance", status: "in_progress", createdAt: "2026-07-01T11:00:00" }
];

const defaultLoyaltyCampaigns: LoyaltyCampaign[] = [
  {
    id: "camp-1",
    tenantId: "tenant-1",
    name: "Clube das 10 Lavagens",
    description: "Complete 10 lavagens detalhadas premium e ganhe uma lavagem com cera de carnaúba totalmente grátis!",
    status: "active",
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    rewardValidityDays: 60,
    type: "wash",
    targetQuantity: 10,
    rewardType: "service",
    rewardName: "Lavagem Premium Grátis",
    rewardNotes: "Válido para qualquer dia da semana.",
    imageUrl: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=300"
  },
  {
    id: "camp-2",
    tenantId: "tenant-1",
    name: "Estética Vip Elite",
    description: "Ganhe 1 ponto a cada R$ 10,00 gastos em polimentos e vitrificações. Acumule 100 pontos e ganhe uma higienização interna!",
    status: "active",
    startDate: "2026-03-01",
    endDate: "2026-12-31",
    rewardValidityDays: 90,
    type: "points",
    targetQuantity: 100,
    rewardType: "service",
    rewardName: "Higienização Interna Grátis",
    rewardNotes: "Recompensa exclusiva do clube vip.",
    imageUrl: "https://images.unsplash.com/photo-1520340356584-f9917d1ecc6f?w=300"
  },
  {
    id: "camp-3",
    tenantId: "tenant-2",
    name: "Fidelidade Express 5 Estrelas",
    description: "Complete 5 visitas e ganhe R$ 25,00 em cashback para usar no seu próximo serviço de lavagem.",
    status: "active",
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    rewardValidityDays: 30,
    type: "visits",
    targetQuantity: 5,
    rewardType: "cashback",
    rewardName: "Cashback R$ 25",
    rewardValue: 25,
    rewardNotes: "Inserido diretamente no saldo do cliente.",
    imageUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=300"
  }
];

const defaultLoyaltyCards: LoyaltyCard[] = [
  {
    id: "card-1",
    tenantId: "tenant-1",
    clientId: "c-1",
    campaignId: "camp-1",
    stampsCount: 8,
    pointsAccumulated: 80,
    valueSpent: 1440,
    visitsCount: 8,
    createdAt: "2026-06-01T10:00:00Z",
    updatedAt: "2026-06-30T15:00:00Z",
    status: "active"
  },
  {
    id: "card-2",
    tenantId: "tenant-1",
    clientId: "c-2",
    campaignId: "camp-2",
    stampsCount: 9,
    pointsAccumulated: 95,
    valueSpent: 950,
    visitsCount: 4,
    createdAt: "2026-06-05T09:00:00Z",
    updatedAt: "2026-07-02T11:00:00Z",
    status: "active"
  }
];

const defaultLoyaltyRewards: LoyaltyReward[] = [
  {
    id: "rew-1",
    tenantId: "tenant-1",
    clientId: "c-1",
    campaignId: "camp-1",
    rewardName: "Lavagem Premium Grátis",
    voucherCode: "VOUCH-JOS-1002",
    status: "available",
    createdAt: "2026-06-15T14:30:00Z",
    expiryDate: "2026-08-15"
  },
  {
    id: "rew-2",
    tenantId: "tenant-1",
    clientId: "c-2",
    campaignId: "camp-2",
    rewardName: "Higienização Interna Grátis",
    voucherCode: "VOUCH-MAR-2005",
    status: "redeemed",
    createdAt: "2026-06-20T17:00:00Z",
    redeemedAt: "2026-06-25T11:15:00Z",
    staffId: "user-admin-1",
    orderId: "os-1003",
    expiryDate: "2026-09-20"
  }
];

const defaultCashbackCampaigns: CashbackCampaign[] = [
  {
    id: "cb-1",
    tenantId: "tenant-1",
    name: "Cashback Turbinado Elite",
    minPurchase: 300,
    cashbackPercentage: 10,
    maxCashback: 100,
    validityDays: 180,
    active: true
  },
  {
    id: "cb-2",
    tenantId: "tenant-2",
    name: "Cashback Semanal Express",
    minPurchase: 80,
    cashbackPercentage: 5,
    maxCashback: 15,
    validityDays: 30,
    active: true
  }
];

const defaultClientCashbacks: ClientCashback[] = [
  { id: "cb-bal-1", tenantId: "tenant-1", clientId: "c-1", balance: 50.00 },
  { id: "cb-bal-2", tenantId: "tenant-1", clientId: "c-2", balance: 125.50 },
  { id: "cb-bal-3", tenantId: "tenant-1", clientId: "c-3", balance: 15.00 }
];

const defaultLoyaltyHistory: LoyaltyHistoryItem[] = [
  {
    id: "lh-1",
    tenantId: "tenant-1",
    clientId: "c-1",
    type: "stamp",
    description: "Selo #8 acumulado por Lavagem Detalhada Premium",
    amount: 1,
    date: "2026-06-30T15:00:00Z",
    orderId: "os-1002"
  },
  {
    id: "lh-2",
    tenantId: "tenant-1",
    clientId: "c-1",
    type: "cashback_earn",
    description: "Recebeu R$ 18,00 de cashback na OS #1002",
    amount: 18,
    date: "2026-06-30T15:00:00Z",
    orderId: "os-1002"
  },
  {
    id: "lh-3",
    tenantId: "tenant-1",
    clientId: "c-2",
    type: "reward_earn",
    description: "Ganhou prêmio 'Higienização Interna Grátis' ao completar Estética Vip Elite",
    amount: 1,
    date: "2026-06-20T17:00:00Z"
  }
];

const defaultActivityLogs: ActivityLog[] = [
  { id: "l-1", tenantId: "tenant-1", userId: "user-admin-1", userName: "Guilherme Santos", action: "Efetuou login no sistema", module: "Autenticação", ipAddress: "177.34.89.122", createdAt: "2026-07-03T08:00:00" },
  { id: "l-2", tenantId: "tenant-1", userId: "user-admin-1", userName: "Guilherme Santos", action: "Criou a Ordem de Serviço #1005", module: "OS", ipAddress: "177.34.89.122", createdAt: "2026-07-03T08:05:00" },
  { id: "l-3", tenantId: "tenant-1", userId: "user-admin-1", userName: "Guilherme Santos", action: "Alterou status da OS #1003 para concluída", module: "OS", ipAddress: "177.34.89.122", createdAt: "2026-07-01T16:00:00" },
  { id: "l-4", tenantId: "tenant-1", userId: "user-admin-1", userName: "Guilherme Santos", action: "Adicionou novo cliente: Bruno Henrique", module: "Clientes", ipAddress: "177.34.89.122", createdAt: "2026-06-20T14:32:00" }
];

export const getInitialDB = (): DatabaseState => {
  const localData = localStorage.getItem(STORAGE_KEY);
  if (localData) {
    try {
      const parsed = JSON.parse(localData);
      if (parsed.tenants && parsed.tenants.length > 0) {
        // Safe check for missing keys on older schemas
        if (!parsed.users) parsed.users = defaultUsers;
        if (!parsed.loyaltyCampaigns) parsed.loyaltyCampaigns = defaultLoyaltyCampaigns;
        if (!parsed.loyaltyCards) parsed.loyaltyCards = defaultLoyaltyCards;
        if (!parsed.loyaltyRewards) parsed.loyaltyRewards = defaultLoyaltyRewards;
        if (!parsed.cashbackCampaigns) parsed.cashbackCampaigns = defaultCashbackCampaigns;
        if (!parsed.clientCashbacks) parsed.clientCashbacks = defaultClientCashbacks;
        if (!parsed.loyaltyHistory) parsed.loyaltyHistory = defaultLoyaltyHistory;
        return parsed;
      }
    } catch (e) {
      console.error("Erro ao analisar dados do local storage, recriando...", e);
    }
  }

  // Se não houver dados, criar estado padrão
  const state: DatabaseState = {
    tenants: defaultTenants,
    clients: defaultClients,
    vehicles: defaultVehicles,
    services: defaultServices,
    products: defaultProducts,
    serviceOrders: defaultServiceOrders,
    checklists: defaultChecklists,
    financials: defaultFinancials,
    coupons: defaultCoupons,
    notifications: defaultNotifications,
    supportTickets: defaultSupportTickets,
    activityLogs: defaultActivityLogs,
    currentUser: defaultUsers[0], // Default logado na Elite Car Detailing
    users: defaultUsers,
    loyaltyCampaigns: defaultLoyaltyCampaigns,
    loyaltyCards: defaultLoyaltyCards,
    loyaltyRewards: defaultLoyaltyRewards,
    cashbackCampaigns: defaultCashbackCampaigns,
    clientCashbacks: defaultClientCashbacks,
    loyaltyHistory: defaultLoyaltyHistory
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
};

export const saveDB = (state: DatabaseState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const clearDB = () => {
  localStorage.removeItem(STORAGE_KEY);
};

// Custom Hook or Class pattern for ease of imports
export class DatabaseService {
  private static getDB(): DatabaseState {
    return getInitialDB();
  }

  static getTenant(tenantId: string): Tenant | undefined {
    return this.getDB().tenants.find(t => t.id === tenantId);
  }

  static getTenants(): Tenant[] {
    return this.getDB().tenants;
  }

  static getCurrentUser(): User | null {
    return this.getDB().currentUser;
  }

  static getUsers(tenantId: string): User[] {
    return this.getDB().users.filter(u => u.tenantId === tenantId);
  }

  static saveUser(user: User) {
    this.executeAction((db) => {
      const idx = db.users.findIndex(u => u.id === user.id);
      if (idx > -1) {
        db.users[idx] = { ...db.users[idx], ...user };
      } else {
        db.users.push(user);
      }
      
      // If the modified user is currently logged in, update currentUser
      if (db.currentUser && db.currentUser.id === user.id) {
        db.currentUser = { ...db.currentUser, ...user };
      }
    });
  }

  static createUser(tenantId: string, name: string, email: string, role: User["role"], password?: string): User {
    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      tenantId,
      name,
      email,
      role,
      permissions: ["dashboard", "calendar", "clients", "vehicles", "os", "checklist", "finance", "pdv", "inventory", "staff", "crm", "reports", "settings", "support"],
      active: true,
      password: password || "admin123"
    };

    this.executeAction((db) => {
      db.users.push(newUser);
    });

    return newUser;
  }

  static getClients(tenantId: string): Client[] {
    return this.getDB().clients.filter(c => c.tenantId === tenantId);
  }

  static getVehicles(tenantId: string): Vehicle[] {
    return this.getDB().vehicles.filter(v => v.tenantId === tenantId);
  }

  static getServices(tenantId: string): ServiceItem[] {
    return this.getDB().services.filter(s => s.tenantId === tenantId || s.id.startsWith("s-1") && tenantId === "tenant-1" || s.id.startsWith("s-2") && tenantId === "tenant-2");
  }

  static getProducts(tenantId: string): ProductItem[] {
    return this.getDB().products.filter(p => p.tenantId === tenantId || p.id.startsWith("p-1") && tenantId === "tenant-1" || p.id.startsWith("p-2") && tenantId === "tenant-2");
  }

  static getServiceOrders(tenantId: string): ServiceOrder[] {
    return this.getDB().serviceOrders.filter(o => o.tenantId === tenantId);
  }

  static getChecklists(tenantId: string): VehicleChecklist[] {
    return this.getDB().checklists.filter(chk => chk.tenantId === tenantId);
  }

  static getFinancials(tenantId: string): FinancialRecord[] {
    return this.getDB().financials.filter(f => f.tenantId === tenantId);
  }

  static getCoupons(tenantId: string): Coupon[] {
    return this.getDB().coupons.filter(cp => cp.tenantId === tenantId);
  }

  static getLoyaltyCampaigns(tenantId: string): LoyaltyCampaign[] {
    return this.getDB().loyaltyCampaigns.filter(lc => lc.tenantId === tenantId);
  }

  static getLoyaltyCards(tenantId: string): LoyaltyCard[] {
    return this.getDB().loyaltyCards.filter(lc => lc.tenantId === tenantId);
  }

  static getLoyaltyRewards(tenantId: string): LoyaltyReward[] {
    return this.getDB().loyaltyRewards.filter(lr => lr.tenantId === tenantId);
  }

  static getCashbackCampaigns(tenantId: string): CashbackCampaign[] {
    return this.getDB().cashbackCampaigns.filter(cc => cc.tenantId === tenantId);
  }

  static getClientCashbacks(tenantId: string): ClientCashback[] {
    return this.getDB().clientCashbacks.filter(cc => cc.tenantId === tenantId);
  }

  static getLoyaltyHistory(tenantId: string): LoyaltyHistoryItem[] {
    return this.getDB().loyaltyHistory.filter(lh => lh.tenantId === tenantId);
  }

  static getNotifications(tenantId: string): Notification[] {
    return this.getDB().notifications.filter(n => n.tenantId === tenantId);
  }

  static getSupportTickets(tenantId: string): SupportTicket[] {
    return this.getDB().supportTickets.filter(st => st.tenantId === tenantId);
  }

  static getActivityLogs(tenantId: string): ActivityLog[] {
    return this.getDB().activityLogs.filter(l => l.tenantId === tenantId);
  }

  static executeAction(action: (db: DatabaseState) => void) {
    const db = this.getDB();
    action(db);
    saveDB(db);
  }

  static logActivity(tenantId: string, userId: string, userName: string, action: string, module: string) {
    this.executeAction((db) => {
      const log: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        tenantId,
        userId,
        userName,
        action,
        module,
        ipAddress: "189.6.142." + Math.floor(Math.random() * 255),
        createdAt: new Date().toISOString()
      };
      db.activityLogs.unshift(log);
    });
  }

  static addNotification(tenantId: string, title: string, message: string, type: "info" | "warning" | "success" | "error") {
    this.executeAction((db) => {
      const notif: Notification = {
        id: `notif-${Date.now()}`,
        tenantId,
        title,
        message,
        type,
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.unshift(notif);
    });
  }
}
