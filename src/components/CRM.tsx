import React, { useState } from "react";
import {
  Sparkles,
  Award,
  Ticket,
  Users,
  Plus,
  Trash,
  CheckCircle,
  Share2,
  Calendar,
  Percent,
  Search,
  MessageSquare,
  ArrowRight,
  RefreshCw,
  QrCode,
  Smartphone,
  ChevronRight,
  TrendingUp,
  Cpu,
  Filter,
  DollarSign
} from "lucide-react";
import { Tenant, User, Client, Vehicle, ServiceOrder, Coupon } from "../types";
import { DatabaseService } from "../utils/storage";

interface CRMProps {
  tenant: Tenant;
  user: User;
  clients: Client[];
  vehicles: Vehicle[];
  onRefreshData: () => void;
}

interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  interest: string; // e.g., "Polimento Técnico", "Vitrificação"
  source: string; // "Instagram", "WhatsApp", "Indicação"
  value: number;
  stage: "lead" | "contact" | "budget" | "negotiation" | "won" | "lost";
  notes?: string;
  vehicleModel?: string;
  vehiclePlate?: string;
}

interface MarketingCampaign {
  id: string;
  title: string;
  channel: "whatsapp" | "email" | "sms";
  targetSegment: string;
  discount: number;
  aiPrompt?: string;
  copytext: string;
  status: "draft" | "sent";
  date: string;
}

export default function CRM({
  tenant,
  user,
  clients,
  vehicles,
  onRefreshData
}: CRMProps) {
  const [activeSubTab, setActiveSubTab] = useState<"pipeline" | "marketing" | "coupons" | "loyalty">("pipeline");

  // CRM PIPELINE LEADS
  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem(`crm_leads_${tenant.id}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: "lead-1", name: "Ricardo Santos", phone: "(11) 96541-2354", email: "ricardo@gmail.com", interest: "Vitrificação Gyeon", source: "Instagram", value: 1200, stage: "lead", notes: "Viu post sobre proteção de pintura.", vehicleModel: "Jeep Compass", vehiclePlate: "RIC-2A45" },
      { id: "lead-2", name: "Marcos Oliveira", phone: "(11) 98771-4123", email: "marcos@outlook.com", interest: "Polimento Técnico + Higienização", source: "WhatsApp", value: 850, stage: "budget", notes: "Pediu orçamento rápido pelo WhatsApp.", vehicleModel: "Honda Civic", vehiclePlate: "MAR-3C98" },
      { id: "lead-3", name: "Patricia Lima", phone: "(11) 97712-8877", email: "patricia@empresa.com.br", interest: "Detalhe de Motor", source: "Indicação", value: 450, stage: "negotiation", notes: "Quer agendar para sábado de manhã.", vehicleModel: "VW Golf", vehiclePlate: "PAT-1G23" }
    ];
  });

  // MARKETING CAMPAIGNS
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>(() => {
    const saved = localStorage.getItem(`marketing_campaigns_${tenant.id}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: "camp-1", title: "Campanha Vitrificação Inverno", channel: "whatsapp", targetSegment: "Clientes VIP", discount: 15, copytext: "⭐ ELITE CAR DETAIL ⭐\n\nProteja seu carro contra as chuvas! Garanta 15% de desconto na Vitrificação.", status: "sent", date: "2026-06-25" }
    ];
  });

  // ACTIVE DISCOUNT COUPONS (from local storage / fallback)
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem(`discount_coupons_${tenant.id}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: "cp-1", code: "VIP10", type: "percentage", value: 10, expirationDate: "2026-12-31", active: true, usageLimit: 100, minPurchaseAmount: 100 },
      { id: "cp-2", code: "SABADO30", type: "fixed", value: 30, expirationDate: "2026-08-30", active: true, usageLimit: 50, minPurchaseAmount: 150 }
    ];
  });

  // LEAD MODALS & FORMS
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadId, setLeadId] = useState("");
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadInterest, setLeadInterest] = useState("Polimento Técnico");
  const [leadSource, setLeadSource] = useState("Instagram");
  const [leadValue, setLeadValue] = useState(800);
  const [leadNotes, setLeadNotes] = useState("");
  const [leadVehModel, setLeadVehModel] = useState("");
  const [leadVehPlate, setLeadVehPlate] = useState("");

  // MARKETING WRITER STATES
  const [campTitle, setCampTitle] = useState("");
  const [campChannel, setCampChannel] = useState<"whatsapp" | "email" | "sms">("whatsapp");
  const [campSegment, setCampSegment] = useState("Inativos há 30 dias");
  const [campDiscount, setCampDiscount] = useState(15);
  const [aiPromptCustom, setAiPromptCustom] = useState("");
  const [campCopyText, setCampCopyText] = useState("");
  const [generatingAI, setGeneratingAI] = useState(false);

  // COUPON FORM STATES
  const [cpModalOpen, setCpModalOpen] = useState(false);
  const [cpCode, setCpCode] = useState("");
  const [cpType, setCpType] = useState<"percentage" | "fixed">("percentage");
  const [cpValue, setCpValue] = useState(15);
  const [cpExpiration, setCpExpiration] = useState("2026-12-31");
  const [cpLimit, setCpLimit] = useState(100);
  const [cpMin, setCpMin] = useState(100);

  // LOYALTY CARD CLIENT SELECT
  const [selectedLoyaltyClient, setSelectedLoyaltyClient] = useState<string>(clients[0]?.id || "");

  const saveLeads = (updated: Lead[]) => {
    setLeads(updated);
    localStorage.setItem(`crm_leads_${tenant.id}`, JSON.stringify(updated));
  };

  const saveCampaigns = (updated: MarketingCampaign[]) => {
    setCampaigns(updated);
    localStorage.setItem(`marketing_campaigns_${tenant.id}`, JSON.stringify(updated));
  };

  const saveCouponsLocal = (updated: Coupon[]) => {
    setCoupons(updated);
    localStorage.setItem(`discount_coupons_${tenant.id}`, JSON.stringify(updated));
    
    // Also save back to DatabaseService
    DatabaseService.executeAction(db => {
      db.coupons = updated;
    });
  };

  // CREATE OR EDIT LEAD
  const handleSaveLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !leadPhone) {
      alert("Nome e celular são obrigatórios.");
      return;
    }

    if (leadId) {
      // Edit
      const updated = leads.map(l => l.id === leadId ? {
        ...l,
        name: leadName,
        phone: leadPhone,
        email: leadEmail,
        interest: leadInterest,
        source: leadSource,
        value: leadValue,
        notes: leadNotes,
        vehicleModel: leadVehModel,
        vehiclePlate: leadVehPlate
      } : l);
      saveLeads(updated);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Editou lead: ${leadName}`, "CRM");
    } else {
      // New
      const newLead: Lead = {
        id: `lead-${Date.now()}`,
        name: leadName,
        phone: leadPhone,
        email: leadEmail,
        interest: leadInterest,
        source: leadSource,
        value: leadValue,
        stage: "lead",
        notes: leadNotes,
        vehicleModel: leadVehModel,
        vehiclePlate: leadVehPlate
      };
      saveLeads([...leads, newLead]);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou lead: ${leadName}`, "CRM");
    }

    setLeadModalOpen(false);
    resetLeadForm();
  };

  const resetLeadForm = () => {
    setLeadId("");
    setLeadName("");
    setLeadPhone("");
    setLeadEmail("");
    setLeadInterest("Polimento Técnico");
    setLeadSource("Instagram");
    setLeadValue(800);
    setLeadNotes("");
    setLeadVehModel("");
    setLeadVehPlate("");
  };

  const handleEditLead = (l: Lead) => {
    setLeadId(l.id);
    setLeadName(l.name);
    setLeadPhone(l.phone);
    setLeadEmail(l.email);
    setLeadInterest(l.interest);
    setLeadSource(l.source);
    setLeadValue(l.value);
    setLeadNotes(l.notes || "");
    setLeadVehModel(l.vehicleModel || "");
    setLeadVehPlate(l.vehiclePlate || "");
    setLeadModalOpen(true);
  };

  const handleMoveStage = (id: string, stage: Lead["stage"]) => {
    const updated = leads.map(l => l.id === id ? { ...l, stage } : l);
    saveLeads(updated);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Moveu lead para estágio: ${stage}`, "CRM");
  };

  const handleDeleteLead = (id: string, name: string) => {
    if (!window.confirm(`Remover lead "${name}"?`)) return;
    const updated = leads.filter(l => l.id !== id);
    saveLeads(updated);
  };

  // 1-CLICK ORÇAMENTO TO SERVICE ORDER CONVERSÃO
  const handleConvertToOS = (lead: Lead) => {
    if (!window.confirm(`Deseja converter o orçamento do lead "${lead.name}" em uma Ordem de Serviço real?`)) return;

    DatabaseService.executeAction((db) => {
      // 1. Check if client exists, otherwise create
      let clientObj = db.clients.find(c => c.phone.replace(/\D/g, "") === lead.phone.replace(/\D/g, ""));
      if (!clientObj) {
        clientObj = {
          id: `cli-${Date.now()}`,
          tenantId: tenant.id,
          name: lead.name,
          phone: lead.phone,
          email: lead.email || `${lead.name.toLowerCase().replace(/\s/g, "")}@example.com`,
          createdAt: new Date().toISOString(),
          active: true,
          loyaltyPoints: 0,
          tags: ["CRM Lead"]
        };
        db.clients.unshift(clientObj);
      }

      // 2. Check if vehicle exists, otherwise create
      let vehicleObj = db.vehicles.find(v => v.plate === lead.vehiclePlate);
      if (!vehicleObj && lead.vehicleModel) {
        vehicleObj = {
          id: `veh-${Date.now()}`,
          tenantId: tenant.id,
          brand: lead.vehicleModel.split(" ")[0] || "Marca",
          model: lead.vehicleModel,
          plate: lead.vehiclePlate || `CRM-${Math.floor(1000 + Math.random() * 9000)}`,
          color: "N/D",
          year: new Date().getFullYear(),
          clientId: clientObj.id
        };
        db.vehicles.unshift(vehicleObj);
      }

      // 3. Create Service Order
      const newOS: ServiceOrder = {
        id: `os-${Date.now()}`,
        tenantId: tenant.id,
        clientId: clientObj.id,
        vehicleId: vehicleObj ? vehicleObj.id : "N/D",
        status: "budget", // Starts as budget phase
        items: [
          {
            itemId: "srv-crm-conversion",
            name: lead.interest,
            type: "service",
            price: lead.value,
            quantity: 1
          }
        ],
        subtotal: lead.value,
        discount: 0,
        total: lead.value,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paymentStatus: "pending",
        notes: lead.notes || "Convertido automaticamente a partir de Lead CRM."
      };
      db.serviceOrders.unshift(newOS);
    });

    // Mark lead as won
    const updatedLeads = leads.map(l => l.id === lead.id ? { ...l, stage: "won" as const } : l);
    saveLeads(updatedLeads);

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Converteu orçamento do Lead "${lead.name}" em O.S. com sucesso!`, "CRM");
    onRefreshData();
    alert(`Sucesso! Orçamento de R$ ${lead.value.toFixed(2)} convertido em O.S. Acesse o módulo 'Ordens de Serviço' para gerenciar.`);
  };

  // AI COPYWRITING (Calls actual server API)
  const handleGenerateAICopy = async () => {
    setGeneratingAI(true);
    const customPrompt = aiPromptCustom || `Crie uma copy curta e altamente persuasiva para WhatsApp oferecendo ${campDiscount}% de desconto no serviço de ${campTitle || "Estética Automotiva"} focado no público: ${campSegment}. Adicione gatilhos mentais e emojis adequados.`;
    
    try {
      const res = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: customPrompt,
          systemInstruction: "Você é um copywriter sênior de alto nível especializado em conversão para WhatsApp, E-mail e SMS no nicho de estética automotiva e detalhamento de carros (Car Detailing) premium."
        })
      });
      const data = await res.json();
      setCampCopyText(data.text || "");
    } catch (err: any) {
      console.error(err);
      setCampCopyText(`Ocorreu um erro ao comunicar com a IA. Copie nossa sugestão padrão:\n\n🔥 SUPER DESCONTO DE ${campDiscount}% EM ${campTitle.toUpperCase()}! 🔥\n\nOlá! Seu carro merece aquele brilho de show-room de novo! Traga ele para a Elite Car Detailing e garanta um desconto especial de ${campDiscount}% por tempo limitado!`);
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle || !campCopyText) {
      alert("Título e Texto da Copy são necessários.");
      return;
    }

    const newCamp: MarketingCampaign = {
      id: `camp-${Date.now()}`,
      title: campTitle,
      channel: campChannel,
      targetSegment: campSegment,
      discount: campDiscount,
      copytext: campCopyText,
      status: "draft",
      date: new Date().toISOString().split("T")[0]
    };

    saveCampaigns([newCamp, ...campaigns]);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou rascunho de campanha: ${campTitle}`, "CRM");
    setCampTitle("");
    setCampCopyText("");
    alert("Campanha criada com sucesso como rascunho!");
  };

  const handleSendCampaign = (id: string, title: string) => {
    const updated = campaigns.map(c => c.id === id ? { ...c, status: "sent" as const } : c);
    saveCampaigns(updated);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Disparou campanha de marketing para a base: ${title}`, "CRM");
    alert(`Campanha "${title}" simulada e disparada via ${campaigns.find(c => c.id === id)?.channel.toUpperCase()} com sucesso para a base!`);
  };

  // COUPON CREATION
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpCode) return;

    const newCp: Coupon = {
      id: `cp-${Date.now()}`,
      tenantId: tenant.id,
      code: cpCode.toUpperCase().trim(),
      discountType: cpType as "percentage" | "fixed",
      value: cpValue,
      minOrderValue: cpMin,
      expiryDate: cpExpiration,
      active: true
    };

    saveCouponsLocal([...coupons, newCp]);
    setCpModalOpen(false);
    setCpCode("");
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou cupom de desconto: ${newCp.code}`, "CRM");
    onRefreshData();
    alert(`Cupom ${newCp.code} criado com sucesso!`);
  };

  const handleToggleCoupon = (id: string) => {
    const updated = coupons.map(c => c.id === id ? { ...c, active: !c.active } : c);
    saveCouponsLocal(updated);
    onRefreshData();
  };

  // DYNAMIC STAMPS & CASHBACK CALCULATIONS FOR FIDELITY SCREEN
  const loyaltyClientObj = clients.find(c => c.id === selectedLoyaltyClient) || clients[0];
  const clientCompletedOrdersCount = dbCompletedOrdersCountForClient(loyaltyClientObj?.id);
  const cashbackAccumulated = clientCompletedOrdersCount * 25.50; // Mock calculation: R$ 25,50 per checkout

  function dbCompletedOrdersCountForClient(clientId: string) {
    if (!clientId) return 0;
    return DatabaseService.getServiceOrders(tenant.id).filter(
      o => o.clientId === clientId && (o.status === "completed" || o.status === "delivered")
    ).length;
  }

  return (
    <div className="space-y-6 text-left">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            CRM, Marketing & Fidelização
          </h2>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
            Funil de Vendas Integrado, Inteligência Artificial para Copys, Campanhas Multicanal e Programa de Cashback
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeSubTab === "pipeline" && (
            <button
              onClick={() => {
                resetLeadForm();
                setLeadModalOpen(true);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> Cadastrar Lead / Orçamento
            </button>
          )}

          {activeSubTab === "coupons" && (
            <button
              onClick={() => setCpModalOpen(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> Criar Cupom
            </button>
          )}
        </div>
      </div>

      {/* METRIC SUB TABS */}
      <div className="flex border-b border-slate-200 dark:border-slate-850/70">
        <button
          onClick={() => setActiveSubTab("pipeline")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "pipeline"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Funil de Negócios (Pipeline)
        </button>
        <button
          onClick={() => setActiveSubTab("marketing")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "marketing"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Cpu className="w-4 h-4" /> Campanhas e Copy de IA
        </button>
        <button
          onClick={() => setActiveSubTab("coupons")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "coupons"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Ticket className="w-4 h-4" /> Cupons Sincronizados
        </button>
        <button
          onClick={() => setActiveSubTab("loyalty")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "loyalty"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Award className="w-4 h-4" /> Cartão Fidelidade & Cashback
        </button>
      </div>

      {/* PIPELINE SECTION */}
      {activeSubTab === "pipeline" && (
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
          
          {/* PIPELINE COLUMNS */}
          {(["lead", "contact", "budget", "negotiation", "won", "lost"] as const).map(stage => {
            const stageLeads = leads.filter(l => l.stage === stage);
            const titles: Record<string, string> = {
              lead: "Novo Lead",
              contact: "Em Contato",
              budget: "Orçamento Criado",
              negotiation: "Em Negociação",
              won: "Fechado Ganho",
              lost: "Fechado Perdido"
            };
            const bgColors: Record<string, string> = {
              lead: "bg-blue-500/10 border-blue-500/20",
              contact: "bg-indigo-500/10 border-indigo-500/20",
              budget: "bg-amber-500/10 border-amber-500/20",
              negotiation: "bg-purple-500/10 border-purple-500/20",
              won: "bg-emerald-500/10 border-emerald-500/20",
              lost: "bg-rose-500/10 border-rose-500/20"
            };

            return (
              <div key={stage} className={`flex flex-col rounded-2xl border p-3 min-w-[200px] h-[65vh] ${bgColors[stage]}`}>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {titles[stage]}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-200/50 dark:bg-slate-850 text-[10px] font-bold text-slate-500">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {stageLeads.map(lead => (
                    <div key={lead.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 shadow-sm space-y-2 hover:shadow-md transition-all">
                      <div className="flex justify-between items-start">
                        <span className="font-extrabold text-xs text-slate-900 dark:text-white truncate max-w-[120px]">{lead.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-400 font-bold font-mono">R$ {lead.value}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-semibold">{lead.interest}</p>
                      
                      {lead.vehicleModel && (
                        <div className="text-[9px] text-slate-400 bg-slate-50 dark:bg-slate-950 p-1 rounded font-medium truncate">
                          🚗 {lead.vehicleModel} • {lead.vehiclePlate || "Sem Placa"}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-850">
                        <button
                          onClick={() => handleEditLead(lead)}
                          className="text-[9px] font-bold text-blue-500 hover:underline"
                        >
                          Editar
                        </button>
                        
                        {/* 1-CLICK OS CONVERSION AVAILABLE AT BUDGET PHASE */}
                        {stage === "budget" && (
                          <button
                            onClick={() => handleConvertToOS(lead)}
                            className="text-[9px] font-black text-amber-500 hover:underline uppercase flex items-center gap-0.5"
                            title="Gerar Ordem de Serviço Imediata"
                          >
                            <ArrowRight className="w-3 h-3 animate-pulse" /> Gerar OS
                          </button>
                        )}
                      </div>

                      {/* STAGE SELECTOR ON CARD */}
                      <select
                        value={lead.stage}
                        onChange={(e) => handleMoveStage(lead.id, e.target.value as any)}
                        className="w-full mt-1.5 p-1 text-[9px] border border-slate-150 dark:border-slate-800 rounded-md bg-slate-50 dark:bg-slate-950 text-slate-500"
                      >
                        <option value="lead">Novo Lead</option>
                        <option value="contact">Contato</option>
                        <option value="budget">Orçamento</option>
                        <option value="negotiation">Negociação</option>
                        <option value="won">Ganho</option>
                        <option value="lost">Perdido</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MARKETING CAMPAIGNS & IA COPYWRITING */}
      {activeSubTab === "marketing" && (
        <div className="grid md:grid-cols-2 gap-6 text-left">
          
          {/* CAMPAIGN BUILDER & IA GENERATOR */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
              <Cpu className="w-5 h-5 text-amber-500" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                Gerador de Copy e Campanha com IA
              </h3>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Título do Serviço</label>
                  <input
                    type="text"
                    placeholder="Ex: Vitrificação Gyeon"
                    value={campTitle}
                    onChange={(e) => setCampTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Canal de Disparo</label>
                  <select
                    value={campChannel}
                    onChange={(e) => setCampChannel(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  >
                    <option value="whatsapp">WhatsApp (Mais Conversão)</option>
                    <option value="email">E-mail</option>
                    <option value="sms">SMS</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Segmento Alvo</label>
                  <select
                    value={campSegment}
                    onChange={(e) => setCampSegment(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  >
                    <option value="Inativos há 30 dias">Inativos há 30 dias</option>
                    <option value="Clientes VIP">Clientes VIP</option>
                    <option value="Donos de SUVs">Donos de SUVs / Caminhonetes</option>
                    <option value="Novos Leads do Funil">Novos Leads do Funil</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Desconto Ofertado (%)</label>
                  <input
                    type="number"
                    value={campDiscount}
                    onChange={(e) => setCampDiscount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-400">Instruções Customizadas para IA</label>
                  <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/10 text-blue-500 font-bold rounded">Opcional</span>
                </div>
                <textarea
                  placeholder="Ex: Use um tom amigável e focado no brilho que dura mais de 3 anos..."
                  value={aiPromptCustom}
                  onChange={(e) => setAiPromptCustom(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 h-16 resize-none"
                />
              </div>

              {/* DYNAMIC AI COPY BUTTON */}
              <button
                type="button"
                onClick={handleGenerateAICopy}
                disabled={generatingAI}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 disabled:opacity-50"
              >
                {generatingAI ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Redigindo Copy de Alta Conversão...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Redigir Copy com Gemini AI
                  </>
                )}
              </button>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Texto Final da Copy</label>
                <textarea
                  required
                  placeholder="O texto gerado pela IA aparecerá aqui..."
                  value={campCopyText}
                  onChange={(e) => setCampCopyText(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold font-mono text-slate-700 dark:text-slate-300 h-32"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10"
              >
                Salvar Rascunho da Campanha
              </button>
            </form>
          </div>

          {/* HISTORICAL CAMPAIGNS */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block pb-2 border-b border-slate-100 dark:border-slate-850">
              Campanhas Ativas & Rascunhos
            </h3>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {campaigns.map(c => (
                <div key={c.id} className="p-4 border border-slate-150 dark:border-slate-800 rounded-xl space-y-3 bg-slate-50/55 dark:bg-slate-950/20 text-xs font-semibold">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-[9px] font-bold uppercase mr-1.5">
                        {c.channel}
                      </span>
                      <span className="font-extrabold text-slate-900 dark:text-white">{c.title}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${c.status === "sent" ? "bg-emerald-500/10 text-emerald-500" : "bg-slate-100 text-slate-400"}`}>
                      {c.status === "sent" ? "Enviado" : "Rascunho"}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-100 dark:border-slate-850 whitespace-pre-wrap">
                    {c.copytext}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold pt-1">
                    <span>Segmento: {c.targetSegment}</span>
                    {c.status === "draft" && (
                      <button
                        onClick={() => handleSendCampaign(c.id, c.title)}
                        className="px-3 py-1 bg-emerald-600 text-white rounded-md font-bold uppercase text-[9px]"
                      >
                        Enviar Agora
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* DISCOUNT COUPONS */}
      {activeSubTab === "coupons" && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider mb-4">
            Cupons de Desconto Cadastrados
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {coupons.map(cp => (
              <div key={cp.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 bg-slate-50/40 dark:bg-slate-950/20">
                <div className="flex justify-between items-center">
                  <span className="px-2.5 py-1 bg-amber-500/10 text-amber-500 font-mono font-black text-xs rounded-lg uppercase tracking-wider border border-amber-500/20">
                    {cp.code}
                  </span>
                  
                  {/* Status Toggle */}
                  <button
                    onClick={() => handleToggleCoupon(cp.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${cp.active ? "bg-emerald-500/10 text-emerald-500" : "bg-slate-100 text-slate-400"}`}
                  >
                    {cp.active ? "Ativo" : "Inativo"}
                  </button>
                </div>

                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 space-y-1">
                  <div>Desconto: <span className="text-slate-900 dark:text-white font-bold">{cp.value}{cp.type === "percentage" ? "%" : " BRL"}</span></div>
                  <div>Gasto Mínimo: <span className="font-bold">R$ {cp.minPurchaseAmount}</span></div>
                  <div>Expiração: <span className="font-mono">{cp.expirationDate}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LOYALTY CARD & CASHBACK */}
      {activeSubTab === "loyalty" && (
        <div className="grid md:grid-cols-3 gap-6 text-left">
          
          {/* LOYALTY SELECTOR & CARD VIEW */}
          <div className="md:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-850 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Cartão de Fidelidade Digital</h3>
              </div>

              {/* Client Selector */}
              <select
                value={selectedLoyaltyClient}
                onChange={(e) => setSelectedLoyaltyClient(e.target.value)}
                className="p-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300"
              >
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {/* FIDELITY PASS VISUAL */}
            <div className="p-6 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-3xl text-white relative overflow-hidden border border-white/10 shadow-lg">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl" />
              
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-sm uppercase tracking-widest text-amber-400">Elite Car Detailing</h4>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">Programa de Estampas VIP</p>
                </div>
                <QrCode className="w-9 h-9 text-slate-400" />
              </div>

              {/* 10 STAMPS GRID */}
              <div className="grid grid-cols-5 gap-3.5 my-6">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const stamped = idx < clientCompletedOrdersCount;
                  return (
                    <div
                      key={idx}
                      className={`w-11 h-11 rounded-full border-2 flex items-center justify-center font-black text-xs transition-all ${stamped ? "border-amber-400 bg-amber-400/15 text-amber-400 shadow shadow-amber-400/20" : "border-white/10 bg-white/5 text-white/30"}`}
                    >
                      {stamped ? "★" : idx + 1}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-end text-xs font-semibold">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Membro Premium</span>
                  <span className="font-extrabold text-sm text-white">{loyaltyClientObj?.name || "Nenhum Cliente Selecionado"}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Resgates Elegíveis</span>
                  <span className="font-mono text-xs text-amber-400 font-extrabold">
                    {clientCompletedOrdersCount >= 10 ? "Recompensa Liberada! (1 Lavagem Grátis)" : `${10 - clientCompletedOrdersCount} selos para o prêmio`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* CASHBACK CARD */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block pb-2 border-b border-slate-100 dark:border-slate-850">
              Cashback Acumulado
            </h3>

            <div className="p-4 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-3">
              <div className="text-center py-4">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Saldo Disponível</span>
                <span className="text-2xl font-black text-emerald-500 font-mono block mt-1">
                  R$ {cashbackAccumulated.toFixed(2)}
                </span>
                <span className="text-[9px] text-slate-400 font-semibold block mt-1">Gerado a partir de {clientCompletedOrdersCount} visitas concluídas</span>
              </div>

              <button
                onClick={() => {
                  if (cashbackAccumulated <= 0) {
                    alert("O cliente não possui saldo para resgate.");
                    return;
                  }
                  alert(`Resgate de cashback de R$ ${cashbackAccumulated.toFixed(2)} gerado para ${loyaltyClientObj.name}. O valor será aplicado como desconto na próxima visita!`);
                }}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-all uppercase tracking-wider"
              >
                Utilizar Cashback
              </button>
            </div>
          </div>

        </div>
      )}

      {/* LEAD CREATION / EDITION MODAL */}
      {leadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-2xl max-w-lg w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-850 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                {leadId ? "Editar Lead" : "Cadastrar Lead"}
              </h3>
              <button
                onClick={() => setLeadModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLead} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Nome do Lead</label>
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Ex: Marcos de Lima"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Celular / WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="Ex: (11) 97777-6666"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">E-mail</label>
                  <input
                    type="email"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="Ex: marcos@gmail.com"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Serviço de Interesse</label>
                  <input
                    type="text"
                    required
                    value={leadInterest}
                    onChange={(e) => setLeadInterest(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Origem de Atração</label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Indicação">Indicação de Cliente</option>
                    <option value="Google Maps">Google Maps / Busca</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Valor Estimado (R$)</label>
                  <input
                    type="number"
                    value={leadValue}
                    onChange={(e) => setLeadValue(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Modelo do Veículo</label>
                  <input
                    type="text"
                    value={leadVehModel}
                    onChange={(e) => setLeadVehModel(e.target.value)}
                    placeholder="Ex: Jeep Renegade"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Placa do Veículo</label>
                  <input
                    type="text"
                    value={leadVehPlate}
                    onChange={(e) => setLeadVehPlate(e.target.value)}
                    placeholder="Ex: ABC-1234"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Observações Internas</label>
                <textarea
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 h-16 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-lg transition-all"
              >
                Salvar Lead
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE DISCOUNT COUPON MODAL */}
      {cpModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-2xl max-w-sm w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-850 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                Novo Cupom de Desconto
              </h3>
              <button
                onClick={() => setCpModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Código do Cupom</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: QUINTA10"
                  value={cpCode}
                  onChange={(e) => setCpCode(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-black text-slate-700 uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Tipo</label>
                  <select
                    value={cpType}
                    onChange={(e) => setCpType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                  >
                    <option value="percentage">Percentual (%)</option>
                    <option value="fixed">Fixo (R$)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Valor</label>
                  <input
                    type="number"
                    required
                    value={cpValue}
                    onChange={(e) => setCpValue(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Expiração</label>
                <input
                  type="date"
                  required
                  value={cpExpiration}
                  onChange={(e) => setCpExpiration(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-lg transition-all"
              >
                Criar Cupom de Desconto
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
