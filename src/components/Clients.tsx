/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash,
  Phone,
  Mail,
  MapPin,
  FileText,
  Award,
  Sparkles,
  ChevronLeft,
  X,
  UserCheck,
  UserX,
  Upload,
  Download,
  Calendar,
  CreditCard,
  Clock,
  File,
  ShieldAlert,
  CheckCircle2,
  ChevronRight,
  Eye,
  Check
} from "lucide-react";
import { Tenant, User as AppUser, Client, Vehicle, ServiceOrder } from "../types";
import { DatabaseService, getInitialDB } from "../utils/storage";

interface ClientsProps {
  tenant: Tenant;
  user: AppUser;
  clients: Client[];
  onRefreshData: () => void;
  focusedEntityId?: string;
}

export default function Clients({
  tenant,
  user,
  clients,
  onRefreshData,
  focusedEntityId
}: ClientsProps) {
  const [search, setSearch] = useState("");
  const [filterActive, setFilterActive] = useState<"all" | "active" | "inactive">("all");
  const [filterTag, setFilterTag] = useState<string>("all");

  // Selection for profile drawer
  const [selectedProfileClient, setSelectedProfileClient] = useState<Client | null>(null);

  // Form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editClientId, setEditClientId] = useState<string | null>(null);

  // Fields
  const [formType, setFormType] = useState<"PF" | "PJ">("PF");
  const [formName, setFormName] = useState("");
  const [formCompanyName, setFormCompanyName] = useState("");
  const [formTradeName, setFormTradeName] = useState("");
  const [formCpf, setFormCpf] = useState("");
  const [formCnpj, setFormCnpj] = useState("");
  const [formRg, setFormRg] = useState("");
  const [formBirthDate, setFormBirthDate] = useState("");
  const [formGender, setFormGender] = useState("");
  const [formCivilStatus, setFormCivilStatus] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formWhatsapp, setFormWhatsapp] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCep, setFormCep] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formNumber, setFormNumber] = useState("");
  const [formComplement, setFormComplement] = useState("");
  const [formNeighborhood, setFormNeighborhood] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [formTags, setFormTags] = useState<string[]>([]);
  const [formAvatarUrl, setFormAvatarUrl] = useState("");

  // CSV Import state
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[]>([]);

  // Document attachment upload state (simulated)
  const [docName, setDocName] = useState("");

  // Available tags
  const availableTags = ["VIP", "Empresa", "Parceiro", "Inadimplente", "Frota", "Exigente"];

  // Helper stats for a client
  const getClientStats = (clientId: string) => {
    const db = getInitialDB();
    const clientOrders = db.serviceOrders.filter(o => o.clientId === clientId && o.status === "delivered");
    const totalSpent = clientOrders.reduce((sum, o) => sum + o.total, 0);
    const ticketMedia = clientOrders.length > 0 ? totalSpent / clientOrders.length : 0;
    const clientVehicles = db.vehicles.filter(v => v.clientId === clientId);
    const clientBookingsCount = db.serviceOrders.filter(o => o.clientId === clientId && o.status === "pending").length;

    return {
      totalSpent,
      ticketMedia,
      vehicles: clientVehicles,
      bookingsCount: clientBookingsCount,
      orders: db.serviceOrders.filter(o => o.clientId === clientId)
    };
  };

  const handleOpenCreate = () => {
    setEditClientId(null);
    setFormType("PF");
    setFormName("");
    setFormCompanyName("");
    setFormTradeName("");
    setFormCpf("");
    setFormCnpj("");
    setFormRg("");
    setFormBirthDate("");
    setFormGender("");
    setFormCivilStatus("");
    setFormPhone("");
    setFormWhatsapp("");
    setFormEmail("");
    setFormCep("");
    setFormAddress("");
    setFormNumber("");
    setFormComplement("");
    setFormNeighborhood("");
    setFormCity("");
    setFormState("");
    setFormNotes("");
    setFormActive(true);
    setFormTags([]);
    setFormAvatarUrl("");
    setModalOpen(true);
  };

  const handleOpenEdit = (c: Client) => {
    setEditClientId(c.id);
    setFormType(c.type || "PF");
    setFormName(c.name);
    setFormCompanyName(c.companyName || "");
    setFormTradeName(c.tradeName || "");
    setFormCpf(c.cpf || "");
    setFormCnpj(c.cnpj || "");
    setFormRg(c.rg || "");
    setFormBirthDate(c.birthDate || "");
    setFormGender(c.gender || "");
    setFormCivilStatus(c.civilStatus || "");
    setFormPhone(c.phone);
    setFormWhatsapp(c.whatsapp || c.phone);
    setFormEmail(c.email || "");
    setFormCep(c.cep || "");
    setFormAddress(c.address || "");
    setFormNumber(c.number || "");
    setFormComplement(c.complement || "");
    setFormNeighborhood(c.neighborhood || "");
    setFormCity(c.city || "");
    setFormState(c.state || "");
    setFormNotes(c.notes || "");
    setFormActive(c.active);
    setFormTags(c.tags || []);
    setFormAvatarUrl(c.avatarUrl || "");
    setModalOpen(true);
  };

  // Simulated CEP autofill
  const handleCepLookup = () => {
    if (!formCep) {
      alert("Digite um CEP válido para consulta.");
      return;
    }
    // Pre-populate with beautiful realistic detailing-related locations or standard cities
    if (formCep.replace(/\D/g, "") === "01311200" || formCep.startsWith("0")) {
      setFormAddress("Avenida Paulista");
      setFormNeighborhood("Bela Vista");
      setFormCity("São Paulo");
      setFormState("SP");
    } else if (formCep.startsWith("13")) {
      setFormAddress("Rua General Osório");
      setFormNeighborhood("Centro");
      setFormCity("Campinas");
      setFormState("SP");
    } else {
      setFormAddress("Rua das Oliveiras");
      setFormNeighborhood("Planalto");
      setFormCity("Belo Horizonte");
      setFormState("MG");
    }
  };

  const handleToggleTag = (tag: string) => {
    if (formTags.includes(tag)) {
      setFormTags(formTags.filter(t => t !== tag));
    } else {
      setFormTags([...formTags, tag]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = formType === "PJ" ? (formTradeName || formCompanyName || "Razão Social") : formName;
    if (!finalName || !formPhone) {
      alert("Por favor, preencha o Nome e Telefone.");
      return;
    }

    DatabaseService.executeAction((db) => {
      if (editClientId) {
        // Edit mode
        const found = db.clients.find(c => c.id === editClientId);
        if (found) {
          found.name = finalName;
          found.type = formType;
          found.companyName = formCompanyName;
          found.tradeName = formTradeName;
          found.cpf = formCpf;
          found.cnpj = formCnpj;
          found.rg = formRg;
          found.birthDate = formBirthDate;
          found.gender = formGender;
          found.civilStatus = formCivilStatus;
          found.phone = formPhone;
          found.whatsapp = formWhatsapp;
          found.email = formEmail;
          found.cep = formCep;
          found.address = formAddress;
          found.number = formNumber;
          found.complement = formComplement;
          found.neighborhood = formNeighborhood;
          found.city = formCity;
          found.state = formState;
          found.notes = formNotes;
          found.active = formActive;
          found.tags = formTags;
          found.avatarUrl = formAvatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(finalName)}`;
        }
        DatabaseService.logActivity(tenant.id, user.id, user.name, `Editou o cadastro do cliente ${finalName}`, "Clientes");
      } else {
        // Create mode
        const newClient: Client = {
          id: `c-${Date.now()}`,
          tenantId: tenant.id,
          name: finalName,
          type: formType,
          companyName: formCompanyName,
          tradeName: formTradeName,
          cpf: formCpf,
          cnpj: formCnpj,
          rg: formRg,
          birthDate: formBirthDate,
          gender: formGender,
          civilStatus: formCivilStatus,
          phone: formPhone,
          whatsapp: formWhatsapp || formPhone,
          email: formEmail,
          cep: formCep,
          address: formAddress,
          number: formNumber,
          complement: formComplement,
          neighborhood: formNeighborhood,
          city: formCity,
          state: formState,
          notes: formNotes,
          loyaltyPoints: 50, // Seed 50 welcome points
          active: formActive,
          createdAt: new Date().toISOString().split("T")[0],
          tags: formTags,
          avatarUrl: formAvatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(finalName)}`,
          attachments: []
        };
        db.clients.unshift(newClient);
        DatabaseService.logActivity(tenant.id, user.id, user.name, `Adicionou um novo cliente CRM: ${finalName}`, "Clientes");
        DatabaseService.addNotification(tenant.id, "Novo Cliente Cadastrado", `${finalName} foi adicionado ao CRM com 50 pontos de fidelidade.`, "success");
      }
    });

    setModalOpen(false);
    onRefreshData();
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Tem certeza que deseja remover permanentemente o cliente ${name}?`)) return;

    DatabaseService.executeAction((db) => {
      db.clients = db.clients.filter(c => c.id !== id);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Deletou o cliente ${name}`, "Clientes");
    onRefreshData();
  };

  // Document attachment simulation
  const handleAttachDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfileClient || !docName) return;

    DatabaseService.executeAction((db) => {
      const found = db.clients.find(c => c.id === selectedProfileClient.id);
      if (found) {
        if (!found.attachments) found.attachments = [];
        found.attachments.push({
          name: docName,
          url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          date: new Date().toISOString().split("T")[0]
        });
        setSelectedProfileClient({ ...found }); // Trigger re-render of profile
      }
    });

    setDocName("");
    onRefreshData();
  };

  // Simulated CSV upload parsing
  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvFile(file);
    // Set up standard parsed mockup clients for the detachment aesthetic
    setCsvPreview([
      { name: "Carlos Eduardo Santos", phone: "(11) 98721-3321", email: "carlos.edu@gmail.com", city: "São Paulo", tags: "VIP" },
      { name: "Clínica OdontoShine Ltda", phone: "(19) 3244-1200", email: "financeiro@odontoshine.com", city: "Campinas", tags: "Empresa" },
      { name: "Fernanda Lima de Souza", phone: "(21) 99311-4500", email: "fernandinha@outlook.com", city: "Rio de Janeiro", tags: "Exigente" }
    ]);
  };

  const handleImportCsvSubmit = () => {
    DatabaseService.executeAction((db) => {
      csvPreview.forEach((mock, index) => {
        const isCompany = mock.tags === "Empresa";
        db.clients.unshift({
          id: `c-csv-${Date.now()}-${index}`,
          tenantId: tenant.id,
          name: mock.name,
          type: isCompany ? "PJ" : "PF",
          companyName: isCompany ? mock.name : undefined,
          tradeName: isCompany ? mock.name : undefined,
          phone: mock.phone,
          email: mock.email,
          city: mock.city,
          state: "SP",
          active: true,
          loyaltyPoints: 0,
          createdAt: new Date().toISOString().split("T")[0],
          tags: [mock.tags],
          avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(mock.name)}`
        });
      });
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Importou ${csvPreview.length} clientes via arquivo CSV`, "Clientes");
      DatabaseService.addNotification(tenant.id, "Importação Concluída", `Sucesso ao importar ${csvPreview.length} clientes via planilha Excel/CSV.`, "success");
    });

    setCsvModalOpen(false);
    setCsvFile(null);
    setCsvPreview([]);
    onRefreshData();
  };

  // Filter and search
  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
                          c.phone.includes(search) ||
                          (c.cpf && c.cpf.includes(search)) ||
                          (c.cnpj && c.cnpj.includes(search)) ||
                          (c.email && c.email.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = filterActive === "all"
      ? true
      : filterActive === "active"
      ? c.active
      : !c.active;

    const matchesTag = filterTag === "all"
      ? true
      : c.tags && c.tags.includes(filterTag);

    return matchesSearch && matchesStatus && matchesTag;
  });

  // Export spreadsheet simulation
  const handleExportData = (type: "excel" | "pdf") => {
    alert(`Relatório exportado em formato ${type.toUpperCase()}. O download iniciará automaticamente.`);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Exportou a planilha de clientes em ${type.toUpperCase()}`, "Clientes");
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER CONTROLS */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white dark:bg-[#09090B] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm text-left">
        <div className="flex flex-wrap flex-1 gap-2.5 max-w-2xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar por nome, identificação, telefone..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
            />
          </div>
          
          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value as any)}
            className="p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Status: Todos</option>
            <option value="active">Apenas Ativos</option>
            <option value="inactive">Apenas Inativos</option>
          </select>

          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Tags: Todas</option>
            {availableTags.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCsvModalOpen(true)}
            className="px-4 py-2.5 border border-slate-250 dark:border-white/10 hover:border-slate-350 dark:hover:border-white/20 text-slate-600 dark:text-slate-300 font-semibold text-xs rounded-xl flex items-center gap-2 transition-all"
            title="Importar CSV"
          >
            <Upload className="w-4 h-4" /> Importar CSV
          </button>
          
          <div className="flex items-center rounded-xl border border-slate-250 dark:border-white/10 overflow-hidden">
            <button
              onClick={() => handleExportData("excel")}
              className="px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-[#09090B] dark:hover:bg-white/5 border-r border-slate-250 dark:border-white/10 text-slate-600 dark:text-slate-300 font-semibold text-xs flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Excel
            </button>
            <button
              onClick={() => handleExportData("pdf")}
              className="px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-[#09090B] dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 font-semibold text-xs flex items-center gap-1.5"
            >
              PDF
            </button>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 transition-all self-stretch sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Novo Cliente CRM
          </button>
        </div>
      </div>

      {/* CLIENTS GRID / LIST CARD */}
      <div className="bg-white dark:bg-[#09090B] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden text-left">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-100 dark:border-white/10 font-bold text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4">Cliente / Fantasia</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Contato / WhatsApp</th>
                <th className="px-6 py-4">Identificação</th>
                <th className="px-6 py-4">Fidelidade</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-semibold text-slate-600 dark:text-slate-300">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 text-slate-300 dark:text-zinc-700 mx-auto mb-2" />
                    Nenhum cliente cadastrado correspondente ao filtro.
                  </td>
                </tr>
              ) : (
                filteredClients.map((c) => {
                  const isHighlighted = focusedEntityId === c.id;
                  const stats = getClientStats(c.id);
                  
                  return (
                    <tr
                      key={c.id}
                      className={`transition-colors hover:bg-slate-50/50 dark:hover:bg-white/5 ${
                        isHighlighted ? "bg-blue-500/5 dark:bg-blue-500/[0.04]" : ""
                      }`}
                    >
                      {/* Cliente Name & Tag */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={c.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.name)}`}
                            alt={c.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-white/10"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.name)}`;
                            }}
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 dark:text-white text-xs">{c.name}</span>
                              {c.tags && c.tags.map(t => {
                                const tagColors: Record<string, string> = {
                                  VIP: "bg-amber-500/10 text-amber-500",
                                  Empresa: "bg-blue-500/10 text-blue-500",
                                  Parceiro: "bg-emerald-500/10 text-emerald-500",
                                  Inadimplente: "bg-rose-500/10 text-rose-500 border border-rose-500/20",
                                  Frota: "bg-purple-500/10 text-purple-500",
                                  Exigente: "bg-cyan-500/10 text-cyan-500"
                                };
                                return (
                                  <span key={t} className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${tagColors[t] || "bg-slate-500/10 text-slate-500"}`}>
                                    {t}
                                  </span>
                                );
                              })}
                            </div>
                            {c.city && (
                              <span className="text-[10px] text-slate-400 flex items-center gap-0.5 mt-0.5">
                                <MapPin className="w-3 h-3 shrink-0" /> {c.city}, {c.state || "SP"}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Tipo: PF / PJ */}
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${c.type === "PJ" ? "bg-purple-500/10 text-purple-400" : "bg-blue-500/10 text-blue-400"}`}>
                          {c.type === "PJ" ? "Pessoa Jurídica" : "Pessoa Física"}
                        </span>
                      </td>
                      
                      {/* Contato / WhatsApp */}
                      <td className="px-6 py-4">
                        <div className="space-y-0.5 text-xs font-medium">
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-slate-400" /> {c.phone}
                          </span>
                          {c.email && (
                            <span className="flex items-center gap-1 text-[11px] text-slate-400">
                              <Mail className="w-3.5 h-3.5 text-slate-400" /> {c.email}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* CPF / CNPJ */}
                      <td className="px-6 py-4 font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                        {c.type === "PJ" ? (c.cnpj || "—") : (c.cpf || "—")}
                      </td>

                      {/* Fidelidade */}
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-500 text-[11px] font-bold">
                          <Award className="w-3.5 h-3.5" />
                          <span>{c.loyaltyPoints} Pts</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {c.active ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold flex items-center gap-1 w-fit">
                            <UserCheck className="w-3.5 h-3.5" /> Ativo
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 text-[10px] font-bold flex items-center gap-1 w-fit">
                            <UserX className="w-3.5 h-3.5" /> Inativo
                          </span>
                        )}
                      </td>

                      {/* Ações */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedProfileClient(c)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-emerald-500 transition-colors flex items-center gap-1"
                            title="Ver Perfil Detalhado"
                          >
                            <Eye className="w-4 h-4" /> <span className="text-[10px]">Perfil</span>
                          </button>
                          
                          <button
                            onClick={() => handleOpenEdit(c)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-blue-500 transition-colors"
                            title="Editar Cadastro"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDelete(c.id, c.name)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-rose-500 transition-colors"
                            title="Excluir Cliente"
                          >
                            <Trash className="w-4 h-4" />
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

      {/* PROFILE DRAWER (SLIDING SIDE-PANEL) */}
      {selectedProfileClient && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedProfileClient(null)}
          />

          {/* Drawer Body */}
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#09090B] border-l border-slate-200 dark:border-white/10 shadow-2xl h-full flex flex-col z-10 animate-slideOver">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02] text-left">
              <div className="flex items-center gap-3">
                <img
                  src={selectedProfileClient.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedProfileClient.name)}`}
                  alt={selectedProfileClient.name}
                  className="w-12 h-12 rounded-full border-2 border-blue-500 object-cover"
                />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    {selectedProfileClient.name}
                    {selectedProfileClient.type === "PJ" && (
                      <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 text-[9px] font-bold">PJ</span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <Phone className="w-3 h-3 text-slate-400" /> {selectedProfileClient.phone} | <Mail className="w-3 h-3 text-slate-400" /> {selectedProfileClient.email || "Sem e-mail"}
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => setSelectedProfileClient(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Content Scrollable */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-left">
              {/* Financial Stats Widget */}
              <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-200/80 dark:border-white/10">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Gasto Total</span>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    R$ {getClientStats(selectedProfileClient.id).totalSpent.toFixed(2)}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Ticket Médio</span>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    R$ {getClientStats(selectedProfileClient.id).ticketMedia.toFixed(2)}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Fidelidade</span>
                  <p className="text-sm font-extrabold text-amber-500 flex items-center gap-1">
                    <Award className="w-4 h-4 shrink-0" /> {selectedProfileClient.loyaltyPoints} Pts
                  </p>
                </div>
              </div>

              {/* Personal Info Grid */}
              <div className="space-y-2">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/10 pb-1">Dados Cadastrais</h4>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Identificação:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 font-mono">
                      {selectedProfileClient.type === "PJ" ? `CNPJ: ${selectedProfileClient.cnpj || "—"}` : `CPF: ${selectedProfileClient.cpf || "—"}`}
                    </span>
                  </div>
                  {selectedProfileClient.type === "PF" && selectedProfileClient.rg && (
                    <div>
                      <span className="text-slate-400 block text-[10px]">RG:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 font-mono">{selectedProfileClient.rg}</span>
                    </div>
                  )}
                  {selectedProfileClient.type === "PF" && selectedProfileClient.birthDate && (
                    <div>
                      <span className="text-slate-400 block text-[10px]">Nascimento:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedProfileClient.birthDate}</span>
                    </div>
                  )}
                  {selectedProfileClient.type === "PJ" && selectedProfileClient.companyName && (
                    <div>
                      <span className="text-slate-400 block text-[10px]">Razão Social:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedProfileClient.companyName}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-400 block text-[10px]">WhatsApp Direct:</span>
                    <a href={`https://wa.me/${(selectedProfileClient.whatsapp || selectedProfileClient.phone).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-500 hover:underline flex items-center gap-1">
                      {selectedProfileClient.whatsapp || selectedProfileClient.phone}
                    </a>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-[10px]">Endereço Completo:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {selectedProfileClient.address || "Sem endereço cadastrado"}{selectedProfileClient.number ? `, Nº ${selectedProfileClient.number}` : ""}{selectedProfileClient.complement ? ` - ${selectedProfileClient.complement}` : ""}{selectedProfileClient.neighborhood ? `, ${selectedProfileClient.neighborhood}` : ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* Registered Vehicles */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/10 pb-1">Veículos Cadastrados</h4>
                {getClientStats(selectedProfileClient.id).vehicles.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Nenhum veículo registrado para este cliente no momento.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {getClientStats(selectedProfileClient.id).vehicles.map(v => (
                      <div key={v.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                          <Plus className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-extrabold text-slate-800 dark:text-white block">{v.brand} {v.model}</span>
                          <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-slate-600 dark:text-zinc-300">
                            {v.plate}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Documents & Attached Files */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/10 pb-1">Documentos Anexados (CNH, CRLV, Contratos)</h4>
                <form onSubmit={handleAttachDocument} className="flex gap-2">
                  <input
                    type="text"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="Nome do Documento (Ex: CNH do Condutor, CRLV BMW)"
                    className="flex-1 p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                  />
                  <button type="submit" className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-black font-bold text-xs rounded-xl hover:opacity-80">
                    Anexar PDF
                  </button>
                </form>

                {selectedProfileClient.attachments && selectedProfileClient.attachments.length > 0 ? (
                  <div className="space-y-2 pt-2">
                    {selectedProfileClient.attachments.map((doc, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <div className="flex items-center gap-2">
                          <File className="w-4 h-4 text-rose-500" />
                          <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">{doc.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{doc.date}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic pt-1">Nenhum anexo registrado.</p>
                )}
              </div>

              {/* CRM TIMELINE OF VISITS / OS */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/10 pb-1">Linha do Tempo de Visitas & Serviços</h4>
                {getClientStats(selectedProfileClient.id).orders.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Nenhum serviço ou orçamento no histórico.</p>
                ) : (
                  <div className="relative border-l-2 border-slate-150 dark:border-white/15 pl-4 ml-2 space-y-4">
                    {getClientStats(selectedProfileClient.id).orders.map(os => (
                      <div key={os.id} className="relative">
                        <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-white dark:ring-[#09090B]" />
                        <div className="p-3 bg-slate-50 dark:bg-white/5 border border-slate-150 dark:border-white/10 rounded-xl">
                          <div className="flex justify-between items-start">
                            <span className="text-xs font-extrabold text-slate-800 dark:text-white">Ordem de Serviço #{os.id.substring(3, 8)}</span>
                            <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-bold ${
                              os.status === "delivered" || os.status === "completed" ? "bg-emerald-500/15 text-emerald-400" : "bg-blue-500/15 text-blue-400"
                            }`}>{os.status}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Total: <strong className="text-slate-600 dark:text-slate-300 font-mono">R$ {os.total.toFixed(2)}</strong> | Data: <span className="font-mono">{os.createdAt.split("T")[0]}</span>
                          </p>
                          {os.notes && <p className="text-[10px] text-slate-400 italic mt-1.5 bg-slate-100 dark:bg-white/5 p-1.5 rounded">Obs: {os.notes}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT CLIENT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl max-w-xl w-full text-left max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-white/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                {editClientId ? "Editar Cadastro de Cliente" : "Adicionar Cliente CRM"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Pessoa Fisica vs Juridica Toggle */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-white/5 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setFormType("PF")}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    formType === "PF"
                      ? "bg-white dark:bg-[#09090B] text-blue-600 dark:text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Pessoa Física (PF)
                </button>
                <button
                  type="button"
                  onClick={() => setFormType("PJ")}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    formType === "PJ"
                      ? "bg-white dark:bg-[#09090B] text-blue-600 dark:text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Pessoa Jurídica (PJ)
                </button>
              </div>

              {/* Dynamic Name and Corporate fields */}
              {formType === "PF" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Ex: João da Silva"
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">CPF</label>
                    <input
                      type="text"
                      value={formCpf}
                      onChange={(e) => setFormCpf(e.target.value)}
                      placeholder="123.456.789-00"
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">RG</label>
                    <input
                      type="text"
                      value={formRg}
                      onChange={(e) => setFormRg(e.target.value)}
                      placeholder="12.345.678-9"
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Data de Nascimento</label>
                    <input
                      type="date"
                      value={formBirthDate}
                      onChange={(e) => setFormBirthDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1 col-span-2">
                    <label className="text-xs font-semibold text-slate-400">Razão Social</label>
                    <input
                      type="text"
                      required
                      value={formCompanyName}
                      onChange={(e) => setFormCompanyName(e.target.value)}
                      placeholder="Ex: Auto Brilho Estética Automotiva Ltda"
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Nome Fantasia</label>
                    <input
                      type="text"
                      required
                      value={formTradeName}
                      onChange={(e) => setFormTradeName(e.target.value)}
                      placeholder="Ex: Auto Brilho"
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">CNPJ</label>
                    <input
                      type="text"
                      value={formCnpj}
                      onChange={(e) => setFormCnpj(e.target.value)}
                      placeholder="12.345.678/0001-99"
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                    />
                  </div>
                </div>
              )}

              {/* Phone & WhatsApp fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Telefone Contato</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">WhatsApp Direct</label>
                  <input
                    type="text"
                    value={formWhatsapp}
                    onChange={(e) => setFormWhatsapp(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">E-mail</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="cliente@email.com"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Address with auto lookup */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">CEP</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formCep}
                    onChange={(e) => setFormCep(e.target.value)}
                    placeholder="01311-200"
                    className="flex-1 p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={handleCepLookup}
                    className="px-4 bg-slate-900 dark:bg-white text-white dark:text-black font-bold text-xs rounded-xl"
                  >
                    Consultar CEP
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Logradouro / Endereço</label>
                  <input
                    type="text"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="Av. Paulista"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Número</label>
                  <input
                    type="text"
                    value={formNumber}
                    onChange={(e) => setFormNumber(e.target.value)}
                    placeholder="1000"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Bairro</label>
                  <input
                    type="text"
                    value={formNeighborhood}
                    onChange={(e) => setFormNeighborhood(e.target.value)}
                    placeholder="Bela Vista"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Cidade</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="São Paulo"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Estado</label>
                  <input
                    type="text"
                    value={formState}
                    onChange={(e) => setFormState(e.target.value)}
                    placeholder="SP"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Tag Assignment */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400">Etiquetas / Tags CRM</label>
                <div className="flex flex-wrap gap-1.5">
                  {availableTags.map(tag => {
                    const active = formTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleToggleTag(tag)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          active
                            ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                            : "bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-400 hover:bg-slate-200"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Observações CRM / Preferências do Cliente</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ex: Cliente tem ciúmes da pintura fosca. Só lavar na sombra. Sempre quer café."
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold focus:outline-none"
                />
              </div>

              {/* Status active/inactive */}
              <div className="flex items-center justify-between py-1.5 px-1 border-t border-slate-100 dark:border-white/10 pt-3">
                <span className="text-xs font-semibold text-slate-400">Cadastro Ativo no ERP?</span>
                <button
                  type="button"
                  onClick={() => setFormActive(!formActive)}
                  className={`w-11 h-6 rounded-full relative transition-all ${
                    formActive ? "bg-blue-600" : "bg-slate-350 dark:bg-white/10"
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${formActive ? "right-1" : "left-1"}`} />
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                {editClientId ? "Salvar Alterações" : "Adicionar Cliente"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CSV IMPORT MODAL */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl max-w-lg w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-white/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Upload className="w-5 h-5 text-blue-500" /> Importar Planilha de Clientes
              </h3>
              <button
                onClick={() => setCsvModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Faça o upload do seu arquivo de contatos (.csv, .xlsx). O sistema mapeia automaticamente os campos de Nome, Telefone e E-mail de seus clientes de estética automotiva.
              </p>

              {/* Drag and Drop Zone */}
              <div className="border-2 border-dashed border-slate-250 dark:border-white/10 hover:border-blue-500 rounded-2xl p-8 text-center bg-slate-50 dark:bg-white/5 transition-all relative">
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleCsvUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Download className="w-8 h-8 text-slate-300 dark:text-zinc-600 mx-auto mb-2" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-350 block">
                  {csvFile ? csvFile.name : "Arraste sua planilha ou clique aqui"}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">Suporta arquivos Excel ou CSV de até 10MB</span>
              </div>

              {/* Preview parsed */}
              {csvPreview.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Prévia dos Dados Identificados:</span>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {csvPreview.map((item, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-semibold">
                        <div>
                          <span className="text-slate-900 dark:text-white block">{item.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{item.phone} | {item.email}</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[9px] font-bold">
                          {item.tags}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCsvModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-white/10 text-slate-500 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleImportCsvSubmit}
                  disabled={csvPreview.length === 0}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg"
                >
                  Confirmar Importação
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
