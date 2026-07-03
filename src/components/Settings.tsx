/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Sliders,
  Shield,
  Smartphone,
  History,
  Lock,
  Save,
  Palette,
  CreditCard,
  UserCheck,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles,
  RefreshCw,
  LogOut,
  Terminal,
  FileText
} from "lucide-react";
import { Tenant, User as AppUser, ActivityLog } from "../types";
import { DatabaseService, saveDB, getInitialDB } from "../utils/storage";
import VisualIdentityPanel from "./VisualIdentityPanel";

interface SettingsProps {
  tenant: Tenant;
  user: AppUser;
  auditLogs: ActivityLog[];
  onRefreshData: () => void;
}

export default function Settings({
  tenant,
  user,
  auditLogs,
  onRefreshData
}: SettingsProps) {
  const [activeTab, setActiveTab] = useState<"general" | "security" | "users" | "audit" | "visual-identity">("general");

  // User Credentials management states
  const [currentUserForm, setCurrentUserForm] = useState({
    name: user.name,
    email: user.email,
    password: user.password || "admin123",
  });

  // Other admin users creation form states
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<AppUser["role"]>("admin");

  // Users list state
  const [usersList, setUsersList] = useState<AppUser[]>(() => DatabaseService.getUsers(tenant.id));

  React.useEffect(() => {
    setCurrentUserForm({
      name: user.name,
      email: user.email,
      password: user.password || "admin123",
    });
    setUsersList(DatabaseService.getUsers(tenant.id));
  }, [user, tenant.id]);

  const handleSaveCurrentUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserForm.name || !currentUserForm.email) {
      alert("Por favor, preencha nome e e-mail.");
      return;
    }

    const updatedUser: AppUser = {
      ...user,
      name: currentUserForm.name,
      email: currentUserForm.email,
      password: currentUserForm.password,
    };

    DatabaseService.saveUser(updatedUser);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Atualizou suas próprias credenciais de administrador (${updatedUser.name})`, "Configurações");
    DatabaseService.addNotification(tenant.id, "Credenciais Atualizadas", "Suas credenciais de administrador foram atualizadas.", "success");
    onRefreshData();
    alert("Credenciais salvas com sucesso!");
  };

  const handleCreateNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword) {
      alert("Por favor, preencha todos os campos do novo usuário.");
      return;
    }

    const newUser = DatabaseService.createUser(
      tenant.id,
      newUserName,
      newUserEmail,
      newUserRole,
      newUserPassword
    );

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Criou novo usuário de administração (${newUserName} - ${newUserRole})`, "Configurações");
    DatabaseService.addNotification(tenant.id, "Usuário Adicionado", `O usuário ${newUserName} foi cadastrado com sucesso.`, "success");

    // Clean form
    setNewUserName("");
    setNewUserEmail("");
    setNewUserPassword("");
    setNewUserRole("admin");

    // Refresh list
    setUsersList(DatabaseService.getUsers(tenant.id));
    onRefreshData();
    alert("Usuário administrativo criado com sucesso!");
  };

  const handleToggleUserActive = (targetUser: AppUser) => {
    if (targetUser.id === user.id) {
      alert("Você não pode desativar a si mesmo.");
      return;
    }

    const updatedUser = { ...targetUser, active: !targetUser.active };
    DatabaseService.saveUser(updatedUser);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `${updatedUser.active ? 'Ativou' : 'Desativou'} o acesso do usuário ${updatedUser.name}`, "Configurações");
    
    setUsersList(DatabaseService.getUsers(tenant.id));
    onRefreshData();
  };

  const handleUpdateOtherUserPassword = (targetUser: AppUser, newPass: string) => {
    if (!newPass) return;
    const updatedUser = { ...targetUser, password: newPass };
    DatabaseService.saveUser(updatedUser);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Alterou a senha do usuário ${updatedUser.name}`, "Configurações");
    
    setUsersList(DatabaseService.getUsers(tenant.id));
    onRefreshData();
    alert(`Senha de ${targetUser.name} atualizada com sucesso!`);
  };

  const handleDeleteUser = (targetUser: AppUser) => {
    if (targetUser.id === user.id) {
      alert("Você não pode excluir o usuário atual com o qual está logado.");
      return;
    }

    if (!window.confirm(`Tem certeza que deseja excluir o usuário ${targetUser.name}?`)) {
      return;
    }

    DatabaseService.executeAction((db) => {
      db.users = db.users.filter(u => u.id !== targetUser.id);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Excluiu o usuário ${targetUser.name}`, "Configurações");
    
    setUsersList(DatabaseService.getUsers(tenant.id));
    onRefreshData();
  };

  // Fields for tenant configurations
  const [formName, setFormName] = useState(tenant.name);
  const [formPhone, setFormPhone] = useState(tenant.phone);
  const [formWhatsapp, setFormWhatsapp] = useState(tenant.whatsappNumber || "");
  const [formAddress, setFormAddress] = useState(tenant.address || "");
  const [formSubdomain, setFormSubdomain] = useState(tenant.subdomain);
  const [formColor, setFormColor] = useState(tenant.primaryColor || "#3b82f6");

  // Security toggles
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [lgpdConsent, setLgpdConsent] = useState(true);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) {
      alert("Por favor, preencha o Nome da Estética.");
      return;
    }

    DatabaseService.executeAction((db) => {
      const currentTenant = db.tenants.find(t => t.id === tenant.id);
      if (currentTenant) {
        currentTenant.name = formName;
        currentTenant.phone = formPhone;
        currentTenant.whatsappNumber = formWhatsapp;
        currentTenant.address = formAddress;
        currentTenant.subdomain = formSubdomain;
        currentTenant.primaryColor = formColor;
      }
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Atualizou as configurações gerais da estética ${formName}`, "Configurações");
    DatabaseService.addNotification(tenant.id, "Configurações Salvas", "Os dados da sua estética automotiva foram sincronizados com sucesso.", "success");

    onRefreshData();
  };

  // Connected Devices simulation list
  const activeDevices = [
    { ip: "177.34.192.45", browser: "Google Chrome on Windows 11 (Desktop)", location: "São Paulo, SP", active: true },
    { ip: "191.185.4.112", browser: "Safari on iPhone 15 Pro Max (Mobile)", location: "Rio de Janeiro, RJ", active: false }
  ];

  return (
    <div className="grid lg:grid-cols-4 gap-6 text-left">
      
      {/* LEFT NAVIGATION SUB-TABS (1 COL) */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm flex flex-col gap-1 h-fit">
        <button
          onClick={() => setActiveTab("general")}
          className={`w-full p-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2.5 uppercase tracking-wider transition-all ${
            activeTab === "general"
              ? "bg-blue-600 text-white"
              : "hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-450"
          }`}
        >
          <Sliders className="w-4 h-4" /> Geral & Estética
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`w-full p-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2.5 uppercase tracking-wider transition-all ${
            activeTab === "security"
              ? "bg-blue-600 text-white"
              : "hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-450"
          }`}
        >
          <Shield className="w-4 h-4" /> LGPD & Segurança
        </button>

        <button
          onClick={() => setActiveTab("visual-identity")}
          className={`w-full p-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2.5 uppercase tracking-wider transition-all ${
            activeTab === "visual-identity"
              ? "bg-blue-600 text-white"
              : "hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-450"
          }`}
        >
          <Palette className="w-4 h-4" /> Identidade Visual
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`w-full p-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2.5 uppercase tracking-wider transition-all ${
            activeTab === "users"
              ? "bg-blue-600 text-white"
              : "hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-450"
          }`}
        >
          <UserCheck className="w-4 h-4" /> Usuários & Admins
        </button>

        <button
          onClick={() => setActiveTab("audit")}
          className={`w-full p-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2.5 uppercase tracking-wider transition-all ${
            activeTab === "audit"
              ? "bg-blue-600 text-white"
              : "hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-450"
          }`}
        >
          <History className="w-4 h-4" /> Histórico Auditoria
        </button>
        
        {/* Plan card widget */}
        <div className="mt-6 border-t border-slate-100 dark:border-slate-850 pt-4 px-1.5 space-y-2.5">
          <div className="flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-slate-450" />
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">Plano Ativo</span>
          </div>
          
          <div>
            <span className="text-sm font-black text-slate-900 dark:text-white uppercase flex items-center gap-1.5">
              {tenant.plan} Edition <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            </span>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Vence no dia 15 do próximo mês</span>
          </div>

          <button className="w-full py-2 bg-slate-900 dark:bg-slate-800 text-white font-bold text-[10px] rounded-lg border border-transparent dark:border-slate-700 hover:bg-slate-850 transition-all uppercase tracking-wide">
            Fazer Upgrade
          </button>
        </div>
      </div>

      {/* RIGHT SIDE DETAIL PANELS (3 COLS) */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* TAB 1: GENERAL CONFIGS */}
        {activeTab === "general" && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Identidade da Estética</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Personalize o visual e as informações que aparecem nas suas vias físicas de recibo.</p>
            </div>

            <form onSubmit={handleSaveGeneral} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Nome Fantasia da Estética</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Subdomínio ERP</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={formSubdomain}
                      onChange={(e) => setFormSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ""))}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 pr-28"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-400 font-bold">
                      .autoshine.com.br
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Telefone Fixo</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">WhatsApp Oficial de Envio</label>
                  <input
                    type="text"
                    value={formWhatsapp}
                    onChange={(e) => setFormWhatsapp(e.target.value)}
                    placeholder="Ex: 5511999999999"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Endereço Comercial da Sede</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                />
              </div>

              {/* Theme color customizing preview */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-850 pt-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <Palette className="w-4 h-4 text-slate-450" />
                  <span className="text-xs font-semibold text-slate-400">Paleta de Cores do Sistema</span>
                </div>
                
                <div className="flex gap-2">
                  {["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#1e293b"].map(colorHex => (
                    <button
                      type="button"
                      key={colorHex}
                      onClick={() => setFormColor(colorHex)}
                      className={`w-7 h-7 rounded-lg border relative transition-all ${
                        formColor === colorHex ? "ring-2 ring-offset-2 ring-blue-500" : ""
                      }`}
                      style={{ backgroundColor: colorHex, borderColor: colorHex }}
                    >
                      {formColor === colorHex && <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Salvar Alterações
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: SECURITY & CONNECTED DEVICES */}
        {activeTab === "security" && (
          <div className="space-y-6">
            
            {/* Sec Toggles */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-850 pb-3 mb-2">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Segurança e Privacidade</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Gerencie os acessos ao painel e a criptografia dos dados de clientes.</p>
              </div>

              <div className="space-y-4 font-semibold text-xs">
                {/* MFA toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-slate-800 dark:text-slate-200 block font-bold">Verificação em Duas Etapas (MFA)</span>
                    <span className="text-[10px] text-slate-400 font-medium">Requer autenticação via celular para alterações financeiras.</span>
                  </div>
                  <button
                    onClick={() => setMfaEnabled(!mfaEnabled)}
                    className={`w-11 h-6 rounded-full relative transition-all ${
                      mfaEnabled ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-850"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${mfaEnabled ? "right-1" : "left-1"}`} />
                  </button>
                </div>

                {/* LGPD toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-slate-800 dark:text-slate-200 block font-bold">Termos e Consentimento LGPD</span>
                    <span className="text-[10px] text-slate-400 font-medium">Os dados sensíveis de clientes (CPF, e-mail) são armazenados em conformidade com as diretivas da LGPD.</span>
                  </div>
                  <button
                    onClick={() => setLgpdConsent(!lgpdConsent)}
                    className={`w-11 h-6 rounded-full relative transition-all ${
                      lgpdConsent ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-850"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${lgpdConsent ? "right-1" : "left-1"}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Active devices panel */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 mb-4">
                <Smartphone className="w-5 h-5 text-blue-500" />
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block">Dispositivos Conectados</h4>
              </div>

              <div className="space-y-3 font-semibold text-xs">
                {activeDevices.map((dev, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl flex items-center justify-between border border-transparent dark:border-slate-850">
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white block">{dev.browser}</span>
                      <span className="text-[10px] text-slate-400 block font-mono font-bold uppercase mt-0.5">IP: {dev.ip} • Local: {dev.location}</span>
                    </div>

                    {dev.active ? (
                      <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-500 font-bold text-[8px] uppercase tracking-wider">
                        Sessão Atual
                      </span>
                    ) : (
                      <button className="px-2.5 py-1 rounded bg-slate-200 dark:bg-slate-850 text-slate-600 dark:text-slate-400 font-bold text-[9px] hover:bg-slate-300 transition-all">
                        Desconectar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: AUDIT LOG LIST */}
        {activeTab === "audit" && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 mb-4">
              <Terminal className="w-5 h-5 text-blue-500" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Histórico de Auditoria do Operador</h3>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed font-semibold mb-4">
              Logs de auditoria em conformidade para segurança da informação. Todas as criações, exclusões e modificações de registros operacionais são gravadas permanentemente.
            </p>

            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {auditLogs.length === 0 ? (
                <span className="text-xs text-slate-400 block py-6 text-center italic">Nenhum log gravado ainda nesta sessão.</span>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center justify-between text-xs font-semibold">
                    <div className="space-y-0.5 pr-4">
                      <span className="text-slate-800 dark:text-slate-200 block font-bold leading-relaxed">{log.action}</span>
                      <span className="text-[10px] text-slate-450 block font-medium uppercase tracking-wide">
                        Operador: {log.userName} • Seção: {log.module || "Geral"}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-bold shrink-0 font-mono">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: VISUAL IDENTITY & DOCS CUSTOMIZER */}
        {activeTab === "visual-identity" && (
          <VisualIdentityPanel
            tenant={tenant}
            user={user}
            onRefreshData={onRefreshData}
          />
        )}

        {/* TAB: ADMINISTRADORES & OPERADORES */}
        {activeTab === "users" && (
          <div className="space-y-6">
            
            {/* SEÇÃO 1: MINHAS CREDENCIAIS */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-850 pb-3 mb-2">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-blue-500" />
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Minhas Credenciais de Administrador</h3>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">Altere suas próprias credenciais de login e segurança para acessar o sistema.</p>
              </div>

              <form onSubmit={handleSaveCurrentUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Seu Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={currentUserForm.name}
                      onChange={(e) => setCurrentUserForm(p => ({ ...p, name: e.target.value }))}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">E-mail de Login</label>
                    <input
                      type="email"
                      required
                      value={currentUserForm.email}
                      onChange={(e) => setCurrentUserForm(p => ({ ...p, email: e.target.value }))}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Sua Senha de Acesso</label>
                    <input
                      type="text"
                      required
                      value={currentUserForm.password}
                      onChange={(e) => setCurrentUserForm(p => ({ ...p, password: e.target.value }))}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono font-semibold text-slate-700 dark:text-slate-300"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Salvar Minhas Credenciais
                  </button>
                </div>
              </form>
            </div>

            {/* SEÇÃO 2: CADASTRAR NOVO USUÁRIO */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-850 pb-3 mb-2">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Criar Novo Usuário Administrativo</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Cadastre outros administradores, gerentes ou operadores com credenciais próprias.</p>
              </div>

              <form onSubmit={handleCreateNewUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Nome do Usuário</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Carlos Silva"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">E-mail (Login)</label>
                    <input
                      type="email"
                      required
                      placeholder="Ex: carlos@elite.com"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Senha Provisória</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: senha123"
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono font-semibold text-slate-700 dark:text-slate-300"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Perfil / Nível de Acesso</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as AppUser["role"])}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <option value="admin">Administrador Geral</option>
                      <option value="manager">Gerente Operacional</option>
                      <option value="operator">Operador / Recepcionista</option>
                      <option value="financial">Financeiro Ledger</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5"
                  >
                    Adicionar Novo Usuário
                  </button>
                </div>
              </form>
            </div>

            {/* SEÇÃO 3: LISTAGEM DE USUÁRIOS */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-850 pb-3">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Usuários Ativos do Sistema</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Abaixo estão listados todos os administradores e colaboradores com acesso ao seu painel.</p>
              </div>

              <div className="space-y-3">
                {usersList.map((item) => {
                  const isSelf = item.id === user.id;
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 bg-slate-50 dark:bg-slate-950/60 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">{item.name}</span>
                          {isSelf && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 font-extrabold text-[8px] uppercase tracking-wider">
                              Você
                            </span>
                          )}
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                            item.role === "admin" 
                              ? "bg-amber-500/10 text-amber-500" 
                              : "bg-slate-500/10 text-slate-500"
                          }`}>
                            {item.role === "admin" ? "Administrador" : item.role}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-450 block font-medium">{item.email}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {/* Inline password edit */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">Senha:</span>
                          <input
                            type="text"
                            defaultValue={item.password || "admin123"}
                            onBlur={(e) => handleUpdateOtherUserPassword(item, e.target.value)}
                            placeholder="Nova senha"
                            className="w-24 p-1 rounded border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300"
                          />
                        </div>

                        {/* Active toggle */}
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleUserActive(item)}
                          className={`px-2.5 py-1 rounded text-[10px] font-extrabold uppercase transition-all ${
                            item.active
                              ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                              : "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                          } disabled:opacity-50`}
                        >
                          {item.active ? "Ativo" : "Inativo"}
                        </button>

                        {/* Delete button */}
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleDeleteUser(item)}
                          className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10px] uppercase rounded-xl shadow transition-all disabled:opacity-50"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}


      </div>

    </div>
  );
}
