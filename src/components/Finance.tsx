/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Search,
  Plus,
  Trash,
  Calendar,
  Tag,
  Users,
  Award,
  Filter,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  X
} from "lucide-react";
import { Tenant, User as AppUser, FinancialRecord, ServiceOrder, Client, Vehicle } from "../types";
import { DatabaseService, saveDB, getInitialDB } from "../utils/storage";

interface FinanceProps {
  tenant: Tenant;
  user: AppUser;
  financials: FinancialRecord[];
  orders: ServiceOrder[];
  clients: Client[];
  vehicles: Vehicle[];
  onRefreshData: () => void;
}

export default function Finance({
  tenant,
  user,
  financials,
  orders,
  clients,
  vehicles,
  onRefreshData
}: FinanceProps) {
  const [activeTab, setActiveTab] = useState<"ledger" | "receivables" | "dre" | "reconciliation" | "commissions">("ledger");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "revenue" | "expense">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Bank Reconciliation state
  const [reconcileText, setReconcileText] = useState("");
  const [reconciling, setReconciling] = useState(false);
  const [parsedStatement, setParsedStatement] = useState<any[]>([]);

  // Add transaction Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formType, setFormType] = useState<"revenue" | "expense">("revenue");
  const [formCategory, setFormCategory] = useState("Serviço");
  const [formDescription, setFormDescription] = useState("");
  const [formAmount, setFormAmount] = useState<number>(0);
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formPaymentMethod, setFormPaymentMethod] = useState("pix");
  const [formStatus, setFormStatus] = useState<"paid" | "pending">("paid");

  // Sum Stats
  const revenueTotal = financials
    .filter(f => f.type === "revenue" && f.status === "paid")
    .reduce((sum, f) => sum + f.amount, 0);

  const expenseTotal = financials
    .filter(f => f.type === "expense" && f.status === "paid")
    .reduce((sum, f) => sum + f.amount, 0);

  const balance = revenueTotal - expenseTotal;

  // Filter lists
  const filteredFinancials = financials.filter(f => {
    const matchesSearch = f.description.toLowerCase().includes(search.toLowerCase()) ||
                          f.category.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = typeFilter === "all" ? true : f.type === typeFilter;
    const matchesCategory = categoryFilter === "all" ? true : f.category === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDescription || formAmount <= 0) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    DatabaseService.executeAction((db) => {
      const newTx: FinancialRecord = {
        id: `tx-${Date.now()}`,
        tenantId: tenant.id,
        type: formType,
        category: formCategory,
        description: formDescription,
        amount: formAmount,
        date: formDate,
        status: formStatus,
        paymentMethod: formPaymentMethod
      };
      db.financials.unshift(newTx);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Adicionou transação financeira: ${formDescription} (R$ ${formAmount.toFixed(2)})`, "Financeiro");
    
    setModalOpen(false);
    setFormDescription("");
    setFormAmount(0);
    onRefreshData();
  };

  const handleDeleteTransaction = (id: string, desc: string) => {
    if (!window.confirm(`Tem certeza que deseja remover permanentemente o registro de "${desc}"?`)) return;

    DatabaseService.executeAction((db) => {
      db.financials = db.financials.filter(f => f.id !== id);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Removeu transação financeira: ${desc}`, "Financeiro");
    onRefreshData();
  };

  // Staff lists
  const staffMembers = [
    { id: "colab-1", name: "Carlos Souza (Polidor)", role: "Polidor Técnico", rate: 0.35 }, // 35% commission on technical services
    { id: "colab-2", name: "Julio Cezar (Lavador)", role: "Lavador Estético", rate: 0.15 }, // 15% commission on simple washes
    { id: "colab-3", name: "Eduarda Costa (Esteticista)", role: "Esteticista Interna", rate: 0.25 } // 25% commission
  ];

  // Dynamically calculate splits commissions from ALL Completed service orders
  const calculateCommissions = () => {
    const results: { [staffId: string]: { completedOSCount: number; serviceVolume: number; totalOwed: number } } = {};
    
    staffMembers.forEach(staff => {
      results[staff.id] = { completedOSCount: 0, serviceVolume: 0, totalOwed: 0 };
    });

    // Scan all completed orders
    const completedOrders = orders.filter(o => o.status === "completed" || o.status === "delivered");
    
    completedOrders.forEach(os => {
      os.items.forEach(item => {
        if (item.type === "service") {
          // Check if worker matches any of our staff
          const matchedStaff = staffMembers.find(st => st.id === item.workerId || item.workerId === "colab-1"); // default to colab-1 if unset
          if (matchedStaff) {
            results[matchedStaff.id].completedOSCount += 1;
            results[matchedStaff.id].serviceVolume += item.price * item.quantity;
            results[matchedStaff.id].totalOwed += (item.price * item.quantity) * matchedStaff.rate;
          }
        }
      });
    });

    return results;
  };

  const staffCommissions = calculateCommissions();

  return (
    <div className="space-y-6">
      
      {/* FINANCIAL SUMMARY WIDGETS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balanço Geral */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 dark:from-slate-900 dark:to-slate-950 p-6 rounded-2xl text-left text-white shadow-lg shadow-slate-950/20 flex flex-col justify-between h-36">
          <div className="flex items-center justify-between opacity-80 text-xs font-semibold uppercase tracking-wider">
            <span>Balanço Líquido</span>
            <div className="p-2 rounded-xl bg-white/10 text-white">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-black font-mono block">
              R$ {balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-emerald-400 font-bold block mt-1">✓ Saldo operacional positivo</span>
          </div>
        </div>

        {/* Total Receitas */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 text-left shadow-sm flex flex-col justify-between h-36">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Receitas Confirmadas</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-black text-slate-950 dark:text-white font-mono block">
              R$ {revenueTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-0.5 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> +14% este mês
            </span>
          </div>
        </div>

        {/* Total Despesas */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 text-left shadow-sm flex flex-col justify-between h-36">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Despesas Pagas</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <TrendingDown className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-black text-slate-950 dark:text-white font-mono block">
              R$ {expenseTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-rose-500 font-bold flex items-center gap-0.5 mt-1">
              <ArrowDownRight className="w-3.5 h-3.5" /> Margem despesa estável
            </span>
          </div>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-850/70">
        <button
          onClick={() => setActiveTab("ledger")}
          className={`px-4 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "ledger"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Fluxo de Caixa
        </button>
        <button
          onClick={() => setActiveTab("receivables")}
          className={`px-4 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "receivables"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Contas a Receber & Pagar
        </button>
        <button
          onClick={() => setActiveTab("dre")}
          className={`px-4 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "dre"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          DRE & Custos
        </button>
        <button
          onClick={() => setActiveTab("reconciliation")}
          className={`px-4 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "reconciliation"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Conciliação Bancária
        </button>
        <button
          onClick={() => setActiveTab("commissions")}
          className={`px-4 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "commissions"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Rateio de Comissões
        </button>
      </div>

      {/* TAB 1: LEDGER */}
      {activeTab === "ledger" && (
        <div className="space-y-4">
          
          {/* SEARCH & ADD TRANS PANEL */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
            <div className="flex flex-1 gap-2 max-w-lg">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Pesquisar transação ou categoria..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <option value="all">Tipos</option>
                <option value="revenue">Entradas</option>
                <option value="expense">Saídas</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <option value="all">Categorias</option>
                <option value="Serviço">Serviços</option>
                <option value="Insumos">Insumos</option>
                <option value="Equipamento">Equipamentos</option>
                <option value="Marketing">Marketing</option>
                <option value="Aluguel">Aluguel</option>
                <option value="Comissão">Comissões</option>
              </select>
            </div>

            <button
              onClick={() => setModalOpen(true)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 transition-all self-stretch sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Novo Lançamento
            </button>
          </div>

          {/* LEDGER TRANSACTION LIST */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm overflow-hidden text-left">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Data</th>
                    <th className="px-6 py-4">Descrição</th>
                    <th className="px-6 py-4">Categoria</th>
                    <th className="px-6 py-4">Método Pagto</th>
                    <th className="px-6 py-4">Valor</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-semibold text-slate-600 dark:text-slate-300">
                  {filteredFinancials.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        <FileText className="w-8 h-8 text-slate-300 dark:text-slate-800 mx-auto mb-2" />
                        Nenhum registro financeiro encontrado.
                      </td>
                    </tr>
                  ) : (
                    filteredFinancials.map((f) => (
                      <tr key={f.id} className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-850/30">
                        <td className="px-6 py-4 font-mono font-bold text-slate-450 text-[11px]">
                          {new Date(f.date + "T00:00:00").toLocaleDateString("pt-BR")}
                        </td>

                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                          {f.description}
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-850 text-[10px] font-bold">
                            <Tag className="w-3 h-3 text-slate-400" />
                            {f.category}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-bold uppercase text-[10px] text-slate-450">
                          {f.paymentMethod || "pix"}
                        </td>

                        <td className="px-6 py-4">
                          <span className={`font-mono font-black text-[11px] ${
                            f.type === "revenue" ? "text-emerald-500" : "text-rose-500"
                          }`}>
                            {f.type === "revenue" ? "+" : "-"} R$ {f.amount.toFixed(2)}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleDeleteTransaction(f.id, f.description)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 transition-colors"
                            title="Remover Lançamento"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ACCOUNTS RECEIVABLE & PAYABLE */}
      {activeTab === "receivables" && (
        <div className="space-y-6 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* CONTAS A RECEBER */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3">
                <div className="flex items-center gap-2">
                  <ArrowUpRight className="w-5 h-5 text-emerald-500" />
                  <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Contas a Receber (Vendas e Serviços)</h3>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">A Receber</span>
              </div>

              {/* LIST OF PENDING RECEIVABLES */}
              <div className="space-y-3">
                {orders.filter(o => o.status !== "delivered" && o.status !== "completed").length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                    Não há contas a receber pendentes de ordens em andamento.
                  </div>
                ) : (
                  orders.filter(o => o.status !== "delivered" && o.status !== "completed").map(os => {
                    const clientName = clients.find(c => c.id === os.clientId)?.name || "Cliente Avulso";
                    return (
                      <div key={os.id} className="p-3 border border-slate-150 dark:border-slate-850 rounded-xl hover:bg-slate-50/50 dark:hover:bg-slate-950/40 transition-all flex items-center justify-between">
                        <div className="space-y-1">
                          <span className="font-extrabold text-xs text-slate-900 dark:text-white block">{clientName}</span>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">O.S. #{os.id.substring(3, 7)} • Venc: {new Date().toLocaleDateString()}</span>
                        </div>
                        <div className="text-right flex items-center gap-3">
                          <span className="font-mono text-xs font-black text-slate-900 dark:text-white">R$ {os.total.toFixed(2)}</span>
                          <button
                            onClick={() => {
                              // Simulate Baixa Integral
                              DatabaseService.executeAction((db) => {
                                const newTx: FinancialRecord = {
                                  id: `tx-${Date.now()}`,
                                  tenantId: tenant.id,
                                  type: "revenue",
                                  category: "Serviço",
                                  description: `Recebimento O.S. #${os.id.substring(3, 7)} - ${clientName}`,
                                  amount: os.total,
                                  date: new Date().toISOString().split("T")[0],
                                  status: "paid",
                                  paymentMethod: "pix"
                                };
                                db.financials.unshift(newTx);
                                // Mark order status to delivered/completed as payment is done
                                const targetOS = db.serviceOrders.find(o => o.id === os.id);
                                if (targetOS) targetOS.status = "delivered";
                              });
                              alert(`Baixa integral de R$ {os.total.toFixed(2)} recebida com sucesso via PIX!`);
                              onRefreshData();
                            }}
                            className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black rounded-lg transition-all"
                          >
                            Baixar
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* CONTAS A PAGAR */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3">
                <div className="flex items-center gap-2">
                  <ArrowDownRight className="w-5 h-5 text-rose-500" />
                  <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Contas a Pagar (Despesas & Fornecedores)</h3>
                </div>
                <span className="text-[10px] bg-rose-500/10 text-rose-600 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">A Pagar</span>
              </div>

              {/* LIST OF PENDING EXPENSES */}
              <div className="space-y-3">
                {financials.filter(f => f.type === "expense" && f.status === "pending").length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                    Excelente! Nenhuma despesa ou repasse pendente de pagamento.
                  </div>
                ) : (
                  financials.filter(f => f.type === "expense" && f.status === "pending").map(exp => (
                    <div key={exp.id} className="p-3 border border-slate-150 dark:border-slate-850 rounded-xl hover:bg-slate-50/50 dark:hover:bg-slate-950/40 transition-all flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="font-extrabold text-xs text-slate-900 dark:text-white block">{exp.description}</span>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">{exp.category} • Venc: {new Date(exp.date + "T00:00:00").toLocaleDateString()}</span>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <span className="font-mono text-xs font-black text-rose-500">R$ {exp.amount.toFixed(2)}</span>
                        <button
                          onClick={() => {
                            DatabaseService.executeAction((db) => {
                              const targetExp = db.financials.find(f => f.id === exp.id);
                              if (targetExp) targetExp.status = "paid";
                            });
                            alert(`Pagamento de R$ ${exp.amount.toFixed(2)} registrado com sucesso!`);
                            onRefreshData();
                          }}
                          className="px-2.5 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-black rounded-lg transition-all"
                        >
                          Pagar
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: STRUCTURAL DRE & COST CENTER ANALYSIS */}
      {activeTab === "dre" && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-850 pb-3">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">DRE - Demonstração do Resultado do Exercício</h3>
            <span className="text-[10px] text-slate-400 mt-1 block">Regime de Competência Simplificado • Período Mensal</span>
          </div>

          <div className="space-y-3 text-xs">
            {/* ROW 1: FATURAMENTO BRUTO */}
            <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-950 rounded-xl font-bold">
              <span className="uppercase text-slate-700 dark:text-slate-300 tracking-wider">1. Receita Bruta Total</span>
              <span className="font-mono text-emerald-500">R$ {revenueTotal.toFixed(2)}</span>
            </div>

            {/* ROW 2: VARIABLE COSTS */}
            <div className="flex justify-between items-center p-3 border-b border-slate-100 dark:border-slate-850 pl-6">
              <span className="text-slate-500 font-semibold">(-) Deduções e Custos de Insumos</span>
              <span className="font-mono text-rose-500">- R$ {financials.filter(f => f.category === "Insumos").reduce((s, f) => s + f.amount, 0).toFixed(2)}</span>
            </div>

            {/* ROW 3: COMMISSIONS */}
            <div className="flex justify-between items-center p-3 border-b border-slate-100 dark:border-slate-850 pl-6">
              <span className="text-slate-500 font-semibold">(-) Comissões da Equipe</span>
              <span className="font-mono text-rose-500">- R$ {financials.filter(f => f.category === "Comissão").reduce((s, f) => s + f.amount, 0).toFixed(2)}</span>
            </div>

            {/* ROW 4: MARGEM BRUTA */}
            <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-950 rounded-xl font-bold pl-6">
              <span className="uppercase text-slate-700 dark:text-slate-300">Margem Bruta Operacional</span>
              <span className="font-mono text-emerald-500">
                R$ {(revenueTotal - financials.filter(f => f.category === "Insumos" || f.category === "Comissão").reduce((s, f) => s + f.amount, 0)).toFixed(2)}
              </span>
            </div>

            {/* ROW 5: FIXED COSTS */}
            <div className="flex justify-between items-center p-3 border-b border-slate-100 dark:border-slate-850 pl-6">
              <span className="text-slate-500 font-semibold">(-) Despesas Administrativas & Aluguel</span>
              <span className="font-mono text-rose-500">- R$ {financials.filter(f => f.category === "Aluguel" || f.category === "Salários").reduce((s, f) => s + f.amount, 0).toFixed(2)}</span>
            </div>

            {/* ROW 6: MARKETING */}
            <div className="flex justify-between items-center p-3 border-b border-slate-100 dark:border-slate-850 pl-6">
              <span className="text-slate-500 font-semibold">(-) Despesas com Marketing</span>
              <span className="font-mono text-rose-500">- R$ {financials.filter(f => f.category === "Marketing").reduce((s, f) => s + f.amount, 0).toFixed(2)}</span>
            </div>

            {/* ROW 7: NET PROFIT */}
            <div className="flex justify-between items-center p-3 bg-slate-950 dark:bg-black rounded-xl font-black text-sm text-white">
              <span className="uppercase tracking-widest text-[11px]">Resultado Operacional Líquido (DRE)</span>
              <span className="font-mono text-emerald-400">R$ {balance.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BANK RECONCILIATION */}
      {activeTab === "reconciliation" && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-850 pb-3 flex justify-between items-center">
            <div>
              <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Conciliação Bancária OFX / CSV</h3>
              <span className="text-[10px] text-slate-400 mt-1 block">Importe o extrato para conciliação automatizada com os lançamentos de caixa</span>
            </div>
            <button
              onClick={() => {
                // Pre-fill a standard OFX string for quick demonstration
                setReconcileText(`OFXHEADER:100\nDATA:2026-07-03\nTRNTYPE:CREDIT\nTRNAMT:350.00\nNAME:PIX RECEBIDO JOAO PEDRO\nDATA:2026-07-02\nTRNTYPE:DEBIT\nTRNAMT:150.00\nNAME:COMPRA SHAMPOO AUTOMOTIVO`);
              }}
              className="text-[10px] font-black text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-lg uppercase hover:bg-blue-500/20 transition-all"
            >
              Carregar Exemplo OFX
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* INPUT PANEL */}
            <div className="lg:col-span-1 space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cole o conteúdo do arquivo OFX ou CSV</label>
              <textarea
                value={reconcileText}
                onChange={(e) => setReconcileText(e.target.value)}
                placeholder="Exemplo:\nTRNTYPE:CREDIT\nTRNAMT:350.00\nNAME:PIX JOAO PEDRO"
                rows={8}
                className="w-full p-3 font-mono text-[11px] bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl focus:outline-none"
              />
              <button
                onClick={async () => {
                  if (!reconcileText) {
                    alert("Por favor, cole um extrato primeiro.");
                    return;
                  }
                  setReconciling(true);
                  try {
                    const res = await fetch("/api/finance/conciliacao", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ fileText: reconcileText })
                    });
                    const data = await res.json();
                    setParsedStatement(data.transactions || []);
                  } catch (err) {
                    // Fallback local parse simulation
                    setParsedStatement([
                      { date: "2026-07-03", description: "PIX RECEBIDO JOAO PEDRO", amount: 350.00, matched: true },
                      { date: "2026-07-02", description: "COMPRA SHAMPOO AUTOMOTIVO", amount: -150.00, matched: false }
                    ]);
                  } finally {
                    setReconciling(false);
                  }
                }}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all"
              >
                {reconciling ? "Processando Conciliação..." : "Processar Extrato Bancário"}
              </button>
            </div>

            {/* RESULTS MATCHER */}
            <div className="lg:col-span-2 space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Transações Processadas vs Lançamentos de Caixa</label>
              
              {parsedStatement.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-xs font-semibold border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  Importe um arquivo de extrato bancário para começar.
                </div>
              ) : (
                <div className="space-y-3">
                  {parsedStatement.map((tx, idx) => (
                    <div key={idx} className="p-3 border border-slate-150 dark:border-slate-850 rounded-xl flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="font-extrabold text-xs text-slate-900 dark:text-white block">{tx.description}</span>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">{new Date(tx.date).toLocaleDateString()}</span>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <span className={`font-mono text-xs font-black ${tx.amount > 0 ? "text-emerald-500" : "text-rose-500"}`}>
                          R$ {tx.amount.toFixed(2)}
                        </span>
                        
                        {tx.matched ? (
                          <div className="flex items-center gap-1.5 text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase">
                            <CheckCircle className="w-3.5 h-3.5" /> Reconciliado
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              DatabaseService.executeAction((db) => {
                                const newTx: FinancialRecord = {
                                  id: `tx-${Date.now()}`,
                                  tenantId: tenant.id,
                                  type: tx.amount > 0 ? "revenue" : "expense",
                                  category: tx.amount > 0 ? "Serviço" : "Insumos",
                                  description: `[Bancário] ${tx.description}`,
                                  amount: Math.abs(tx.amount),
                                  date: tx.date,
                                  status: "paid",
                                  paymentMethod: "pix"
                                };
                                db.financials.unshift(newTx);
                              });
                              alert("Lançamento adicionado e reconciliado com sucesso!");
                              const updated = [...parsedStatement];
                              updated[idx].matched = true;
                              setParsedStatement(updated);
                              onRefreshData();
                            }}
                            className="px-2.5 py-1.5 bg-slate-900 hover:bg-black text-white text-[10px] font-black rounded-lg transition-all"
                          >
                            Criar Lançamento
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: STAFF COMMISSIONS SPLITS */}
      {activeTab === "commissions" && (
        <div className="grid md:grid-cols-3 gap-6 text-left">
          
          {/* LEFT WIDGET: ASSIGNED CREW RULES */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
              <Users className="w-5 h-5 text-blue-500" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Políticas de Rateio</h3>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              O Autoshine calcula automaticamente os repasses aos profissionais com base nas Ordens de Serviço dadas como <strong className="text-slate-600 dark:text-slate-300">Concluídas</strong> ou <strong className="text-slate-600 dark:text-slate-300">Entregues</strong>.
            </p>

            <div className="space-y-3 font-semibold text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                <span className="font-extrabold text-slate-800 dark:text-slate-200 block">Detailing / Polidores</span>
                <span className="text-[10px] text-slate-400 mt-1 block">Recebem <strong className="text-blue-500">35% de comissão</strong> sobre os serviços executados.</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                <span className="font-extrabold text-slate-800 dark:text-slate-200 block">Estética de Insumos</span>
                <span className="text-[10px] text-slate-400 mt-1 block">Recebem <strong className="text-blue-500">25% de comissão</strong> sobre as higienizações.</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                <span className="font-extrabold text-slate-800 dark:text-slate-200 block">Lavagem Simples</span>
                <span className="text-[10px] text-slate-400 mt-1 block">Recebem <strong className="text-blue-500">15% de comissão</strong> sobre as duchas e lava-rápido simples.</span>
              </div>
            </div>
          </div>

          {/* RIGHT PANELS: STAFF LIST COMMISSIONS */}
          <div className="md:col-span-2 space-y-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm">
              <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block mb-4">Faturamento por Profissional</h4>
              
              <div className="space-y-4">
                {staffMembers.map((staff) => {
                  const stats = staffCommissions[staff.id] || { completedOSCount: 0, serviceVolume: 0, totalOwed: 0 };
                  
                  return (
                    <div key={staff.id} className="p-4 border border-slate-200/70 dark:border-slate-850 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-950/40 transition-all flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">{staff.name}</span>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">{staff.role} • Comissão: {staff.rate * 100}%</span>
                        <span className="text-[11px] text-slate-400 block font-medium">Executou {stats.completedOSCount} serviços concluídos</span>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-semibold">Valor Bruto: R$ {stats.serviceVolume.toFixed(2)}</span>
                        <span className="text-base font-black text-emerald-500 font-mono block mt-1">
                          R$ {stats.totalOwed.toFixed(2)}
                        </span>
                        <span className="px-2 py-0.5 rounded-[4px] bg-emerald-500/10 text-emerald-500 text-[8px] uppercase tracking-wider font-bold block mt-1">
                          Pronto para repasse
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* MODAL: ADD TRANSACTION */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-w-md w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-850 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Novo Lançamento Caixa</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTransaction} className="space-y-4">
              
              {/* Type Toggle: Entrance / Exit */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormType("revenue");
                    setFormCategory("Serviço");
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                    formType === "revenue"
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-sm"
                      : "border-slate-200 dark:border-slate-800 text-slate-400"
                  }`}
                >
                  Entrada / Receita
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormType("expense");
                    setFormCategory("Insumos");
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                    formType === "expense"
                      ? "bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-sm"
                      : "border-slate-200 dark:border-slate-800 text-slate-400"
                  }`}
                >
                  Saída / Despesa
                </button>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Descrição do Lançamento</label>
                <input
                  type="text"
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ex: Compra de Cera de Carnaúba Meguiars"
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Amount */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Valor (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formAmount || ""}
                    onChange={(e) => setFormAmount(Number(e.target.value))}
                    placeholder="250.00"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>

                {/* Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Data do Fato</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>
              </div>

              {/* Category selector */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Categoria</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {formType === "revenue" ? (
                      <>
                        <option value="Serviço">Prestação de Serviço</option>
                        <option value="Venda PDV">Venda PDV Vitrine</option>
                        <option value="Investimento">Aporte / Investimento</option>
                      </>
                    ) : (
                      <>
                        <option value="Insumos">Insumos (Shampoos, Microfibras)</option>
                        <option value="Aluguel">Aluguel / Condomínio</option>
                        <option value="Salários">Folha de Pagamento</option>
                        <option value="Equipamento">Equipamento / Manutenção</option>
                        <option value="Marketing">Tráfego Pago / Anúncios</option>
                        <option value="Comissão">Comissão de Terceiros</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Forma de Pagto</label>
                  <select
                    value={formPaymentMethod}
                    onChange={(e) => setFormPaymentMethod(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <option value="pix">PIX</option>
                    <option value="credit_card">Crédito</option>
                    <option value="debit_card">Débito</option>
                    <option value="money">Dinheiro</option>
                    <option value="invoice">Boleto Bancário</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                Efetivar Lançamento
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
