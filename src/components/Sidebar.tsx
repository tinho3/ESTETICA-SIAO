/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Car,
  FileText,
  CheckSquare,
  DollarSign,
  ShoppingBag,
  Box,
  Settings,
  HelpCircle,
  Activity,
  Award,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Gift
} from "lucide-react";
import { Tenant, User } from "../types";

export type ActiveModule =
  | "dashboard"
  | "calendar"
  | "clients"
  | "vehicles"
  | "os"
  | "checklist"
  | "finance"
  | "pdv"
  | "inventory"
  | "staff"
  | "crm"
  | "fidelidade"
  | "reports"
  | "settings"
  | "support"
  | "logs";

interface SidebarProps {
  currentModule: ActiveModule;
  setCurrentModule: (mod: ActiveModule) => void;
  tenant: Tenant;
  user: User;
  onLogout: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (col: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function Sidebar({
  currentModule,
  setCurrentModule,
  tenant,
  user,
  onLogout,
  sidebarCollapsed,
  setSidebarCollapsed,
  mobileOpen,
  setMobileOpen
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    { id: "calendar", name: "Agenda", icon: Calendar },
    { id: "clients", name: "Clientes CRM", icon: Users },
    { id: "vehicles", name: "Veículos", icon: Car },
    { id: "os", name: "Ordens de Serviço", icon: FileText },
    { id: "checklist", name: "Checklist Vistoria", icon: CheckSquare },
    { id: "finance", name: "Financeiro Ledger", icon: DollarSign },
    { id: "pdv", name: "PDV Rápido", icon: ShoppingBag },
    { id: "inventory", name: "Produtos e Serviços", icon: Box },
    { id: "staff", name: "Colaboradores", icon: Award },
    { id: "crm", name: "Marketing & Fidelidade", icon: Sparkles },
    { id: "fidelidade", name: "Fidelidade & Cupons", icon: Gift },
    { id: "reports", name: "Relatórios PDF", icon: TrendingUp },
    { id: "logs", name: "Logs de Auditoria", icon: Activity },
    { id: "settings", name: "Configurações", icon: Settings },
    { id: "support", name: "Suporte Técnico", icon: HelpCircle }
  ] as const;

  const handleModuleClick = (modId: ActiveModule) => {
    setCurrentModule(modId);
    setMobileOpen(false); // Auto close on mobile click
  };

  const currentPlanBadge = {
    basic: { text: "Start", style: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" },
    pro: { text: "Pro Studio", style: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300" },
    premium: { text: "Premium ERP", style: "bg-gradient-to-r from-amber-500/10 to-rose-500/10 text-amber-600 dark:text-amber-400 font-bold border border-amber-500/20" }
  }[tenant.plan];

  const sidebarBg = "bg-white dark:bg-[#09090B] border-r border-slate-200/80 dark:border-white/10";

  return (
    <>
      {/* Sidebar drawer back drop on Mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col justify-between transition-all duration-300 ${sidebarBg} ${
          sidebarCollapsed ? "w-16" : "w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div>
          {/* TENANT BRAND & LOGO BAR */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-850">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold shrink-0 shadow-sm"
                style={{ backgroundColor: tenant.primaryColor }}
              >
                {tenant.logoUrl ? (
                  <img src={tenant.logoUrl} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  tenant.name.charAt(0).toUpperCase()
                )}
              </div>
              {!sidebarCollapsed && (
                <div className="text-left">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate max-w-[140px] leading-tight">
                    {tenant.name}
                  </h3>
                  <div className="flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide truncate max-w-[120px]">
                      {user.role === "admin" ? "Super Admin" : user.role}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Collapse toggle (Desktop only) */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* ACTIVE TENANT PLAN INFO */}
          {!sidebarCollapsed && (
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-850/60 bg-slate-50/50 dark:bg-slate-950/20">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-semibold">Tenant Plan:</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${currentPlanBadge.style}`}>
                  {currentPlanBadge.text}
                </span>
              </div>
            </div>
          )}

          {/* SCROLLABLE MENU LINKS */}
          <nav className="p-2 space-y-1 max-h-[calc(100vh-210px)] overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentModule === item.id;
              
              // Custom active indicators using tenant branding secondary colors
              const activeStyle = isActive
                ? {
                    backgroundColor: `${tenant.secondaryColor}15`,
                    color: tenant.secondaryColor,
                    borderColor: tenant.secondaryColor
                  }
                : {};

              return (
                <button
                  key={item.id}
                  onClick={() => handleModuleClick(item.id as ActiveModule)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide border-l-2 transition-all group ${
                    isActive
                      ? "bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-white"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border-transparent hover:bg-slate-50 dark:hover:bg-white/5"
                  }`}
                  style={activeStyle}
                  title={item.name}
                >
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 transition-transform group-hover:scale-105 ${
                      isActive ? "" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                    }`}
                  />
                  {!sidebarCollapsed && <span className="truncate">{item.name}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* LOGOUT FOOTER */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/10">
          <div className="flex flex-col gap-1">
            {!sidebarCollapsed && (
              <div className="px-2 pb-2 text-[10px] text-slate-400 font-medium">
                Sessão segura de <span className="text-slate-600 dark:text-slate-300 font-semibold">{user.name}</span>
              </div>
            )}
            <button
              onClick={onLogout}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
              title="Encerrar Sessão"
            >
              <LogOut className="w-4.5 h-4.5 shrink-0" />
              {!sidebarCollapsed && <span>Encerrar Sessão</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
