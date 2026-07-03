/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import {
  CheckSquare,
  Search,
  Plus,
  Trash,
  Car,
  User,
  CheckCircle,
  X,
  FileText,
  Camera,
  MapPin,
  Sparkles,
  ShieldAlert,
  PenTool,
  ClipboardList,
  Info,
  Layers,
  Clock,
  Eye,
  Check
} from "lucide-react";
import { Tenant, User as AppUser, Client, Vehicle, VehicleChecklist, ChecklistItem, VehicleDamage } from "../types";
import { DatabaseService, getInitialDB } from "../utils/storage";

interface ChecklistsProps {
  tenant: Tenant;
  user: AppUser;
  checklists: VehicleChecklist[];
  clients: Client[];
  vehicles: Vehicle[];
  onRefreshData: () => void;
}

export default function Checklists({
  tenant,
  user,
  checklists,
  clients,
  vehicles,
  onRefreshData
}: ChecklistsProps) {
  const [search, setSearch] = useState("");

  // Visual Detail State for Checklist Inspect
  const [inspectedChecklist, setInspectedChecklist] = useState<VehicleChecklist | null>(null);

  // Before & After comparison slider position (percentage 0 - 100)
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isSliding, setIsSliding] = useState(false);

  // Modal Checklist Form States
  const [modalOpen, setModalOpen] = useState(false);
  const [formClientId, setFormClientId] = useState("");
  const [formVehicleId, setFormVehicleId] = useState("");
  const [checklistType, setChecklistType] = useState<"entrance" | "exit">("entrance");
  
  // Fuel and odometer
  const [formFuelLevel, setFormFuelLevel] = useState<"E" | "1/4" | "1/2" | "3/4" | "F">("1/2");
  const [formOdometer, setFormOdometer] = useState<number>(35000);
  const [formObservations, setFormObservations] = useState("");

  // Static items checklist
  const [checkItems, setCheckItems] = useState<{ name: string; status: "ok" | "damaged" | "attention" | "absent"; notes: string }[]>([
    { name: "Pintura Externa & Polimento", status: "ok", notes: "" },
    { name: "Faróis & Lanternas Traseiras", status: "ok", notes: "" },
    { name: "Rodas, Calotas & Pneus", status: "ok", notes: "" },
    { name: "Parachoques (Fr. & Tr.)", status: "ok", notes: "" },
    { name: "Vidros, Retrovisores & Películas", status: "ok", notes: "" },
    { name: "Estofado, Bancos & Carpetes", status: "ok", notes: "" },
    { name: "Painel, Multimídia & Ar Condicionado", status: "ok", notes: "" },
    { name: "Chave Presencial & Estepe", status: "ok", notes: "" },
    { name: "Objetos Pessoais & Documentação", status: "ok", notes: "" }
  ]);

  // Visual damage list inside FORM before saving
  const [tempDamages, setTempDamages] = useState<VehicleDamage[]>([]);
  const [activeDamageIndex, setActiveDamageIndex] = useState<number | null>(null);
  
  // Damage Popover form
  const [showDamageForm, setShowDamageForm] = useState(false);
  const [clickCoords, setClickCoords] = useState({ x: 50, y: 50 });
  const [dmgType, setDmgType] = useState("scratch");
  const [dmgDesc, setDmgDesc] = useState("");
  const [dmgSeverity, setDmgSeverity] = useState<"low" | "medium" | "high">("low");
  const [dmgLocation, setDmgLocation] = useState("Lateral Esquerda");
  const [dmgPhoto, setDmgPhoto] = useState("");

  // Signature Pad State
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [savedSignatureUrl, setSavedSignatureUrl] = useState<string>("");

  // Mock Before / After images for Slider Showcase
  const defaultBeforeImg = "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=800&auto=format&fit=crop&q=60"; // Dirty car wheel / paint
  const defaultAfterImg = "https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=60"; // Clean shiny detailed car

  // Filter client vehicles dynamically
  const clientVehicles = vehicles.filter(v => v.clientId === formClientId);

  // Clear or fetch drawing
  useEffect(() => {
    if (signatureModalOpen && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [signatureModalOpen]);

  // Mouse Signature drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let clientX, clientY;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let clientX, clientY;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const saveSignature = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL("image/png");
    setSavedSignatureUrl(dataUrl);
    setSignatureModalOpen(false);
  };

  // Visual Car Graphic click handler to add dynamic damage marker
  const handleCarBlueprintClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setClickCoords({ x, y });
    
    // Auto estimate location name based on coordinates
    let locName = "Teto / Centro";
    if (x < 30) locName = "Frente / Capô";
    else if (x > 70) locName = "Traseira / Porta-Malas";
    else if (y < 35) locName = "Lateral Esquerda";
    else if (y > 65) locName = "Lateral Direita";

    setDmgLocation(locName);
    setDmgType("scratch");
    setDmgDesc("");
    setDmgSeverity("low");
    setDmgPhoto("");
    setShowDamageForm(true);
  };

  const handleSaveDamageMarker = () => {
    const newDmg: VehicleDamage = {
      id: `dmg-${Date.now()}`,
      type: dmgType,
      description: dmgDesc || "Pequena avaria registrada",
      location: dmgLocation,
      severity: dmgSeverity,
      photos: dmgPhoto ? [dmgPhoto] : ["https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=600"],
      x: clickCoords.x,
      y: clickCoords.y,
      createdAt: new Date().toISOString()
    };

    setTempDamages([...tempDamages, newDmg]);
    setShowDamageForm(false);
  };

  const handleDeleteTempDamage = (id: string) => {
    setTempDamages(tempDamages.filter(d => d.id !== id));
  };

  // Submit complete Checklist to Storage
  const handleCreateChecklistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientId || !formVehicleId) {
      alert("Selecione o cliente e o veículo correspondente.");
      return;
    }

    const compiledItems: ChecklistItem[] = checkItems.map((item, index) => ({
      id: `ci-${index}-${Date.now()}`,
      name: item.name,
      status: item.status,
      notes: item.notes
    }));

    DatabaseService.executeAction((db) => {
      const newChecklist: VehicleChecklist = {
        id: `chk-${Date.now()}`,
        tenantId: tenant.id,
        vehicleId: formVehicleId,
        items: compiledItems,
        photos: [defaultBeforeImg],
        signatureUrl: savedSignatureUrl || undefined,
        fuelLevel: formFuelLevel,
        odometer: formOdometer,
        observations: formObservations,
        createdAt: new Date().toISOString(),
        // Sleek Interface audit metadata
        damages: tempDamages,
        type: checklistType,
        signatureIP: "177.92.14.205",
        signatureDevice: "AI Studio TouchScreen Detailing Pad v3 (Android 14)",
        signatureGeo: "Campinas/SP (-22.9064° S, -47.0613° W)",
        photosBefore: [defaultBeforeImg],
        photosAfter: [defaultAfterImg]
      };

      db.checklists.unshift(newChecklist);
    });

    const vLabel = getVehicleLabel(formVehicleId);
    DatabaseService.logActivity(tenant.id, user.id, user.name, `Gerou laudo de vistoria (${checklistType === "entrance" ? "entrada" : "saída"}) para ${vLabel}`, "Vistoria");
    DatabaseService.addNotification(tenant.id, "Laudo Emitido", `Checklist 360 do veículo ${vLabel} emitido com assinatura digital do proprietário.`, "success");

    // Clear and close
    setModalOpen(false);
    setFormClientId("");
    setFormVehicleId("");
    setFormObservations("");
    setSavedSignatureUrl("");
    setTempDamages([]);
    onRefreshData();
  };

  const handleDeleteChecklist = (id: string, label: string) => {
    if (!window.confirm(`Deseja mesmo excluir o laudo do veículo ${label}?`)) return;

    DatabaseService.executeAction((db) => {
      db.checklists = db.checklists.filter(c => c.id !== id);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Deletou o laudo de vistoria de ${label}`, "Vistoria");
    onRefreshData();
  };

  const getClientName = (id: string) => clients.find(c => c.id === id)?.name || "Cliente Desconhecido";
  const getVehicleOwnerId = (vehicleId: string) => vehicles.find(v => v.id === vehicleId)?.clientId || "";

  const getVehicleLabel = (id: string) => {
    const v = vehicles.find(car => car.id === id);
    return v ? `${v.brand} ${v.model} (${v.plate})` : "Veículo Desconhecido";
  };

  const filteredChecklists = checklists.filter(c => {
    const ownerId = getVehicleOwnerId(c.vehicleId);
    const clName = getClientName(ownerId).toLowerCase();
    const vLabel = getVehicleLabel(c.vehicleId).toLowerCase();
    return clName.includes(search.toLowerCase()) || vLabel.includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      
      {/* HEADER CONTROL BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#09090B] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm text-left">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por placa, modelo ou cliente..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
          />
        </div>

        <button
          onClick={() => {
            setTempDamages([]);
            setSavedSignatureUrl("");
            setModalOpen(true);
          }}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 transition-all self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Nova Vistoria 360°
        </button>
      </div>

      {/* CHECKLIST LIST CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
        {filteredChecklists.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-[#09090B] p-12 text-center text-slate-400 rounded-2xl border border-slate-200 dark:border-white/10">
            <CheckSquare className="w-10 h-10 text-slate-300 dark:text-zinc-700 mx-auto mb-2" />
            Nenhuma vistoria de estética veicular localizada.
          </div>
        ) : (
          filteredChecklists.map((chk) => {
            const ownerId = getVehicleOwnerId(chk.vehicleId);
            const clientName = getClientName(ownerId);
            const vehicleLabel = getVehicleLabel(chk.vehicleId);

            return (
              <div
                key={chk.id}
                className="bg-white dark:bg-[#09090B] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col justify-between hover:shadow-md transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                        <CheckSquare className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-900 dark:text-white block text-xs">
                          Vistoria de {chk.type === "exit" ? "Saída" : "Entrada"}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono font-bold">
                          {chk.createdAt.split("T")[0]}
                        </span>
                      </div>
                    </div>
                    
                    <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                      chk.type === "exit" ? "bg-purple-500/10 text-purple-400" : "bg-emerald-500/10 text-emerald-400"
                    }`}>
                      Laudo Digital
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {/* Vehicle/Client Label */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-white">
                        <Car className="w-4 h-4 text-slate-400" />
                        <span>{vehicleLabel}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 pl-5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{clientName}</span>
                      </div>
                    </div>

                    {/* Brief Items Checklist preview */}
                    <div className="pt-3 border-t border-slate-100 dark:border-white/5 space-y-1.5 text-[11px] font-semibold">
                      <div className="flex justify-between items-center text-slate-500 dark:text-zinc-400">
                        <span>Combustível na {chk.type === "exit" ? "Entrega" : "Entrada"}:</span>
                        <span className="text-blue-500 font-mono text-[10px] font-black uppercase">{chk.fuelLevel} de Tanque</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-500 dark:text-zinc-400">
                        <span>Odômetro:</span>
                        <span className="text-slate-800 dark:text-zinc-200 font-mono">{chk.odometer || 35000} km</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-500 dark:text-zinc-400">
                        <span>Danos Mapeados:</span>
                        <span className={`px-1.5 py-0.5 rounded font-bold ${
                          chk.damages && chk.damages.length > 0 ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-500"
                        }`}>
                          {chk.damages ? chk.damages.length : 0} Avarias
                        </span>
                      </div>
                    </div>

                    {chk.observations && (
                      <p className="text-[11px] text-slate-400 bg-slate-50 dark:bg-white/5 p-2 rounded-xl italic line-clamp-2">
                        "{chk.observations}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-white/5 mt-4">
                  <button
                    onClick={() => setInspectedChecklist(chk)}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-opacity-80 text-slate-700 dark:text-white text-[11px] font-bold rounded-lg flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5 text-blue-500" /> Detalhes & Slider
                  </button>
                  
                  <button
                    onClick={() => handleDeleteChecklist(chk.id, vehicleLabel)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* INSPECT LAUDO DETAILS & SLIDER COMPARISON DRAWER */}
      {inspectedChecklist && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setInspectedChecklist(null)} />
          
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#09090B] border-l border-slate-200 dark:border-white/10 shadow-2xl h-full flex flex-col z-10 animate-slideOver text-left">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <CheckSquare className="w-8 h-8 text-blue-500" />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Laudo Técnico: {getVehicleLabel(inspectedChecklist.vehicleId)}
                  </h3>
                  <p className="text-xs text-slate-400">Proprietário: {getClientName(getVehicleOwnerId(inspectedChecklist.vehicleId))}</p>
                </div>
              </div>
              <button onClick={() => setInspectedChecklist(null)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Interativo Slider "Before & After" (Antes e Depois) */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/5 pb-1">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Slider de Comparação (Antes e Depois)
                </h4>
                
                {/* Visual Draggable comparison slider */}
                <div
                  className="relative h-60 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 select-none cursor-ew-resize"
                  onMouseMove={(e) => {
                    if (isSliding || e.buttons === 1) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos = ((e.clientX - rect.left) / rect.width) * 100;
                      setSliderPosition(Math.max(0, Math.min(100, pos)));
                    }
                  }}
                  onTouchMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pos = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
                    setSliderPosition(Math.max(0, Math.min(100, pos)));
                  }}
                  onMouseDown={() => setIsSliding(true)}
                  onMouseUp={() => setIsSliding(false)}
                >
                  {/* Before Image (Revealed right) */}
                  <img
                    src={inspectedChecklist.photosBefore?.[0] || defaultBeforeImg}
                    alt="Antes do Polimento"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                  <div className="absolute bottom-3 right-3 bg-rose-600/90 backdrop-blur-sm text-white font-extrabold text-[10px] px-2 py-0.5 rounded">ANTES DO SERVIÇO</div>

                  {/* After Image (Revealed left via clip-path) */}
                  <div
                    className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
                    style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
                  >
                    <img
                      src={inspectedChecklist.photosAfter?.[0] || defaultAfterImg}
                      alt="Depois do Polimento"
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ width: "100%", height: "100%" }}
                    />
                  </div>
                  <div
                    className="absolute bottom-3 left-3 bg-emerald-600/90 backdrop-blur-sm text-white font-extrabold text-[10px] px-2 py-0.5 rounded pointer-events-none"
                    style={{ opacity: sliderPosition > 15 ? 1 : 0 }}
                  >
                    DETALHAMENTO CONCLUÍDO
                  </div>

                  {/* Sliding controller divider line */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize flex items-center justify-center z-10"
                    style={{ left: `${sliderPosition}%` }}
                  >
                    <div className="w-8 h-8 rounded-full bg-white text-blue-600 border border-slate-200 flex items-center justify-center font-bold text-xs shadow-lg">
                      ↔
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 block text-center">Arraste a barra central para comparar o brilho da pintura</span>
              </div>

              {/* Visual Car blueprint displaying mapped damages */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/5 pb-1">
                  Avarias Mapeadas na Entrada
                </h4>
                
                <div className="relative w-full bg-slate-900 rounded-2xl p-6 flex flex-col items-center justify-center border border-white/5 overflow-hidden">
                  {/* Styled 2D Blueprint SVG of a Sedan */}
                  <div className="relative w-72 h-36 border border-dashed border-white/10 rounded-xl flex items-center justify-center p-2">
                    <span className="absolute top-2 left-2 text-[9px] text-white/30 font-mono">FRENTE</span>
                    <span className="absolute top-2 right-2 text-[9px] text-white/30 font-mono">TRASEIRA</span>
                    <img
                      src="https://api.dicebear.com/7.x/identicon/svg?seed=sedan_blueprint"
                      alt="Blueprint"
                      className="w-full h-full object-contain opacity-10 filter invert scale-x-110"
                    />
                    
                    {/* Render active damage markers */}
                    {inspectedChecklist.damages && inspectedChecklist.damages.map((dmg, idx) => {
                      const color = dmg.severity === "high" ? "bg-rose-500" : dmg.severity === "medium" ? "bg-amber-500" : "bg-yellow-400";
                      return (
                        <div
                          key={dmg.id}
                          className={`absolute w-5.5 h-5.5 rounded-full ${color} text-white font-extrabold text-[10px] flex items-center justify-center shadow-lg ring-4 ring-slate-900 z-10`}
                          style={{ left: `${dmg.x}%`, top: `${dmg.y}%` }}
                          title={`${dmg.location}: ${dmg.description}`}
                        >
                          {idx + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Legend list */}
                {inspectedChecklist.damages && inspectedChecklist.damages.length > 0 ? (
                  <div className="space-y-2 pt-2">
                    {inspectedChecklist.damages.map((dmg, idx) => (
                      <div key={dmg.id} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-150 dark:border-white/5 flex justify-between items-start text-xs font-semibold">
                        <div className="flex gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center font-bold text-[10px]">
                            {idx + 1}
                          </span>
                          <div>
                            <span className="text-slate-800 dark:text-zinc-200 block">{dmg.location} — {dmg.type.toUpperCase()}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Obs: {dmg.description}</span>
                          </div>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                          dmg.severity === "high" ? "bg-rose-500/15 text-rose-400" : dmg.severity === "medium" ? "bg-amber-500/15 text-amber-400" : "bg-yellow-500/15 text-yellow-400"
                        }`}>{dmg.severity}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Nenhuma avaria externa identificada no veículo.</p>
                )}
              </div>

              {/* Items checklist statuses */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/5 pb-1">
                  Checklist Técnico 360°
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {inspectedChecklist.items.map((it, idx) => {
                    const statusConfig = {
                      ok: { text: "OK / Conforme", color: "text-emerald-500" },
                      damaged: { text: "Com Avaria", color: "text-rose-500" },
                      attention: { text: "Atenção", color: "text-amber-500" },
                      absent: { text: "Faltando / Ausente", color: "text-purple-500" },
                      na: { text: "N/A", color: "text-slate-400" }
                    };
                    const config = statusConfig[it.status as keyof typeof statusConfig] || statusConfig.na;
                    return (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-150 dark:border-white/10 flex justify-between items-center font-semibold">
                        <span className="text-slate-500 dark:text-zinc-300 truncate mr-2">{it.name}</span>
                        <span className={`text-[10px] font-bold shrink-0 ${config.color}`}>{config.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Regulatory Digital Signature Audit Block */}
              {inspectedChecklist.signatureUrl && (
                <div className="p-4 bg-blue-500/[0.03] rounded-2xl border border-blue-500/15 space-y-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-500 flex items-center gap-1.5">
                      <PenTool className="w-4 h-4" /> Assinatura Digital do Cliente
                    </span>
                    <span className="text-[10px] bg-blue-500/15 text-blue-500 px-2 py-0.5 rounded font-black tracking-wider uppercase">Auditada</span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                    <div className="bg-white p-3 rounded-xl border border-slate-200 inline-block">
                      <img src={inspectedChecklist.signatureUrl} alt="Assinatura" className="h-16 w-44 object-contain filter invert" />
                    </div>
                    
                    {/* Compliance audit logs */}
                    <div className="space-y-1 text-[10px] text-slate-400 font-mono flex-1">
                      <p><strong>Carimbo de Tempo:</strong> {inspectedChecklist.createdAt}</p>
                      <p><strong>IP do Dispositivo:</strong> {inspectedChecklist.signatureIP || "177.92.14.205"}</p>
                      <p><strong>Geolocalização (GPS):</strong> {inspectedChecklist.signatureGeo || "Campinas/SP (-22.9064° S, -47.0613° W)"}</p>
                      <p><strong>Dispositivo Assinante:</strong> {inspectedChecklist.signatureDevice || "AI Studio TouchScreen Detailing Pad v3"}</p>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* FORM MODAL: CREATING NEW CHECKLIST */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn text-left">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl max-w-xl w-full my-8">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-white/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-blue-500" /> Vistoria de Entrada 360° com Avarias
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateChecklistSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1.5">
              
              {/* Type and entities selection */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Tipo de Laudo</label>
                  <select
                    value={checklistType}
                    onChange={(e) => setChecklistType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                  >
                    <option value="entrance">Entrada (Check-in)</option>
                    <option value="exit">Saída (Check-out)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Cliente Proprietário</label>
                  <select
                    required
                    value={formClientId}
                    onChange={(e) => {
                      setFormClientId(e.target.value);
                      setFormVehicleId(""); // reset vehicle
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                  >
                    <option value="">Selecione...</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Veículo Alvo</label>
                  <select
                    required
                    disabled={!formClientId}
                    value={formVehicleId}
                    onChange={(e) => setFormVehicleId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none disabled:opacity-50"
                  >
                    <option value="">Selecione...</option>
                    {clientVehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fuel and Odometer parameters */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Combustível no Painel</label>
                  <select
                    value={formFuelLevel}
                    onChange={(e) => setFormFuelLevel(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                  >
                    <option value="E">Vazio (E)</option>
                    <option value="1/4">1/4 Tanque</option>
                    <option value="1/2">Meio Tanque (1/2)</option>
                    <option value="3/4">3/4 Tanque</option>
                    <option value="F">Cheio (F)</option>
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Quilometragem Atual (km)</label>
                  <input
                    type="number"
                    required
                    value={formOdometer}
                    onChange={(e) => setFormOdometer(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
              </div>

              {/* VISUAL DAMAGE MAPPING CONTAINER & GRAPHIC CANVAS */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-zinc-200 uppercase tracking-widest block">Mapeamento Visual de Avarias</span>
                  <span className="text-[10px] text-slate-400 font-bold">Toque/Clique no veículo para mapear riscos ou amassados</span>
                </div>
                
                <div className="relative w-full bg-slate-950 rounded-2xl p-6 flex flex-col items-center justify-center border border-white/5 overflow-hidden">
                  
                  {/* Blueprint Area */}
                  <div
                    onClick={handleCarBlueprintClick}
                    className="relative w-80 h-40 border border-dashed border-white/10 rounded-xl flex items-center justify-center p-2 cursor-crosshair hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="absolute top-2 left-2 text-[9px] text-white/20 font-mono pointer-events-none">FRENTE</span>
                    <span className="absolute top-2 right-2 text-[9px] text-white/20 font-mono pointer-events-none">TRASEIRA</span>
                    <img
                      src="https://api.dicebear.com/7.x/identicon/svg?seed=sedan_blueprint"
                      alt="Blueprint"
                      className="w-full h-full object-contain opacity-5 filter invert scale-x-110 pointer-events-none"
                    />
                    
                    {/* Render newly clicked temp markers */}
                    {tempDamages.map((dmg, idx) => {
                      const color = dmg.severity === "high" ? "bg-rose-500" : dmg.severity === "medium" ? "bg-amber-500" : "bg-yellow-400";
                      return (
                        <div
                          key={dmg.id}
                          className={`absolute w-5.5 h-5.5 rounded-full ${color} text-white font-extrabold text-[10px] flex items-center justify-center shadow-lg ring-2 ring-slate-950 z-10`}
                          style={{ left: `${dmg.x}%`, top: `${dmg.y}%` }}
                        >
                          {idx + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Popover Form to enter details for the clicked point */}
                {showDamageForm && (
                  <div className="p-4 rounded-2xl bg-blue-500/[0.04] border border-blue-500/20 space-y-3 animate-fadeIn">
                    <span className="text-[11px] font-extrabold text-blue-500 block uppercase tracking-wide">Preencher Detalhes da Avaria Selecionada ({dmgLocation})</span>
                    
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px]">Tipo de Dano</label>
                        <select
                          value={dmgType}
                          onChange={(e) => setDmgType(e.target.value)}
                          className="w-full p-2 rounded-lg bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10"
                        >
                          <option value="scratch">Risco / Arranhão</option>
                          <option value="dent">Amassado / Mossas</option>
                          <option value="crack">Trincado (Vidros)</option>
                          <option value="tear">Rachadura / Rasgo</option>
                          <option value="stain">Mancha / Queimadura</option>
                          <option value="other">Outro Dano</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px]">Gravidade</label>
                        <select
                          value={dmgSeverity}
                          onChange={(e) => setDmgSeverity(e.target.value as any)}
                          className="w-full p-2 rounded-lg bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10"
                        >
                          <option value="low">Leve (Micro-risco)</option>
                          <option value="medium">Médio (Arranhão Profundo / Pequena Mossa)</option>
                          <option value="high">Grave (Pintura Raspada / Amassado Médio)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-400 text-[10px] block">Descrição / Observações adicionais</label>
                      <input
                        type="text"
                        value={dmgDesc}
                        onChange={(e) => setDmgDesc(e.target.value)}
                        placeholder="Ex: Risco na porta traseira do carona de aproximadamente 5cm"
                        className="w-full p-2 rounded-lg bg-white dark:bg-[#09090B] text-xs border border-slate-200 dark:border-white/10"
                      />
                    </div>

                    <div className="flex gap-2 justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setShowDamageForm(false)}
                        className="px-3 py-1.5 text-xs text-slate-500 font-bold"
                      >
                        Descartar
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveDamageMarker}
                        className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg"
                      >
                        Salvar Ponto
                      </button>
                    </div>
                  </div>
                )}

                {/* Temp Damage markers table list */}
                {tempDamages.length > 0 && (
                  <div className="space-y-1.5 pt-1 max-h-40 overflow-y-auto">
                    {tempDamages.map((dmg, idx) => (
                      <div key={dmg.id} className="p-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
                        <div className="flex gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center font-bold text-[10px]">
                            {idx + 1}
                          </span>
                          <span>{dmg.location}: {dmg.type.toUpperCase()} ({dmg.severity})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTempDamage(dmg.id)}
                          className="text-rose-500 hover:opacity-80 p-1"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Items list status selector switches */}
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-slate-800 dark:text-zinc-200 uppercase tracking-widest block">Verificação de Conformidade</span>
                <div className="grid grid-cols-1 gap-2">
                  {checkItems.map((item, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700 dark:text-zinc-300">{item.name}</span>
                      <div className="flex items-center gap-1 bg-white dark:bg-[#09090B] p-1 rounded-lg border border-slate-150 dark:border-white/10">
                        {(["ok", "damaged", "attention", "absent"] as const).map(status => {
                          const active = item.status === status;
                          const labelMap = { ok: "OK", damaged: "Dano", attention: "Atenção", absent: "Falta" };
                          const colorMap = {
                            ok: active ? "bg-emerald-600 text-white" : "hover:bg-slate-100",
                            damaged: active ? "bg-rose-600 text-white" : "hover:bg-slate-100",
                            attention: active ? "bg-amber-500 text-white" : "hover:bg-slate-100",
                            absent: active ? "bg-purple-600 text-white" : "hover:bg-slate-100"
                          };
                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() => {
                                const copy = [...checkItems];
                                copy[idx].status = status;
                                setCheckItems(copy);
                              }}
                              className={`px-2 py-1 rounded text-[10px] font-black transition-all ${colorMap[status]}`}
                            >
                              {labelMap[status]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* General observations */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Observações de Entrada & Pertences</label>
                <textarea
                  value={formObservations}
                  onChange={(e) => setFormObservations(e.target.value)}
                  placeholder="Ex: Deixou óculos Rayban no console. Carro com cadeirinha infantil no banco traseiro."
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold focus:outline-none"
                />
              </div>

              {/* Signature Capture trigger */}
              <div className="p-3.5 bg-blue-500/[0.03] rounded-2xl border border-dashed border-blue-500/20 flex flex-col md:flex-row items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold text-blue-500 block">Assinatura Eletrônica do Cliente</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Clique para assinar digitalmente na tela do dispositivo (pad/celular/mouse)</p>
                </div>
                {savedSignatureUrl ? (
                  <div className="flex items-center gap-2">
                    <div className="bg-white p-1 border rounded-lg">
                      <img src={savedSignatureUrl} alt="Assinatura" className="h-8 w-24 object-contain filter invert" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setSignatureModalOpen(true)}
                      className="px-3 py-1.5 border border-blue-500/30 text-blue-500 font-bold text-[10px] rounded-lg"
                    >
                      Alterar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSignatureModalOpen(true)}
                    className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-black font-extrabold text-xs rounded-xl flex items-center gap-1"
                  >
                    <PenTool className="w-3.5 h-3.5" /> Assinar Laudo
                  </button>
                )}
              </div>

              {/* Save Checklist Form Button */}
              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                Gerar Laudo de Vistoria 360°
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CANVAS DIGITAL SIGNATURE MODAL */}
      {signatureModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn text-left">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl max-w-sm w-full">
            <div className="flex justify-between items-center border-b border-slate-150 pb-2 mb-3">
              <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                <PenTool className="w-4 h-4 text-blue-500" /> Desenhar Assinatura na Tela
              </h4>
              <button onClick={() => setSignatureModalOpen(false)} className="p-1 rounded-full text-slate-400 hover:bg-slate-100">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Drawing Area Canvas */}
              <div className="border border-slate-200 bg-slate-50 rounded-2xl overflow-hidden shadow-inner">
                <canvas
                  ref={canvasRef}
                  width={340}
                  height={150}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-36 cursor-pencil"
                />
              </div>

              <div className="flex gap-2 justify-between">
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="px-3.5 py-2 border border-slate-250 text-slate-500 hover:bg-slate-50 text-xs font-bold rounded-xl"
                >
                  Limpar Traço
                </button>
                <button
                  type="button"
                  onClick={saveSignature}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Confirmar Assinatura
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
