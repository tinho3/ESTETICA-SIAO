/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Sidebar, { ActiveModule } from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import Calendar from "./components/Calendar";
import Clients from "./components/Clients";
import Vehicles from "./components/Vehicles";
import ServiceOrders from "./components/ServiceOrders";
import Finance from "./components/Finance";
import PDV from "./components/PDV";
import Inventory from "./components/Inventory";
import Checklists from "./components/Checklists";
import Settings from "./components/Settings";
import Staff from "./components/Staff";
import CRM from "./components/CRM";
import Reports from "./components/Reports";
import Fidelidade from "./components/Fidelidade";

import { Tenant, User, Client, Vehicle, ServiceItem, ProductItem, ServiceOrder, VehicleChecklist, FinancialRecord, ActivityLog, Notification } from "./types";
import { DatabaseService, getInitialDB, saveDB } from "./utils/storage";
import { getInitialDocSettings } from "./utils/documentStorage";

export default function App() {
  // Navigation states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);
  const [showAuth, setShowAuth] = useState<boolean>(false);
  const [currentModule, setCurrentModule] = useState<ActiveModule>("dashboard");

  // Sidebar and header mobile states
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  // Highlight search target
  const [focusedEntityId, setFocusedEntityId] = useState<string | undefined>(undefined);

  // Database lists synchronizing to React state
  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [checklists, setChecklists] = useState<VehicleChecklist[]>([]);
  const [financials, setFinancials] = useState<FinancialRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Theme dark mode
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Apply dynamic color theme dynamically to CSS custom properties
  const applyGlobalTheme = (tenantId: string) => {
    try {
      const settings = getInitialDocSettings(tenantId);
      const primary = settings.corPrimaria || "#2563eb";
      const secondary = settings.corSecundaria || "#10b981";

      const adjustColorBrightness = (hex: string, percent: number) => {
        try {
          let R = parseInt(hex.substring(1, 3), 16);
          let G = parseInt(hex.substring(3, 5), 16);
          let B = parseInt(hex.substring(5, 7), 16);

          R = Math.min(255, Math.max(0, Math.round(R * (1 + percent))));
          G = Math.min(255, Math.max(0, Math.round(G * (1 + percent))));
          B = Math.min(255, Math.max(0, Math.round(B * (1 + percent))));

          const rHex = R.toString(16).padStart(2, "0");
          const gHex = G.toString(16).padStart(2, "0");
          const bHex = B.toString(16).padStart(2, "0");

          return `#${rHex}${gHex}${bHex}`;
        } catch (e) {
          return hex;
        }
      };

      const primaryLight = adjustColorBrightness(primary, 0.15);
      const primaryDark = adjustColorBrightness(primary, -0.15);
      const secondaryLight = adjustColorBrightness(secondary, 0.15);
      const secondaryDark = adjustColorBrightness(secondary, -0.15);

      const root = document.documentElement;
      root.style.setProperty("--brand-primary", primary);
      root.style.setProperty("--brand-primary-light", primaryLight);
      root.style.setProperty("--brand-primary-dark", primaryDark);
      root.style.setProperty("--brand-secondary", secondary);
      root.style.setProperty("--brand-secondary-light", secondaryLight);
      root.style.setProperty("--brand-secondary-dark", secondaryDark);
    } catch (err) {
      console.error("Erro ao aplicar tema global:", err);
    }
  };

  // Initialize DB & synchronize state
  const refreshDBState = () => {
    const userLoggedIn = DatabaseService.getCurrentUser();
    setCurrentUser(userLoggedIn);

    if (userLoggedIn) {
      const activeTenant = DatabaseService.getTenant(userLoggedIn.tenantId);
      if (activeTenant) {
        setCurrentTenant(activeTenant);
        
        // Fetch filtered tenant-specific records
        setClients(DatabaseService.getClients(activeTenant.id));
        setVehicles(DatabaseService.getVehicles(activeTenant.id));
        setServices(DatabaseService.getServices(activeTenant.id));
        setProducts(DatabaseService.getProducts(activeTenant.id));
        setOrders(DatabaseService.getServiceOrders(activeTenant.id));
        setChecklists(DatabaseService.getChecklists(activeTenant.id));
        setFinancials(DatabaseService.getFinancials(activeTenant.id));
        setAuditLogs(DatabaseService.getActivityLogs(activeTenant.id));
        setNotifications(DatabaseService.getNotifications(activeTenant.id));

        // Apply Visual Identity settings globally
        applyGlobalTheme(activeTenant.id);
      }
    } else {
      setCurrentTenant(null);
    }
  };

  useEffect(() => {
    refreshDBState();

    // Auto theme sync check
    const isDark = localStorage.getItem("theme") === "dark" || 
                   (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDarkMode(isDark);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Handle theme toggling
  const handleToggleTheme = () => {
    setDarkMode(prev => !prev);
  };

  const handleLoginSuccess = () => {
    setShowAuth(false);
    refreshDBState();
    setCurrentModule("dashboard");
  };

  const handleLogout = () => {
    DatabaseService.executeAction((db) => {
      db.currentUser = null;
    });
    setCurrentUser(null);
    setCurrentTenant(null);
    setShowAuth(false);
    setCurrentModule("dashboard");
  };

  const handleTenantSwitched = (tenantId: string) => {
    DatabaseService.executeAction((db) => {
      // Find matching tenant admin or operator
      const matchingUser = db.currentUser;
      if (matchingUser) {
        matchingUser.tenantId = tenantId;
      }
    });
    refreshDBState();
    setCurrentModule("dashboard");
  };

  // Deep Navigation callback when global search hits item
  const handleDeepSearchSelect = (targetModule: string, entityId: string) => {
    setCurrentModule(targetModule);
    setFocusedEntityId(entityId);
    
    // clear highlight after 3 seconds
    setTimeout(() => {
      setFocusedEntityId(undefined);
    }, 3500);
  };

  // Switch rendered module
  const renderModuleContent = () => {
    if (!currentTenant || !currentUser) return null;

    switch (currentModule) {
      case "dashboard":
        return (
          <Dashboard
            tenant={currentTenant}
            user={currentUser}
            clients={clients}
            vehicles={vehicles}
            orders={orders}
            financials={financials}
            products={products}
            services={services}
            onNavigateModule={(mod) => setCurrentModule(mod as ActiveModule)}
          />
        );
      case "calendar":
        return (
          <Calendar
            tenant={currentTenant}
            user={currentUser}
            clients={clients}
            vehicles={vehicles}
            services={services}
            orders={orders}
            onRefreshData={refreshDBState}
          />
        );
      case "clients":
        return (
          <Clients
            tenant={currentTenant}
            user={currentUser}
            clients={clients}
            focusedEntityId={focusedEntityId}
            onRefreshData={refreshDBState}
          />
        );
      case "vehicles":
        return (
          <Vehicles
            tenant={currentTenant}
            user={currentUser}
            vehicles={vehicles}
            clients={clients}
            focusedEntityId={focusedEntityId}
            onRefreshData={refreshDBState}
          />
        );
      case "os":
        return (
          <ServiceOrders
            tenant={currentTenant}
            user={currentUser}
            orders={orders}
            clients={clients}
            vehicles={vehicles}
            services={services}
            products={products}
            focusedEntityId={focusedEntityId}
            onRefreshData={refreshDBState}
          />
        );
      case "finance":
        return (
          <Finance
            tenant={currentTenant}
            user={currentUser}
            financials={financials}
            orders={orders}
            clients={clients}
            vehicles={vehicles}
            onRefreshData={refreshDBState}
          />
        );
      case "pdv":
        return (
          <PDV
            tenant={currentTenant}
            user={currentUser}
            products={products}
            clients={clients}
            onRefreshData={refreshDBState}
          />
        );
      case "inventory":
        return (
          <Inventory
            tenant={currentTenant}
            user={currentUser}
            products={products}
            onRefreshData={refreshDBState}
          />
        );
      case "checklist":
        return (
          <Checklists
            tenant={currentTenant}
            user={currentUser}
            checklists={checklists}
            clients={clients}
            vehicles={vehicles}
            onRefreshData={refreshDBState}
          />
        );
      case "staff":
        return (
          <Staff
            tenant={currentTenant}
            user={currentUser}
            orders={orders}
            financials={financials}
            onRefreshData={refreshDBState}
          />
        );
      case "crm":
        return (
          <CRM
            tenant={currentTenant}
            user={currentUser}
            clients={clients}
            vehicles={vehicles}
            onRefreshData={refreshDBState}
          />
        );
      case "reports":
        return (
          <Reports
            tenant={currentTenant}
            user={currentUser}
            clients={clients}
            vehicles={vehicles}
            orders={orders}
            financials={financials}
          />
        );
      case "fidelidade":
        return (
          <Fidelidade
            tenant={currentTenant}
            user={currentUser}
            clients={clients}
            services={services}
            products={products}
            orders={orders}
            onRefreshData={refreshDBState}
          />
        );
      case "settings":
      case "logs":
        return (
          <Settings
            tenant={currentTenant}
            user={currentUser}
            auditLogs={auditLogs}
            onRefreshData={refreshDBState}
          />
        );
      default:
        return (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-center text-slate-400">
            <h3 className="font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-widest text-xs mb-1">Recurso Premium em Desenvolvimento</h3>
            <p className="text-[10px] leading-relaxed">O módulo "{currentModule}" está sendo ativado para a sua empresa na nuvem.</p>
          </div>
        );
    }
  };

  // IF NOT LOGGED IN, CHOOSE FUNNEL / LANDING OR LOGIN FORM
  if (!currentUser || !currentTenant) {
    if (showAuth) {
      return (
        <AuthPage
          onAuthSuccess={handleLoginSuccess}
          onNavigateHome={() => setShowAuth(false)}
        />
      );
    }
    return (
      <LandingPage
        onStartSignUp={() => setShowAuth(true)}
        onNavigateLogin={() => setShowAuth(true)}
      />
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      
      {/* 1. SIDEBAR NAVIGATION */}
      <Sidebar
        tenant={currentTenant}
        user={currentUser}
        currentModule={currentModule}
        setCurrentModule={setCurrentModule}
        onLogout={handleLogout}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* 2. MAIN APPLICATION CONTENT PORT */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden relative transition-all duration-300 ${
        sidebarCollapsed ? "lg:pl-16" : "lg:pl-64"
      }`}>
        
        {/* HEADER BAR */}
        <Header
          tenant={currentTenant}
          user={currentUser}
          onTenantSwitch={handleTenantSwitched}
          onNavigateModule={(mod, searchEntityId) => handleDeepSearchSelect(mod, searchEntityId || "")}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        {/* COMPONENT BODY */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-slate-50 dark:bg-slate-950 pb-20 sm:pb-8">
          {renderModuleContent()}
        </main>
      </div>

    </div>
  );
}
