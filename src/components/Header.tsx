/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  Check,
  AlertTriangle,
  Info,
  CheckCircle,
  X,
  Smartphone,
  Sparkles,
  HelpCircle,
  TrendingUp,
  FileText,
  Car,
  Users
} from "lucide-react";
import { Tenant, User, Notification, Client, Vehicle, ServiceOrder, ProductItem } from "../types";
import { DatabaseService, getInitialDB, saveDB } from "../utils/storage";

interface HeaderProps {
  tenant: Tenant;
  user: User;
  onTenantSwitch: (tenantId: string) => void;
  onNavigateModule: (mod: any, searchEntityId?: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export default function Header({
  tenant,
  user,
  onTenantSwitch,
  onNavigateModule,
  mobileOpen,
  setMobileOpen,
  darkMode,
  setDarkMode
}: HeaderProps) {
  // Switch Tenant Dropdown
  const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
  const allTenants = DatabaseService.getTenants();

  // Notification center
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  
  // Search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    clients: Client[];
    vehicles: Vehicle[];
    orders: ServiceOrder[];
    products: ProductItem[];
  }>({ clients: [], vehicles: [], orders: [], products: [] });

  // PWA banner simulation
  const [showPwaBanner, setShowPwaBanner] = useState(false);

  // Load notifications
  useEffect(() => {
    setNotifications(DatabaseService.getNotifications(tenant.id));
    
    // Simulate periodic new notifications for full realism! (e.g. Low stock alert, new job)
    const interval = setInterval(() => {
      // Check if low stock of Pretinho exists to trigger
      const products = DatabaseService.getProducts(tenant.id);
      const lowStockProducts = products.filter(p => p.stock <= p.minStock);
      if (lowStockProducts.length > 0 && Math.random() > 0.7) {
        const prod = lowStockProducts[0];
        DatabaseService.addNotification(
          tenant.id,
          "Alerta Crítico de Estoque",
          `O item '${prod.name}' precisa ser reabastecido urgente (Restam apenas ${prod.stock} em estoque).`,
          "warning"
        );
        setNotifications(DatabaseService.getNotifications(tenant.id));
      }
    }, 45000);

    return () => clearInterval(interval);
  }, [tenant.id]);

  // Handle global search queries across the database
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults({ clients: [], vehicles: [], orders: [], products: [] });
      return;
    }

    const query = searchQuery.toLowerCase();
    const db = getInitialDB();

    // Filter entities belonging to THIS tenant
    const matchedClients = db.clients.filter(
      c => c.tenantId === tenant.id && (c.name.toLowerCase().includes(query) || c.phone.includes(query) || (c.cpf && c.cpf.includes(query)))
    );

    const matchedVehicles = db.vehicles.filter(
      v => v.tenantId === tenant.id && (v.brand.toLowerCase().includes(query) || v.model.toLowerCase().includes(query) || v.plate.toLowerCase().includes(query))
    );

    const matchedOrders = db.serviceOrders.filter(
      o => o.tenantId === tenant.id && (o.id.toLowerCase().includes(query) || o.notes?.toLowerCase().includes(query))
    );

    const matchedProducts = db.products.filter(
      p => p.tenantId === tenant.id && p.name.toLowerCase().includes(query)
    );

    setSearchResults({
      clients: matchedClients,
      vehicles: matchedVehicles,
      orders: matchedOrders,
      products: matchedProducts
    });
  }, [searchQuery, tenant.id]);

  const handleMarkAllRead = () => {
    DatabaseService.executeAction((db) => {
      db.notifications.forEach(n => {
        if (n.tenantId === tenant.id) {
          n.read = true;
        }
      });
    });
    setNotifications(DatabaseService.getNotifications(tenant.id));
  };

  const handleClearNotifications = () => {
    DatabaseService.executeAction((db) => {
      db.notifications = db.notifications.filter(n => n.tenantId !== tenant.id);
    });
    setNotifications([]);
  };

  const handleSearchResultClick = (moduleName: string, entityId: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    onNavigateModule(moduleName, entityId);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>      <header className="h-16 border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#09090B]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
        
        {/* LEFT BAR: MOBILE MENU TRIGGER & QUICK SEARCH BUTTON */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
          >
            <Menu className="w-5 h-5" />
          </button>
 
          {/* Quick Search trigger */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 p-2 sm:px-3.5 sm:py-2 rounded-full border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-slate-50 dark:bg-white/5 text-xs text-slate-400 hover:text-slate-500 font-medium transition-all w-10 sm:w-60 md:w-80 text-left justify-center sm:justify-start"
            title="Pesquisa Global"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate hidden sm:inline-block">Pesquisa Global (Clientes, Placas...)</span>
            <kbd className="hidden sm:inline-block ml-auto text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-mono">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* RIGHT BAR: ALERTS, THEME, SWITCH TENANT, PROFILE */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* PWA PROMOTION TRIGGER */}
          <button
            onClick={() => setShowPwaBanner(true)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden sm:block relative group"
            title="Instalar App no Celular (PWA)"
          >
            <Smartphone className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-ping" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full" />
          </button>

          {/* LIGHT / DARK MODE TOGGLER */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={darkMode ? "Mudar para Modo Claro" : "Mudar para Modo Escuro"}
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* NOTIFICATION CENTER */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationOpen(!notificationOpen);
                setTenantDropdownOpen(false);
              }}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
              title="Notificações"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-rose-500 text-white font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* NOTIFICATIONS DROPDOWN */}
            {notificationOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl shadow-xl z-50 overflow-hidden animate-fadeIn">
                <div className="p-4 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between bg-slate-50 dark:bg-slate-950/20">
                  <span className="font-bold text-sm text-slate-800 dark:text-white">Notificações</span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[10px] text-blue-500 font-bold hover:underline"
                    >
                      Ler todas
                    </button>
                    <button
                      onClick={handleClearNotifications}
                      className="text-[10px] text-rose-500 font-bold hover:underline"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-850/60">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-xs">
                      <CheckCircle className="w-8 h-8 text-emerald-500/25 mx-auto mb-2" />
                      Nenhuma notificação por aqui.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 text-left text-xs transition-colors ${
                          n.read ? "bg-white dark:bg-slate-900 opacity-65" : "bg-blue-500/[0.03] dark:bg-blue-500/[0.02]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {n.type === "success" && <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
                          {n.type === "warning" && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />}
                          {n.type === "error" && <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />}
                          {n.type === "info" && <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />}
                          
                          <div>
                            <span className="font-bold text-slate-900 dark:text-slate-100 block">{n.title}</span>
                            <p className="text-slate-500 dark:text-slate-400 mt-1 text-[11px] leading-relaxed">{n.message}</p>
                            <span className="text-[9px] text-slate-400 block mt-1">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />

          {/* TENANT SWITCHER DROPDOWN */}
          <div className="relative">
            <button
              onClick={() => {
                setTenantDropdownOpen(!tenantDropdownOpen);
                setNotificationOpen(false);
              }}
              className="flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 px-2 sm:px-3 py-1.5 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <div
                className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] text-white font-bold"
                style={{ backgroundColor: tenant.primaryColor }}
              >
                {tenant.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline-block truncate max-w-[100px]">{tenant.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {tenantDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl shadow-xl z-50 overflow-hidden animate-fadeIn">
                <div className="p-3 border-b border-slate-100 dark:border-slate-850 bg-slate-50 dark:bg-slate-950/20 text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Alternar Empresa</span>
                </div>
                <div className="py-1 divide-y divide-slate-100 dark:divide-slate-850/60 max-h-56 overflow-y-auto">
                  {allTenants.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTenantDropdownOpen(false);
                        onTenantSwitch(t.id);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-850 text-xs flex items-center gap-2.5 transition-colors ${
                        t.id === tenant.id ? "font-bold text-blue-500" : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <div
                        className="w-5 h-5 rounded-md flex items-center justify-center text-[9px] text-white font-bold shrink-0"
                        style={{ backgroundColor: t.primaryColor }}
                      >
                        {t.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="truncate flex-1">
                        <span className="block truncate">{t.name}</span>
                        <span className="text-[9px] text-slate-400 block capitalize mt-0.5">{t.plan} account</span>
                      </div>
                      {t.id === tenant.id && <Check className="w-4 h-4 text-blue-500 shrink-0 ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* GLOBAL SEARCH OVERLAY POPUP */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center p-4 pt-[10vh] animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden">
            
            {/* Input Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-850 flex items-center gap-3 bg-slate-50 dark:bg-slate-950/20">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Digite para pesquisar clientes, placas de veículos, OS..."
                className="flex-1 bg-transparent border-none text-sm text-slate-800 dark:text-slate-100 focus:outline-none"
              />
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-850 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results list */}
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {!searchQuery ? (
                <div className="p-12 text-center text-slate-400 text-xs">
                  <Sparkles className="w-8 h-8 text-blue-500/30 mx-auto mb-2" />
                  Digite o nome do cliente, placa Mercosul (ex: BRA2E19) ou nome de produto.
                </div>
              ) : (searchResults.clients.length === 0 &&
                   searchResults.vehicles.length === 0 &&
                   searchResults.orders.length === 0 &&
                   searchResults.products.length === 0) ? (
                <div className="p-12 text-center text-slate-400 text-xs">
                  Nenhum registro encontrado correspondente ao termo "{searchQuery}".
                </div>
              ) : (
                <div className="space-y-4 p-2 text-left">
                  
                  {/* Category: Clientes */}
                  {searchResults.clients.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2 block mb-1">Clientes</span>
                      <div className="space-y-1">
                        {searchResults.clients.map((c) => (
                          <button
                            key={c.id}
                            onClick={() => handleSearchResultClick("clients", c.id)}
                            className="w-full p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 flex items-center justify-between text-xs transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-blue-500" />
                              <span className="font-semibold text-slate-800 dark:text-slate-200">{c.name}</span>
                            </div>
                            <span className="text-slate-400 text-[10px]">{c.phone}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category: Veículos */}
                  {searchResults.vehicles.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2 block mb-1">Veículos</span>
                      <div className="space-y-1">
                        {searchResults.vehicles.map((v) => (
                          <button
                            key={v.id}
                            onClick={() => handleSearchResultClick("vehicles", v.id)}
                            className="w-full p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 flex items-center justify-between text-xs transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <Car className="w-4 h-4 text-emerald-500" />
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {v.brand} {v.model} • <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-[10px] border border-slate-250 dark:border-slate-700 font-bold">{v.plate}</span>
                              </span>
                            </div>
                            <span className="text-slate-400 text-[10px]">{v.color}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category: OS */}
                  {searchResults.orders.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2 block mb-1">Ordens de Serviço</span>
                      <div className="space-y-1">
                        {searchResults.orders.map((o) => (
                          <button
                            key={o.id}
                            onClick={() => handleSearchResultClick("os", o.id)}
                            className="w-full p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 flex items-center justify-between text-xs transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-amber-500" />
                              <span className="font-semibold text-slate-800 dark:text-slate-200">OS #{o.id}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400 text-[10px]">R$ {o.total.toFixed(2)}</span>
                              <span className={`px-2 py-0.5 rounded-[4px] font-bold text-[9px] uppercase ${
                                o.status === "completed" || o.status === "delivered" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                              }`}>
                                {o.status}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
            
            {/* Keyboard shortcut footer */}
            <div className="p-3 border-t border-slate-100 dark:border-slate-850/60 bg-slate-50 dark:bg-slate-950/20 text-center text-[10px] text-slate-400 font-medium">
              Use as setas para navegar, Enter para abrir ou Esc para fechar o motor de busca.
            </div>

          </div>
        </div>
      )}

      {/* PWA INSTALLATION BANNER MODAL SIMULATION */}
      {showPwaBanner && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-w-sm w-full relative text-left">
            <button
              onClick={() => setShowPwaBanner(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl mx-auto mb-4">
              <Smartphone className="w-6 h-6 animate-pulse" />
            </div>

            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white text-center">Instalar Autoshine ERP</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2 leading-relaxed">
              Nosso sistema é otimizado como Progressive Web App (PWA). Instale em segundos no seu celular sem usar memória.
            </p>

            <div className="mt-5 space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">No iPhone (Safari):</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  1. Toque no ícone de <strong className="text-blue-500">Compartilhar</strong> (quadrado com seta). <br />
                  2. Role para baixo e selecione <strong className="text-slate-900 dark:text-white">Adicionar à Tela de Início</strong>.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">No Android (Chrome):</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  1. Clique nos <strong className="text-blue-500">três pontinhos</strong> no canto superior direito. <br />
                  2. Clique em <strong className="text-slate-900 dark:text-white">Instalar Aplicativo</strong>.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowPwaBanner(false);
                  DatabaseService.addNotification(tenant.id, "PWA Instalado com sucesso!", "O ícone do Autoshine ERP foi adicionado à tela de início do seu dispositivo.", "success");
                }}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/10 transition-all flex items-center justify-center gap-2"
              >
                Simular Instalação Completa <Sparkles className="w-4 h-4 text-amber-300" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
