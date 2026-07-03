import React, { useState } from "react";
import {
  Users,
  Award,
  Clock,
  Plus,
  Trash,
  CheckCircle,
  FileText,
  Calendar,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Edit,
  Briefcase,
  Phone,
  UserCheck,
  Send,
  Target
} from "lucide-react";
import { Tenant, User as AppUser, ServiceOrder, FinancialRecord } from "../types";
import { DatabaseService } from "../utils/storage";

interface StaffProps {
  tenant: Tenant;
  user: AppUser;
  orders: ServiceOrder[];
  financials: FinancialRecord[];
  onRefreshData: () => void;
}

interface StaffMember {
  id: string;
  name: string;
  cpf: string;
  role: string;
  phone: string;
  whatsapp: string;
  email: string;
  admissionDate: string;
  salary: number;
  commissionType: "percentage" | "fixed";
  commissionValue: number; // e.g. 30% or R$ 50
  target: number; // personal monthly goal, e.g., R$ 5000
}

interface TimeLog {
  id: string;
  staffId: string;
  staffName: string;
  date: string;
  clockIn: string;
  lunchIn?: string;
  lunchOut?: string;
  clockOut?: string;
  totalHours?: number;
}

export default function Staff({
  tenant,
  user,
  orders,
  financials,
  onRefreshData
}: StaffProps) {
  const [activeSubTab, setActiveSubTab] = useState<"team" | "timeclock" | "commissions" | "targets">("team");
  const [staffList, setStaffList] = useState<StaffMember[]>(() => {
    const saved = localStorage.getItem(`staff_members_${tenant.id}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: "colab-1", name: "Carlos Souza (Polidor)", cpf: "222.333.444-55", role: "Polidor Técnico", phone: "(11) 97777-1234", whatsapp: "5511977771234", email: "carlos@elite.com", admissionDate: "2026-01-10", salary: 2800, commissionType: "percentage", commissionValue: 35, target: 12000 },
      { id: "colab-2", name: "Julio Cezar (Lavador)", cpf: "333.444.555-66", role: "Lavador Estético", phone: "(11) 98888-5678", whatsapp: "5511988885678", email: "julio@elite.com", admissionDate: "2026-02-15", salary: 1800, commissionType: "percentage", commissionValue: 15, target: 6000 },
      { id: "colab-3", name: "Eduarda Costa (Esteticista)", cpf: "444.555.666-77", role: "Esteticista Interna", phone: "(11) 99999-4321", whatsapp: "5511999994321", email: "eduarda@elite.com", admissionDate: "2026-03-01", salary: 2200, commissionType: "percentage", commissionValue: 25, target: 8000 }
    ];
  });

  const [timeLogs, setTimeLogs] = useState<TimeLog[]>(() => {
    const saved = localStorage.getItem(`time_logs_${tenant.id}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: "log-1", staffId: "colab-1", staffName: "Carlos Souza (Polidor)", date: "2026-07-02", clockIn: "08:00", lunchIn: "12:00", lunchOut: "13:00", clockOut: "18:00", totalHours: 9 },
      { id: "log-2", staffId: "colab-2", staffName: "Julio Cezar (Lavador)", date: "2026-07-02", clockIn: "08:15", lunchIn: "12:30", lunchOut: "13:30", clockOut: "18:00", totalHours: 8.75 },
      { id: "log-3", staffId: "colab-1", staffName: "Carlos Souza (Polidor)", date: "2026-07-03", clockIn: "07:55", lunchIn: "12:05", lunchOut: "13:00", clockOut: "18:02", totalHours: 9.07 }
    ];
  });

  // Modals & Forms
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formCpf, setFormCpf] = useState("");
  const [formRole, setFormRole] = useState("Polidor Técnico");
  const [formPhone, setFormPhone] = useState("");
  const [formWhatsapp, setFormWhatsapp] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formAdmission, setFormAdmission] = useState(new Date().toISOString().split("T")[0]);
  const [formSalary, setFormSalary] = useState(2000);
  const [formCommType, setFormCommType] = useState<"percentage" | "fixed">("percentage");
  const [formCommVal, setFormCommVal] = useState(30);
  const [formTarget, setFormTarget] = useState(10000);

  // Timeclock Form States
  const [tcStaffId, setTcStaffId] = useState("colab-1");
  const [tcAction, setTcAction] = useState<"clock_in" | "lunch_in" | "lunch_out" | "clock_out">("clock_in");
  const [tcTime, setTcTime] = useState("");

  const saveStaff = (updated: StaffMember[]) => {
    setStaffList(updated);
    localStorage.setItem(`staff_members_${tenant.id}`, JSON.stringify(updated));
  };

  const saveTimeLogs = (updated: TimeLog[]) => {
    setTimeLogs(updated);
    localStorage.setItem(`time_logs_${tenant.id}`, JSON.stringify(updated));
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCpf) {
      alert("Nome e CPF são campos obrigatórios.");
      return;
    }

    if (formId) {
      // Edit
      const updated = staffList.map(m => m.id === formId ? {
        ...m,
        name: formName,
        cpf: formCpf,
        role: formRole,
        phone: formPhone,
        whatsapp: formWhatsapp,
        email: formEmail,
        admissionDate: formAdmission,
        salary: formSalary,
        commissionType: formCommType,
        commissionValue: formCommVal,
        target: formTarget
      } : m);
      saveStaff(updated);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Editou colaborador: ${formName}`, "Colaboradores");
    } else {
      // Create
      const newMem: StaffMember = {
        id: `staff-${Date.now()}`,
        name: formName,
        cpf: formCpf,
        role: formRole,
        phone: formPhone,
        whatsapp: formWhatsapp || "55" + formPhone.replace(/\D/g, ""),
        email: formEmail,
        admissionDate: formAdmission,
        salary: formSalary,
        commissionType: formCommType,
        commissionValue: formCommVal,
        target: formTarget
      };
      saveStaff([...staffList, newMem]);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Cadastrou novo colaborador: ${formName}`, "Colaboradores");
    }

    setMemberModalOpen(false);
    resetForm();
  };

  const handleDeleteMember = (id: string, name: string) => {
    if (!window.confirm(`Deseja realmente remover o colaborador "${name}"?`)) return;
    const updated = staffList.filter(m => m.id !== id);
    saveStaff(updated);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Removeu colaborador: ${name}`, "Colaboradores");
  };

  const resetForm = () => {
    setFormId("");
    setFormName("");
    setFormCpf("");
    setFormRole("Polidor Técnico");
    setFormPhone("");
    setFormWhatsapp("");
    setFormEmail("");
    setFormAdmission(new Date().toISOString().split("T")[0]);
    setFormSalary(2000);
    setFormCommType("percentage");
    setFormCommVal(30);
    setFormTarget(10000);
  };

  const handleEditMember = (m: StaffMember) => {
    setFormId(m.id);
    setFormName(m.name);
    setFormCpf(m.cpf);
    setFormRole(m.role);
    setFormPhone(m.phone);
    setFormWhatsapp(m.whatsapp);
    setFormEmail(m.email);
    setFormAdmission(m.admissionDate);
    setFormSalary(m.salary);
    setFormCommType(m.commissionType);
    setFormCommVal(m.commissionValue);
    setFormTarget(m.target);
    setMemberModalOpen(true);
  };

  // Time Clock Logic
  const handleClockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];
    const finalTime = tcTime || now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const staff = staffList.find(s => s.id === tcStaffId);
    if (!staff) return;

    let updatedLogs = [...timeLogs];
    const existingLogIdx = updatedLogs.findIndex(l => l.staffId === tcStaffId && l.date === dateStr);

    if (tcAction === "clock_in") {
      if (existingLogIdx >= 0) {
        alert("Este colaborador já possui ponto de entrada hoje.");
        return;
      }
      const newLog: TimeLog = {
        id: `time-${Date.now()}`,
        staffId: tcStaffId,
        staffName: staff.name,
        date: dateStr,
        clockIn: finalTime
      };
      updatedLogs.unshift(newLog);
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Registrou entrada de ${staff.name} às ${finalTime}`, "Colaboradores");
    } else {
      if (existingLogIdx === -1) {
        alert("Profissional precisa registrar ponto de Entrada antes.");
        return;
      }
      const log = updatedLogs[existingLogIdx];
      if (tcAction === "lunch_in") {
        log.lunchIn = finalTime;
      } else if (tcAction === "lunch_out") {
        log.lunchOut = finalTime;
      } else if (tcAction === "clock_out") {
        log.clockOut = finalTime;
        // Calculate basic duration
        try {
          const inH = parseFloat(log.clockIn.split(":")[0]) + parseFloat(log.clockIn.split(":")[1]) / 60;
          const outH = parseFloat(finalTime.split(":")[0]) + parseFloat(finalTime.split(":")[1]) / 60;
          let diff = outH - inH;
          if (log.lunchIn && log.lunchOut) {
            const lin = parseFloat(log.lunchIn.split(":")[0]) + parseFloat(log.lunchIn.split(":")[1]) / 60;
            const lout = parseFloat(log.lunchOut.split(":")[0]) + parseFloat(log.lunchOut.split(":")[1]) / 60;
            diff -= (lout - lin);
          }
          log.totalHours = parseFloat(diff.toFixed(2));
        } catch (err) {
          log.totalHours = 8;
        }
      }
      DatabaseService.logActivity(tenant.id, user.id, user.name, `Registrou ${tcAction} de ${staff.name} às ${finalTime}`, "Colaboradores");
    }

    saveTimeLogs(updatedLogs);
    setTcTime("");
    alert("Ponto registrado com sucesso!");
  };

  // Dynamic commissions calculations
  const completedOrders = orders.filter(o => o.status === "completed" || o.status === "delivered");
  
  const calculateStaffCommissions = (staffId: string, type: "percentage" | "fixed", val: number) => {
    let grossVolume = 0;
    let earned = 0;
    let servicesCount = 0;

    completedOrders.forEach(os => {
      os.items.forEach(item => {
        if (item.type === "service") {
          // If assigned specifically to this worker (or falls back to default carlos if none matched)
          const matched = item.workerId === staffId || (!item.workerId && staffId === "colab-1");
          if (matched) {
            const lineVal = item.price * item.quantity;
            grossVolume += lineVal;
            servicesCount += item.quantity;
            if (type === "percentage") {
              earned += lineVal * (val / 100);
            } else {
              earned += val * item.quantity;
            }
          }
        }
      });
    });

    return { grossVolume, earned, servicesCount };
  };

  const handlePayCommissions = (staff: StaffMember, amount: number) => {
    if (amount <= 0) {
      alert("Nenhum valor pendente de repasse.");
      return;
    }
    if (!window.confirm(`Confirmar pagamento de comissão de R$ ${amount.toFixed(2)} para ${staff.name}?`)) return;

    DatabaseService.executeAction((db) => {
      const expense: FinancialRecord = {
        id: `tx-comis-${Date.now()}`,
        tenantId: tenant.id,
        type: "expense",
        category: "Comissão",
        description: `Pagamento Comissão - ${staff.name}`,
        amount,
        date: new Date().toISOString().split("T")[0],
        status: "paid",
        paymentMethod: "pix"
      };
      db.financials.unshift(expense);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Efetivou repasse de comissão para ${staff.name}: R$ ${amount.toFixed(2)}`, "Financeiro");
    onRefreshData();
    alert("Repasse de comissão registrado com sucesso no Financeiro!");
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left">
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-500" />
            Módulo de Colaboradores & Equipe
          </h2>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
            Gestão de Profissionais, Ponto Eletrônico, Comissões Integradas e Metas de Vendas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              resetForm();
              setMemberModalOpen(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/10 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Cadastrar Colaborador
          </button>
        </div>
      </div>

      {/* METRIC SUB TABS */}
      <div className="flex border-b border-slate-200 dark:border-slate-850/70">
        <button
          onClick={() => setActiveSubTab("team")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "team"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Users className="w-4 h-4" /> Quadro Geral
        </button>
        <button
          onClick={() => setActiveSubTab("timeclock")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "timeclock"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Clock className="w-4 h-4" /> Controle de Jornada (Ponto)
        </button>
        <button
          onClick={() => setActiveSubTab("commissions")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "commissions"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <DollarSign className="w-4 h-4" /> Comissões em Tempo Real
        </button>
        <button
          onClick={() => setActiveSubTab("targets")}
          className={`px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === "targets"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Target className="w-4 h-4" /> Metas Operacionais
        </button>
      </div>

      {/* TEAM ROSTER */}
      {activeSubTab === "team" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {staffList.map(member => {
            const comStats = calculateStaffCommissions(member.id, member.commissionType, member.commissionValue);
            return (
              <div key={member.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                        {member.role}
                      </span>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-1">{member.name}</h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 font-bold flex items-center justify-center">
                      {member.name.charAt(0)}
                    </div>
                  </div>

                  <div className="space-y-1.5 font-semibold text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-400" />
                      <span>Salário Base: R$ {member.salary.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span>{member.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-slate-400" />
                      <span>Comissão: {member.commissionValue}{member.commissionType === "percentage" ? "%" : " BRL"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>Admissão: {new Date(member.admissionDate + "T00:00:00").toLocaleDateString("pt-BR")}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-850 pt-4 mt-2 flex items-center justify-between">
                  <button
                    onClick={() => handleEditMember(member)}
                    className="p-2 text-slate-400 hover:text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all"
                    title="Editar Registro"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteMember(member.id, member.name)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all"
                    title="Remover Registro"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TIMECLOCK JORNADA */}
      {activeSubTab === "timeclock" && (
        <div className="grid md:grid-cols-3 gap-6 text-left">
          {/* CONTROL BOX */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm space-y-4 h-fit">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
              <Clock className="w-5 h-5 text-blue-500" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Registrar Ponto</h3>
            </div>

            <form onSubmit={handleClockSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Colaborador</label>
                <select
                  value={tcStaffId}
                  onChange={(e) => setTcStaffId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {staffList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Marcação</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTcAction("clock_in")}
                    className={`py-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${tcAction === "clock_in" ? "bg-blue-600 text-white border-blue-600" : "border-slate-250 dark:border-slate-800 text-slate-400"}`}
                  >
                    Entrada
                  </button>
                  <button
                    type="button"
                    onClick={() => setTcAction("lunch_in")}
                    className={`py-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${tcAction === "lunch_in" ? "bg-amber-600 text-white border-amber-600" : "border-slate-250 dark:border-slate-800 text-slate-400"}`}
                  >
                    Saída Almoço
                  </button>
                  <button
                    type="button"
                    onClick={() => setTcAction("lunch_out")}
                    className={`py-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${tcAction === "lunch_out" ? "bg-amber-600 text-white border-amber-600" : "border-slate-250 dark:border-slate-800 text-slate-400"}`}
                  >
                    Retorno Almoço
                  </button>
                  <button
                    type="button"
                    onClick={() => setTcAction("clock_out")}
                    className={`py-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${tcAction === "clock_out" ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-250 dark:border-slate-800 text-slate-400"}`}
                  >
                    Saída
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Hora Manual (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: 08:00 (Deixe em branco para agora)"
                  value={tcTime}
                  onChange={(e) => setTcTime(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10"
              >
                Registrar Marcação
              </button>
            </form>
          </div>

          {/* TIME LOGS LIST */}
          <div className="md:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm overflow-hidden">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest block mb-4">Registros de Hoje / Recentes</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest">
                    <th className="px-4 py-3 text-left">Data</th>
                    <th className="px-4 py-3 text-left">Colaborador</th>
                    <th className="px-4 py-3 text-center">Entrada</th>
                    <th className="px-4 py-3 text-center">Almoço</th>
                    <th className="px-4 py-3 text-center">Retorno</th>
                    <th className="px-4 py-3 text-center">Saída</th>
                    <th className="px-4 py-3 text-right">Horas Líquidas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-semibold text-slate-600 dark:text-slate-300">
                  {timeLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                      <td className="px-4 py-3 font-mono text-[10px]">{new Date(log.date + "T00:00:00").toLocaleDateString("pt-BR")}</td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{log.staffName}</td>
                      <td className="px-4 py-3 text-center font-mono">{log.clockIn}</td>
                      <td className="px-4 py-3 text-center font-mono text-slate-400">{log.lunchIn || "--:--"}</td>
                      <td className="px-4 py-3 text-center font-mono text-slate-400">{log.lunchOut || "--:--"}</td>
                      <td className="px-4 py-3 text-center font-mono">{log.clockOut || "--:--"}</td>
                      <td className="px-4 py-3 text-right font-mono text-blue-500 font-bold">
                        {log.totalHours ? `${log.totalHours}h` : "Em jornada"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COMMISSIONS */}
      {activeSubTab === "commissions" && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm text-left">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3 mb-4">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Rateio de Repasses Pendentes</h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-bold uppercase">Sincronizado</span>
          </div>

          <div className="space-y-4">
            {staffList.map(member => {
              const stats = calculateStaffCommissions(member.id, member.commissionType, member.commissionValue);
              
              return (
                <div key={member.id} className="p-4 border border-slate-200/70 dark:border-slate-850 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-950/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white block">{member.name}</span>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">{member.role} • {member.commissionValue}{member.commissionType === "percentage" ? "%" : " BRL"} de comissão</span>
                    <span className="text-xs text-slate-400 block font-medium">Executou {stats.servicesCount} serviços nesta quinzena. Volume bruto gerado: R$ {stats.grossVolume.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center gap-4 self-end md:self-auto">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-semibold">Repasse Devido</span>
                      <span className="text-xl font-black text-emerald-500 font-mono block">
                        R$ {stats.earned.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => handlePayCommissions(member, stats.earned)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl shadow-md shadow-emerald-500/10 flex items-center gap-1 transition-all"
                    >
                      <DollarSign className="w-3.5 h-3.5" /> Confirmar Pagamento
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TARGETS */}
      {activeSubTab === "targets" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {staffList.map(member => {
            const stats = calculateStaffCommissions(member.id, member.commissionType, member.commissionValue);
            const progressPct = Math.min((stats.grossVolume / member.target) * 100, 100);
            
            return (
              <div key={member.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{member.name}</h3>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">{member.role}</span>
                  </div>
                  <span className="text-xs font-black font-mono text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-md">
                    {progressPct.toFixed(0)}%
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                    <span>Bruto Realizado: R$ {stats.grossVolume.toFixed(2)}</span>
                    <span>Meta: R$ {member.target.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MEMBER MODAL */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-880 rounded-3xl p-6 shadow-2xl max-w-lg w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-850 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                {formId ? "Editar Colaborador" : "Cadastrar Colaborador"}
              </h3>
              <button
                onClick={() => setMemberModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Nome Completo</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ex: Carlos de Souza"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">CPF</label>
                  <input
                    type="text"
                    required
                    value={formCpf}
                    onChange={(e) => setFormCpf(e.target.value)}
                    placeholder="Ex: 111.222.333-44"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Cargo / Função</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <option value="Polidor Técnico">Polidor Técnico</option>
                    <option value="Lavador Estético">Lavador Estético</option>
                    <option value="Esteticista Interna">Esteticista Interna</option>
                    <option value="Martelinho de Ouro">Martelinho de Ouro</option>
                    <option value="Atendente / Recepção">Atendente / Recepção</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Salário Base (R$)</label>
                  <input
                    type="number"
                    value={formSalary}
                    onChange={(e) => setFormSalary(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Celular / WhatsApp</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="Ex: (11) 98888-7777"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">E-mail</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="Ex: carlos@elite.com"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Tipo de Comissão</label>
                  <select
                    value={formCommType}
                    onChange={(e) => setFormCommType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <option value="percentage">Percentual (%)</option>
                    <option value="fixed">Valor Fixo (R$)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Valor da Comissão</label>
                  <input
                    type="number"
                    value={formCommVal}
                    onChange={(e) => setFormCommVal(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Data de Admissão</label>
                  <input
                    type="date"
                    value={formAdmission}
                    onChange={(e) => setFormAdmission(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Meta Mensal de Vendas (R$)</label>
                  <input
                    type="number"
                    value={formTarget}
                    onChange={(e) => setFormTarget(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                Salvar Cadastro
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
