/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  DollarSign,
  TrendingUp,
  FileText,
  Users,
  Car,
  Clock,
  CheckCircle,
  Percent,
  Award,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Flame,
  UserCheck
} from "lucide-react";
import { Tenant, User, Client, Vehicle, ServiceOrder, FinancialRecord, ProductItem, ServiceItem } from "../types";

interface DashboardProps {
  tenant: Tenant;
  user: User;
  clients: Client[];
  vehicles: Vehicle[];
  orders: ServiceOrder[];
  financials: FinancialRecord[];
  products: ProductItem[];
  services: ServiceItem[];
  onNavigateModule: (mod: string) => void;
}

export default function Dashboard({
  tenant,
  user,
  clients,
  vehicles,
  orders,
  financials,
  products,
  services,
  onNavigateModule
}: DashboardProps) {
  
  // Calculate stats
  const totalClients = clients.length;
  const activeClients = clients.filter(c => c.active).length;
  const totalVehicles = vehicles.length;
  
  const pendingOrders = orders.filter(o => o.status === "pending" || o.status === "in_progress").length;
  const completedOrders = orders.filter(o => o.status === "completed" || o.status === "delivered").length;
  
  // Financial totals
  const totalRevenue = financials.filter(f => f.type === "revenue" && f.status === "paid").reduce((sum, f) => sum + f.amount, 0);
  const totalExpense = financials.filter(f => f.type === "expense" && f.status === "paid").reduce((sum, f) => sum + f.amount, 0);
  const totalProfit = totalRevenue - totalExpense;
  
  // Ticket Médio
  const paidOrders = orders.filter(o => o.paymentStatus === "paid");
  const ticketMedio = paidOrders.length > 0 ? paidOrders.reduce((sum, o) => sum + o.total, 0) / paidOrders.length : 0;

  // Monthly target progress (simulated Target: R$ 10,000 for Basic, R$ 25,000 for Pro, R$ 50,000 for Premium)
  const monthlyGoal = tenant.plan === "basic" ? 10000 : tenant.plan === "pro" ? 25000 : 50000;
  // Current month revenue
  const currentMonthRevenue = financials
    .filter(f => f.type === "revenue" && f.status === "paid" && f.date.includes("2026-07"))
    .reduce((sum, f) => sum + f.amount, 0);
  const goalProgressPercentage = Math.min((currentMonthRevenue / monthlyGoal) * 100, 100);

  // Products low stock
  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

  // Best selling services (Simulation or real count from OS)
  const serviceCounts: { [name: string]: { count: number; total: number } } = {};
  orders.forEach(o => {
    o.items.forEach(item => {
      if (item.type === "service") {
        if (!serviceCounts[item.name]) {
          serviceCounts[item.name] = { count: 0, total: 0 };
        }
        serviceCounts[item.name].count += item.quantity;
        serviceCounts[item.name].total += item.price * item.quantity;
      }
    });
  });
  const bestServices = Object.entries(serviceCounts)
    .map(([name, stat]) => ({ name, count: stat.count, total: stat.total }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  // Best selling products
  const productCounts: { [name: string]: { count: number; total: number } } = {};
  orders.forEach(o => {
    o.items.forEach(item => {
      if (item.type === "product") {
        if (!productCounts[item.name]) {
          productCounts[item.name] = { count: 0, total: 0 };
        }
        productCounts[item.name].count += item.quantity;
        productCounts[item.name].total += item.price * item.quantity;
      }
    });
  });
  const bestProducts = Object.entries(productCounts)
    .map(([name, stat]) => ({ name, count: stat.count, total: stat.total }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      
      {/* WELCOME BAR */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            Olá, {user.name}! <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500/20" />
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Aqui está o panorama geral em tempo real da sua estética <strong className="text-slate-600 dark:text-slate-300 font-bold">{tenant.name}</strong>.
          </p>
        </div>

        {/* Floating Quick Action Cards */}
        <div className="flex gap-2">
          <button
            onClick={() => onNavigateModule("os")}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 transition-all hover:scale-[1.02]"
          >
            Nova Ordem de Serviço (OS)
          </button>
          <button
            onClick={() => onNavigateModule("pdv")}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-750 text-white dark:text-slate-200 font-bold text-xs rounded-xl border border-transparent dark:border-slate-700 transition-all hover:scale-[1.02]"
          >
            PDV Rápido
          </button>
        </div>
      </div>

      {/* PRIMARY KPI WIDGETS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: REVENUE */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Receita Total</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <DollarSign className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <span className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white block font-mono">
              R$ {totalRevenue.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-0.5 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              +14.2% este mês
            </span>
          </div>
        </div>

        {/* KPI 2: PROFIT */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Lucro Líquido</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <span className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white block font-mono">
              R$ {totalProfit.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-blue-500 font-bold flex items-center gap-0.5 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              Margem de {(totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0).toFixed(0)}% real
            </span>
          </div>
        </div>

        {/* KPI 3: ACTIVE JOBS */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">OS Ativas (Rampa)</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <FileText className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white block">
              {pendingOrders} <span className="text-xs font-normal text-slate-400">andamento</span>
            </span>
            <span className="text-[10px] text-amber-500 font-semibold flex items-center gap-1 mt-1">
              <Clock className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "3s" }} />
              Tempo médio: 45 min
            </span>
          </div>
        </div>

        {/* KPI 4: CLIENTS */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Clientes Ativos</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Users className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white block">
              {activeClients} <span className="text-xs font-normal text-slate-400">/ {totalClients} cadastros</span>
            </span>
            <span className="text-[10px] text-purple-500 font-semibold flex items-center gap-0.5 mt-1">
              <UserCheck className="w-3.5 h-3.5" />
              Ticket médio: R$ {ticketMedio.toFixed(0)}
            </span>
          </div>
        </div>

      </div>

      {/* MID SECTION: CHARTS & GOALS */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* GRAPH 1: REVENUE TREND (2 COLS) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4 mb-4">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Desempenho de Faturamento</h3>
              <p className="text-[11px] text-slate-400">Histórico de faturamento semanal em Julho/2026</p>
            </div>
            
            {/* Legend */}
            <div className="flex items-center gap-4 text-[10px] font-bold">
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded bg-blue-500" />
                <span className="text-slate-500">Faturamento (R$)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded bg-rose-500" />
                <span className="text-slate-500">Despesas (R$)</span>
              </div>
            </div>
          </div>

          {/* CUSTOM RESPONSIVE SVG GRAPH WITH PRECISE GRIDLINES AND HOVER GUIDES */}
          <div className="h-60 w-full relative">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="blueGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              
              {/* Horizontal Grid Lines */}
              <line x1="0" y1="40" x2="500" y2="40" stroke="rgba(156, 163, 175, 0.08)" strokeWidth="1" strokeDasharray="3,3" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="rgba(156, 163, 175, 0.08)" strokeWidth="1" strokeDasharray="3,3" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="rgba(156, 163, 175, 0.08)" strokeWidth="1" strokeDasharray="3,3" />
              <line x1="0" y1="160" x2="500" y2="160" stroke="rgba(156, 163, 175, 0.08)" strokeWidth="1" strokeDasharray="3,3" />

              {/* Data points path (Faturamento) */}
              <path
                d="M 10 160 Q 125 100 250 140 T 490 60"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M 10 160 Q 125 100 250 140 T 490 60 L 490 200 L 10 200 Z"
                fill="url(#blueGlow)"
              />

              {/* Data points path (Despesas) */}
              <path
                d="M 10 180 Q 125 160 250 170 T 490 150"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="4,4"
              />

              {/* Interactive nodes circles */}
              <circle cx="10" cy="160" r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
              <circle cx="125" cy="115" r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
              <circle cx="250" cy="140" r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
              <circle cx="375" cy="100" r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
              <circle cx="490" cy="60" r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
            </svg>
            
            {/* Timeline axis labels */}
            <div className="flex justify-between text-[9px] text-slate-400 font-bold font-mono mt-2 px-1">
              <span>Semana 1 (R$ 1.800)</span>
              <span>Semana 2 (R$ 3.200)</span>
              <span>Semana 3 (R$ 2.900)</span>
              <span>Semana 4 (R$ 4.850)</span>
            </div>
          </div>
        </div>

        {/* MONTHLY GOAL & LOW STOCK WIDGET (1 COL) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500/25" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Meta de Vendas</h3>
            </div>
            
            <span className="text-2xl font-black text-slate-950 dark:text-white font-mono block">
              R$ {currentMonthRevenue.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              acumulado este mês de uma meta de <strong>R$ {monthlyGoal.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}</strong>
            </span>

            {/* Dynamic Progress Indicator */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full mt-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-1000"
                style={{ width: `${goalProgressPercentage}%` }}
              />
            </div>
            
            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 font-bold font-mono">
              <span>{goalProgressPercentage.toFixed(0)}% batido</span>
              <span>R$ {(monthlyGoal - currentMonthRevenue).toLocaleString("pt-BR", { minimumFractionDigits: 0 })} restantes</span>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-850 pt-4 mt-4 space-y-3">
            {lowStockCount > 0 ? (
              <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl flex items-center gap-2.5 text-xs text-rose-500 animate-pulse">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                <div>
                  <span className="font-bold block">Baixo Estoque de Insumos</span>
                  <span className="text-[10px] text-rose-400 font-medium">Existem {lowStockCount} produtos abaixo do mínimo.</span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl flex items-center gap-2.5 text-xs text-emerald-500">
                <CheckCircle className="w-4.5 h-4.5 shrink-0" />
                <div>
                  <span className="font-bold block">Estoque 100% Saudável</span>
                  <span className="text-[10px] text-emerald-400 font-medium">Nenhum produto está em falta ou crítico.</span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* BOTTOM GRID: POPULAR SERVICES, PRODUCTS, AND ACTIVE COMMISSIONS */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* MODULE 1: BEST SELLING SERVICES */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block mb-4">Serviços Mais Vendidos</h4>
          
          <div className="space-y-3">
            {bestServices.length === 0 ? (
              <p className="text-slate-400 text-xs py-6 text-center">Nenhum serviço prestado ainda.</p>
            ) : (
              bestServices.map((srv, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                  <div className="min-w-0">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate block">{srv.name}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{srv.count} execuções registradas</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono shrink-0">
                    R$ {srv.total.toFixed(0)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* MODULE 2: BEST SELLING PRODUCTS */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block mb-4">Produtos Líderes (PDV)</h4>
          
          <div className="space-y-3">
            {bestProducts.length === 0 ? (
              <p className="text-slate-400 text-xs py-6 text-center">Nenhuma venda de produto efetuada.</p>
            ) : (
              bestProducts.map((prod, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                  <div className="min-w-0">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate block">{prod.name}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{prod.count} unidades vendidas</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono shrink-0">
                    R$ {prod.total.toFixed(0)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* MODULE 3: QUICK AUDIT ACTIVITY */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left md:col-span-2 lg:col-span-1">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block mb-4">Parceiros em Destaque</h4>
          
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-xs">
                C
              </div>
              <div>
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">Carlos Souza (Polidor)</span>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase">Vitrificação & Polimento • R$ 300,00 Comissões</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs">
                J
              </div>
              <div>
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">Julio Cezar (Lavador)</span>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase">Lavagens Simples • R$ 120,00 Comissões</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-violet-500/10 text-violet-500 flex items-center justify-center font-bold text-xs">
                E
              </div>
              <div>
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">Eduarda Costa (Esteticista)</span>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase">Higienizações Internas • R$ 180,00 Comissões</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
