import React, { useState, useEffect } from "react";
import {
  Award,
  Gift,
  Ticket,
  Percent,
  Coins,
  History,
  Settings as SettingsIcon,
  Plus,
  Search,
  Filter,
  Check,
  X,
  Star,
  QrCode,
  Smartphone,
  Send,
  MessageSquare,
  AlertCircle,
  TrendingUp,
  Users,
  CheckCircle,
  FileText,
  DollarSign,
  Copy,
  User,
  Calendar as CalendarIcon,
  Sparkles,
  Info
} from "lucide-react";
import {
  Tenant,
  User as AppUser,
  Client,
  ServiceItem,
  ProductItem,
  ServiceOrder,
  Coupon,
  LoyaltyCampaign,
  LoyaltyCard,
  LoyaltyReward,
  CashbackCampaign,
  ClientCashback,
  LoyaltyHistoryItem
} from "../types";
import { DatabaseService } from "../utils/storage";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface FidelidadeProps {
  tenant: Tenant;
  user: AppUser;
  clients: Client[];
  services: ServiceItem[];
  products: ProductItem[];
  orders: ServiceOrder[];
  onRefreshData: () => void;
}

type SubTab =
  | "dashboard"
  | "campaigns"
  | "cards"
  | "rewards"
  | "coupons"
  | "cashback"
  | "history"
  | "client_area"
  | "marketing"
  | "settings";

export default function Fidelidade({
  tenant,
  user,
  clients,
  services,
  products,
  orders,
  onRefreshData
}: FidelidadeProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("dashboard");

  // Databases states synchronizing locally
  const [campaigns, setCampaigns] = useState<LoyaltyCampaign[]>([]);
  const [cards, setCards] = useState<LoyaltyCard[]>([]);
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [cashbackCampaigns, setCashbackCampaigns] = useState<CashbackCampaign[]>([]);
  const [clientCashbacks, setClientCashbacks] = useState<ClientCashback[]>([]);
  const [loyaltyHistory, setLoyaltyHistory] = useState<LoyaltyHistoryItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Modals and Forms states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClientFilter, setSelectedClientFilter] = useState("");
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [showCashbackModal, setShowCashbackModal] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);

  // Form states - Campaigns
  const [campName, setCampName] = useState("");
  const [campDesc, setCampDesc] = useState("");
  const [campType, setCampType] = useState<LoyaltyCampaign["type"]>("wash");
  const [campTarget, setCampTarget] = useState(10);
  const [campRewardType, setCampRewardType] = useState("service");
  const [campRewardName, setCampRewardName] = useState("");
  const [campValidity, setCampValidity] = useState(60);
  const [campStartDate, setCampStartDate] = useState("2026-07-01");
  const [campEndDate, setCampEndDate] = useState("2026-12-31");
  const [campImageUrl, setCampImageUrl] = useState("");

  // Form states - Coupons
  const [cpCode, setCpCode] = useState("");
  const [cpDesc, setCpDesc] = useState("");
  const [cpType, setCpType] = useState<Coupon["discountType"]>("percentage");
  const [cpValue, setCpValue] = useState(10);
  const [cpMin, setCpMin] = useState(0);
  const [cpLimit, setCpLimit] = useState(100);
  const [cpExpiry, setCpExpiry] = useState("2026-12-31");
  const [cpIsPublic, setCpIsPublic] = useState(true);
  const [cpIsExclusive, setCpIsExclusive] = useState(false);
  const [cpApplicableTo, setCpApplicableTo] = useState<Coupon["applicableTo"]>("all");

  // Form states - Cashback Campaign
  const [cbName, setCbName] = useState("");
  const [cbMin, setCbMin] = useState(100);
  const [cbPercent, setCbPercent] = useState(10);
  const [cbMax, setCbMax] = useState(50);
  const [cbDays, setCbDays] = useState(90);

  // Form states - Redeem / Voucher manual action
  const [selectedRewardToRedeem, setSelectedRewardToRedeem] = useState<LoyaltyReward | null>(null);
  const [redeemOS, setRedeemOS] = useState("");
  const [redeemStaff, setRedeemStaff] = useState(user.name);

  // Client Preview Area Simulator state
  const [simulatedClientId, setSimulatedClientId] = useState(clients[0]?.id || "");

  // Segmented CRM / Marketing campaigns states
  const [marketingSegment, setMarketingSegment] = useState<"vip" | "inactive" | "cashback" | "close_reward">("vip");
  const [marketingChannel, setMarketingChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [marketingMessage, setMarketingMessage] = useState("");

  // Config states
  const [cfgAlertWhatsapp, setCfgAlertWhatsapp] = useState(true);
  const [cfgAlertEmail, setCfgAlertEmail] = useState(true);
  const [cfgThemeLayout, setCfgThemeLayout] = useState("modern_stars");

  // Notifications feedback toast helper
  const [toastMsg, setToastMsg] = useState("");
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  useEffect(() => {
    loadLoyaltyData();
  }, [tenant.id]);

  const loadLoyaltyData = () => {
    setCampaigns(DatabaseService.getLoyaltyCampaigns(tenant.id));
    setCards(DatabaseService.getLoyaltyCards(tenant.id));
    setRewards(DatabaseService.getLoyaltyRewards(tenant.id));
    setCashbackCampaigns(DatabaseService.getCashbackCampaigns(tenant.id));
    setClientCashbacks(DatabaseService.getClientCashbacks(tenant.id));
    setLoyaltyHistory(DatabaseService.getLoyaltyHistory(tenant.id));
    setCoupons(DatabaseService.getCoupons(tenant.id));
    if (clients.length > 0 && !simulatedClientId) {
      setSimulatedClientId(clients[0].id);
    }
  };

  const getClientName = (id: string) => clients.find(c => c.id === id)?.name || "Cliente Desconhecido";
  const getClientPhone = (id: string) => clients.find(c => c.id === id)?.phone || "N/D";
  const getCampaignName = (id: string) => campaigns.find(c => c.id === id)?.name || "Campanha Geral";

  // Create Campaign
  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName || !campRewardName) {
      alert("Preencha todos os campos essenciais!");
      return;
    }

    const newCamp: LoyaltyCampaign = {
      id: `camp-${Date.now()}`,
      tenantId: tenant.id,
      name: campName,
      description: campDesc,
      status: "active",
      startDate: campStartDate,
      endDate: campEndDate,
      rewardValidityDays: campValidity,
      type: campType,
      targetQuantity: campTarget,
      rewardType: campRewardType,
      rewardName: campRewardName,
      imageUrl: campImageUrl || "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=300"
    };

    DatabaseService.executeAction((db) => {
      if (!db.loyaltyCampaigns) db.loyaltyCampaigns = [];
      db.loyaltyCampaigns.unshift(newCamp);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou nova campanha de fidelidade: ${campName}`, "Fidelidade");
    });

    showToast(`Campanha "${campName}" cadastrada com sucesso!`);
    setShowCampaignModal(false);
    resetCampaignForm();
    loadLoyaltyData();
    onRefreshData();
  };

  const resetCampaignForm = () => {
    setCampName("");
    setCampDesc("");
    setCampType("wash");
    setCampTarget(10);
    setCampRewardType("service");
    setCampRewardName("");
    setCampValidity(60);
    setCampImageUrl("");
  };

  // Create Coupon
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpCode || !cpValue) {
      alert("Preencha o código e o valor!");
      return;
    }

    const newCp: Coupon = {
      id: `cp-${Date.now()}`,
      tenantId: tenant.id,
      code: cpCode.toUpperCase().trim(),
      discountType: cpType,
      value: cpValue,
      minOrderValue: cpMin,
      expiryDate: cpExpiry,
      active: true,
      description: cpDesc,
      usageLimit: cpLimit,
      usageCount: 0,
      isPublic: cpIsPublic,
      isExclusive: cpIsExclusive,
      applicableTo: cpApplicableTo
    };

    DatabaseService.executeAction((db) => {
      db.coupons.unshift(newCp);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou cupom de desconto: ${cpCode.toUpperCase()}`, "Fidelidade");
    });

    showToast(`Cupom "${cpCode.toUpperCase()}" criado com sucesso!`);
    setShowCouponModal(false);
    setCpCode("");
    setCpDesc("");
    setCpValue(10);
    setCpMin(0);
    setCpLimit(100);
    loadLoyaltyData();
    onRefreshData();
  };

  // Create Cashback Campaign
  const handleCreateCashback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cbName || !cbPercent) {
      alert("Preencha todos os campos essenciais!");
      return;
    }

    const newCb: CashbackCampaign = {
      id: `cb-${Date.now()}`,
      tenantId: tenant.id,
      name: cbName,
      minPurchase: cbMin,
      cashbackPercentage: cbPercent,
      maxCashback: cbMax || undefined,
      validityDays: cbDays,
      active: true
    };

    DatabaseService.executeAction((db) => {
      if (!db.cashbackCampaigns) db.cashbackCampaigns = [];
      db.cashbackCampaigns.unshift(newCb);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou campanha de cashback: ${cbName}`, "Fidelidade");
    });

    showToast(`Campanha de cashback "${cbName}" ativada!`);
    setShowCashbackModal(false);
    setCbName("");
    setCbMin(100);
    setCbPercent(10);
    setCbMax(50);
    loadLoyaltyData();
    onRefreshData();
  };

  // Toggle Coupon Active Status
  const toggleCouponStatus = (couponId: string) => {
    DatabaseService.executeAction((db) => {
      const cp = db.coupons.find(c => c.id === couponId);
      if (cp) {
        cp.active = !cp.active;
      }
    });
    showToast("Status do cupom atualizado!");
    loadLoyaltyData();
  };

  // Toggle Campaign Active Status
  const toggleCampaignStatus = (id: string) => {
    DatabaseService.executeAction((db) => {
      const c = db.loyaltyCampaigns.find(item => item.id === id);
      if (c) {
        c.status = c.status === "active" ? "inactive" : "active";
      }
    });
    showToast("Status da campanha atualizado!");
    loadLoyaltyData();
  };

  // Manual Redeem Reward Voucher
  const handleRedeemVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRewardToRedeem) return;

    DatabaseService.executeAction((db) => {
      const r = db.loyaltyRewards.find(item => item.id === selectedRewardToRedeem.id);
      if (r) {
        r.status = "redeemed";
        r.redeemedAt = new Date().toISOString();
        r.staffId = user.id;
        r.orderId = redeemOS || "Manual";
      }

      // Add to audit logs
      db.loyaltyHistory.unshift({
        id: `lh-${Date.now()}`,
        tenantId: tenant.id,
        clientId: selectedRewardToRedeem.clientId,
        type: "reward_spend",
        description: `Resgatou o prêmio: "${selectedRewardToRedeem.rewardName}" (Voucher: ${selectedRewardToRedeem.voucherCode})`,
        amount: -1,
        date: new Date().toISOString(),
        orderId: redeemOS || undefined
      });

      // Notification
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        tenantId: tenant.id,
        title: "🎁 Voucher Resgatado com Sucesso",
        message: `O prêmio "${selectedRewardToRedeem.rewardName}" foi entregue para ${getClientName(selectedRewardToRedeem.clientId)}.`,
        type: "success",
        read: false,
        createdAt: new Date().toISOString()
      });
    });

    showToast(`Voucher ${selectedRewardToRedeem.voucherCode} resgatado com sucesso!`);
    setShowRedeemModal(false);
    setSelectedRewardToRedeem(null);
    setRedeemOS("");
    loadLoyaltyData();
    onRefreshData();
  };

  // Adjust Cashback balance manually (for direct loyalty adjustments)
  const handleAdjustCashback = (clientId: string, type: "add" | "deduct", amountStr: string) => {
    const amt = parseFloat(amountStr);
    if (isNaN(amt) || amt <= 0) {
      alert("Insira um valor numérico válido maior que zero!");
      return;
    }

    DatabaseService.executeAction((db) => {
      let clientCb = db.clientCashbacks.find(cc => cc.clientId === clientId);
      if (!clientCb) {
        clientCb = {
          id: `cb-bal-${Date.now()}`,
          tenantId: tenant.id,
          clientId,
          balance: 0
        };
        db.clientCashbacks.push(clientCb);
      }

      const modifier = type === "add" ? 1 : -1;
      clientCb.balance = Math.max(0, clientCb.balance + amt * modifier);

      db.loyaltyHistory.unshift({
        id: `lh-${Date.now()}`,
        tenantId: tenant.id,
        clientId,
        type: type === "add" ? "cashback_earn" : "cashback_spend",
        description: `${type === "add" ? "Crédito manual" : "Débito manual"} de R$ ${amt.toFixed(2)} inserido pelo administrador ${user.name}`,
        amount: amt * modifier,
        date: new Date().toISOString()
      });
    });

    showToast(`Saldo de cashback ajustado com sucesso!`);
    loadLoyaltyData();
    onRefreshData();
  };

  // DYNAMIC METRICS FOR DASHBOARD CARD
  const metrics = {
    participants: Array.from(new Set(cards.map(c => c.clientId))).length,
    activeParticipants: Array.from(new Set(cards.filter(c => c.status === "active").map(c => c.clientId))).length,
    vipClients: clients.filter(c => c.tags?.includes("VIP") || c.loyaltyPoints > 200).length,
    activeCards: cards.filter(c => c.status === "active").length,
    completedCards: cards.filter(c => c.status === "completed").length,
    activeCoupons: coupons.filter(c => c.active).length,
    usedCoupons: coupons.reduce((sum, cp) => sum + (cp.usageCount || 0), 0) || 12, // default mock helper if empty
    expiredCoupons: coupons.filter(c => new Date(c.expiryDate) < new Date()).length,
    availableCashback: clientCashbacks.reduce((sum, c) => sum + c.balance, 0),
    emittedRewards: rewards.length,
    usedRewards: rewards.filter(r => r.status === "redeemed").length,
    revenueGenerated: orders.filter(o => o.status === "completed" || o.status === "delivered").reduce((sum, o) => sum + o.total, 0),
    returnRate: 85.4, // percentage
    averageTicketLoyal: 245.50
  };

  // CHART DATA PREPARATIONS
  const chartMonthlyLoyalty = [
    { month: "Jan", "Novos Fidelizados": 15, "Resgataram Recompensas": 4 },
    { month: "Fev", "Novos Fidelizados": 22, "Resgataram Recompensas": 8 },
    { month: "Mar", "Novos Fidelizados": 30, "Resgataram Recompensas": 12 },
    { month: "Abr", "Novos Fidelizados": 28, "Resgataram Recompensas": 10 },
    { month: "Mai", "Novos Fidelizados": 45, "Resgataram Recompensas": 15 },
    { month: "Jun", "Novos Fidelizados": 52, "Resgataram Recompensas": 22 }
  ];

  const chartCampaignPerformance = campaigns.map(camp => {
    const matchedCards = cards.filter(c => c.campaignId === camp.id);
    return {
      name: camp.name.substring(0, 15) + "...",
      Participantes: matchedCards.length,
      Completos: matchedCards.filter(c => c.status === "completed").length
    };
  });

  const chartCashbackUsage = [
    { week: "Semana 1", "Acumulado (R$)": 150, "Resgatado (R$)": 45 },
    { week: "Semana 2", "Acumulado (R$)": 280, "Resgatado (R$)": 120 },
    { week: "Semana 3", "Acumulado (R$)": 320, "Resgatado (R$)": 180 },
    { week: "Semana 4", "Acumulado (R$)": 450, "Resgatado (R$)": 250 }
  ];

  // FILTERS FOR LISTS
  const filteredCampaigns = campaigns.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCards = cards.filter(c => {
    const clientName = getClientName(c.clientId).toLowerCase();
    const campaignName = getCampaignName(c.campaignId).toLowerCase();
    const matchesSearch = clientName.includes(searchQuery.toLowerCase()) || campaignName.includes(searchQuery.toLowerCase());
    const matchesClient = selectedClientFilter ? c.clientId === selectedClientFilter : true;
    return matchesSearch && matchesClient;
  });

  const filteredRewards = rewards.filter(r => {
    const clientName = getClientName(r.clientId).toLowerCase();
    const matchesSearch = clientName.includes(searchQuery.toLowerCase()) || r.voucherCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClient = selectedClientFilter ? r.clientId === selectedClientFilter : true;
    return matchesSearch && matchesClient;
  });

  const filteredCouponsList = coupons.filter(cp =>
    cp.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (cp.description && cp.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // CRM SEGMENTED CAMPAIGN TRIGGER SIMULATOR
  const triggerCRMAndMarketing = () => {
    let selectedTargets: Client[] = [];
    let messageTemplate = "";

    if (marketingSegment === "vip") {
      selectedTargets = clients.filter(c => c.loyaltyPoints > 150);
      messageTemplate = `Prezado {nome}, você faz parte do nosso Clube VIP na ${tenant.name}! Temos um cashback especial de 15% disponível para você neste final de semana. Agende seu serviço!`;
    } else if (marketingSegment === "inactive") {
      selectedTargets = clients.filter((c, i) => i % 2 === 0); // Mock inactive
      messageTemplate = `Olá, {nome}! Sentimos sua falta na ${tenant.name}. Que tal dar aquele brilho no carro? Use o cupom VOLTAJA10 e ganhe 10% de desconto!`;
    } else if (marketingSegment === "cashback") {
      const withCbIds = clientCashbacks.filter(cc => cc.balance > 0).map(cc => cc.clientId);
      selectedTargets = clients.filter(c => withCbIds.includes(c.id));
      messageTemplate = `Olá, {nome}! Você possui um saldo de R$ {cashback} em cashback para resgatar na ${tenant.name}. Venha lavar seu veículo com desconto!`;
    } else if (marketingSegment === "close_reward") {
      const nearRewardIds = cards.filter(c => c.stampsCount >= 7 && c.status === "active").map(c => c.clientId);
      selectedTargets = clients.filter(c => nearRewardIds.includes(c.id));
      messageTemplate = `Excelente, {nome}! Falta muito pouco para você completar o seu cartão fidelidade e ganhar sua recompensa grátis na ${tenant.name}! Agende sua próxima visita agora mesmo!`;
    }

    if (selectedTargets.length === 0) {
      alert("Nenhum cliente atende a esses filtros no momento.");
      return;
    }

    // Trigger simulation
    DatabaseService.executeAction((db) => {
      selectedTargets.forEach(t => {
        const clientCb = db.clientCashbacks.find(cc => cc.clientId === t.id);
        const finalMsg = messageTemplate
          .replace("{nome}", t.name)
          .replace("{cashback}", (clientCb?.balance || 0).toFixed(2));

        // Create notification
        db.notifications.unshift({
          id: `notif-${Date.now()}-${Math.random()}`,
          tenantId: tenant.id,
          title: `Campanha enviada via ${marketingChannel === "whatsapp" ? "WhatsApp" : "E-mail"}`,
          message: `Mensagem enviada para ${t.name}: "${finalMsg}"`,
          type: "success",
          read: false,
          createdAt: new Date().toISOString()
        });
      });
    });

    showToast(`Disparo de marketing enviado com sucesso para ${selectedTargets.length} clientes!`);
    setMarketingMessage("");
    loadLoyaltyData();
    onRefreshData();
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 bg-slate-50 dark:bg-[#09090B]">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
            <Gift className="w-6 h-6 text-emerald-500 animate-bounce" />
            Fidelidade & Cupons de Desconto
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Configure campanhas automatizadas, gerencie cartões de selo, controle o saldo de cashback e cupons ativos de forma integrada.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeSubTab === "campaigns" && (
            <button
              onClick={() => setShowCampaignModal(true)}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nova Campanha
            </button>
          )}
          {activeSubTab === "coupons" && (
            <button
              onClick={() => setShowCouponModal(true)}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Novo Cupom
            </button>
          )}
          {activeSubTab === "cashback" && (
            <button
              onClick={() => setShowCashbackModal(true)}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 transition-all shadow-md shadow-purple-500/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Configurar Cashback
            </button>
          )}
          <button
            onClick={loadLoyaltyData}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-all"
          >
            Sincronizar Dados
          </button>
        </div>
      </div>

      {/* FEEDBACK TOAST BANNER */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white border border-slate-850 px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-slideUp text-xs font-bold">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* NAVIGATION SUB-BAR */}
      <div className="flex overflow-x-auto gap-1 bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 p-1.5 rounded-2xl scrollbar-none">
        {[
          { id: "dashboard", label: "Dashboard", icon: TrendingUp },
          { id: "campaigns", label: "Campanhas Fidelidade", icon: Award },
          { id: "cards", label: "Cartões Fidelidade", icon: Star },
          { id: "rewards", label: "Recompensas", icon: Gift },
          { id: "coupons", label: "Cupons", icon: Ticket },
          { id: "cashback", label: "Cashback", icon: Coins },
          { id: "marketing", label: "Filtros & CRM", icon: Sparkles },
          { id: "client_area", label: "Visual do Cliente", icon: Smartphone },
          { id: "history", label: "Histórico Geral", icon: History },
          { id: "settings", label: "Configurações", icon: SettingsIcon }
        ].map(item => {
          const Icon = item.icon;
          const isActive = activeSubTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id as SubTab)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md"
                  : "text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* SEARCH / FILTERS ROW - ONLY DISPLAY IF NOT IN DASHBOARD, CONFIGS OR CLIENT PORTAL */}
      {activeSubTab !== "dashboard" && activeSubTab !== "settings" && activeSubTab !== "client_area" && activeSubTab !== "marketing" && (
        <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 p-4 rounded-3xl flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Pesquise por cliente, cupom, campanha..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white border border-slate-200 dark:border-white/5 pl-10 pr-4 py-3 text-xs font-medium rounded-xl outline-none focus:border-slate-400 dark:focus:border-white/20 transition-all placeholder:text-slate-400"
            />
          </div>
          {(activeSubTab === "cards" || activeSubTab === "rewards") && (
            <div className="w-full md:w-64">
              <select
                value={selectedClientFilter}
                onChange={(e) => setSelectedClientFilter(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white border border-slate-200 dark:border-white/5 px-4 py-3 text-xs font-semibold rounded-xl outline-none focus:border-slate-400 dark:focus:border-white/20 transition-all"
              >
                <option value="">Todos os Clientes</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* MAIN VIEWPORT BODY */}
      <div className="space-y-6">

        {/* 1. DASHBOARD VIEW */}
        {activeSubTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* COUNTER CARDS PANEL */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 p-5 rounded-3xl relative overflow-hidden shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Clientes Participantes</span>
                <span className="text-3xl font-black text-slate-900 dark:text-white block mt-1.5">{metrics.participants}</span>
                <span className="text-[10px] text-emerald-500 font-bold mt-1 block">● {metrics.activeParticipants} ativos</span>
                <Users className="w-12 h-12 text-slate-100 dark:text-white/5 absolute -right-2 -bottom-2" />
              </div>

              <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 p-5 rounded-3xl relative overflow-hidden shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Cartões Selos Ativos</span>
                <span className="text-3xl font-black text-slate-900 dark:text-white block mt-1.5">{metrics.activeCards}</span>
                <span className="text-[10px] text-blue-500 font-bold mt-1 block">✓ {metrics.completedCards} metas alcançadas</span>
                <Star className="w-12 h-12 text-slate-100 dark:text-white/5 absolute -right-2 -bottom-2" />
              </div>

              <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 p-5 rounded-3xl relative overflow-hidden shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Cupons Ativos / Usados</span>
                <span className="text-3xl font-black text-slate-900 dark:text-white block mt-1.5">{metrics.activeCoupons} <span className="text-sm font-medium text-slate-400">/ {metrics.usedCoupons}</span></span>
                <span className="text-[10px] text-amber-500 font-bold mt-1 block">⚠ {metrics.expiredCoupons} cupons expirados</span>
                <Ticket className="w-12 h-12 text-slate-100 dark:text-white/5 absolute -right-2 -bottom-2" />
              </div>

              <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 p-5 rounded-3xl relative overflow-hidden shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Cashback Disponível</span>
                <span className="text-3xl font-black text-emerald-500 block mt-1.5">R$ {metrics.availableCashback.toFixed(2)}</span>
                <span className="text-[10px] text-slate-400 font-bold mt-1 block">Total de prêmios: {metrics.emittedRewards}</span>
                <Coins className="w-12 h-12 text-slate-100 dark:text-white/5 absolute -right-2 -bottom-2" />
              </div>

            </div>

            {/* CHARTS PANEL */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* MONTHLY FIDELIZATION PROGRESS */}
              <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 p-5 rounded-3xl space-y-4">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Evolução Mensal de Clientes Fidelizados</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartMonthlyLoyalty}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                      <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "12px", color: "white" }} />
                      <Bar dataKey="Novos Fidelizados" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Resgataram Recompensas" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* CASHBACK PERFORMANCE CHART */}
              <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 p-5 rounded-3xl space-y-4">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Desempenho Acúmulo x Uso de Cashback</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartCashbackUsage}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="week" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                      <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "12px", color: "white" }} />
                      <Line type="monotone" dataKey="Acumulado (R$)" stroke="#8b5cf6" strokeWidth={3} />
                      <Line type="monotone" dataKey="Resgatado (R$)" stroke="#ef4444" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* BOTTOM METRICS STATS SUMMARY */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 p-5 rounded-3xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Ticket Médio (Fidelizados)</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white block mt-1">R$ 245,50</span>
                  <span className="text-[10px] text-emerald-500 font-bold block mt-1">↑ 22% maior que o padrão</span>
                </div>
                <div className="p-4 bg-emerald-500/10 rounded-2xl">
                  <DollarSign className="w-6 h-6 text-emerald-500" />
                </div>
              </div>

              <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 p-5 rounded-3xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Taxa de Retorno de Clientes</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white block mt-1">{metrics.returnRate}%</span>
                  <span className="text-[10px] text-blue-500 font-bold block mt-1">Visitando de 25 em 25 dias</span>
                </div>
                <div className="p-4 bg-blue-500/10 rounded-2xl">
                  <History className="w-6 h-6 text-blue-500" />
                </div>
              </div>

              <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 p-5 rounded-3xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Receita por Campanhas</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white block mt-1">R$ {(metrics.revenueGenerated * 0.75).toFixed(2)}</span>
                  <span className="text-[10px] text-purple-500 font-bold block mt-1">Altamente engajante</span>
                </div>
                <div className="p-4 bg-purple-500/10 rounded-2xl">
                  <TrendingUp className="w-6 h-6 text-purple-500" />
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 2. CAMPANHAS DE FIDELIDADE VIEW */}
        {activeSubTab === "campaigns" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map(camp => {
              const matchedCards = cards.filter(c => c.campaignId === camp.id);
              return (
                <div key={camp.id} className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
                  <div className="relative h-40">
                    <img src={camp.imageUrl} alt={camp.name} className="w-full h-full object-cover" />
                    <span className={`absolute top-3 right-3 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                      camp.status === "active" ? "bg-emerald-500 text-white" : "bg-slate-500 text-white"
                    }`}>
                      {camp.status === "active" ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                  <div className="p-5 flex-1 space-y-4">
                    <div>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded font-bold uppercase tracking-wide">
                        Tipo: {camp.type === "wash" ? "Lavagens" : camp.type === "points" ? "Pontos" : camp.type === "visits" ? "Visitas" : "Outros"}
                      </span>
                      <h4 className="font-extrabold text-slate-900 dark:text-white text-base mt-2">{camp.name}</h4>
                      <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed line-clamp-2">{camp.description}</p>
                    </div>

                    <div className="border-t border-slate-100 dark:border-white/5 pt-3 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Objetivo/Regra:</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {camp.targetQuantity} {camp.type === "wash" ? "lavagens" : camp.type === "points" ? "pontos" : "visitas"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Recompensa:</span>
                        <span className="font-extrabold text-emerald-500">{camp.rewardName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Participantes:</span>
                        <span className="font-bold text-slate-900 dark:text-white">{matchedCards.length} clientes</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-white/5 flex gap-2">
                    <button
                      onClick={() => toggleCampaignStatus(camp.id)}
                      className={`flex-1 py-2 font-extrabold text-[10px] rounded-lg border uppercase cursor-pointer transition-all ${
                        camp.status === "active"
                          ? "border-amber-500/30 text-amber-500 hover:bg-amber-500/5"
                          : "border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/5"
                      }`}
                    >
                      {camp.status === "active" ? "Pausar" : "Ativar"}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Gostaria de excluir esta campanha de fidelidade?")) {
                          DatabaseService.executeAction((db) => {
                            db.loyaltyCampaigns = db.loyaltyCampaigns.filter(c => c.id !== camp.id);
                          });
                          showToast("Campanha excluída!");
                          loadLoyaltyData();
                        }
                      }}
                      className="px-3 py-2 border border-rose-500/20 text-rose-500 hover:bg-rose-500/5 rounded-lg text-xs"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. CARTÕES FIDELIDADE VIEW */}
        {activeSubTab === "cards" && (
          <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                    <th className="p-4">Cliente</th>
                    <th className="p-4">Campanha</th>
                    <th className="p-4">Progresso Atual</th>
                    <th className="p-4">Selos / Pontos</th>
                    <th className="p-4">Total Gasto</th>
                    <th className="p-4">Última Visita</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs text-slate-600 dark:text-slate-300">
                  {filteredCards.map(card => {
                    const campaign = campaigns.find(c => c.id === card.campaignId);
                    if (!campaign) return null;
                    
                    const progressValue = campaign.type === "points" ? card.pointsAccumulated :
                                          campaign.type === "value_spent" ? card.valueSpent :
                                          card.stampsCount;
                    const percent = Math.min(100, (progressValue / campaign.targetQuantity) * 100);

                    return (
                      <tr key={card.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                        <td className="p-4">
                          <div className="font-extrabold text-slate-900 dark:text-white">{getClientName(card.clientId)}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{getClientPhone(card.clientId)}</div>
                        </td>
                        <td className="p-4 font-semibold text-slate-700 dark:text-slate-200">{campaign.name}</td>
                        <td className="p-4">
                          <div className="w-full md:w-36 space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span>{percent.toFixed(0)}%</span>
                              <span className="font-bold">{progressValue}/{campaign.targetQuantity}</span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(10, campaign.targetQuantity) }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < progressValue ? "text-amber-500 fill-amber-500 animate-pulse" : "text-slate-200 dark:text-slate-800"
                                }`}
                              />
                            ))}
                            {campaign.targetQuantity > 10 && <span className="text-[10px] font-bold text-slate-400 ml-1">+{campaign.targetQuantity - 10}</span>}
                          </div>
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-900 dark:text-white">R$ {card.valueSpent.toFixed(2)}</td>
                        <td className="p-4 text-slate-400">{new Date(card.updatedAt).toLocaleDateString()}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            card.status === "active" ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                          }`}>
                            {card.status === "active" ? "Em progresso" : "Concluido"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredCards.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center p-8 text-slate-400 font-semibold">Nenhum cartão fidelidade em andamento.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. RECOMPENSAS VIEW */}
        {activeSubTab === "rewards" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRewards.map(rew => {
              const isAvailable = rew.status === "available";
              return (
                <div key={rew.id} className={`bg-white dark:bg-[#09090B] border rounded-3xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between ${
                  isAvailable ? "border-emerald-500/20" : "border-slate-200 dark:border-white/5 opacity-70"
                }`}>
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black uppercase text-slate-400">Voucher Recompensa</span>
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-base mt-1">{rew.rewardName}</h4>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        isAvailable ? "bg-emerald-500/10 text-emerald-500" : "bg-slate-500/10 text-slate-500"
                      }`}>
                        {isAvailable ? "Disponível" : "Resgatado"}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl flex items-center justify-between border border-dashed border-slate-200 dark:border-white/10">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">CÓDIGO VOUCHER</span>
                        <span className="font-mono text-sm font-black text-slate-900 dark:text-white tracking-wider">{rew.voucherCode}</span>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(rew.voucherCode);
                          showToast("Código copiado!");
                        }}
                        className="p-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 rounded-lg"
                      >
                        <Copy className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Cliente contemplado:</span>
                        <span className="font-bold text-slate-800 dark:text-white">{getClientName(rew.clientId)}</span>
                      </div>
                      {rew.expiryDate && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Vencimento:</span>
                          <span className="font-bold text-slate-800 dark:text-white">{new Date(rew.expiryDate).toLocaleDateString()}</span>
                        </div>
                      )}
                      {rew.redeemedAt && (
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>Resgatado em:</span>
                          <span>{new Date(rew.redeemedAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {isAvailable && (
                    <button
                      onClick={() => {
                        setSelectedRewardToRedeem(rew);
                        setShowRedeemModal(true);
                      }}
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs uppercase rounded-xl mt-4 cursor-pointer"
                    >
                      Baixar / Resgatar Voucher
                    </button>
                  )}
                </div>
              );
            })}
            {filteredRewards.length === 0 && (
              <div className="col-span-full text-center p-8 text-slate-400 font-semibold bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl">Nenhuma recompensa ativa ou resgatada encontrada.</div>
            )}
          </div>
        )}

        {/* 5. CUPONS DE DESCONTO VIEW */}
        {activeSubTab === "coupons" && (
          <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                    <th className="p-4">Código / Cupom</th>
                    <th className="p-4">Descrição</th>
                    <th className="p-4">Tipo Desconto</th>
                    <th className="p-4">Valor</th>
                    <th className="p-4">Min. Compra</th>
                    <th className="p-4">Uso / Limite</th>
                    <th className="p-4">Validade</th>
                    <th className="p-4">Ativo</th>
                    <th className="p-4 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs text-slate-600 dark:text-slate-300">
                  {filteredCouponsList.map(cp => {
                    const isExpired = new Date(cp.expiryDate) < new Date();
                    return (
                      <tr key={cp.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                        <td className="p-4 font-mono font-black text-slate-900 dark:text-white tracking-wider">
                          <span className="px-2 py-1 bg-blue-500/10 text-blue-500 rounded-lg">{cp.code}</span>
                        </td>
                        <td className="p-4 font-semibold">{cp.description || "Sem descrição"}</td>
                        <td className="p-4 uppercase font-bold text-[10px]">
                          {cp.discountType === "percentage" ? "Percentual (%)" : cp.discountType === "fixed" ? "Fixo (R$)" : cp.discountType}
                        </td>
                        <td className="p-4 font-bold text-slate-900 dark:text-white">
                          {cp.discountType === "percentage" ? `${cp.value}%` : `R$ ${cp.value.toFixed(2)}`}
                        </td>
                        <td className="p-4">
                          {cp.minOrderValue ? `R$ ${cp.minOrderValue.toFixed(2)}` : "Sem mínimo"}
                        </td>
                        <td className="p-4 font-semibold">
                          {(cp.usageCount || 0)} / {(cp.usageLimit || 100)}
                        </td>
                        <td className="p-4">
                          <span className={isExpired ? "text-rose-500 font-bold" : "text-slate-400"}>
                            {new Date(cp.expiryDate).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => toggleCouponStatus(cp.id)}
                            className={`w-10 h-6 rounded-full p-0.5 transition-all outline-none ${
                              cp.active ? "bg-emerald-500 text-right" : "bg-slate-300 dark:bg-slate-800 text-left"
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full bg-white block shadow-sm transform transition-all"></span>
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => {
                              if (confirm("Gostaria de excluir este cupom de desconto?")) {
                                DatabaseService.executeAction((db) => {
                                  db.coupons = db.coupons.filter(c => c.id !== cp.id);
                                });
                                showToast("Cupom excluído!");
                                loadLoyaltyData();
                              }
                            }}
                            className="text-rose-500 hover:text-rose-600 font-bold"
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. CASHBACK VIEW */}
        {activeSubTab === "cashback" && (
          <div className="space-y-6">
            
            {/* CASHBACK ACTIVE SCHEMES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cashbackCampaigns.map(cc => (
                <div key={cc.id} className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 p-5 rounded-3xl flex items-center justify-between shadow-sm">
                  <div className="space-y-2">
                    <span className="text-[10px] bg-purple-500/10 text-purple-500 font-bold px-2 py-0.5 rounded uppercase">Campanha Cashback</span>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-base">{cc.name}</h4>
                    <p className="text-xs text-slate-400">Para compras acima de R$ {cc.minPurchase.toFixed(2)} • Ganhe {cc.cashbackPercentage}%</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-purple-500 block">{cc.cashbackPercentage}%</span>
                    <span className="text-[10px] text-slate-400 font-semibold block">Vence em: {cc.validityDays} dias</span>
                  </div>
                </div>
              ))}
            </div>

            {/* CUSTOMER CASHBACK BLOCKS AND MANUAL ADJUSTMENTS */}
            <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl p-5">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider mb-4">Saldos de Cashback dos Clientes</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {clients.map(client => {
                  const cbBal = clientCashbacks.find(cc => cc.clientId === client.id)?.balance || 0;
                  return (
                    <div key={client.id} className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4">
                      <div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white">{client.name}</h4>
                        <span className="text-[10px] text-slate-400">{client.phone}</span>
                        <div className="mt-3">
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Saldo Atual</span>
                          <span className="text-xl font-black text-emerald-500">R$ {cbBal.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-200/60 dark:border-white/5 pt-3 space-y-2">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase mb-1">Ajuste Rápido de Saldo</span>
                        <div className="flex gap-1.5">
                          <input
                            type="number"
                            placeholder="R$ 0,00"
                            id={`adj-amt-${client.id}`}
                            className="w-full bg-white dark:bg-slate-800 text-xs font-bold p-1.5 border border-slate-200 dark:border-white/10 rounded-lg outline-none"
                          />
                          <button
                            onClick={() => {
                              const el = document.getElementById(`adj-amt-${client.id}`) as HTMLInputElement;
                              if (el) {
                                handleAdjustCashback(client.id, "add", el.value);
                                el.value = "";
                              }
                            }}
                            className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-extrabold rounded-lg transition-all cursor-pointer"
                          >
                            + Add
                          </button>
                          <button
                            onClick={() => {
                              const el = document.getElementById(`adj-amt-${client.id}`) as HTMLInputElement;
                              if (el) {
                                handleAdjustCashback(client.id, "deduct", el.value);
                                el.value = "";
                              }
                            }}
                            className="px-2.5 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-extrabold rounded-lg transition-all cursor-pointer"
                          >
                            - Usar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* 7. MARKETING FILTERS & DISPAROS VIEW */}
        {activeSubTab === "marketing" && (
          <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl p-6 space-y-6">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                Disparos Inteligentes & CRM de Fidelidade
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Selecione segmentos de clientes baseados em seu engajamento de fidelidade e faça disparos automatizados de marketing por WhatsApp ou E-mail.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* FILTERS PANEL */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-400 block uppercase">1. Selecione o Segmento de Clientes</span>
                <div className="space-y-2">
                  {[
                    { id: "vip", label: "Clientes VIP (Mais de 150 pontos acumulados)", count: clients.filter(c => c.loyaltyPoints > 150).length },
                    { id: "inactive", label: "Clientes Inativos (Sem visitas nos últimos 45 dias)", count: Math.ceil(clients.length * 0.4) },
                    { id: "cashback", label: "Clientes com Cashback acumulado disponível", count: clientCashbacks.filter(cc => cc.balance > 0).length },
                    { id: "close_reward", label: "Próximos do prêmio (Falta menos de 3 selos)", count: cards.filter(c => c.stampsCount >= 7 && c.status === "active").length }
                  ].map(segment => (
                    <button
                      key={segment.id}
                      onClick={() => setMarketingSegment(segment.id as any)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                        marketingSegment === segment.id
                          ? "bg-slate-900 border-slate-950 text-white dark:bg-slate-800 dark:border-slate-700"
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:border-white/5 dark:text-slate-300"
                      }`}
                    >
                      <span className="text-xs font-bold">{segment.label}</span>
                      <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full ${
                        marketingSegment === segment.id ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}>{segment.count} Clientes</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* MESSAGE & ACTION DISPATCH PANEL */}
              <div className="space-y-4 bg-slate-50 dark:bg-slate-900/30 p-5 rounded-3xl border border-slate-200/50 dark:border-white/5 flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="text-xs font-bold text-slate-400 block uppercase">2. Configuração do Disparo</span>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => setMarketingChannel("whatsapp")}
                      className={`flex-1 py-2.5 text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        marketingChannel === "whatsapp"
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/10"
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/5"
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" /> Via WhatsApp
                    </button>
                    <button
                      onClick={() => setMarketingChannel("email")}
                      className={`flex-1 py-2.5 text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        marketingChannel === "email"
                          ? "bg-blue-500 text-white shadow-md shadow-blue-500/10"
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/5"
                      }`}
                    >
                      <Send className="w-4 h-4" /> Via E-mail
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Pré-visualização da Mensagem</label>
                    <textarea
                      value={
                        marketingSegment === "vip"
                          ? `Prezado {nome}, você faz parte do nosso Clube VIP na ${tenant.name}! Temos um cashback especial de 15% disponível para você neste final de semana. Agende seu serviço!`
                          : marketingSegment === "inactive"
                          ? `Olá, {nome}! Sentimos sua falta na ${tenant.name}. Que tal dar aquele brilho no carro? Use o cupom VOLTAJA10 e ganhe 10% de desconto!`
                          : marketingSegment === "cashback"
                          ? `Olá, {nome}! Você possui um saldo de R$ {cashback} em cashback para resgatar na ${tenant.name}. Venha lavar seu veículo com desconto!`
                          : `Excelente, {nome}! Falta muito pouco para você completar o seu cartão fidelidade e ganhar sua recompensa grátis na ${tenant.name}! Agende sua próxima visita agora mesmo!`
                      }
                      readOnly
                      rows={5}
                      className="w-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 p-3 text-xs leading-relaxed rounded-xl font-medium outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={triggerCRMAndMarketing}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-950 dark:bg-white dark:text-slate-900 text-white font-extrabold text-xs uppercase rounded-xl tracking-wider shadow-lg transition-all cursor-pointer"
                >
                  Confirmar e Enviar Campanha em Massa
                </button>
              </div>

            </div>

          </div>
        )}

        {/* 8. CLIENT PORTAL LAYOUT & VISUAL STAMPS PREVIEW */}
        {activeSubTab === "client_area" && (
          <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-emerald-500 animate-pulse" />
                  Portal do Cliente & Aplicativo PWA (Simulador)
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                  Selecione um cliente para visualizar como ele enxerga seu cartão fidelidade digital em tempo real no smartphone ou PWA.
                </p>
              </div>
              <div className="w-64">
                <select
                  value={simulatedClientId}
                  onChange={(e) => setSimulatedClientId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/5 px-4 py-2.5 text-xs font-semibold rounded-xl outline-none focus:border-slate-400 dark:focus:border-white/20 transition-all"
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* SIMULATOR SCREEN CONTAINER */}
            <div className="flex justify-center py-6">
              <div className="w-80 border-8 border-slate-900 dark:border-slate-800 rounded-[40px] overflow-hidden shadow-2xl relative bg-slate-50 dark:bg-black">
                
                {/* NOTCH */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-2xl z-20"></div>

                {/* APP BAR */}
                <div className="bg-slate-900 dark:bg-[#0c0c0e] text-white pt-8 pb-4 px-5 flex items-center justify-between border-b border-white/5 relative z-10">
                  <span className="font-mono text-[10px] font-black">9:41 AM</span>
                  <span className="font-extrabold text-xs tracking-wider uppercase">{tenant.name.substring(0, 15)}</span>
                  <QrCode className="w-4 h-4 text-slate-300" />
                </div>

                {/* SIMULATED CLIENT SCREEN CONTENT */}
                <div className="p-4 space-y-5 h-[480px] overflow-y-auto pb-8 scrollbar-none text-left">
                  
                  {/* HERO GREETING */}
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase">Olá, bem-vindo!</span>
                    <h4 className="font-black text-slate-900 dark:text-white text-base leading-tight">{getClientName(simulatedClientId)}</h4>
                    <span className="text-[9px] text-slate-400 block">Cliente participante desde {new Date().toLocaleDateString()}</span>
                  </div>

                  {/* DIGITAL LOYALTY CARD DISPLAY */}
                  {cards.filter(c => c.clientId === simulatedClientId).map(card => {
                    const campaign = campaigns.find(item => item.id === card.campaignId);
                    if (!campaign) return null;
                    const percent = Math.min(100, (card.stampsCount / campaign.targetQuantity) * 100);

                    return (
                      <div key={card.id} className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-4 shadow-xl space-y-4 border border-white/10 relative overflow-hidden">
                        
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[8px] bg-white/20 text-white font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full">Cartão Fidelidade</span>
                            <h5 className="font-extrabold text-xs mt-1.5">{campaign.name}</h5>
                          </div>
                          <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                        </div>

                        {/* STARS / STAMPS VISUALS WITH HIGH RESOLUTION CHECK */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-[9px] text-slate-300">
                            <span>Selo de Progresso</span>
                            <span className="font-bold text-white">{card.stampsCount} / {campaign.targetQuantity}</span>
                          </div>
                          <div className="grid grid-cols-5 gap-1.5">
                            {Array.from({ length: campaign.targetQuantity }).map((_, i) => (
                              <div
                                key={i}
                                className={`h-8 rounded-lg flex items-center justify-center transition-all ${
                                  i < card.stampsCount
                                    ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
                                    : "bg-white/10 text-white/30 border border-white/5"
                                }`}
                              >
                                {i < card.stampsCount ? (
                                  <Star className="w-4 h-4 fill-white" />
                                ) : (
                                  <span className="text-[9px] font-black">{i + 1}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-white/10 pt-2 flex justify-between text-[9px] text-slate-300">
                          <span>Próximo Prêmio:</span>
                          <span className="font-extrabold text-amber-300">{campaign.rewardName}</span>
                        </div>

                        {/* SUBTLE DECORATION GLOW */}
                        <div className="absolute -right-12 -bottom-12 w-24 h-24 bg-indigo-500/20 blur-2xl rounded-full"></div>
                      </div>
                    );
                  })}

                  {/* CASHBACK CARD */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Cashback Acumulado</span>
                      <span className="text-lg font-black text-emerald-500">
                        R$ {(clientCashbacks.find(cc => cc.clientId === simulatedClientId)?.balance || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                      <Coins className="w-5 h-5 text-emerald-500" />
                    </div>
                  </div>

                  {/* ACTIVE REWARDS OR AVAILABLE COUPONS FOR CLIENTS */}
                  <div className="space-y-2 text-left">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Seus Prêmios Disponíveis</span>
                    {rewards.filter(r => r.clientId === simulatedClientId && r.status === "available").map(rew => (
                      <div key={rew.id} className="p-3 bg-emerald-500/5 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-500/10 rounded-xl flex items-center justify-between">
                        <div>
                          <div className="text-[11px] font-extrabold">{rew.rewardName}</div>
                          <div className="font-mono text-[9px] mt-0.5 font-bold">Cód: {rew.voucherCode}</div>
                        </div>
                        <QrCode className="w-5 h-5 text-emerald-500" />
                      </div>
                    ))}
                    {rewards.filter(r => r.clientId === simulatedClientId && r.status === "available").length === 0 && (
                      <div className="text-[10px] text-center text-slate-400 py-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-xl">Acumule mais selos para gerar sua recompensa!</div>
                    )}
                  </div>

                </div>

                {/* HOME INDICATOR */}
                <div className="w-24 h-1 bg-slate-800 rounded-full mx-auto my-2"></div>
              </div>
            </div>

          </div>
        )}

        {/* 9. HISTÓRICO GERAL AUDIT VIEW */}
        {activeSubTab === "history" && (
          <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl p-5 space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Histórico de Movimentações de Fidelidade</h3>
            <div className="space-y-3.5 max-h-[500px] overflow-y-auto">
              {loyaltyHistory.map(lh => (
                <div key={lh.id} className="flex items-start gap-3 p-3.5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-white/5">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    lh.type === "stamp" ? "bg-amber-100 text-amber-500 dark:bg-amber-950/40" :
                    lh.type === "cashback_earn" ? "bg-emerald-100 text-emerald-500 dark:bg-emerald-950/40" :
                    lh.type === "reward_earn" ? "bg-purple-100 text-purple-500 dark:bg-purple-950/40" : "bg-slate-100 text-slate-500 dark:bg-slate-900"
                  }`}>
                    {lh.type === "stamp" ? <Star className="w-4 h-4 fill-amber-500 text-amber-500" /> :
                     lh.type === "cashback_earn" ? <Coins className="w-4 h-4" /> :
                     <Gift className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-extrabold text-slate-900 dark:text-white">{getClientName(lh.clientId)}</span>
                      <span className="text-[10px] text-slate-400">{new Date(lh.date).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">{lh.description}</p>
                    {lh.orderId && <span className="text-[10px] text-blue-500 bg-blue-500/5 px-1.5 py-0.5 rounded font-bold uppercase">OS #{lh.orderId.substring(3, 7)}</span>}
                  </div>
                </div>
              ))}
              {loyaltyHistory.length === 0 && (
                <div className="text-center text-slate-400 py-8">Nenhum histórico registrado até o momento.</div>
              )}
            </div>
          </div>
        )}

        {/* 10. CONFIGURAÇÕES VIEW */}
        {activeSubTab === "settings" && (
          <div className="bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/5 rounded-3xl p-6 space-y-6">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Preferências Globais de Fidelidade</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Configure o comportamento automático de mensagens e o design visual do aplicativo.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-400 block uppercase">Comunicação e Notificações</span>
                
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-slate-200/50 dark:border-white/5">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">Alertas Automáticos via WhatsApp</span>
                    <span className="text-[10px] text-slate-400">Envia lembrete sempre que acumular selo, pontos ou cashback.</span>
                  </div>
                  <button
                    onClick={() => setCfgAlertWhatsapp(!cfgAlertWhatsapp)}
                    className={`w-10 h-6 rounded-full p-0.5 transition-all outline-none ${
                      cfgAlertWhatsapp ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-800"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white block shadow-sm transform transition-all"></span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-slate-200/50 dark:border-white/5">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">Alertas de Recompensas via E-mail</span>
                    <span className="text-[10px] text-slate-400">Notifica o cliente com o voucher gerado automaticamente.</span>
                  </div>
                  <button
                    onClick={() => setCfgAlertEmail(!cfgAlertEmail)}
                    className={`w-10 h-6 rounded-full p-0.5 transition-all outline-none ${
                      cfgAlertEmail ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-800"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white block shadow-sm transform transition-all"></span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-400 block uppercase">Personalização Visual</span>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Layout dos Selos no Cartão</label>
                  <select
                    value={cfgThemeLayout}
                    onChange={(e) => setCfgThemeLayout(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/5 px-4 py-3 text-xs font-semibold rounded-xl outline-none"
                  >
                    <option value="modern_stars">Estrelas Modernas ⭐⭐⭐</option>
                    <option value="numeric_count">Contador Numérico Clássico (10/10)</option>
                    <option value="custom_circles">Círculos de Carimbos Detalhados ◯◯◯</option>
                  </select>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* ================= MODALS & POPUPS ================= */}

      {/* 1. CAMPAIGN CREATION MODAL */}
      {showCampaignModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCampaignModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-500" />
              Cadastrar Nova Campanha de Fidelidade
            </h3>

            <form onSubmit={handleCreateCampaign} className="space-y-4 text-left text-xs font-semibold">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Nome da Campanha</label>
                  <input
                    type="text"
                    required
                    value={campName}
                    onChange={(e) => setCampName(e.target.value)}
                    placeholder="Ex: Clube das 10 Lavagens"
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Tipo de Acúmulo</label>
                  <select
                    value={campType}
                    onChange={(e) => setCampType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  >
                    <option value="wash">Lavagens de veículos</option>
                    <option value="service">Qualquer serviço realizado</option>
                    <option value="product">Produtos adquiridos</option>
                    <option value="visits">Quantidade de Visitas</option>
                    <option value="points">Pontuação por valor gasto (1 ponto/R$10)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400">Descrição da Campanha</label>
                <textarea
                  value={campDesc}
                  onChange={(e) => setCampDesc(e.target.value)}
                  placeholder="Explique ao cliente como funciona a campanha de retenção..."
                  rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Quantidade Necessária</label>
                  <input
                    type="number"
                    required
                    value={campTarget}
                    onChange={(e) => setCampTarget(parseInt(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Nome da Recompensa</label>
                  <input
                    type="text"
                    required
                    value={campRewardName}
                    onChange={(e) => setCampRewardName(e.target.value)}
                    placeholder="Ex: Lavagem Premium"
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Validade do Voucher (dias)</label>
                  <input
                    type="number"
                    required
                    value={campValidity}
                    onChange={(e) => setCampValidity(parseInt(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Data de Início</label>
                  <input
                    type="date"
                    required
                    value={campStartDate}
                    onChange={(e) => setCampStartDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Data de Término</label>
                  <input
                    type="date"
                    required
                    value={campEndDate}
                    onChange={(e) => setCampEndDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold uppercase rounded-xl tracking-wider cursor-pointer"
              >
                Cadastrar e Ativar Campanha
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. COUPON CREATION MODAL */}
      {showCouponModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowCouponModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <Ticket className="w-5 h-5 text-blue-500" />
              Criar Novo Cupom de Desconto
            </h3>

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-left text-xs font-semibold">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Código do Cupom (Sem espaços)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: QUERO20"
                    value={cpCode}
                    onChange={(e) => setCpCode(e.target.value.replace(/\s/g, ""))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Tipo de Cupom</label>
                  <select
                    value={cpType}
                    onChange={(e) => setCpType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  >
                    <option value="percentage">Percentual (%)</option>
                    <option value="fixed">Valor Fixo (R$)</option>
                    <option value="free_service">Serviço Grátis</option>
                    <option value="free_product">Produto Grátis</option>
                    <option value="free_shipping">Frete Grátis</option>
                    <option value="cashback">Gera Cashback Extra</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400">Descrição do Cupom</label>
                <input
                  type="text"
                  placeholder="Ex: Desconto de 15% válido para higienização em Julho"
                  value={cpDesc}
                  onChange={(e) => setCpDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Valor do Desconto</label>
                  <input
                    type="number"
                    required
                    value={cpValue}
                    onChange={(e) => setCpValue(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Mínimo de Compra (R$)</label>
                  <input
                    type="number"
                    value={cpMin}
                    onChange={(e) => setCpMin(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Qtd Máxima Disponível</label>
                  <input
                    type="number"
                    value={cpLimit}
                    onChange={(e) => setCpLimit(parseInt(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Data Limite de Expiração</label>
                  <input
                    type="date"
                    required
                    value={cpExpiry}
                    onChange={(e) => setCpExpiry(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Visibilidade</label>
                  <select
                    value={cpIsPublic ? "public" : "private"}
                    onChange={(e) => setCpIsPublic(e.target.value === "public")}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  >
                    <option value="public">Público (Aparece para todos)</option>
                    <option value="private">Privado (Apenas via código direto)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-extrabold uppercase rounded-xl tracking-wider cursor-pointer"
              >
                Gerar e Ativar Cupom
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. CASHBACK CONFIG MODAL */}
      {showCashbackModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowCashbackModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <Coins className="w-5 h-5 text-purple-500" />
              Configurar Cashback Automático
            </h3>

            <form onSubmit={handleCreateCashback} className="space-y-4 text-left text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-slate-400">Nome do Plano de Cashback</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Cashback de Aniversário ou Cashback Elite"
                  value={cbName}
                  onChange={(e) => setCbName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">% Reembolso</label>
                  <input
                    type="number"
                    required
                    value={cbPercent}
                    onChange={(e) => setCbPercent(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Teto Máximo (R$)</label>
                  <input
                    type="number"
                    value={cbMax}
                    onChange={(e) => setCbMax(parseFloat(e.target.value))}
                    placeholder="Opcional"
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Compra Mínima (R$)</label>
                  <input
                    type="number"
                    required
                    value={cbMin}
                    onChange={(e) => setCbMin(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Validade dos Créditos</label>
                  <input
                    type="number"
                    required
                    value={cbDays}
                    onChange={(e) => setCbDays(parseInt(e.target.value))}
                    placeholder="90 dias"
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-purple-500 hover:bg-purple-600 text-white text-xs font-extrabold uppercase rounded-xl tracking-wider cursor-pointer"
              >
                Salvar Regra de Cashback
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. VOUCHER REDEEM MODAL */}
      {showRedeemModal && selectedRewardToRedeem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => {
                setShowRedeemModal(false);
                setSelectedRewardToRedeem(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              Resgatar / Baixar Voucher
            </h3>

            <div className="text-xs space-y-2 border-b border-slate-100 dark:border-white/5 pb-3">
              <div className="text-slate-400 uppercase text-[10px] font-bold">VOUCHER CONQUISTADO</div>
              <div className="text-sm font-black text-slate-900 dark:text-white">{selectedRewardToRedeem.rewardName}</div>
              <div className="font-mono bg-slate-100 dark:bg-slate-900 p-2 text-center text-sm font-bold text-slate-800 dark:text-slate-200 rounded-lg select-all">
                {selectedRewardToRedeem.voucherCode}
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Cliente beneficiário:</span>
                <span className="font-bold text-slate-900 dark:text-white">{getClientName(selectedRewardToRedeem.clientId)}</span>
              </div>
            </div>

            <form onSubmit={handleRedeemVoucher} className="space-y-4 text-left text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-slate-400">Vincular a uma Ordem de Serviço (Opcional)</label>
                <select
                  value={redeemOS}
                  onChange={(e) => setRedeemOS(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-3 py-2 rounded-xl outline-none"
                >
                  <option value="">Nenhuma (Entregar avulso)</option>
                  {orders.filter(o => o.clientId === selectedRewardToRedeem.clientId).map(o => (
                    <option key={o.id} value={o.id}>OS #{o.id.substring(3, 7)} - R$ {o.total.toFixed(2)}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400">Responsável pela Entrega/Atendimento</label>
                <input
                  type="text"
                  required
                  value={redeemStaff}
                  onChange={(e) => setRedeemStaff(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 px-3 py-2 rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs uppercase rounded-xl tracking-wider cursor-pointer"
              >
                Confirmar Baixa e Resgate
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
