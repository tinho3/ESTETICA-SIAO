/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  FileText,
  Search,
  Plus,
  Edit,
  Trash,
  Printer,
  Calendar,
  User,
  Car,
  DollarSign,
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  X,
  Share2,
  CheckSquare,
  Sparkles
} from "lucide-react";
import { Tenant, User as AppUser, Client, Vehicle, ServiceItem, ProductItem, ServiceOrder, OSItem } from "../types";
import { DatabaseService, saveDB, getInitialDB } from "../utils/storage";
import { processLoyaltyForOrder } from "../utils/loyaltyHelper";
import { printServiceOrderReceipt } from "../utils/printHelper";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  scheduled: { label: "Agendado", color: "bg-slate-500/10 text-slate-500 dark:text-slate-450 border border-slate-500/20" },
  received: { label: "Recebido", color: "bg-blue-500/10 text-blue-500 border border-blue-500/20" },
  executing: { label: "Em Execução", color: "bg-orange-500/10 text-orange-555 border border-orange-500/20 animate-pulse" },
  washing: { label: "Lavagem", color: "bg-cyan-500/10 text-cyan-500 border border-cyan-500/20" },
  polishing: { label: "Polimento", color: "bg-indigo-500/10 text-indigo-555 border border-indigo-500/20" },
  finishing: { label: "Finalização", color: "bg-yellow-500/10 text-yellow-555 border border-yellow-500/20" },
  quality_control: { label: "Controle de Qualidade", color: "bg-pink-500/10 text-pink-555 border border-pink-500/20" },
  ready: { label: "Pronto para Entrega", color: "bg-emerald-500/10 text-emerald-555 border border-emerald-500/20" },
  completed: { label: "Finalizado / Entregue", color: "bg-teal-500/10 text-teal-555 border border-teal-500/20" },
  cancelled: { label: "Cancelado", color: "bg-rose-500/10 text-rose-555 border border-rose-500/20" },
  // fallback for default schema seed orders
  pending: { label: "Pendente / Orçamento", color: "bg-slate-500/10 text-slate-450 border border-slate-500/20" },
  in_progress: { label: "Em Andamento", color: "bg-amber-500/10 text-amber-555 border border-amber-500/20 animate-pulse" },
  delivered: { label: "Entregue", color: "bg-purple-500/10 text-purple-555 border border-purple-500/20" }
};

interface ServiceOrdersProps {
  tenant: Tenant;
  user: AppUser;
  orders: ServiceOrder[];
  clients: Client[];
  vehicles: Vehicle[];
  services: ServiceItem[];
  products: ProductItem[];
  onRefreshData: () => void;
  focusedEntityId?: string;
}

export default function ServiceOrders({
  tenant,
  user,
  orders,
  clients,
  vehicles,
  services,
  products,
  onRefreshData,
  focusedEntityId
}: ServiceOrdersProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [complianceError, setComplianceError] = useState("");

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  
  // Active editing/printing target
  const [selectedOS, setSelectedOS] = useState<ServiceOrder | null>(null);

  // Form Fields
  const [formClientId, setFormClientId] = useState("");
  const [formVehicleId, setFormVehicleId] = useState("");
  const [formStatus, setFormStatus] = useState<string>("pending");
  const [formItems, setFormItems] = useState<OSItem[]>([]);
  const [formDiscount, setFormDiscount] = useState<number>(0);
  const [formPaymentStatus, setFormPaymentStatus] = useState<"pending" | "paid" | "partial">("pending");
  const [formPaymentMethod, setFormPaymentMethod] = useState<string>("");
  const [formNotes, setFormNotes] = useState("");
  const [formForecast, setFormForecast] = useState("");

  // Helpers
  const getClientName = (id: string) => clients.find(c => c.id === id)?.name || "Cliente Desconhecido";
  const getClientPhone = (id: string) => clients.find(c => c.id === id)?.phone || "";
  const getVehicleLabel = (id: string) => {
    const v = vehicles.find(car => car.id === id);
    return v ? `${v.brand} ${v.model} (${v.plate})` : "Veículo Desconhecido";
  };
  const getVehiclePlate = (id: string) => vehicles.find(car => car.id === id)?.plate || "";

  // Dynamic filter for active client vehicles
  const clientVehicles = vehicles.filter(v => v.clientId === formClientId);

  const handleOpenCreate = () => {
    setSelectedOS(null);
    setFormClientId("");
    setFormVehicleId("");
    setFormStatus("pending");
    setFormItems([]);
    setFormDiscount(0);
    setFormPaymentStatus("pending");
    setFormPaymentMethod("");
    setFormNotes("");
    setFormForecast("");
    setComplianceError("");
    setFormOpen(true);
  };

  const handleOpenEdit = (os: ServiceOrder) => {
    setSelectedOS(os);
    setFormClientId(os.clientId);
    setFormVehicleId(os.vehicleId);
    setFormStatus(os.status);
    setFormItems([...os.items]);
    setFormDiscount(os.discount);
    setFormPaymentStatus(os.paymentStatus);
    setFormPaymentMethod(os.paymentMethod || "");
    setFormNotes(os.notes || "");
    setFormForecast(os.deliveryForecast || "");
    setComplianceError("");
    setFormOpen(true);
  };

  const handleAddItem = (type: "service" | "product", itemId: string) => {
    if (type === "service") {
      const srv = services.find(s => s.id === itemId);
      if (!srv) return;
      // check if already added
      const exists = formItems.find(item => item.type === "service" && item.itemId === itemId);
      if (exists) {
        setFormItems(formItems.map(item => item.itemId === itemId ? { ...item, quantity: item.quantity + 1 } : item));
      } else {
        setFormItems([...formItems, { type: "service", itemId: srv.id, name: srv.name, quantity: 1, price: srv.price, workerId: "colab-1" }]);
      }
    } else {
      const prod = products.find(p => p.id === itemId);
      if (!prod) return;
      if (prod.stock <= 0) {
        alert(`O produto ${prod.name} está sem estoque.`);
        return;
      }
      const exists = formItems.find(item => item.type === "product" && item.itemId === itemId);
      if (exists) {
        setFormItems(formItems.map(item => item.itemId === itemId ? { ...item, quantity: Math.min(item.quantity + 1, prod.stock) } : item));
      } else {
        setFormItems([...formItems, { type: "product", itemId: prod.id, name: prod.name, quantity: 1, price: prod.price }]);
      }
    }
  };

  const handleRemoveItem = (idx: number) => {
    setFormItems(formItems.filter((_, i) => i !== idx));
  };

  const handleUpdateItemQty = (idx: number, qty: number) => {
    if (qty <= 0) return;
    setFormItems(formItems.map((item, i) => i === idx ? { ...item, quantity: qty } : item));
  };

  const handleSaveOS = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientId || !formVehicleId || formItems.length === 0) {
      alert("Por favor, preencha o Cliente, Veículo e adicione ao menos 1 item.");
      return;
    }

    // Strict Business Compliance Rule: No OS can be completed without an exit checklist
    if (formStatus === "completed") {
      const currentDB = getInitialDB();
      const checklists = currentDB.checklists || [];
      const hasExitChecklist = checklists.some((c: any) => c.vehicleId === formVehicleId && c.type === "exit");
      if (!hasExitChecklist) {
        setComplianceError("Bloqueio de Conformidade: Nenhuma Ordem de Serviço pode ser finalizada/entregue sem o preenchimento do Checklist de Saída assinado eletronicamente pelo proprietário.");
        return;
      }
    }
    setComplianceError("");

    const subtotal = formItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = Math.max(subtotal - formDiscount, 0);

    DatabaseService.executeAction((db) => {
      if (selectedOS) {
        // Edit mode
        const found = db.serviceOrders.find(o => o.id === selectedOS.id);
        if (found) {
          const oldStatus = found.status;
          found.clientId = formClientId;
          found.vehicleId = formVehicleId;
          found.status = formStatus;
          found.items = formItems;
          found.subtotal = subtotal;
          found.discount = formDiscount;
          found.total = total;
          found.paymentStatus = formPaymentStatus;
          found.paymentMethod = formPaymentMethod as any;
          found.notes = formNotes;
          found.deliveryForecast = formForecast;
          found.updatedAt = new Date().toISOString();

          // Process loyalty automation
          processLoyaltyForOrder(found, oldStatus, formStatus, tenant.id);
        }
        
        // If payment status is PAID, automatically log to Cash Flow Ledger!
        if (formPaymentStatus === "paid") {
          const hasRecord = db.financials.some(f => f.orderId === selectedOS.id);
          if (!hasRecord) {
            db.financials.unshift({
              id: `f-os-${Date.now()}`,
              tenantId: tenant.id,
              type: "revenue",
              category: "Serviço",
              description: `OS #${selectedOS.id} - ${getVehicleLabel(formVehicleId)}`,
              amount: total,
              date: new Date().toISOString().split("T")[0],
              status: "paid",
              paymentMethod: formPaymentMethod,
              orderId: selectedOS.id
            });
          }
        }

        DatabaseService.logActivity(tenant.id, user.id, user.name, `Atualizou a Ordem de Serviço #${selectedOS.id}`, "OS");
      } else {
        // Create mode
        const newOSId = `os-${Date.now()}`;
        const newOS: ServiceOrder = {
          id: newOSId,
          tenantId: tenant.id,
          clientId: formClientId,
          vehicleId: formVehicleId,
          status: formStatus,
          items: formItems,
          subtotal,
          discount: formDiscount,
          total,
          paymentStatus: formPaymentStatus,
          paymentMethod: formPaymentMethod as any,
          notes: formNotes,
          deliveryForecast: formForecast,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        db.serviceOrders.unshift(newOS);

        // Process loyalty automation
        processLoyaltyForOrder(newOS, "", formStatus, tenant.id);

        // Deduct inventory quantities if products sold
        formItems.forEach(item => {
          if (item.type === "product") {
            const p = db.products.find(prod => prod.id === item.itemId);
            if (p) p.stock = Math.max(p.stock - item.quantity, 0);
          }
        });

        // Add to financial if paid
        if (formPaymentStatus === "paid") {
          db.financials.unshift({
            id: `f-os-${Date.now()}`,
            tenantId: tenant.id,
            type: "revenue",
            category: "Serviço",
            description: `OS #${newOSId} - ${getVehicleLabel(formVehicleId)}`,
            amount: total,
            date: new Date().toISOString().split("T")[0],
            status: "paid",
            paymentMethod: formPaymentMethod,
            orderId: newOSId
          });
        }

        DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou a Ordem de Serviço #${newOSId}`, "OS");
        DatabaseService.addNotification(tenant.id, "Nova Ordem de Serviço", `OS #${newOSId} criada para ${getClientName(formClientId)}.`, "info");
      }
    });

    setFormOpen(false);
    onRefreshData();
  };

  const handlePrintOS = (os: ServiceOrder) => {
    setSelectedOS(os);
    setPrintOpen(true);
  };

  // Build whatsapp share link
  const getWhatsAppShareLink = (os: ServiceOrder) => {
    const clientName = getClientName(os.clientId);
    const vehicleLabel = getVehicleLabel(os.vehicleId);
    const phone = getClientPhone(os.clientId).replace(/\D/g, "");
    
    const message = `Olá, ${clientName}! Segue o Comprovante da sua Ordem de Serviço na ${tenant.name}:
*OS # ${os.id}*
*Veículo:* ${vehicleLabel}
*Total:* R$ ${os.total.toFixed(2)}
*Status de Pagamento:* ${os.paymentStatus.toUpperCase()}

Agradecemos a preferência! Caso tenha dúvidas, estamos à disposição.`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  const filteredOrders = orders.filter(o => {
    const clientName = getClientName(o.clientId).toLowerCase();
    const plate = getVehiclePlate(o.vehicleId).toLowerCase();
    
    const matchesSearch = o.id.toLowerCase().includes(search.toLowerCase()) ||
                          clientName.includes(search.toLowerCase()) ||
                          plate.includes(search.toLowerCase());

    const matchesStatus = statusFilter === "all" ? true : o.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
        <div className="flex flex-1 gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por ID da OS, proprietário ou placa..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            <option value="all">Todas as Fases</option>
            <option value="scheduled">Agendado</option>
            <option value="received">Recebido</option>
            <option value="executing">Em Execução</option>
            <option value="washing">Lavagem</option>
            <option value="polishing">Polimento</option>
            <option value="finishing">Finalização</option>
            <option value="quality_control">Controle de Qualidade</option>
            <option value="ready">Pronto para Entrega</option>
            <option value="completed">Finalizado / Entregue</option>
            <option value="cancelled">Cancelado</option>
          </select>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 transition-all self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Abrir Ordem de Serviço
        </button>
      </div>

      {/* SERVICE ORDERS TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm overflow-hidden text-left">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4">ID OS</th>
                <th className="px-6 py-4">Proprietário e Veículo</th>
                <th className="px-6 py-4">Fase OS</th>
                <th className="px-6 py-4">Previsão Entrega</th>
                <th className="px-6 py-4">Faturamento</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-semibold text-slate-600 dark:text-slate-300">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 text-slate-300 dark:text-slate-800 mx-auto mb-2" />
                    Nenhuma ordem de serviço registrada correspondente.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => {
                  const isHighlighted = focusedEntityId === o.id;
                  
                  return (
                    <tr
                      key={o.id}
                      className={`transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-850/30 ${
                        isHighlighted ? "bg-amber-500/5 dark:bg-amber-500/[0.03]" : ""
                      }`}
                    >
                      <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-white">
                        #{o.id.substring(3, 8) || o.id}
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <span className="font-extrabold text-slate-900 dark:text-white block">
                            {getClientName(o.clientId)}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            {getVehicleLabel(o.vehicleId)}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        {(() => {
                          const conf = STATUS_MAP[o.status] || { label: o.status, color: "bg-slate-500/10 text-slate-500" };
                          return (
                            <span className={`px-2.5 py-1 rounded-full font-bold text-[9px] uppercase tracking-wider ${conf.color}`}>
                              {conf.label}
                            </span>
                          );
                        })()}
                      </td>

                      <td className="px-6 py-4 font-mono text-[11px]">
                        {o.deliveryForecast
                          ? new Date(o.deliveryForecast).toLocaleDateString("pt-BR") + " " + new Date(o.deliveryForecast).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : "Sem previsão"}
                      </td>

                      <td className="px-6 py-4 text-left">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 dark:text-slate-100 block font-mono text-[11px]">
                            R$ {o.total.toFixed(2)}
                          </span>
                          <span className={`text-[9px] font-bold uppercase tracking-wider ${
                            o.paymentStatus === "paid" ? "text-emerald-500" : "text-amber-500"
                          }`}>
                            {o.paymentStatus === "paid" ? "PAGO" : "PENDENTE"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handlePrintOS(o)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                            title="Visualizar Comprovante / Via"
                          >
                            <Printer className="w-4.5 h-4.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(o)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-blue-500 transition-colors"
                            title="Editar OS"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* COMPREHENSIVE FORM MODAL (CREATE / EDIT OS) */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-w-2xl w-full text-left my-8">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-850 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                {selectedOS ? `Editar Ordem de Serviço` : "Abrir Ordem de Serviço"}
              </h3>
              <button
                onClick={() => setFormOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOS} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
              
              {complianceError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold rounded-2xl flex items-start gap-2 animate-bounce">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{complianceError}</span>
                </div>
              )}
              
              {/* Client & Vehicle selectors */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Cliente Proprietário</label>
                  <select
                    required
                    value={formClientId}
                    onChange={(e) => {
                      setFormClientId(e.target.value);
                      setFormVehicleId(""); // reset vehicle
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <option value="">Selecione o Cliente</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Veículo Alvo</label>
                  <select
                    required
                    disabled={!formClientId}
                    value={formVehicleId}
                    onChange={(e) => setFormVehicleId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-50"
                  >
                    <option value="">Selecione o Veículo</option>
                    {clientVehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.brand} {v.model} - {v.plate}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Status and Forecast */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Fase da OS</label>
                  <select
                    value={formStatus}
                    onChange={(e) => {
                      setFormStatus(e.target.value);
                      setComplianceError("");
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <option value="scheduled">Agendado</option>
                    <option value="received">Recebido</option>
                    <option value="executing">Em Execução</option>
                    <option value="washing">Lavagem / Detalhe Técnico</option>
                    <option value="polishing">Polimento de Pintura</option>
                    <option value="finishing">Finalização / Ceras</option>
                    <option value="quality_control">Controle de Qualidade 360</option>
                    <option value="ready">Pronto para Entrega</option>
                    <option value="completed">Finalizado / Entregue</option>
                    <option value="cancelled">Cancelado</option>
                    {/* fallback compatibility keys */}
                    <option value="pending">Pendente / Orçamento</option>
                    <option value="in_progress">Em Andamento</option>
                    <option value="delivered">Entregue</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Previsão de Entrega</label>
                  <input
                    type="datetime-local"
                    value={formForecast}
                    onChange={(e) => setFormForecast(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>
              </div>

              {/* ITEMS SELECTOR BAR */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Adicionar Itens à Ordem de Serviço</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-semibold block">Catálogo de Serviços</span>
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleAddItem("service", e.target.value);
                          e.target.value = ""; // reset selection
                        }
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <option value="">Selecione um serviço para incluir...</option>
                      {services.map(s => (
                        <option key={s.id} value={s.id}>{s.name} - R$ {s.price.toFixed(2)}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-semibold block">Produtos de Vitrine / PDV</span>
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleAddItem("product", e.target.value);
                          e.target.value = ""; // reset
                        }
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <option value="">Selecione um produto para incluir...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} - R$ {p.price.toFixed(2)} (Estoque: {p.stock})</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* List of current line items */}
                <div className="space-y-2 mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-850">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Itens Selecionados</span>
                  
                  {formItems.length === 0 ? (
                    <span className="text-xs text-slate-400 block py-4 text-center italic">Nenhum item adicionado ainda.</span>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {formItems.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-850 text-xs">
                          <div className="flex-1 min-w-0 pr-4">
                            <div className="flex items-center gap-1.5">
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                                item.type === "service" ? "bg-blue-100 text-blue-600 dark:bg-blue-950/40" : "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40"
                              }`}>
                                {item.type === "service" ? "SRV" : "PROD"}
                              </span>
                              <span className="font-extrabold text-slate-900 dark:text-white truncate block">{item.name}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">Unidade: R$ {item.price.toFixed(2)}</span>
                          </div>

                          <div className="flex items-center gap-4 shrink-0">
                            <div className="flex items-center border border-slate-200 dark:border-slate-850 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-950">
                              <button
                                type="button"
                                onClick={() => handleUpdateItemQty(idx, item.quantity - 1)}
                                className="px-2 py-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 font-bold"
                              >
                                -
                              </button>
                              <span className="px-2 font-mono text-xs font-bold">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateItemQty(idx, item.quantity + 1)}
                                className="px-2 py-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 font-bold"
                              >
                                +
                              </button>
                            </div>

                            <span className="font-bold font-mono text-slate-900 dark:text-slate-100 w-16 text-right">
                              R$ {(item.price * item.quantity).toFixed(2)}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Discount & Totals panel */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-850 pt-4">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Desconto Concedido (R$)</label>
                    <input
                      type="number"
                      value={formDiscount}
                      onChange={(e) => setFormDiscount(Math.max(Number(e.target.value), 0))}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Observações de OS</label>
                    <textarea
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      placeholder="Instruções para a equipe de detalhamento..."
                      rows={2}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl flex flex-col justify-between">
                  <div className="space-y-2 text-xs font-semibold">
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal dos Itens:</span>
                      <span className="font-mono">R$ {formItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-rose-400">
                      <span>Desconto Aplicado:</span>
                      <span className="font-mono">- R$ {formDiscount.toFixed(2)}</span>
                    </div>
                    <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
                    <div className="flex justify-between text-slate-900 dark:text-white text-sm font-extrabold">
                      <span>Total Geral:</span>
                      <span className="font-mono">R$ {Math.max(formItems.reduce((sum, item) => sum + item.price * item.quantity, 0) - formDiscount, 0).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-850/60">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block mb-1">Pagamento</span>
                        <select
                          value={formPaymentStatus}
                          onChange={(e) => setFormPaymentStatus(e.target.value as any)}
                          className="w-full p-2 border border-slate-250 dark:border-slate-850 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900"
                        >
                          <option value="pending">Pendente</option>
                          <option value="paid">Confirmado</option>
                        </select>
                      </div>
                      
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block mb-1">Método</span>
                        <select
                          value={formPaymentMethod}
                          onChange={(e) => setFormPaymentMethod(e.target.value)}
                          className="w-full p-2 border border-slate-250 dark:border-slate-850 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900"
                        >
                          <option value="">Selecione</option>
                          <option value="pix">PIX</option>
                          <option value="credit_card">Crédito</option>
                          <option value="debit_card">Débito</option>
                          <option value="money">Dinheiro</option>
                          <option value="invoice">Boleto</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                {selectedOS ? "Salvar Alterações de OS" : "Concluir Abertura de OS"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PRINT VIEW MODAL SIMULATION (LETTERHEAD COMPROVANTE RECEIPT) */}
      {printOpen && selectedOS && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-2xl max-w-xl w-full text-left relative my-8">
            <button
              onClick={() => setPrintOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Printable Frame Area */}
            <div id="os-receipt-print" className="border border-slate-200 p-6 rounded-2xl bg-white space-y-6">
              
              {/* Receipt Letterhead */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
                      {tenant.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-extrabold text-base tracking-tight">{tenant.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium block">{tenant.address}</span>
                  <span className="text-[10px] text-slate-400 font-medium block">Contato: {tenant.phone} • WhatsApp: {tenant.whatsappNumber}</span>
                </div>
                
                <div className="text-right">
                  <span className="font-bold text-xs uppercase text-slate-400 block tracking-wider">COMPROVANTE DE OS</span>
                  <span className="text-lg font-black font-mono block">OS #{selectedOS.id.substring(3, 8) || selectedOS.id}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Emitido em: {new Date(selectedOS.createdAt).toLocaleDateString("pt-BR")}</span>
                </div>
              </div>

              {/* Customer and Car Info Card */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[9px] font-bold text-slate-400 block uppercase">CLIENTE</span>
                  <span className="text-slate-800 block font-extrabold">{getClientName(selectedOS.clientId)}</span>
                  <span className="text-slate-500 block font-medium">Tel: {getClientPhone(selectedOS.clientId)}</span>
                </div>

                <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[9px] font-bold text-slate-400 block uppercase">VEÍCULO</span>
                  <span className="text-slate-800 block font-extrabold">{getVehicleLabel(selectedOS.vehicleId)}</span>
                  <span className="text-slate-500 block font-medium font-mono uppercase">Placa: {getVehiclePlate(selectedOS.vehicleId)}</span>
                </div>
              </div>

              {/* Items Table breakdown */}
              <div>
                <span className="text-[9px] font-bold text-slate-400 block uppercase mb-2">ITENS PRESTADOS</span>
                <table className="w-full text-[11px] font-medium divide-y divide-slate-100">
                  <thead>
                    <tr className="text-slate-400 text-left font-bold uppercase tracking-wider pb-1">
                      <th className="py-1">Item / Descrição</th>
                      <th className="py-1 text-center">Qtd</th>
                      <th className="py-1 text-right">Unitário</th>
                      <th className="py-1 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {selectedOS.items.map((item, idx) => (
                      <tr key={idx} className="py-1.5">
                        <td className="py-2">
                          <span className="font-extrabold text-slate-800">{item.name}</span>
                          <span className="text-[9px] text-slate-400 uppercase block font-semibold">{item.type === "service" ? "Serviço Estético" : "Venda de Vitrine"}</span>
                        </td>
                        <td className="py-2 text-center font-mono font-bold">{item.quantity}</td>
                        <td className="py-2 text-right font-mono text-slate-500">R$ {item.price.toFixed(2)}</td>
                        <td className="py-2 text-right font-mono font-bold text-slate-900">R$ {(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pricing Totals box */}
              <div className="flex justify-end pt-4 border-t border-slate-100 text-xs font-semibold">
                <div className="w-56 space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-mono">R$ {selectedOS.subtotal.toFixed(2)}</span>
                  </div>
                  {selectedOS.discount > 0 && (
                    <div className="flex justify-between text-rose-500">
                      <span>Desconto:</span>
                      <span className="font-mono">- R$ {selectedOS.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="h-px bg-slate-200 my-1" />
                  <div className="flex justify-between text-sm font-black text-slate-900">
                    <span>VALOR TOTAL:</span>
                    <span className="font-mono">R$ {selectedOS.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-bold uppercase mt-2">
                    <span className="text-slate-400">PAGAMENTO:</span>
                    <span className={selectedOS.paymentStatus === "paid" ? "text-emerald-600" : "text-amber-500"}>
                      {selectedOS.paymentStatus === "paid" ? `PAGO (${selectedOS.paymentMethod?.toUpperCase()})` : "A RECEBER / PENDENTE"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Signature area */}
              <div className="pt-8 border-t border-slate-150 grid grid-cols-2 gap-8 text-center text-[10px] font-bold text-slate-400">
                <div className="space-y-1">
                  <div className="h-10 border-b border-slate-200" />
                  <span>Assinatura do Cliente</span>
                </div>
                
                <div className="space-y-1">
                  <div className="h-10 border-b border-slate-200" />
                  <span>Assinatura {tenant.name}</span>
                </div>
              </div>

              {/* Footer info */}
              <div className="text-center text-[9px] text-slate-400 font-medium">
                Obrigado pelo seu voto de confiança! Estúdio Premium integrado via Autoshine ERP Cloud.
              </div>

            </div>

            {/* Quick action buttons */}
            <div className="flex gap-3 mt-6 border-t border-slate-100 pt-4">
              <button
                onClick={() => {
                  const client = clients.find(c => c.id === selectedOS.clientId);
                  const vehicle = vehicles.find(v => v.id === selectedOS.vehicleId);
                  printServiceOrderReceipt(selectedOS, client, vehicle, tenant.id);
                }}
                className="flex-1 py-3 border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" /> Imprimir Via Física
              </button>
              
              <a
                href={getWhatsAppShareLink(selectedOS)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10"
              >
                <Share2 className="w-4 h-4" /> Enviar no WhatsApp
              </a>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
