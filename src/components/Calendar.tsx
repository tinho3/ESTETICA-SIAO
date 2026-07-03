/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  User,
  Car,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Activity,
  FileText,
  X,
  MessageSquare,
  Lock,
  Layers,
  Sparkles,
  HelpCircle,
  Shuffle,
  Users
} from "lucide-react";
import { Tenant, User as AppUser, Client, Vehicle, ServiceItem, ServiceOrder, Booking } from "../types";
import { DatabaseService, getInitialDB } from "../utils/storage";

interface CalendarProps {
  tenant: Tenant;
  user: AppUser;
  clients: Client[];
  vehicles: Vehicle[];
  services: ServiceItem[];
  orders: ServiceOrder[];
  onRefreshData: () => void;
}

interface BlockedSlot {
  id: string;
  boxId: string;
  time: string;
  reason: string;
}

export default function Calendar({
  tenant,
  user,
  clients,
  vehicles,
  services,
  orders,
  onRefreshData
}: CalendarProps) {
  // Calendar States
  const [selectedDate, setSelectedDate] = useState<string>("2026-07-03"); // default to July 3, 2026
  const [activeView, setActiveView] = useState<"daily" | "weekly" | "monthly">("daily");

  // Filter schedules states
  const [filterBox, setFilterBox] = useState<string>("all");
  const [filterStaff, setFilterStaff] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Form scheduling modal
  const [modalOpen, setModalOpen] = useState(false);
  const [formClientId, setFormClientId] = useState("");
  const [formVehicleId, setFormVehicleId] = useState("");
  const [formServiceId, setFormServiceId] = useState("");
  const [formTime, setFormTime] = useState("10:00");
  const [formBox, setFormBox] = useState("Box 1 - Estética Geral");
  const [formStaff, setFormStaff] = useState("Carlos (Líder Polimento)");
  const [formNotes, setFormNotes] = useState("");

  // Block Slot Modal state
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockBox, setBlockBox] = useState("Box 1 - Estética Geral");
  const [blockTime, setBlockTime] = useState("12:00");
  const [blockReason, setBlockReason] = useState("Intervalo de Almoço Técnico");

  // WhatsApp Reminder template modal state
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [selectedReminderOS, setSelectedReminderOS] = useState<any>(null);
  const [customReminderText, setCustomReminderText] = useState("");

  // Waiting list queue mock state (highly requested for peak hours)
  const [waitingList, setWaitingList] = useState<any[]>([
    { id: "w-1", clientName: "Roberto Alencar", vehicle: "Porsche Macan (ELT-9011)", service: "Higienização Oxi-Sanitária", date: "2026-07-03" },
    { id: "w-2", clientName: "Patrícia Menezes", vehicle: "Mercedes C180 (PRD-4412)", service: "Polimento Técnico", date: "2026-07-03" }
  ]);

  // Blocked Slots stored locally in state
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([
    { id: "b-1", boxId: "Box 1 - Estética Geral", time: "12:00", reason: "Almoço da Equipe" },
    { id: "b-2", boxId: "Box 3 - Vitrificação Premium", time: "15:00", reason: "Manutenção do Compressor de Ar" }
  ]);

  // Boxes & Staff Configuration
  const washBoxes = [
    "Box 1 - Estética Geral",
    "Box 2 - Lava Rápido",
    "Box 3 - Vitrificação Premium"
  ];

  const technicians = [
    "Carlos (Líder Polimento)",
    "Guilherme (Detalhamento)",
    "Maria (Vitrificação)",
    "Augusto (Higienização)"
  ];

  const timeSlots = [
    "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
  ];

  // Filter client vehicles dynamically
  const activeVehicles = vehicles.filter(v => v.clientId === formClientId);

  // Map database orders as appointments on our calendar
  // Since we relaxed ServiceOrder status, we can resolve their calendar slot
  const currentAppointments = orders.filter(o => {
    if (!o.createdAt) return false;
    const datePart = o.createdAt.split("T")[0];
    return datePart === selectedDate;
  });

  // Resolve client and vehicle names safely
  const getClientLabel = (id: string) => clients.find(c => c.id === id)?.name || "Cliente Desconhecido";
  const getVehicleLabel = (id: string) => {
    const v = vehicles.find(car => car.id === id);
    return v ? `${v.brand} ${v.model} (${v.plate})` : "Veículo";
  };

  // Switch Day helpers
  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split("T")[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split("T")[0]);
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientId || !formVehicleId || !formServiceId) {
      alert("Por favor, selecione cliente, veículo e serviço.");
      return;
    }

    const selectedService = services.find(s => s.id === formServiceId);
    if (!selectedService) return;

    DatabaseService.executeAction((db) => {
      const newOSId = `os-${Date.now()}`;
      const newOS: ServiceOrder = {
        id: newOSId,
        tenantId: tenant.id,
        clientId: formClientId,
        vehicleId: formVehicleId,
        status: "scheduled", // Scheduled in agenda
        items: [
          {
            type: "service",
            itemId: selectedService.id,
            name: selectedService.name,
            quantity: 1,
            price: selectedService.price,
            workerId: "colab-1"
          }
        ],
        subtotal: selectedService.price,
        discount: 0,
        total: selectedService.price,
        paymentStatus: "pending",
        notes: `Box: ${formBox} | Técnico: ${formStaff} | Obs: ${formNotes}`,
        deliveryForecast: `${selectedDate}T${formTime}`,
        createdAt: `${selectedDate}T${formTime}:00`,
        updatedAt: `${selectedDate}T${formTime}:00`
      };

      db.serviceOrders.unshift(newOS);
    });

    const clientName = getClientLabel(formClientId);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Agendou ${selectedService.name} para ${clientName} no ${formBox} às ${formTime}`, "Agenda");
    DatabaseService.addNotification(tenant.id, "Serviço Agendado", `Agendamento confirmado para ${clientName} em ${selectedDate} às ${formTime}.`, "success");

    setModalOpen(false);
    setFormClientId("");
    setFormVehicleId("");
    setFormServiceId("");
    setFormNotes("");
    onRefreshData();
  };

  // Block a Box/Time Slot
  const handleBlockSlotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newBlock: BlockedSlot = {
      id: `block-${Date.now()}`,
      boxId: blockBox,
      time: blockTime,
      reason: blockReason
    };

    setBlockedSlots([...blockedSlots, newBlock]);
    setBlockModalOpen(false);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Bloqueou o slot das ${blockTime} no ${blockBox} por motivo de: ${blockReason}`, "Agenda");
  };

  // Open simulated WhatsApp reminder popup
  const handleTriggerWhatsAppReminder = (app: any) => {
    const client = clients.find(c => c.id === app.clientId);
    const clientName = client ? client.name : "Cliente";
    const phone = client ? client.phone : "(11) 99999-9999";
    const vehicle = getVehicleLabel(app.vehicleId);
    const serviceName = app.items?.[0]?.name || "Serviço Detalhado";

    const draft = `Olá ${clientName}! Confirmamos o seu agendamento de *${serviceName}* para o seu veículo *${vehicle}* no dia *${selectedDate}* às *${app.createdAt.split("T")[1]?.substring(0, 5) || "Horário Marcado"}*. Estética Automotiva *${tenant.name}* agradece a preferência! 🚗✨`;
    
    setSelectedReminderOS({ ...app, clientName, phone, serviceName, vehicle });
    setCustomReminderText(draft);
    setReminderModalOpen(true);
  };

  const handleSendReminderConfirm = () => {
    alert("Mensagem de lembrete enviada via WhatsApp Direct com sucesso!");
    setReminderModalOpen(false);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Disparou lembrete de agendamento WhatsApp para ${selectedReminderOS.clientName}`, "Agenda");
  };

  // Fit waiting list client into active calendar
  const handleFitWaitingList = (waitItem: any) => {
    setFormClientId(clients.find(c => c.name === waitItem.clientName)?.id || "");
    setFormTime("09:00");
    setModalOpen(true);
    // Remove from waitlist
    setWaitingList(waitingList.filter(w => w.id !== waitItem.id));
  };

  return (
    <div className="space-y-6">
      
      {/* FILTER & VIEW CONTROL PANEL */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white dark:bg-[#09090B] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm text-left">
        {/* Navigation & View Switching */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-1">
            <button
              onClick={() => setActiveView("daily")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeView === "daily"
                  ? "bg-white dark:bg-[#09090B] text-blue-600 dark:text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Lanes por Box
            </button>
            <button
              onClick={() => setActiveView("weekly")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeView === "weekly"
                  ? "bg-white dark:bg-[#09090B] text-blue-600 dark:text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Visão Semanal
            </button>
            <button
              onClick={() => setActiveView("monthly")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeView === "monthly"
                  ? "bg-white dark:bg-[#09090B] text-blue-600 dark:text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Grade Mensal
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-50 dark:bg-white/5 border border-slate-250 dark:border-white/10 rounded-xl p-1">
            <button onClick={handlePrevDay} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold font-mono px-2 text-slate-800 dark:text-zinc-200">
              {selectedDate}
            </span>
            <button onClick={handleNextDay} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Operational Filter selectors */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filterBox}
            onChange={(e) => setFilterBox(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            <option value="all">Filtro: Todos os Boxes</option>
            {washBoxes.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select
            value={filterStaff}
            onChange={(e) => setFilterStaff(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            <option value="all">Filtro: Todos Profissionais</option>
            {technicians.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <button
            onClick={() => setBlockModalOpen(true)}
            className="px-4 py-2.5 border border-slate-250 dark:border-white/10 hover:border-slate-350 dark:hover:border-white/20 text-slate-600 dark:text-zinc-300 font-bold text-xs rounded-xl flex items-center gap-2"
          >
            <Lock className="w-4 h-4 text-amber-500" /> Bloquear Horário
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Novo Agendamento
          </button>
        </div>
      </div>

      {/* CORE SCHEDULER VIEW WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 text-left">
        
        {/* COLUMNS 1, 2, 3: THE SCHEDULING INTERACTIVE GRID */}
        <div className="lg:col-span-3 bg-white dark:bg-[#09090B] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden flex flex-col">
          
          {/* DAILY COLUMN LANES PER WASH BOX VIEW */}
          {activeView === "daily" && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-150 dark:border-white/10">
                    <th className="px-4 py-3.5 font-bold text-slate-400 w-24">Hora</th>
                    {washBoxes.map(box => (
                      <th key={box} className="px-6 py-3.5 font-extrabold text-slate-900 dark:text-white border-l border-slate-100 dark:border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                          <span>{box}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-semibold">
                  {timeSlots.map(time => (
                    <tr key={time} className="hover:bg-slate-50/20">
                      <td className="px-4 py-6 font-mono font-bold text-slate-400 text-xs flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-300" />
                        <span>{time}</span>
                      </td>

                      {/* Render Cell for each box slot */}
                      {washBoxes.map(box => {
                        // Check if block exists
                        const block = blockedSlots.find(b => b.boxId === box && b.time === time);
                        
                        // Find matching appointment for this box, date, time
                        // We filter mock appointments dynamically
                        const appointment = currentAppointments.find(app => {
                          const appTime = app.createdAt.split("T")[1]?.substring(0, 5);
                          const appBox = app.notes?.includes(box);
                          return appTime === time && appBox;
                        });

                        return (
                          <td key={box} className="px-4 py-2 border-l border-slate-100 dark:border-white/5 align-middle relative min-h-[50px]">
                            {block ? (
                              <div className="p-3 bg-slate-100 dark:bg-white/5 rounded-xl flex items-center justify-between text-[11px] text-slate-450 border border-slate-200 dark:border-white/5">
                                <span className="flex items-center gap-1 font-bold text-slate-500">
                                  <Lock className="w-3.5 h-3.5 text-amber-500" /> Slot Bloqueado
                                </span>
                                <span className="text-[10px] text-slate-400">{block.reason}</span>
                              </div>
                            ) : appointment ? (
                              <div className="p-3 rounded-xl bg-blue-600/[0.04] dark:bg-blue-500/[0.03] border border-blue-500/15 hover:shadow-sm transition-all text-left space-y-1.5 relative group">
                                <div className="flex justify-between items-start gap-1">
                                  <div>
                                    <span className="text-xs font-extrabold text-slate-900 dark:text-white block group-hover:text-blue-500 transition-colors">
                                      {getClientLabel(appointment.clientId)}
                                    </span>
                                    <span className="text-[10px] text-slate-400 block mt-0.5">
                                      {getVehicleLabel(appointment.vehicleId)}
                                    </span>
                                  </div>
                                  
                                  <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-blue-500/15 text-blue-500">
                                    Agendado
                                  </span>
                                </div>

                                <div className="text-[10px] text-slate-500 font-bold flex items-center justify-between">
                                  <span>{appointment.items?.[0]?.name || "Serviço"}</span>
                                  <button
                                    onClick={() => handleTriggerWhatsAppReminder(appointment)}
                                    className="p-1 rounded bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 flex items-center gap-0.5"
                                    title="Notificar Cliente via WhatsApp"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5" /> <span className="text-[8px] font-black">Notificar</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setFormBox(box);
                                  setFormTime(time);
                                  setModalOpen(true);
                                }}
                                className="w-full h-full py-4 text-center text-slate-300 hover:text-blue-500 border border-dashed border-transparent hover:border-blue-500/30 rounded-xl transition-all text-[11px] font-bold"
                              >
                                + Alocar Agendamento
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* WEEKLY GRID MAPPING VIEW */}
          {activeView === "weekly" && (
            <div className="p-6 text-center text-slate-400 space-y-2">
              <CalendarIcon className="w-8 h-8 text-slate-300 dark:text-zinc-700 mx-auto" />
              <p className="text-xs font-semibold">Semana de 29/06/2026 a 05/07/2026</p>
              <div className="overflow-x-auto w-full scrollbar-thin">
                <div className="grid grid-cols-7 gap-2.5 pt-4 text-xs font-bold min-w-[600px] sm:min-w-0">
                  {["Seg 29", "Ter 30", "Qua 01", "Qui 02", "Sex 03", "Sáb 04", "Dom 05"].map(day => (
                    <div key={day} className={`p-4 rounded-xl border text-center ${day.includes("03") ? "bg-blue-600/5 border-blue-500/20 text-blue-500" : "bg-slate-50 dark:bg-white/5 border-slate-150 dark:border-white/5"}`}>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase">{day.split(" ")[0]}</span>
                      <span className="block text-sm font-extrabold mt-1">{day.split(" ")[1]}</span>
                      <span className="block text-[9px] text-slate-400 mt-2 font-mono">
                        {day.includes("03") ? `${currentAppointments.length} Agendados` : "Sem serviços"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MONTHLY CALENDAR GRID SHOWCASE */}
          {activeView === "monthly" && (
            <div className="p-6 text-center text-slate-400 space-y-2">
              <p className="text-xs font-semibold">Julho de 2026</p>
              <div className="overflow-x-auto w-full scrollbar-thin">
                <div className="grid grid-cols-7 gap-1.5 pt-4 text-[11px] font-bold min-w-[600px] sm:min-w-0">
                  {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(day => (
                    <div key={day} className="py-1 text-slate-400 uppercase text-[9px] tracking-wider">{day}</div>
                  ))}
                  {Array.from({ length: 31 }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const isToday = dayNum === 3;
                    return (
                      <div
                        key={idx}
                        className={`h-12 border rounded-xl flex flex-col justify-between p-1.5 text-left ${
                          isToday ? "bg-blue-600/5 border-blue-500/20 text-blue-500" : "bg-slate-50 dark:bg-white/5 border-slate-150 dark:border-white/5"
                        }`}
                      >
                        <span className="font-mono">{dayNum}</span>
                        {isToday && (
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 self-end" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* COLUMN 4: WAITING LIST & BOX METRICS */}
        <div className="space-y-6">
          
          {/* Waiting Queue list */}
          <div className="bg-white dark:bg-[#09090B] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm text-left space-y-3.5">
            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/5 pb-1">
              <Shuffle className="w-4 h-4 text-purple-500" /> Lista de Espera (Encaixe)
            </h4>
            
            {waitingList.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Nenhum cliente na fila de espera hoje.</p>
            ) : (
              <div className="space-y-2.5">
                {waitingList.map(wait => (
                  <div key={wait.id} className="p-3 bg-slate-50 dark:bg-white/5 border border-slate-150 dark:border-white/10 rounded-xl space-y-2 text-xs">
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white block">{wait.clientName}</span>
                      <span className="text-[10px] text-slate-400 block font-medium">{wait.vehicle}</span>
                      <span className="text-[10px] font-bold text-purple-500 block mt-1">{wait.service}</span>
                    </div>
                    <button
                      onClick={() => handleFitWaitingList(wait)}
                      className="w-full py-1.5 bg-purple-600/10 hover:bg-purple-600 text-purple-600 hover:text-white font-bold text-[10px] rounded-lg transition-all"
                    >
                      Alocar Encaixe Inteligente
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Technical Bay Metrics */}
          <div className="bg-white dark:bg-[#09090B] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm text-left space-y-3">
            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/5 pb-1">
              Status Operacional dos Boxes
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center font-semibold">
                <span className="text-slate-500">Box 1 (Estética Geral)</span>
                <span className="text-emerald-500 font-bold">LIVRE</span>
              </div>
              <div className="flex justify-between items-center font-semibold">
                <span className="text-slate-500">Box 2 (Lava Rápido)</span>
                <span className="text-amber-500 font-bold">1 AGENDADO</span>
              </div>
              <div className="flex justify-between items-center font-semibold">
                <span className="text-slate-500">Box 3 (Vitrificação)</span>
                <span className="text-purple-400 font-bold">MANUTENÇÃO</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* MODAL: SCHEDULING FORM */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn text-left">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-white/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <CalendarIcon className="w-5 h-5 text-blue-500" /> Agendar Estética Automotiva
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-4">
              
              {/* Client select */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Selecione o Cliente</label>
                <select
                  required
                  value={formClientId}
                  onChange={(e) => {
                    setFormClientId(e.target.value);
                    setFormVehicleId(""); // reset vehicle
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                >
                  <option value="">Selecione o Cliente CRM...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Vehicle select */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Selecione o Veículo</label>
                <select
                  required
                  disabled={!formClientId}
                  value={formVehicleId}
                  onChange={(e) => setFormVehicleId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none disabled:opacity-50"
                >
                  <option value="">Selecione o Veículo...</option>
                  {activeVehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate})</option>
                  ))}
                </select>
              </div>

              {/* Service select */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Serviço de Estética / Detalhamento</label>
                <select
                  required
                  value={formServiceId}
                  onChange={(e) => setFormServiceId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                >
                  <option value="">Selecione o Serviço...</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - R$ {s.price.toFixed(2)}</option>
                  ))}
                </select>
              </div>

              {/* Allocation: Box and Staff */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Box Destinado</label>
                  <select
                    value={formBox}
                    onChange={(e) => setFormBox(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                  >
                    {washBoxes.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Responsável Alocado</label>
                  <select
                    value={formStaff}
                    onChange={(e) => setFormStaff(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                  >
                    {technicians.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Data Agendada</label>
                  <input
                    type="date"
                    required
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Horário Alocado</label>
                  <select
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                  >
                    {timeSlots.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Observações de Agendamento</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ex: Cliente solicita lavagem detalhada de chassi e proteção de couro"
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                Confirmar Agendamento
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BLOCK SLOT */}
      {blockModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn text-left">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl max-w-sm w-full">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-white/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-5 h-5 text-amber-500" /> Bloquear Horário Técnico
              </h3>
              <button onClick={() => setBlockModalOpen(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBlockSlotSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Selecione o Box</label>
                <select
                  value={blockBox}
                  onChange={(e) => setBlockBox(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                >
                  {washBoxes.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Horário do Bloqueio</label>
                <select
                  value={blockTime}
                  onChange={(e) => setBlockTime(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                >
                  {timeSlots.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Motivo / Razão do Bloqueio</label>
                <input
                  type="text"
                  required
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Ex: Treinamento Técnico de Vitrificação"
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                Aplicar Bloqueio de Grade
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CUSTOM WHATSAPP REMINDER DRAFT */}
      {reminderModalOpen && selectedReminderOS && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn text-left">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl max-w-md w-full">
            <div className="flex justify-between items-center border-b border-slate-150 pb-3 mb-4">
              <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                <MessageSquare className="w-5 h-5 text-emerald-500" /> Template de Lembrete WhatsApp
              </h3>
              <button onClick={() => setReminderModalOpen(false)} className="p-1 rounded-full text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold block">Destinatário:</span>
                <span className="text-xs font-bold text-slate-800">{selectedReminderOS.clientName} ({selectedReminderOS.phone})</span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold block">Mensagem Formatada (Pronta para Envio):</span>
                <textarea
                  value={customReminderText}
                  onChange={(e) => setCustomReminderText(e.target.value)}
                  rows={5}
                  className="w-full p-3 bg-emerald-500/[0.03] border border-emerald-500/20 text-xs font-semibold font-mono rounded-xl text-slate-800 focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReminderModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-250 text-slate-500 text-xs font-bold rounded-xl"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={handleSendReminderConfirm}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" /> Disparar WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
