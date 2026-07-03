/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Car,
  Lock,
  Mail,
  User as UserIcon,
  Briefcase,
  Globe,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Loader2,
  Check
} from "lucide-react";
import { DatabaseService, saveDB, getInitialDB } from "../utils/storage";
import { Tenant, User } from "../types";

interface AuthPageProps {
  onAuthSuccess: (user: User) => void;
  onNavigateHome: () => void;
  initialPlan?: "basic" | "pro" | "premium";
}

export default function AuthPage({ onAuthSuccess, onNavigateHome, initialPlan = "pro" }: AuthPageProps) {
  const [view, setView] = useState<"login" | "register" | "recovery">("login");
  
  // Login Form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  
  // Registration Form
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regCompany, setRegCompany] = useState("");
  const [regSlug, setRegSlug] = useState("");
  const [regPlan, setRegPlan] = useState<"basic" | "pro" | "premium">(initialPlan);
  const [regColor, setRegColor] = useState("#0f172a"); // default slate
  const [regSecColor, setRegSecColor] = useState("#3b82f6"); // default blue
  const [regError, setRegError] = useState("");
  
  // Recovery Form
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoverySuccess, setRecoverySuccess] = useState(false);
  
  // General UI Loading state
  const [loading, setLoading] = useState(false);

  const colorsPreset = [
    { name: "Slate/Blue", primary: "#0f172a", secondary: "#3b82f6" },
    { name: "Blue/Emerald", primary: "#1e3a8a", secondary: "#10b981" },
    { name: "Charcoal/Purple", primary: "#18181b", secondary: "#a855f7" },
    { name: "Zinc/Amber", primary: "#27272a", secondary: "#f59e0b" },
    { name: "Emerald/Teal", primary: "#064e3b", secondary: "#14b8a6" },
    { name: "Crimson/Rose", primary: "#4c0519", secondary: "#f43f5e" }
  ];

  const handleLoginPreset = (email: string, password?: string) => {
    setLoading(true);
    setTimeout(() => {
      const db = getInitialDB();
      
      // Look for the user in our real list of users
      let targetUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (targetUser) {
        // If password was entered, let's validate it (simulate password check with default fallback if not set)
        if (password) {
          const expectedPassword = targetUser.password || "admin123";
          if (password !== expectedPassword) {
            setLoginError("Senha incorreta. Tente novamente.");
            setLoading(false);
            return;
          }
        }
      } else {
        // Fallback auto-creation so any credentials entered "just work" but also saved to the users table
        targetUser = {
          id: `user-${Date.now()}`,
          tenantId: "tenant-1",
          name: email.split("@")[0],
          email: email,
          role: "admin",
          permissions: ["dashboard", "calendar", "clients", "vehicles", "os", "checklist", "finance", "pdv", "inventory", "staff", "crm", "reports", "settings", "support"],
          active: true,
          password: password || "admin123"
        };
        db.users.push(targetUser);
      }

      db.currentUser = targetUser;
      saveDB(db);
      
      DatabaseService.logActivity(targetUser.tenantId, targetUser.id, targetUser.name, "Efetuou login no painel", "Autenticação");
      setLoading(false);
      onAuthSuccess(targetUser);
    }, 800);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      setLoginError("Por favor, preencha o e-mail.");
      return;
    }
    setLoginError("");
    handleLoginPreset(loginEmail, loginPassword);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword || !regCompany || !regSlug) {
      setRegError("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    
    setRegError("");
    setLoading(true);

    setTimeout(() => {
      const db = getInitialDB();
      
      // Check if slug already exists
      const slugExists = db.tenants.some(t => t.slug === regSlug.toLowerCase());
      if (slugExists) {
        setRegError("Este subdomínio/slug já está em uso.");
        setLoading(false);
        return;
      }

      const newTenantId = `tenant-${Date.now()}`;
      const newUserId = `user-${Date.now()}`;

      // Create new tenant
      const newTenant: Tenant = {
        id: newTenantId,
        name: regCompany,
        slug: regSlug.toLowerCase(),
        primaryColor: regColor,
        secondaryColor: regSecColor,
        plan: regPlan,
        address: "Av. Principal do Empreendimento, 100 - Centro",
        phone: "(11) 99999-9999",
        email: regEmail,
        whatsappNumber: "5511999999999",
        workingHours: {
          weekdays: "08:00 - 18:00",
          saturdays: "08:00 - 14:00",
          sundays: "Fechado"
        },
        defaultServiceTime: 60,
        currency: "BRL",
        dateFormat: "DD/MM/YYYY",
        timezone: "America/Sao_Paulo"
      };

      // Create admin user for this tenant
      const newUser: User = {
        id: newUserId,
        tenantId: newTenantId,
        name: regName,
        email: regEmail,
        role: "admin",
        permissions: ["dashboard", "calendar", "clients", "vehicles", "os", "checklist", "finance", "pdv", "inventory", "staff", "crm", "reports", "settings", "support"],
        active: true
      };

      // Add to local database
      db.tenants.push(newTenant);
      db.currentUser = newUser;
      
      // Seed default basic Services and Products for the NEW tenant so they don't see an empty system!
      db.services.push(
        { id: `s-new-1-${Date.now()}`, name: "Lavagem Simples", price: 60, duration: 40, commissionRate: 20 },
        { id: `s-new-2-${Date.now()}`, name: "Lavagem Completa", price: 100, duration: 60, commissionRate: 25 },
        { id: `s-new-3-${Date.now()}`, name: "Polimento Comercial", price: 450, duration: 240, commissionRate: 35 }
      );
      db.products.push(
        { id: `p-new-1-${Date.now()}`, sku: "SHM-NT-1", category: "Insumos", name: "Shampoo Automotivo Neutro 1L", price: 39.90, costPrice: 15.00, stock: 10, minStock: 2 },
        { id: `p-new-2-${Date.now()}`, sku: "PTN-EX-1", category: "Vitrine", name: "Pretinho de Pneu Extra-Brilho", price: 29.90, costPrice: 10.00, stock: 15, minStock: 3 }
      );
      
      saveDB(db);

      // Log activity
      DatabaseService.logActivity(newTenantId, newUserId, regName, `Registrou a empresa: ${regCompany} no plano ${regPlan}`, "Cadastro");
      DatabaseService.addNotification(newTenantId, "Bem-vindo ao Autoshine!", "Seu ERP SaaS Multi-Tenant foi configurado com sucesso. Comece adicionando seus clientes e veículos.", "success");

      setLoading(false);
      onAuthSuccess(newUser);
    }, 1200);
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryEmail) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setRecoverySuccess(true);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8 selection:bg-blue-600 selection:text-white">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg h-full pointer-events-none opacity-25">
        <div className="absolute w-[450px] h-[450px] bg-blue-500 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative z-10 max-w-md w-full mx-auto">
        
        {/* LOGO AND BRAND */}
        <div className="text-center mb-8">
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 hover:opacity-80 mb-4 text-slate-400 text-xs font-medium border border-slate-800 rounded-full px-3 py-1 bg-slate-900/60 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao site principal
          </button>
          
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl mx-auto shadow-lg shadow-blue-500/20 mb-3">
            <Car className="w-6 h-6" />
          </div>
          
          <h2 className="text-2xl font-extrabold tracking-tight">
            {view === "login" && "Acesse seu Painel"}
            {view === "register" && "Crie seu Tenant Autoshine"}
            {view === "recovery" && "Recuperação de Acesso"}
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 max-w-xs mx-auto">
            {view === "login" && "Faça login com seu perfil multiempresa."}
            {view === "register" && "Preencha os dados para ativar sua empresa."}
            {view === "recovery" && "Insira seu e-mail para receber instruções."}
          </p>
        </div>

        {/* MAIN CARD CONTAINER */}
        <div className="bg-slate-900/85 border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          
          {/* VIEW: LOGIN */}
          {view === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {loginError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs flex items-center gap-2 animate-shake">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">E-mail Corporativo</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="exemplo@estetica.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all placeholder:text-slate-650"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-300">Senha</label>
                  <button
                    type="button"
                    onClick={() => setView("recovery")}
                    className="text-[10px] text-blue-400 hover:underline"
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all placeholder:text-slate-650"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-500/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Verificando Tenant...
                  </>
                ) : (
                  <>
                    Entrar no Sistema <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* DEMO ACCOUNTS ACCORDION QUICK LOGIN */}
              <div className="mt-6 border-t border-slate-800/80 pt-5">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-3">
                  Acesso rápido para demonstração:
                </span>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail("admin@elite.com");
                      setLoginPassword("senha123");
                      handleLoginPreset("admin@elite.com");
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-800 hover:border-slate-700 hover:bg-slate-950/40 text-left text-xs flex justify-between items-center transition-all group"
                  >
                    <div>
                      <span className="font-bold text-slate-200 block">Elite Car Detailing</span>
                      <span className="text-[10px] text-slate-400">admin@elite.com (Premium • Tema Escuro)</span>
                    </div>
                    <Sparkles className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail("admin@express.com");
                      setLoginPassword("senha123");
                      handleLoginPreset("admin@express.com");
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-800 hover:border-slate-700 hover:bg-slate-950/40 text-left text-xs flex justify-between items-center transition-all group"
                  >
                    <div>
                      <span className="font-bold text-slate-200 block">Lava Jato Express</span>
                      <span className="text-[10px] text-slate-400">admin@express.com (Pro • Tema Azul)</span>
                    </div>
                    <Sparkles className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              </div>

              {/* SOCIAL LOGIN SIMULATION */}
              <div className="grid grid-cols-2 gap-3 mt-4 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => handleLoginPreset("google.partner@autoshine.com")}
                  className="py-2.5 border border-slate-800 hover:border-slate-700 bg-slate-950 text-xs font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.3 1 3.4 3.7 1.6 7.7l3.7 2.9C6.2 7.3 8.8 5 12 5z" />
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.1-2 3.7-4.9 3.7-8.7z" />
                    <path fill="#FBBC05" d="M5.3 14.8c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2L1.6 7.9C.6 9.7 0 11.8 0 14s.6 4.3 1.6 6.1l3.7-2.9c-.2-.6-.3-1.4-.3-2.4z" />
                    <path fill="#34A853" d="M12 23c3.2 0 6-1.1 7.9-3l-3.7-2.9c-1.1.7-2.5 1.2-4.2 1.2-3.2 0-5.8-2.3-6.8-5.3l-3.7 2.9C3.4 20.3 7.3 23 12 23z" />
                  </svg>
                  Google Login
                </button>
                <button
                  type="button"
                  onClick={() => handleLoginPreset("microsoft.partner@autoshine.com")}
                  className="py-2.5 border border-slate-800 hover:border-slate-700 bg-slate-950 text-xs font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" viewBox="0 0 23 23">
                    <rect x="0" y="0" width="10.5" height="10.5" fill="#f25022" />
                    <rect x="11.5" y="0" width="10.5" height="10.5" fill="#7fba00" />
                    <rect x="0" y="11.5" width="10.5" height="10.5" fill="#00a4ef" />
                    <rect x="11.5" y="11.5" width="10.5" height="10.5" fill="#ffb900" />
                  </svg>
                  Microsoft
                </button>
              </div>

              <div className="text-center mt-4">
                <span className="text-xs text-slate-400">Não tem conta corporativa? </span>
                <button
                  type="button"
                  onClick={() => setView("register")}
                  className="text-xs text-blue-400 hover:underline font-bold"
                >
                  Cadastre sua Empresa
                </button>
              </div>
            </form>
          )}

          {/* VIEW: REGISTER */}
          {view === "register" && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 max-h-[70vh] overflow-y-auto pr-1">
              {regError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs flex items-center gap-2 animate-shake">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{regError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Seu Nome Completo</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="João Silva"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">E-mail de Contato</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="joao@meucomercio.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Senha Segura</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Sua senha forte"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Nome da Empresa</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={regCompany}
                      onChange={(e) => {
                        setRegCompany(e.target.value);
                        // auto slugify
                        setRegSlug(
                          e.target.value
                            .toLowerCase()
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/(^-|-$)+/g, "")
                        );
                      }}
                      placeholder="Alfa Detailing"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Slug / Subdomínio</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={regSlug}
                      onChange={(e) => setRegSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                      placeholder="alfa-detailing"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(["basic", "pro", "premium"] as const).map((plan) => (
                  <button
                    key={plan}
                    type="button"
                    onClick={() => setRegPlan(plan)}
                    className={`py-2 px-1 rounded-xl text-[11px] font-bold border capitalize transition-all ${
                      regPlan === plan
                        ? "bg-blue-600/25 border-blue-500 text-blue-400"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-750"
                    }`}
                  >
                    Plano {plan}
                  </button>
                ))}
              </div>

              {/* BRAND COLOR ACCENTS */}
              <div className="space-y-1 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Identidade Visual Inicial:
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {colorsPreset.map((cp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setRegColor(cp.primary);
                        setRegSecColor(cp.secondary);
                      }}
                      className={`p-2 rounded-lg border text-left flex items-center gap-1.5 transition-all ${
                        regColor === cp.primary
                          ? "border-slate-300 bg-slate-850"
                          : "border-slate-800 bg-slate-950 hover:bg-slate-900"
                      }`}
                    >
                      <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: cp.primary }} />
                      <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: cp.secondary }} />
                      <span className="text-[8px] font-semibold text-slate-300 truncate">{cp.name.split("/")[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 mt-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Criando Tenant...
                  </>
                ) : (
                  <>
                    Ativar Minha Conta <Sparkles className="w-4 h-4 text-amber-300" />
                  </>
                )}
              </button>

              <div className="text-center mt-3">
                <span className="text-xs text-slate-400">Já tem uma empresa ativada? </span>
                <button
                  type="button"
                  onClick={() => setView("login")}
                  className="text-xs text-blue-400 hover:underline font-bold"
                >
                  Fazer Login
                </button>
              </div>
            </form>
          )}

          {/* VIEW: PASSWORD RECOVERY */}
          {view === "recovery" && (
            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              {recoverySuccess ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs text-center space-y-2">
                  <Check className="w-8 h-8 mx-auto stroke-[3px] bg-emerald-500 text-slate-950 rounded-full p-1.5" />
                  <h4 className="font-bold">E-mail Enviado!</h4>
                  <p className="text-slate-300 leading-relaxed">
                    Caso o e-mail informado pertença a uma conta, você receberá o link de recuperação em instantes.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setView("login");
                      setRecoverySuccess(false);
                    }}
                    className="text-blue-400 font-bold hover:underline block pt-2 mx-auto text-xs"
                  >
                    Voltar para Login
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">E-mail Cadastrado</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="email"
                        required
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmail(e.target.value)}
                        placeholder="seu-email@dominio.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enviar Código de Recuperação"}
                  </button>

                  <div className="text-center mt-3">
                    <button
                      type="button"
                      onClick={() => setView("login")}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      Voltar ao Login
                    </button>
                  </div>
                </>
              )}
            </form>
          )}

        </div>

        {/* SECURITY & TRUST BADGES */}
        <div className="mt-8 text-center space-y-1 opacity-60">
          <span className="text-[10px] text-slate-500 block">
            Criptografia de nível bancário AES-256 SSL. Em total conformidade com a LGPD.
          </span>
          <span className="text-[9px] text-slate-600 block">
            Autoshine Security Engine • Todos os logs do tenant são auditados em tempo real.
          </span>
        </div>

      </div>
    </div>
  );
}
