/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Car,
  Search,
  Plus,
  Edit,
  Trash,
  User,
  Tags,
  FileText,
  X,
  Gauge,
  Calendar,
  Fuel,
  Info,
  Camera,
  Cpu,
  History,
  ShieldCheck,
  Zap,
  CheckCircle,
  Eye,
  Settings,
  ChevronRight,
  TrendingUp
} from "lucide-react";
import { Tenant, User as AppUser, Client, Vehicle, ServiceOrder } from "../types";
import { DatabaseService, getInitialDB } from "../utils/storage";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface VehiclesProps {
  tenant: Tenant;
  user: AppUser;
  vehicles: Vehicle[];
  clients: Client[];
  onRefreshData: () => void;
  focusedEntityId?: string;
}

// Preset Plate Database for FIPE API lookup simulation
const PLATE_DATABASE: Record<string, any> = {
  "BRA2E19": { brand: "Toyota", model: "Corolla", version: "Altis Premium Hybrid 1.8", year: 2022, modelYear: 2023, color: "Prata Metálico", fuelType: "Flex / Híbrido", chassis: "9BR53218765A20", renavam: "01298455610", engineType: "1.8 Dual VVT-i", gearbox: "CVT Direct Shift", vehicleType: "car" },
  "ELT8D20": { brand: "BMW", model: "320i", version: "M Sport 2.0 Turbo ActiveFlex", year: 2023, modelYear: 2023, color: "Preto Safira", fuelType: "Flex / Turboflex", chassis: "WBA5FF982736C50", renavam: "01348122900", engineType: "2.0 TwinPower Turbo", gearbox: "Automático 8m Steptronic", vehicleType: "car" },
  "JEP5C33": { brand: "Jeep", model: "Compass", version: "Longitude T270 Turbo", year: 2021, modelYear: 2022, color: "Branco Polar", fuelType: "Flex", chassis: "9BD74219385C70", renavam: "01183214560", engineType: "1.3 GSE T270", gearbox: "Automático 6m", vehicleType: "suv" },
  "HND9F99": { brand: "Honda", model: "Civic", version: "Touring 1.5 Turbo 16V", year: 2020, modelYear: 2020, color: "Cinza Barium", fuelType: "Gasolina", chassis: "9BH82143098F20", renavam: "01092837450", engineType: "1.5 VTEC Turbo", gearbox: "CVT de 7 marchas", vehicleType: "car" },
  "ONX4B12": { brand: "Chevrolet", model: "Onix", version: "LTZ 1.0 Ecotec Turbo", year: 2019, modelYear: 2020, color: "Vermelho Carmim", fuelType: "Flex", chassis: "9BG12443098B12", renavam: "01048593710", engineType: "1.0 3 Cilindros Turbo", gearbox: "Manual 6m", vehicleType: "car" },
  "VWX8G78": { brand: "Volkswagen", model: "T-Cross", version: "Highline 250 TSI", year: 2022, modelYear: 2022, color: "Azul Norway", fuelType: "Flex", chassis: "9BW95813098X20", renavam: "01129584730", engineType: "1.4 TSI 250", gearbox: "Automático Tiptronic 6m", vehicleType: "suv" }
};

export default function Vehicles({
  tenant,
  user,
  vehicles,
  clients,
  onRefreshData,
  focusedEntityId
}: VehiclesProps) {
  const [search, setSearch] = useState("");

  // Drawer Profile/History
  const [selectedHistoryVehicle, setSelectedHistoryVehicle] = useState<Vehicle | null>(null);

  // Form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editVehicleId, setEditVehicleId] = useState<string | null>(null);

  // Fields
  const [formClientId, setFormClientId] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formModel, setFormModel] = useState("");
  const [formVersion, setFormVersion] = useState("");
  const [formYear, setFormYear] = useState<number>(2022);
  const [formModelYear, setFormModelYear] = useState<number>(2022);
  const [formColor, setFormColor] = useState("");
  const [formFuelType, setFormFuelType] = useState("Flex");
  const [formPlate, setFormPlate] = useState("");
  const [formChassis, setFormChassis] = useState("");
  const [formRenavam, setFormRenavam] = useState("");
  const [formMileage, setFormMileage] = useState<number>(35000);
  const [formVehicleType, setFormVehicleType] = useState<"car" | "suv" | "motorcycle" | "truck" | "other">("car");
  const [formEngineType, setFormEngineType] = useState("");
  const [formGearbox, setFormGearbox] = useState("");
  const [formMainPhoto, setFormMainPhoto] = useState("");
  const [formNotes, setFormNotes] = useState("");

  // Lookup Loading State
  const [lookupLoading, setLookupLoading] = useState(false);

  // OCR simulation states
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrStatus, setOcrStatus] = useState("");

  // Get active client vehicles list
  const getClientLabel = (id: string) => {
    const c = clients.find(cl => cl.id === id);
    return c ? c.name : "Cliente Desconhecido";
  };

  const handleOpenCreate = () => {
    setEditVehicleId(null);
    setFormClientId("");
    setFormBrand("");
    setFormModel("");
    setFormVersion("");
    setFormYear(2022);
    setFormModelYear(2022);
    setFormColor("");
    setFormFuelType("Flex");
    setFormPlate("");
    setFormChassis("");
    setFormRenavam("");
    setFormMileage(45000);
    setFormVehicleType("car");
    setFormEngineType("");
    setFormGearbox("");
    setFormMainPhoto("");
    setFormNotes("");
    setModalOpen(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setEditVehicleId(v.id);
    setFormClientId(v.clientId);
    setFormBrand(v.brand);
    setFormModel(v.model);
    setFormVersion(v.version || "");
    setFormYear(v.year || 2022);
    setFormModelYear(v.modelYear || v.year || 2022);
    setFormColor(v.color);
    setFormFuelType(v.fuelType || "Flex");
    setFormPlate(v.plate);
    setFormChassis(v.chassis || "");
    setFormRenavam(v.renavam || "");
    setFormMileage(v.mileage || 45000);
    setFormVehicleType(v.vehicleType || "car");
    setFormEngineType(v.engineType || "");
    setFormGearbox(v.gearbox || "");
    setFormMainPhoto(v.mainPhoto || "");
    setFormNotes(v.notes || "");
    setModalOpen(true);
  };

  // Automated Plate lookup simulation (FIPE / Detran integration mock)
  const handlePlateLookup = () => {
    const cleanPlate = formPlate.toUpperCase().trim().replace(/[^A-Z0-9]/g, "");
    if (cleanPlate.length < 7) {
      alert("Por favor, digite uma placa completa de 7 dígitos.");
      return;
    }

    setLookupLoading(true);
    setTimeout(() => {
      const match = PLATE_DATABASE[cleanPlate];
      if (match) {
        setFormBrand(match.brand);
        setFormModel(match.model);
        setFormVersion(match.version);
        setFormYear(match.year);
        setFormModelYear(match.modelYear);
        setFormColor(match.color);
        setFormFuelType(match.fuelType);
        setFormChassis(match.chassis);
        setFormRenavam(match.renavam);
        setFormEngineType(match.engineType);
        setFormGearbox(match.gearbox);
        setFormVehicleType(match.vehicleType);
        // Custom elegant auto image or icon
        setFormMainPhoto(`https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=600&auto=format&fit=crop&q=60`);
        alert("Veículo localizado na base de dados DETRAN/FIPE com sucesso!");
      } else {
        // Generate a fun random cool vehicle
        const cars = [
          { brand: "Porsche", model: "911 Carrera", version: "S Coupe 3.0 BiTurbo", color: "Cinza Giz", fuelType: "Gasolina Premium", engineType: "3.0 Boxer BiTurbo", gearbox: "PDK de 8 marchas", vehicleType: "car" },
          { brand: "Audi", model: "A4", version: "Prestige 2.0 TFSI", color: "Azul Navarra", fuelType: "Gasolina", engineType: "2.0 TFSI Ultra", gearbox: "S-tronic 7m", vehicleType: "car" },
          { brand: "Volkswagen", model: "Golf GTI", version: "GTI 2.0 TSI 230cv", color: "Vermelho Tornado", fuelType: "Gasolina", engineType: "2.0 TSI", gearbox: "DSG de 6 marchas", vehicleType: "car" },
          { brand: "Porsche", model: "Taycan 4S", version: "4S Electric E-Performance", color: "Azul Gentian", fuelType: "Elétrico", engineType: "Motor Elétrico Dual", gearbox: "Automático de 2 marchas", vehicleType: "car" }
        ];
        const randomCar = cars[Math.floor(Math.random() * cars.length)];
        setFormBrand(randomCar.brand);
        setFormModel(randomCar.model);
        setFormVersion(randomCar.version);
        setFormYear(2021);
        setFormModelYear(2022);
        setFormColor(randomCar.color);
        setFormFuelType(randomCar.fuelType);
        setFormChassis("9BD" + Math.random().toString(36).substring(2, 10).toUpperCase() + "7410");
        setFormRenavam(Math.floor(Math.random() * 90000000000 + 10000000000).toString());
        setFormEngineType(randomCar.engineType);
        setFormGearbox(randomCar.gearbox);
        setFormVehicleType(randomCar.vehicleType as any);
        alert("Placa desconhecida na base de dados nacional. Gerado dados sintéticos compatíveis para agilizar o cadastro.");
      }
      setLookupLoading(false);
    }, 1200);
  };

  // OCR document scan simulation (extracts plate or document metadata)
  const handleOCRFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setOcrScanning(true);
    setOcrStatus("Processando imagem da placa...");
    
    setTimeout(() => {
      setOcrStatus("Identificando zona de leitura OCR...");
      setTimeout(() => {
        setOcrStatus("Cruzando dados no DETRAN...");
        setTimeout(() => {
          // prefill BMW plate or similar
          const plates = ["ELT8D20", "BRA2E19", "JEP5C33", "HND9F99"];
          const pickedPlate = plates[Math.floor(Math.random() * plates.length)];
          setFormPlate(pickedPlate);
          
          // Auto pre-fill based on matched plate in PLATE_DATABASE
          const match = PLATE_DATABASE[pickedPlate];
          if (match) {
            setFormBrand(match.brand);
            setFormModel(match.model);
            setFormVersion(match.version);
            setFormYear(match.year);
            setFormModelYear(match.modelYear);
            setFormColor(match.color);
            setFormFuelType(match.fuelType);
            setFormChassis(match.chassis);
            setFormRenavam(match.renavam);
            setFormEngineType(match.engineType);
            setFormGearbox(match.gearbox);
            setFormVehicleType(match.vehicleType);
          }
          setOcrScanning(false);
          setOcrStatus("");
          alert(`OCR Concluído! Placa lida: ${pickedPlate}. Dados do veículo importados.`);
        }, 800);
      }, 800);
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientId || !formBrand || !formModel || !formPlate) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    const formattedPlate = formPlate.toUpperCase().trim().replace(/[^A-Z0-9]/g, "");

    DatabaseService.executeAction((db) => {
      if (editVehicleId) {
        // Edit mode
        const found = db.vehicles.find(v => v.id === editVehicleId);
        if (found) {
          found.clientId = formClientId;
          found.brand = formBrand;
          found.model = formModel;
          found.plate = formattedPlate;
          found.color = formColor;
          found.year = formYear;
          found.version = formVersion;
          found.modelYear = formModelYear;
          found.fuelType = formFuelType;
          found.chassis = formChassis;
          found.renavam = formRenavam;
          found.mileage = formMileage;
          found.vehicleType = formVehicleType;
          found.engineType = formEngineType;
          found.gearbox = formGearbox;
          found.mainPhoto = formMainPhoto;
          found.notes = formNotes;
        }
        DatabaseService.logActivity(tenant.id, user.id, user.name, `Editou o veículo ${formBrand} ${formModel} (${formattedPlate})`, "Veículos");
      } else {
        // Create mode
        const newVehicle: Vehicle = {
          id: `v-${Date.now()}`,
          tenantId: tenant.id,
          clientId: formClientId,
          brand: formBrand,
          model: formModel,
          plate: formattedPlate,
          color: formColor,
          year: formYear,
          notes: formNotes,
          // extended
          version: formVersion,
          modelYear: formModelYear,
          fuelType: formFuelType,
          chassis: formChassis,
          renavam: formRenavam,
          mileage: formMileage,
          vehicleType: formVehicleType,
          engineType: formEngineType,
          gearbox: formGearbox,
          mainPhoto: formMainPhoto || `https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=600&auto=format&fit=crop&q=60`,
          additionalPhotos: []
        };
        db.vehicles.unshift(newVehicle);
        DatabaseService.logActivity(tenant.id, user.id, user.name, `Adicionou o veículo ${formBrand} ${formModel} (${formattedPlate})`, "Veículos");
        DatabaseService.addNotification(tenant.id, "Veículo Cadastrado", `${formBrand} ${formModel} (${formattedPlate}) cadastrado e pronto para OS.`, "info");
      }
    });

    setModalOpen(false);
    onRefreshData();
  };

  const handleDelete = (id: string, label: string) => {
    if (!window.confirm(`Tem certeza que deseja remover permanentemente o veículo ${label}?`)) return;

    DatabaseService.executeAction((db) => {
      db.vehicles = db.vehicles.filter(v => v.id !== id);
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Deletou o veículo ${label}`, "Veículos");
    onRefreshData();
  };

  // Filter vehicle lists
  const filteredVehicles = vehicles.filter(v => {
    const clientName = getClientLabel(v.clientId).toLowerCase();
    const matchesSearch = v.brand.toLowerCase().includes(search.toLowerCase()) ||
                          v.model.toLowerCase().includes(search.toLowerCase()) ||
                          v.plate.toLowerCase().includes(search.toLowerCase()) ||
                          clientName.includes(search.toLowerCase());
    return matchesSearch;
  });

  // Fetch detailed history of services for a vehicle
  const getVehicleHistory = (vehicleId: string) => {
    const db = getInitialDB();
    const orders = db.serviceOrders.filter(o => o.vehicleId === vehicleId);
    const checklists = db.checklists.filter(chk => chk.vehicleId === vehicleId);

    // Generate simulated mileage chart points
    const mileageHistory = [
      { date: "Jan/26", km: 38200 },
      { date: "Mar/26", km: 41000 },
      { date: "Mai/26", km: 43500 },
      { date: "Jul/26", km: orders[0]?.items ? 45000 : 44800 }
    ];

    return {
      orders,
      checklists,
      mileageHistory
    };
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#09090B] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm text-left">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por marca, modelo, placa ou proprietário..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
          />
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 transition-all self-stretch sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Novo Veículo
        </button>
      </div>

      {/* VEHICLES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
        {filteredVehicles.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-2xl p-12 text-center text-slate-400">
            <Car className="w-10 h-10 text-slate-300 dark:text-zinc-700 mx-auto mb-3" />
            Nenhum veículo cadastrado na estética automotiva.
          </div>
        ) : (
          filteredVehicles.map(v => {
            const isHighlighted = focusedEntityId === v.id;
            const history = getVehicleHistory(v.id);
            const clientName = getClientLabel(v.clientId);

            return (
              <div
                key={v.id}
                className={`bg-white dark:bg-[#09090B] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden flex flex-col justify-between group transition-all hover:shadow-md ${
                  isHighlighted ? "ring-2 ring-blue-500" : ""
                }`}
              >
                {/* Photo Header */}
                <div className="relative h-44 bg-slate-100 dark:bg-zinc-900 overflow-hidden">
                  <img
                    src={v.mainPhoto || "https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=600&auto=format&fit=crop&q=60"}
                    alt={`${v.brand} ${v.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-sm text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider">
                    {v.color}
                  </div>
                  <div className="absolute top-3 right-3 bg-blue-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg uppercase tracking-wider font-mono">
                    {v.plate}
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 space-y-3 flex-1">
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors">
                      {v.brand} {v.model}
                    </h4>
                    {v.version && (
                      <p className="text-[10px] text-slate-400 mt-0.5 font-medium truncate">{v.version}</p>
                    )}
                  </div>

                  {/* Owner */}
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <div className="truncate">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Proprietário</span>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block truncate">{clientName}</span>
                    </div>
                  </div>

                  {/* Mileage & Year Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400 font-semibold">
                      <Gauge className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{v.mileage || 35000} km</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400 font-semibold">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{v.year} / {v.modelYear || v.year}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-4 border-t border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedHistoryVehicle(v)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-white text-[11px] font-bold rounded-lg flex items-center gap-1"
                  >
                    <History className="w-3.5 h-3.5" /> Histórico
                  </button>

                  <div className="flex gap-1">
                    <button
                      onClick={() => handleOpenEdit(v)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-blue-500 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(v.id, `${v.brand} ${v.model} (${v.plate})`)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-rose-500 transition-colors"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* VEHICLE HISTORY DRAWER */}
      {selectedHistoryVehicle && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedHistoryVehicle(null)} />
          
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#09090B] border-l border-slate-200 dark:border-white/10 shadow-2xl h-full flex flex-col z-10 animate-slideOver">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02] text-left">
              <div className="flex items-center gap-3">
                <Car className="w-8 h-8 text-blue-500" />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    {selectedHistoryVehicle.brand} {selectedHistoryVehicle.model}
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-zinc-300 text-[10px] font-mono">
                      {selectedHistoryVehicle.plate}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">Proprietário: {getClientLabel(selectedHistoryVehicle.clientId)}</p>
                </div>
              </div>
              <button onClick={() => setSelectedHistoryVehicle(null)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-left">
              
              {/* Odometer Tracking Graph via Recharts */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/10 pb-1">
                  <TrendingUp className="w-4 h-4 text-blue-500" /> Histórico de Quilometragem (km)
                </h4>
                <div className="h-44 w-full bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 p-3 pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getVehicleHistory(selectedHistoryVehicle.id).mileageHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" opacity={0.15} />
                      <XAxis dataKey="date" stroke="#888888" fontSize={10} tickLine={false} />
                      <YAxis stroke="#888888" fontSize={10} tickLine={false} domain={['dataMin - 5000', 'dataMax + 5000']} />
                      <Tooltip contentStyle={{ backgroundColor: "#1e1e1e", border: "none", borderRadius: "8px", fontSize: "11px", color: "#fff" }} />
                      <Line type="monotone" dataKey="km" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Specifications Card */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/10 pb-1">
                  <Info className="w-4 h-4 text-blue-500" /> Ficha Técnica do Veículo
                </h4>
                <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-200/80 dark:border-white/10">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Versão:</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200">{selectedHistoryVehicle.version || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Combustível:</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200">{selectedHistoryVehicle.fuelType || "Flex"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Chassi:</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200 font-mono text-[10px]">{selectedHistoryVehicle.chassis || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Renavam:</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200 font-mono">{selectedHistoryVehicle.renavam || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Motor:</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200">{selectedHistoryVehicle.engineType || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Câmbio / Transmissão:</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200">{selectedHistoryVehicle.gearbox || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Past Services list */}
              <div className="space-y-3.5">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/10 pb-1">
                  <Zap className="w-4 h-4 text-blue-500" /> Serviços Detalhamento Realizados
                </h4>
                {getVehicleHistory(selectedHistoryVehicle.id).orders.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Nenhum serviço registrado para este veículo.</p>
                ) : (
                  <div className="space-y-3">
                    {getVehicleHistory(selectedHistoryVehicle.id).orders.map(os => (
                      <div key={os.id} className="p-4 rounded-xl border border-slate-150 dark:border-white/10 bg-slate-50 dark:bg-white/5 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">OS #{os.id.substring(3, 8)}</span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                            os.status === "delivered" || os.status === "completed" ? "bg-emerald-500/15 text-emerald-400" : "bg-blue-500/15 text-blue-400"
                          }`}>{os.status}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 space-y-1">
                          <p>Data Execução: <span className="font-mono font-bold text-slate-700 dark:text-zinc-300">{os.createdAt.split("T")[0]}</span></p>
                          <p>Técnico Responsável: <span className="font-bold text-slate-700 dark:text-zinc-300">Carlos de Polimento (Líder)</span></p>
                          <p className="pt-1.5 border-t border-slate-200 dark:border-white/5 text-slate-800 dark:text-zinc-200 font-extrabold flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-500" /> Garantia Emitida: {os.status === "delivered" ? "Vitrificação V-Plastic (Garantia de 3 Anos Ativa)" : "Garantia legal de 90 dias ativa"}
                          </p>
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

      {/* CREATE / EDIT VEHICLE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl max-w-xl w-full text-left max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-white/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                {editVehicleId ? "Editar Cadastro de Veículo" : "Cadastrar Veículo Detran/FIPE"}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Intelligent QR/OCR Plate Scanner Simulation */}
              <div className="p-4 bg-blue-500/[0.04] dark:bg-blue-500/[0.02] border border-blue-500/20 rounded-2xl space-y-3 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-500 flex items-center gap-1.5">
                    <Cpu className="w-4 h-4" /> OCR & Leitor Inteligente DETRAN
                  </span>
                  <span className="text-[10px] bg-blue-500/15 text-blue-500 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">AI Studio API</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Insira uma placa de teste (<strong className="text-blue-500">BRA2E19, ELT8D20, JEP5C33</strong>) e clique em Consulta FIPE, ou carregue uma foto do veículo/documento para leitura OCR automática.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <div className="relative flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleOCRFileSelected}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      disabled={ocrScanning}
                    />
                    <button
                      type="button"
                      className="w-full py-2 bg-slate-900 dark:bg-white/10 hover:bg-opacity-80 text-white dark:text-zinc-200 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Camera className="w-4 h-4 text-blue-500" />
                      {ocrScanning ? "Escaneando..." : "Carregar Foto (Placa/CRLV)"}
                    </button>
                  </div>
                </div>
                {ocrScanning && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[10px] font-mono text-blue-500">
                      <span>{ocrStatus}</span>
                      <span>Processando...</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full animate-progress" style={{ width: "80%" }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Owner link */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Proprietário (Cliente CRM)</label>
                <select
                  required
                  value={formClientId}
                  onChange={(e) => setFormClientId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                >
                  <option value="">Selecione o proprietário...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Plate lookup */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Placa do Veículo (ABC1D23)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={formPlate}
                    onChange={(e) => setFormPlate(e.target.value)}
                    placeholder="Ex: BRA2E19"
                    className="flex-1 p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-mono font-bold uppercase focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handlePlateLookup}
                    disabled={lookupLoading}
                    className="px-4 bg-slate-900 dark:bg-white text-white dark:text-black font-bold text-xs rounded-xl flex items-center gap-1 shrink-0"
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    {lookupLoading ? "Consultando..." : "Consulta FIPE/Plate"}
                  </button>
                </div>
              </div>

              {/* Brand and model */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Marca / Fabricante</label>
                  <input
                    type="text"
                    required
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="Ex: Toyota"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Modelo</label>
                  <input
                    type="text"
                    required
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    placeholder="Ex: Corolla"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Version & Type */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Versão / Motorização</label>
                  <input
                    type="text"
                    value={formVersion}
                    onChange={(e) => setFormVersion(e.target.value)}
                    placeholder="Ex: Altis Premium Hybrid 1.8"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Categoria do Veículo</label>
                  <select
                    value={formVehicleType}
                    onChange={(e) => setFormVehicleType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                  >
                    <option value="car">Passeio / Hatch / Sedan</option>
                    <option value="suv">SUV / Crossover</option>
                    <option value="motorcycle">Motocicleta</option>
                    <option value="truck">Picape / SUV Grande</option>
                    <option value="other">Outros / Van</option>
                  </select>
                </div>
              </div>

              {/* Year & Model Year */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Ano Fabricação</label>
                  <input
                    type="number"
                    value={formYear}
                    onChange={(e) => setFormYear(parseInt(e.target.value) || 2022)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Ano Modelo</label>
                  <input
                    type="number"
                    value={formModelYear}
                    onChange={(e) => setFormModelYear(parseInt(e.target.value) || 2022)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Chassis, Renavam, Odometer */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Chassi</label>
                  <input
                    type="text"
                    value={formChassis}
                    onChange={(e) => setFormChassis(e.target.value)}
                    placeholder="9BR..."
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Renavam</label>
                  <input
                    type="text"
                    value={formRenavam}
                    onChange={(e) => setFormRenavam(e.target.value)}
                    placeholder="0129..."
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Km / Odômetro</label>
                  <input
                    type="number"
                    value={formMileage}
                    onChange={(e) => setFormMileage(parseInt(e.target.value) || 35000)}
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Color & Fuel */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Cor do Veículo</label>
                  <input
                    type="text"
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    placeholder="Ex: Preto Metálico"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Combustível</label>
                  <input
                    type="text"
                    value={formFuelType}
                    onChange={(e) => setFormFuelType(e.target.value)}
                    placeholder="Ex: Híbrido Flex"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Technical: Engine and Gearbox */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Motor (Especificação)</label>
                  <input
                    type="text"
                    value={formEngineType}
                    onChange={(e) => setFormEngineType(e.target.value)}
                    placeholder="Ex: 2.0 TwinPower Turbo"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Câmbio / Transmissão</label>
                  <input
                    type="text"
                    value={formGearbox}
                    onChange={(e) => setFormGearbox(e.target.value)}
                    placeholder="Ex: Automático de 8m"
                    className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Photo url & notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">URL Imagem Principal do Veículo</label>
                <input
                  type="text"
                  value={formMainPhoto}
                  onChange={(e) => setFormMainPhoto(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-1542282088-fe8426682b8f"
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Observações de Entrada / Avarias Pré-Existentes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ex: Roda dianteira direita com ralado leve de guia comercial."
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-white/10 bg-slate-50 dark:bg-[#09090B] text-xs font-semibold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                {editVehicleId ? "Salvar Alterações" : "Cadastrar Veículo"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
