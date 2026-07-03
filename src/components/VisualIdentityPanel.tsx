/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import {
  Printer,
  Upload,
  Trash,
  Smartphone,
  Mail,
  FileText,
  CheckCircle,
  Save,
  Image as ImageIcon,
  Sliders,
  Type,
  QrCode,
  Eye,
  Share2,
  Globe,
  RefreshCw,
  Palette,
  ChevronUp,
  ChevronDown,
  Info,
  Maximize2,
  Minimize2,
  Zap
} from "lucide-react";
import { Tenant, User } from "../types";
import { CompanyDocSettings, getInitialDocSettings, saveDocSettings } from "../utils/documentStorage";
import { motion, AnimatePresence } from "motion/react";

interface VisualIdentityPanelProps {
  tenant: Tenant;
  user: User;
  onRefreshData?: () => void;
}

export default function VisualIdentityPanel({
  tenant,
  user,
  onRefreshData
}: VisualIdentityPanelProps) {
  const [settings, setSettings] = useState<CompanyDocSettings>(() => getInitialDocSettings(tenant.id));
  const [activeTab, setActiveTab] = useState<"company" | "identity" | "documents" | "visual-editor" | "send-digital">("identity");
  
  // States for Drag & Drop / Upload Simulation
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const [s3UploadMessage, setS3UploadMessage] = useState("");
  const [removalProcessing, setRemovalProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Print Mode state for Live Preview
  const [previewTemplate, setPreviewTemplate] = useState<"pdv" | "os">("os");
  const [previewPaperSize, setPreviewPaperSize] = useState<"58mm" | "80mm" | "A4">("80mm");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  
  // Simulator states
  const [digitalModalOpen, setDigitalModalOpen] = useState(false);
  const [simulatedPlatform, setSimulatedPlatform] = useState<"whatsapp" | "email" | "sms" | "portal" | "pwa">("whatsapp");
  const [sendingState, setSendingState] = useState<"idle" | "sending" | "success">("idle");
  const [simulatedInput, setSimulatedInput] = useState("");

  // Position customization state
  const [elementOrder, setElementOrder] = useState<{ id: keyof CompanyDocSettings["posicoes"]; label: string }[]>([
    { id: "cabecalho", label: "Cabeçalho (Logo & Dados Empresa)" },
    { id: "cliente", label: "Dados do Cliente" },
    { id: "veiculo", label: "Dados do Veículo" },
    { id: "checklist", label: "Checklist de Inspeção" },
    { id: "itens", label: "Tabela de Produtos & Serviços" },
    { id: "financeiro", label: "Resumo Financeiro & Totais" },
    { id: "assinatura", label: "Campos de Assinatura" },
    { id: "rodape", label: "Rodapé & Termos de Garantia" }
  ]);

  // Sync state to settings order on mount
  useEffect(() => {
    const sorted = [...elementOrder].sort((a, b) => {
      return (settings.posicoes[a.id] || 0) - (settings.posicoes[b.id] || 0);
    });
    setElementOrder(sorted);
  }, []);

  // Sync back to settings when elementOrder changes
  const updateSettingsOrder = (newOrder: typeof elementOrder) => {
    const newPosicoes = { ...settings.posicoes };
    newOrder.forEach((item, index) => {
      newPosicoes[item.id] = index + 1;
    });
    setSettings(prev => ({
      ...prev,
      posicoes: newPosicoes
    }));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newOrder = [...elementOrder];
    const temp = newOrder[index];
    newOrder[index] = newOrder[index - 1];
    newOrder[index - 1] = temp;
    setElementOrder(newOrder);
    updateSettingsOrder(newOrder);
  };

  const handleMoveDown = (index: number) => {
    if (index === elementOrder.length - 1) return;
    const newOrder = [...elementOrder];
    const temp = newOrder[index];
    newOrder[index] = newOrder[index + 1];
    newOrder[index + 1] = temp;
    setElementOrder(newOrder);
    updateSettingsOrder(newOrder);
  };

  // Drag & Drop simulation handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const processUploadedFile = (file: File) => {
    setIsProcessingImg(true);
    
    if (settings.usarS3Logo) {
      setS3UploadMessage("Iniciando upload S3...");
      
      // Step 1: Verification
      setTimeout(() => {
        setS3UploadMessage("Conectando ao bucket '" + (settings.s3BucketName || "erp-automotive-assets") + "'...");
        
        // Step 2: Establish SSL connection
        setTimeout(() => {
          setS3UploadMessage("Autenticando credenciais AWS S3 (Região: " + (settings.s3Region || "us-east-1") + ")...");
          
          // Step 3: Stream and upload file
          setTimeout(() => {
            setS3UploadMessage("Enviando arquivo '" + file.name + "' (" + (file.size / 1024).toFixed(1) + " KB)...");
            
            // Step 4: Finalize and return public S3 URL
            setTimeout(() => {
              const cleanFileName = file.name.replace(/\s+/g, "_");
              const s3Url = "https://" + (settings.s3BucketName || "erp-automotive-assets") + ".s3." + (settings.s3Region || "us-east-1") + ".amazonaws.com/logos/" + Date.now() + "_" + cleanFileName;
              
              setSettings(prev => ({
                ...prev,
                logoPrincipal: s3Url
              }));
              setIsProcessingImg(false);
              setS3UploadMessage("");
            }, 800);
          }, 800);
        }, 800);
      }, 600);
    } else {
      setS3UploadMessage("Lendo arquivo local...");
      const reader = new FileReader();
      reader.onload = (event) => {
        setTimeout(() => {
          setSettings(prev => ({
            ...prev,
            logoPrincipal: event.target?.result as string || prev.logoPrincipal
          }));
          setIsProcessingImg(false);
          setS3UploadMessage("");
        }, 900);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBg = () => {
    setRemovalProcessing(true);
    setTimeout(() => {
      // Simulate transparent background removal
      setSettings(prev => ({
        ...prev,
        // using an elegant dark minimalist vehicle silhouette or placeholder
        logoPrincipal: "https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=150&auto=format&fit=crop&q=80"
      }));
      setRemovalProcessing(false);
    }, 1500);
  };

  const handleSave = () => {
    saveDocSettings(tenant.id, settings);
    // Custom theme apply to the container window
    if (onRefreshData) {
      onRefreshData();
    }
    alert("Configurações de Identidade Visual e Impressão salvas com sucesso!");
  };

  // Mock document data for beautiful live rendering
  const mockOSData = {
    id: "OS-10087",
    vendaNum: "PDV-99812",
    operador: "Carlos Santana",
    dataHora: "03/07/2026 13:24",
    cliente: {
      nome: "Guilherme de Almeida Siqueira",
      documento: "123.456.789-00",
      telefone: "(11) 99876-5432",
      endereco: "Av. Faria Lima, 2300 - Itaim Bibi, São Paulo - SP"
    },
    veiculo: {
      marca: "BMW",
      modelo: "320i Sport GP",
      ano: "2024",
      cor: "Azul Portimão Metálico",
      placa: "AUT-2026",
      km: "12,450 km"
    },
    checklist: [
      { name: "Pintura Externa (Sem riscos críticos)", status: "ok" },
      { name: "Frisos e Calotas das Rodas M-Sport", status: "ok" },
      { name: "Painel de Instrumentos & Multimídia", status: "ok" },
      { name: "Nível do Combustível (Tanque Cheio)", status: "attention", notes: "1/4 Restante" },
      { name: "Rodas e Alinhamento", status: "ok" }
    ],
    avarias: {
      foto: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=300",
      obs: "Ralado leve no aro de liga leve dianteiro direito e pequeno risco no para-choque traseiro inferior.",
      responsavel: "Felipe Mendes (Chefe de Pista)"
    },
    servicos: [
      { name: "Polimento Técnico de Alta Resolução", qtd: 1, unit: 750.00, desc: 50.00, total: 700.00 },
      { name: "Vitrificação Cerâmica Premium (Gyeon 3 Anos)", qtd: 1, unit: 1500.00, desc: 0.00, total: 1500.00 }
    ],
    produtos: [
      { name: "Vitrificador de Plásticos V-Plastic 20ml", qtd: 1, unit: 189.00, total: 189.00, lote: "L-9082V" },
      { name: "Cera de Carnaúba Blend Vonixx 100ml", qtd: 1, unit: 89.90, total: 89.90, lote: "L-2211C" }
    ],
    financeiro: {
      subtotal: 2528.90,
      desconto: 50.00,
      cupons: 0.00,
      cashbackEarn: 247.89,
      cashbackUsed: 0.00,
      fidelidadeUsed: 0.00,
      total: 2478.90,
      formaPagamento: "PIX",
      parcelamento: "À vista"
    }
  };

  // Launch digital sending simulation
  const handleLaunchDigitalSend = (platform: "whatsapp" | "email" | "sms" | "portal" | "pwa") => {
    setSimulatedPlatform(platform);
    if (platform === "whatsapp") {
      setSimulatedInput(mockOSData.cliente.telefone);
    } else if (platform === "email") {
      setSimulatedInput("guilherme.almeida@gmail.com");
    } else {
      setSimulatedInput(mockOSData.cliente.telefone);
    }
    setSendingState("idle");
    setDigitalModalOpen(true);
  };

  const handleConfirmSend = () => {
    setSendingState("sending");
    setTimeout(() => {
      setSendingState("success");
    }, 1500);
  };

  const getFontClass = () => {
    switch (settings.fonteFamilia) {
      case "Space Grotesk": return "font-sans tracking-tight";
      case "JetBrains Mono": return "font-mono";
      case "Outfit": return "font-sans";
      default: return "font-sans";
    }
  };

  const getFontSizeClass = () => {
    switch (settings.tamanhoFonte) {
      case "small": return "text-[10px] leading-relaxed";
      case "large": return "text-[13px] leading-relaxed";
      default: return "text-[11.5px] leading-relaxed";
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-blue-500" />
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white uppercase tracking-wider">Identidade Visual & Comprovantes</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">Personalize os dados da sua empresa, cores do sistema e monte o layout exato das vias de impressão (PDV e OS).</p>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={() => {
              setSettings(getInitialDocSettings(tenant.id));
              const initialOrder = [
                { id: "cabecalho" as const, label: "Cabeçalho (Logo & Dados Empresa)" },
                { id: "cliente" as const, label: "Dados do Cliente" },
                { id: "veiculo" as const, label: "Dados do Veículo" },
                { id: "checklist" as const, label: "Checklist de Inspeção" },
                { id: "itens" as const, label: "Tabela de Produtos & Serviços" },
                { id: "financeiro" as const, label: "Resumo Financeiro & Totais" },
                { id: "assinatura" as const, label: "Campos de Assinatura" },
                { id: "rodape" as const, label: "Rodapé & Termos de Garantia" }
              ];
              setElementOrder(initialOrder);
            }}
            className="flex-1 md:flex-none px-4 py-2 border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-350 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
          >
            <RefreshCw className="w-4 h-4" /> Restaurar Padrões
          </button>
          
          <button
            onClick={handleSave}
            className="flex-1 md:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-500/10"
          >
            <Save className="w-4 h-4" /> Salvar Tudo
          </button>
        </div>
      </div>

      {/* BENTO GRID WORKSPACE */}
      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: SETTINGS MODULES (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* NAVIGATION SUB-TABS */}
          <div className="bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm flex overflow-x-auto gap-1 scrollbar-none">
            {[
              { id: "identity", label: "Logo & Identidade", icon: ImageIcon },
              { id: "company", label: "Dados Empresa", icon: Globe },
              { id: "documents", label: "Gerais Documento", icon: FileText },
              { id: "visual-editor", label: "Layout & Posições", icon: Sliders },
              { id: "send-digital", label: "Disparo Digital", icon: Share2 }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === tab.id
                      ? "bg-blue-600 text-white"
                      : "hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-450"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ACTIVE TAB EDITOR CARD */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm min-h-[460px] flex flex-col justify-between">
            <div>
              {/* TAB 1: LOGOS & COLORS */}
              {activeTab === "identity" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Logotipo & Paleta de Cores</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Defina a logo padrão e as cores principais utilizadas nas vias de recebidos.</p>
                  </div>

                  {/* Logo Upload Drag & Drop Box */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-450 uppercase block">Logotipo Principal da Empresa</label>
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                        isDragging
                          ? "border-blue-500 bg-blue-50/10"
                          : "border-slate-250 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 bg-slate-50 dark:bg-slate-950/60"
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        accept="image/*"
                        className="hidden"
                      />
                      {isProcessingImg ? (
                        <div className="space-y-2">
                          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
                          <span className="text-[10px] font-bold text-slate-450 block animate-pulse">
                            {s3UploadMessage || "Cortando e comprimindo automaticamente..."}
                          </span>
                        </div>
                      ) : settings.logoPrincipal ? (
                        <div className="space-y-3 relative group">
                          <img
                            src={settings.logoPrincipal}
                            alt="Logo Principal"
                            referrerPolicy="no-referrer"
                            className="h-16 max-w-[150px] object-contain mx-auto rounded-lg shadow-sm"
                          />
                          <span className="text-[9px] font-black text-blue-500 uppercase block">Toque para Substituir</span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <Upload className="w-8 h-8 text-slate-400 mx-auto" />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Arraste a logomarca aqui</span>
                          <span className="text-[10px] text-slate-400 block">ou clique para selecionar do dispositivo</span>
                        </div>
                      )}
                    </div>

                    {/* Logo enhancement tool mockups */}
                    {settings.logoPrincipal && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleRemoveBg}
                          disabled={removalProcessing}
                          className="flex-1 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-850 text-white font-bold text-[10px] rounded-lg flex items-center justify-center gap-1.5 transition-all uppercase tracking-wide disabled:opacity-50"
                        >
                          {removalProcessing ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                          )}
                          Remover Fundo (IA)
                        </button>

                        <button
                          type="button"
                          onClick={() => setSettings(p => ({ ...p, logoPrincipal: "" }))}
                          className="py-2 px-3 border border-rose-500/20 hover:bg-rose-500/5 text-rose-500 font-bold text-[10px] rounded-lg flex items-center justify-center gap-1 transition-all uppercase tracking-wide"
                        >
                          <Trash className="w-3.5 h-3.5" /> Excluir
                        </button>
                      </div>
                    )}
                    <span className="text-[9px] text-slate-400 font-medium block">Formatos aceitos: PNG, JPG, SVG, WEBP. Armazenado em nuvem corporativa criptografada.</span>
                  </div>

                  {/* AWS S3 / Cloud Storage Settings */}
                  <div className="p-3.5 rounded-xl border border-blue-500/10 bg-blue-500/[0.02] dark:bg-blue-500/[0.01] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Upload className="w-4 h-4 text-blue-500 animate-pulse" />
                        <span className="text-[11px] font-black uppercase text-slate-850 dark:text-slate-200">Armazenamento S3 Corporativo (Opcional)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSettings(p => ({ ...p, usarS3Logo: !p.usarS3Logo }))}
                        className={`w-8 h-4.5 rounded-full relative transition-all ${
                          settings.usarS3Logo ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-800"
                        }`}
                      >
                        <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-all ${settings.usarS3Logo ? "right-0.5" : "left-0.5"}`} />
                      </button>
                    </div>
                    
                    <p className="text-[9.5px] text-slate-400 leading-relaxed">
                      Ative para enviar a logo diretamente a um bucket AWS S3/MinIO/Cloudflare R2 seguro, gerando URLs públicas permanentes.
                    </p>

                    {settings.usarS3Logo && (
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-450 uppercase pt-2 border-t border-slate-100 dark:border-slate-850">
                        <div className="space-y-1">
                          <span>S3 Bucket Name</span>
                          <input
                            type="text"
                            placeholder="ex: auto-detailing-bucket"
                            value={settings.s3BucketName || ""}
                            onChange={(e) => setSettings(p => ({ ...p, s3BucketName: e.target.value }))}
                            className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 normal-case"
                          />
                        </div>
                        <div className="space-y-1">
                          <span>AWS Região</span>
                          <input
                            type="text"
                            placeholder="ex: us-east-1"
                            value={settings.s3Region || ""}
                            onChange={(e) => setSettings(p => ({ ...p, s3Region: e.target.value }))}
                            className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 normal-case"
                          />
                        </div>
                        <div className="space-y-1">
                          <span>Access Key ID</span>
                          <input
                            type="text"
                            placeholder="AKIAIOSFODNN7EXAMPLE"
                            value={settings.s3AccessKey || ""}
                            onChange={(e) => setSettings(p => ({ ...p, s3AccessKey: e.target.value }))}
                            className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 normal-case"
                          />
                        </div>
                        <div className="space-y-1">
                          <span>Secret Access Key</span>
                          <input
                            type="password"
                            placeholder="••••••••••••••••••••"
                            value={settings.s3SecretKey || ""}
                            onChange={(e) => setSettings(p => ({ ...p, s3SecretKey: e.target.value }))}
                            className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 normal-case"
                          />
                        </div>
                        <div className="col-span-2 space-y-1">
                          <span>Endpoint S3 Customizado</span>
                          <input
                            type="text"
                            placeholder="https://s3.amazonaws.com ou MinIO Endpoint"
                            value={settings.s3Endpoint || ""}
                            onChange={(e) => setSettings(p => ({ ...p, s3Endpoint: e.target.value }))}
                            className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 normal-case"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Secondary Dark Logo */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-450 uppercase">Logo Fundo Escuro</label>
                      <input
                        type="text"
                        placeholder="URL ou Base64"
                        value={settings.logoDark}
                        onChange={(e) => setSettings(p => ({ ...p, logoDark: e.target.value }))}
                        className="w-full p-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-450 uppercase">Favicon Site (.ico)</label>
                      <input
                        type="text"
                        placeholder="Favicon Link"
                        value={settings.favicon}
                        onChange={(e) => setSettings(p => ({ ...p, favicon: e.target.value }))}
                        className="w-full p-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  {/* Palette Colors pickers */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-850">
                    <label className="text-xs font-bold text-slate-450 uppercase block mb-2">Paleta de Cores de Relatórios & Vias</label>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Cor Primária</span>
                        <div className="flex gap-1">
                          <input
                            type="color"
                            value={settings.corPrimaria}
                            onChange={(e) => setSettings(p => ({ ...p, corPrimaria: e.target.value }))}
                            className="w-8 h-8 rounded cursor-pointer border border-slate-300 dark:border-slate-700"
                          />
                          <input
                            type="text"
                            value={settings.corPrimaria}
                            onChange={(e) => setSettings(p => ({ ...p, corPrimaria: e.target.value }))}
                            className="w-16 p-1 text-[10px] font-bold border border-slate-250 dark:border-slate-800 rounded font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Cor Secundária</span>
                        <div className="flex gap-1">
                          <input
                            type="color"
                            value={settings.corSecundaria}
                            onChange={(e) => setSettings(p => ({ ...p, corSecundaria: e.target.value }))}
                            className="w-8 h-8 rounded cursor-pointer border border-slate-300 dark:border-slate-700"
                          />
                          <input
                            type="text"
                            value={settings.corSecundaria}
                            onChange={(e) => setSettings(p => ({ ...p, corSecundaria: e.target.value }))}
                            className="w-16 p-1 text-[10px] font-bold border border-slate-250 dark:border-slate-800 rounded font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Destaque</span>
                        <div className="flex gap-1">
                          <input
                            type="color"
                            value={settings.corDestaque}
                            onChange={(e) => setSettings(p => ({ ...p, corDestaque: e.target.value }))}
                            className="w-8 h-8 rounded cursor-pointer border border-slate-300 dark:border-slate-700"
                          />
                          <input
                            type="text"
                            value={settings.corDestaque}
                            onChange={(e) => setSettings(p => ({ ...p, corDestaque: e.target.value }))}
                            className="w-16 p-1 text-[10px] font-bold border border-slate-250 dark:border-slate-800 rounded font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: COMPANY INFORMATION */}
              {activeTab === "company" && (
                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Dados Oficiais da Sede</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">As informações abaixo preencherão o cabeçalho e rodapé dos comprovantes gerados.</p>
                  </div>

                  <div className="space-y-3 font-semibold text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Nome da Empresa</label>
                        <input
                          type="text"
                          value={settings.empresaNome}
                          onChange={(e) => setSettings(p => ({ ...p, empresaNome: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Nome Fantasia</label>
                        <input
                          type="text"
                          value={settings.nomeFantasia}
                          onChange={(e) => setSettings(p => ({ ...p, nomeFantasia: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Razão Social</label>
                        <input
                          type="text"
                          value={settings.razaoSocial}
                          onChange={(e) => setSettings(p => ({ ...p, razaoSocial: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">CNPJ</label>
                        <input
                          type="text"
                          value={settings.cnpj}
                          onChange={(e) => setSettings(p => ({ ...p, cnpj: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Inscrição Estadual</label>
                        <input
                          type="text"
                          value={settings.inscricaoEstadual}
                          onChange={(e) => setSettings(p => ({ ...p, inscricaoEstadual: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Inscrição Municipal</label>
                        <input
                          type="text"
                          value={settings.inscricaoMunicipal}
                          onChange={(e) => setSettings(p => ({ ...p, inscricaoMunicipal: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Endereço Completo</label>
                      <input
                        type="text"
                        value={settings.endereco}
                        onChange={(e) => setSettings(p => ({ ...p, endereco: e.target.value }))}
                        className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">CEP</label>
                        <input
                          type="text"
                          value={settings.cep}
                          onChange={(e) => setSettings(p => ({ ...p, cep: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Cidade / UF</label>
                        <input
                          type="text"
                          value={`${settings.cidade} - ${settings.estado}`}
                          onChange={(e) => {
                            const splitted = e.target.value.split("-");
                            setSettings(p => ({
                              ...p,
                              cidade: splitted[0]?.trim() || "",
                              estado: splitted[1]?.trim() || ""
                            }));
                          }}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">País</label>
                        <input
                          type="text"
                          value={settings.pais}
                          onChange={(e) => setSettings(p => ({ ...p, pais: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Telefone</label>
                        <input
                          type="text"
                          value={settings.telefone}
                          onChange={(e) => setSettings(p => ({ ...p, telefone: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">WhatsApp Oficial</label>
                        <input
                          type="text"
                          value={settings.whatsapp}
                          onChange={(e) => setSettings(p => ({ ...p, whatsapp: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">E-mail</label>
                        <input
                          type="text"
                          value={settings.email}
                          onChange={(e) => setSettings(p => ({ ...p, email: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Website</label>
                        <input
                          type="text"
                          value={settings.website}
                          onChange={(e) => setSettings(p => ({ ...p, website: e.target.value }))}
                          className="w-full p-2 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: DOCUMENT TOGGLES AND OPTIONS */}
              {activeTab === "documents" && (
                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Exibição de Seções & Informações</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Determine quais cláusulas, logos, redes e rodapés aparecerão nas vias.</p>
                  </div>

                  <div className="space-y-3 font-semibold text-xs">
                    {/* Size and Layout selector */}
                    <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2">
                      <label className="text-[10px] font-black uppercase text-blue-500">Formato Padrão de Impressão</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: "58mm", label: "Térmico 58mm" },
                          { id: "80mm", label: "Térmico 80mm" },
                          { id: "A4", label: "Convencional A4" }
                        ].map(size => (
                          <button
                            type="button"
                            key={size.id}
                            onClick={() => {
                              setSettings(p => ({ ...p, tamanhoImpressao: size.id as any }));
                              setPreviewPaperSize(size.id as any);
                            }}
                            className={`py-1.5 rounded-lg border font-bold text-[9px] uppercase tracking-wide transition-all ${
                              settings.tamanhoImpressao === size.id
                                ? "bg-blue-600 text-white border-transparent shadow-sm"
                                : "bg-white dark:bg-slate-900 text-slate-450 border-slate-200 dark:border-slate-800"
                            }`}
                          >
                            {size.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Toggle switch grids */}
                    <div className="grid grid-cols-2 gap-3.5">
                      {[
                        { key: "exibirLogomarca" as const, label: "Exibir Logomarca" },
                        { key: "exibirSlogan" as const, label: "Exibir Slogan da Sede" },
                        { key: "exibirQRCode" as const, label: "Exibir QR Code OS" },
                        { key: "exibirRedesSociais" as const, label: "Exibir Redes Sociais" },
                        { key: "exibirObservacoes" as const, label: "Exibir Observações" },
                        { key: "exibirAssinatura" as const, label: "Exibir Assinatura" },
                        { key: "exibirGarantia" as const, label: "Exibir Garantia" },
                        { key: "exibirTermos" as const, label: "Termos de Responsabilidade" },
                        { key: "exibirAgradecimento" as const, label: "Mensagem Agradecimento" },
                        { key: "exibirFiscais" as const, label: "Dados e CNPJ Fiscais" }
                      ].map(item => (
                        <div key={item.key} className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                          <span className="text-[10px] text-slate-700 dark:text-slate-350">{item.label}</span>
                          <button
                            type="button"
                            onClick={() => setSettings(p => ({ ...p, [item.key]: !p[item.key] }))}
                            className={`w-8 h-4.5 rounded-full relative transition-all ${
                              settings[item.key] ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-800"
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-all ${settings[item.key] ? "right-0.5" : "left-0.5"}`} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Editable custom terms and slogans */}
                    {settings.exibirSlogan && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Texto do Slogan</label>
                        <input
                          type="text"
                          value={settings.sloganTexto}
                          onChange={(e) => setSettings(p => ({ ...p, sloganTexto: e.target.value }))}
                          className="w-full p-2 text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-semibold text-slate-700 dark:text-slate-300"
                        />
                      </div>
                    )}

                    {settings.exibirObservacoes && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Observações do Cliente</label>
                        <textarea
                          rows={2}
                          value={settings.observacoesTexto}
                          onChange={(e) => setSettings(p => ({ ...p, observacoesTexto: e.target.value }))}
                          className="w-full p-2 text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-semibold text-slate-700 dark:text-slate-300"
                        />
                      </div>
                    )}

                    {settings.exibirGarantia && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Política de Garantia</label>
                        <textarea
                          rows={2}
                          value={settings.garantiaTexto}
                          onChange={(e) => setSettings(p => ({ ...p, garantiaTexto: e.target.value }))}
                          className="w-full p-2 text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-semibold text-slate-700 dark:text-slate-300"
                        />
                      </div>
                    )}

                    {settings.exibirTermos && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Termos de Responsabilidade</label>
                        <textarea
                          rows={2}
                          value={settings.termosTexto}
                          onChange={(e) => setSettings(p => ({ ...p, termosTexto: e.target.value }))}
                          className="w-full p-2 text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-semibold text-slate-700 dark:text-slate-300"
                        />
                      </div>
                    )}

                    <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-850">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Rodapé Personalizado do Documento</label>
                      <textarea
                        rows={2}
                        placeholder="Ex: Obrigado pela preferência! Volte sempre."
                        value={settings.rodapePersonalizado}
                        onChange={(e) => setSettings(p => ({ ...p, rodapePersonalizado: e.target.value }))}
                        className="w-full p-2 text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-semibold text-slate-700 dark:text-slate-300"
                      />
                      <span className="text-[9px] text-slate-400 font-medium block">Esse rodapé é aplicado em tempo real na visualização e impresso em todas as ordens de serviço e recibos.</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: VISUAL MODEL POSITION CUSTOMIZER (DRAG & REORDER) */}
              {activeTab === "visual-editor" && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Estrutura & Posição de Elementos</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Ordene as seções do documento de cima para baixo de acordo com sua preferência.</p>
                  </div>

                  {/* Fonts Customizations */}
                  <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl mb-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Fonte Tipográfica</label>
                      <select
                        value={settings.fonteFamilia}
                        onChange={(e) => setSettings(p => ({ ...p, fonteFamilia: e.target.value as any }))}
                        className="w-full p-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 font-extrabold"
                      >
                        <option value="Inter">Inter (Sans)</option>
                        <option value="Space Grotesk">Space Grotesk (Tech)</option>
                        <option value="Outfit">Outfit (Clean)</option>
                        <option value="JetBrains Mono">JetBrains (Mono)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Escala da Fonte</label>
                      <select
                        value={settings.tamanhoFonte}
                        onChange={(e) => setSettings(p => ({ ...p, tamanhoFonte: e.target.value as any }))}
                        className="w-full p-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 font-extrabold"
                      >
                        <option value="small">Pequena (sm)</option>
                        <option value="medium">Média (base)</option>
                        <option value="large">Grande (lg)</option>
                      </select>
                    </div>
                  </div>

                  {/* Codebar Customizer */}
                  <div className="flex gap-2 items-center p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850">
                    <div className="flex-1">
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 block">Exibir Código de Barras</span>
                      <span className="text-[9px] text-slate-400 block mt-0.5">Gera um código de barras de rastreio de frota</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSettings(p => ({ ...p, exibirCodigoBarras: !p.exibirCodigoBarras }))}
                      className={`w-8 h-4.5 rounded-full relative transition-all shrink-0 ${
                        settings.exibirCodigoBarras ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-800"
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-all ${settings.exibirCodigoBarras ? "right-0.5" : "left-0.5"}`} />
                    </button>
                  </div>

                  {/* Element Order Reordering UI List */}
                  <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                    {elementOrder.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-850/60 font-semibold text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 font-mono text-[10px] font-black text-slate-500 dark:text-slate-450 flex items-center justify-center">
                            {index + 1}
                          </span>
                          <span className="text-slate-750 dark:text-slate-350">{item.label}</span>
                        </div>

                        <div className="flex gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveUp(index)}
                            className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                          </button>
                          <button
                            type="button"
                            disabled={index === elementOrder.length - 1}
                            onClick={() => handleMoveDown(index)}
                            className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: DIGITAL DISPATCH MOCKUPS AND SIMULATIONS */}
              {activeTab === "send-digital" && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Simulador de Envio Digital</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Pressione os canais abaixo para testar o envio automatizado e visualização pelo cliente.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 font-semibold text-xs">
                    {[
                      { id: "whatsapp" as const, label: "Via WhatsApp", icon: Share2, desc: "Envia em tempo real com link em PDF completo" },
                      { id: "email" as const, label: "Via E-mail", icon: Mail, desc: "Formato estruturado em HTML e PDF anexo" },
                      { id: "sms" as const, label: "Via SMS Link", icon: Smartphone, desc: "Disparo SMS rápido de avaliação Google" },
                      { id: "portal" as const, label: "Portal do Cliente", icon: Globe, desc: "Área reservada para acompanhamento" }
                    ].map(chan => {
                      const Icon = chan.icon;
                      return (
                        <div
                          key={chan.id}
                          onClick={() => handleLaunchDigitalSend(chan.id)}
                          className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl hover:border-blue-500 hover:shadow cursor-pointer transition-all flex flex-col justify-between space-y-3"
                        >
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-blue-100 dark:bg-blue-950 text-blue-500 rounded-lg">
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="font-extrabold text-slate-800 dark:text-slate-200">{chan.label}</span>
                          </div>
                          <span className="text-[9px] text-slate-450 leading-relaxed block">{chan.desc}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom active tab notice */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-400 shrink-0" />
              <p className="text-[9.5px] text-slate-400 leading-snug">Todas as mudanças feitas se refletem instantaneamente no painel de visualização ao lado direito em tempo real.</p>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: REAL-TIME PRINT PREVIEW FRAME (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Preview Controls Bar */}
          <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => setPreviewTemplate("os")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  previewTemplate === "os"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                }`}
              >
                Ordem de Serviço (OS)
              </button>
              <button
                onClick={() => setPreviewTemplate("pdv")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  previewTemplate === "pdv"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                }`}
              >
                Comprovante PDV
              </button>
            </div>

            <div className="flex gap-2 items-center text-xs font-semibold">
              <span className="text-slate-400 text-[10px] uppercase font-bold">Preview de Papel:</span>
              <select
                value={previewPaperSize}
                onChange={(e) => setPreviewPaperSize(e.target.value as any)}
                className="p-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-bold text-xs"
              >
                <option value="58mm">Térmico 58 mm</option>
                <option value="80mm">Térmico 80 mm</option>
                <option value="A4">A4 Retrato</option>
              </select>

              <button
                onClick={() => window.print()}
                className="p-1.5 bg-blue-100 dark:bg-blue-950 hover:bg-blue-200 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center"
                title="Imprimir Via Física"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Document Preview Canvas */}
          <div className="bg-slate-100 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-850 flex justify-center max-h-[620px] overflow-y-auto shadow-inner">
            
            {/* Paper rendering container */}
            <div
              id="document-realtime-canvas"
              className={`bg-white text-slate-900 p-6 shadow-xl border border-slate-200 rounded-lg text-left transition-all ${getFontClass()} ${getFontSizeClass()}`}
              style={{
                width: previewPaperSize === "58mm" ? "240px" : previewPaperSize === "80mm" ? "320px" : "100%",
                maxWidth: previewPaperSize === "A4" ? "650px" : undefined,
                minHeight: previewPaperSize === "A4" ? "840px" : "auto",
                borderColor: settings.corPrimaria
              }}
            >
              
              {/* STAGGERED RENDER ACCORDING TO REORDERABLE elementOrder STATE */}
              {elementOrder.map((section) => {
                
                // 1. HEADER (CABEÇALHO)
                if (section.id === "cabecalho") {
                  return (
                    <div key={section.id} className="border-b border-slate-200 pb-4 mb-4 space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        {settings.exibirLogomarca && settings.logoPrincipal ? (
                          <img
                            src={settings.logoPrincipal}
                            alt="Logo"
                            referrerPolicy="no-referrer"
                            className="h-10 max-w-[120px] object-contain rounded"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-slate-900 text-white rounded flex items-center justify-center font-bold text-sm">
                            {settings.nomeFantasia.charAt(0)}
                          </div>
                        )}

                        <div className="text-right">
                          <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">
                            {previewTemplate === "os" ? "Ordem de Serviço" : "Comprovante de Venda"}
                          </span>
                          <span className="block font-black text-sm font-mono mt-0.5">
                            {previewTemplate === "os" ? mockOSData.id : mockOSData.vendaNum}
                          </span>
                          <span className="text-[8px] text-slate-400 block mt-0.5">{mockOSData.dataHora}</span>
                        </div>
                      </div>

                      <div className="space-y-0.5 text-slate-500">
                        <span className="font-extrabold text-slate-800 block text-[11px]">{settings.empresaNome}</span>
                        {settings.exibirSlogan && (
                          <span className="italic block text-[9.5px] font-medium text-slate-400 mb-1">"{settings.sloganTexto}"</span>
                        )}
                        {settings.exibirFiscais && (
                          <div className="text-[9px] font-semibold space-y-0.5">
                            <span>CNPJ: {settings.cnpj} • IE: {settings.inscricaoEstadual}</span>
                            <span className="block">Endereço: {settings.endereco}</span>
                            <span className="block">Tel/Whats: {settings.telefone} • E-mail: {settings.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                // 2. DATA CLIENTE
                if (section.id === "cliente") {
                  return (
                    <div key={section.id} className="border-b border-slate-200 pb-3 mb-3">
                      <span className="font-black text-[9px] text-slate-400 uppercase block mb-1">DADOS DO CLIENTE</span>
                      <div className="grid grid-cols-2 gap-1 bg-slate-50 p-2 rounded border border-slate-100 font-semibold">
                        <div>
                          <span className="text-[8px] text-slate-400 block">NOME / PROPRIETÁRIO</span>
                          <span className="text-slate-800 block font-extrabold truncate">{mockOSData.cliente.nome}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 block">CONTATO</span>
                          <span className="text-slate-800 block">{mockOSData.cliente.telefone}</span>
                        </div>
                        {previewPaperSize === "A4" && (
                          <div className="col-span-2 pt-1 border-t border-slate-200/50 mt-1">
                            <span className="text-[8px] text-slate-400 block">ENDEREÇO</span>
                            <span className="text-slate-700 block">{mockOSData.cliente.endereco}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                // 3. DATA VEICULO (Only relevant to OS view)
                if (section.id === "veiculo" && previewTemplate === "os") {
                  return (
                    <div key={section.id} className="border-b border-slate-200 pb-3 mb-3">
                      <span className="font-black text-[9px] text-slate-400 uppercase block mb-1">DADOS DO VEÍCULO</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-2 rounded border border-slate-100 font-semibold">
                        <div>
                          <span className="text-[8px] text-slate-400 block">MODELO / MARCA</span>
                          <span className="text-slate-800 block font-extrabold">{mockOSData.veiculo.modelo}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 block">COR</span>
                          <span className="text-slate-800 block">{mockOSData.veiculo.cor}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 block">PLACA</span>
                          <span className="text-slate-800 block font-mono uppercase">{mockOSData.veiculo.placa}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 block">QUILOMETRAGEM</span>
                          <span className="text-slate-800 block">{mockOSData.veiculo.km}</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                // 4. CHECKLIST (Only relevant to OS view)
                if (section.id === "checklist" && previewTemplate === "os") {
                  return (
                    <div key={section.id} className="border-b border-slate-200 pb-3 mb-3">
                      <span className="font-black text-[9px] text-slate-400 uppercase block mb-1">CHECKLIST E AVARIAS REGISTRADAS</span>
                      
                      <div className="space-y-1.5 font-semibold text-[10px]">
                        {mockOSData.checklist.map((chk, idx) => (
                          <div key={idx} className="flex items-center justify-between text-slate-700 p-1 rounded hover:bg-slate-50">
                            <span>{chk.name}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                              chk.status === "ok" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                            }`}>
                              {chk.status === "ok" ? "OK" : "Atenção"}
                            </span>
                          </div>
                        ))}

                        {/* Damage mapping simulation */}
                        <div className="mt-2.5 p-2 bg-rose-50/50 border border-rose-200/50 rounded-lg">
                          <span className="text-[8px] text-rose-500 font-black uppercase tracking-wider block mb-1">Mapeamento Visual de Avarias</span>
                          <div className="grid grid-cols-3 gap-2 items-center">
                            <img src={mockOSData.avarias.foto} className="w-12 h-12 object-cover rounded border border-rose-200 shrink-0" />
                            <div className="col-span-2 text-[8px] leading-relaxed text-slate-500">
                              <span>{mockOSData.avarias.obs}</span>
                              <span className="block font-bold mt-0.5">Resp: {mockOSData.avarias.responsavel}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                // 5. SERVICES & PRODUCTS TABLE
                if (section.id === "itens") {
                  return (
                    <div key={section.id} className="border-b border-slate-200 pb-3 mb-3">
                      <span className="font-black text-[9px] text-slate-400 uppercase block mb-1.5">DESCRIÇÃO DOS ITENS</span>
                      <table className="w-full text-left border-collapse font-semibold">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 text-[8px] uppercase font-black">
                            <th className="pb-1">Item</th>
                            <th className="pb-1 text-center">Qtd</th>
                            <th className="pb-1 text-right">Unitário</th>
                            <th className="pb-1 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-[10.5px]">
                          {/* Services */}
                          {previewTemplate === "os" && mockOSData.servicos.map((srv, idx) => (
                            <tr key={idx} className="text-slate-800">
                              <td className="py-1.5">
                                <span className="font-extrabold block">{srv.name}</span>
                                <span className="text-[8px] text-slate-400 uppercase font-black">Serviço</span>
                              </td>
                              <td className="py-1.5 text-center font-mono">{srv.qtd}</td>
                              <td className="py-1.5 text-right font-mono">R$ {srv.unit.toFixed(2)}</td>
                              <td className="py-1.5 text-right font-mono font-extrabold">R$ {srv.total.toFixed(2)}</td>
                            </tr>
                          ))}

                          {/* Products */}
                          {mockOSData.produtos.map((prod, idx) => (
                            <tr key={idx} className="text-slate-800">
                              <td className="py-1.5">
                                <span className="font-extrabold block">{prod.name}</span>
                                <span className="text-[8px] text-slate-400 uppercase font-black">
                                  Produto {prod.lote ? `• Lote: ${prod.lote}` : ""}
                                </span>
                              </td>
                              <td className="py-1.5 text-center font-mono">{prod.qtd}</td>
                              <td className="py-1.5 text-right font-mono font-bold text-slate-500">R$ {prod.unit.toFixed(2)}</td>
                              <td className="py-1.5 text-right font-mono font-extrabold text-slate-900">R$ {prod.total.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                // 6. RESUMO FINANCEIRO
                if (section.id === "financeiro") {
                  return (
                    <div key={section.id} className="border-b border-slate-200 pb-3 mb-3 flex justify-end">
                      <div className="w-48 text-[10px] space-y-1 font-semibold text-slate-500">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span className="font-mono text-slate-700">R$ {previewTemplate === "os" ? mockOSData.financeiro.subtotal.toFixed(2) : "179.80"}</span>
                        </div>
                        {(previewTemplate === "os" ? mockOSData.financeiro.desconto : 0) > 0 && (
                          <div className="flex justify-between text-rose-500">
                            <span>Descontos / Cupons:</span>
                            <span className="font-mono">- R$ {mockOSData.financeiro.desconto.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="h-px bg-slate-200 my-1" />
                        <div className="flex justify-between font-black text-[12px] text-slate-900">
                          <span>TOTAL:</span>
                          <span className="font-mono" style={{ color: settings.corPrimaria }}>
                            R$ {previewTemplate === "os" ? mockOSData.financeiro.total.toFixed(2) : "179.80"}
                          </span>
                        </div>

                        {/* Loyalty rewards info built-in */}
                        {previewTemplate === "os" && (
                          <div className="bg-emerald-50 text-emerald-800 p-1.5 rounded text-[8px] font-black uppercase mt-1.5 text-center tracking-wide flex items-center justify-center gap-1">
                            <Zap className="w-3 h-3 fill-emerald-800/10 shrink-0" />
                            Gera + R$ {mockOSData.financeiro.cashbackEarn.toFixed(2)} de Cashback!
                          </div>
                        )}
                        
                        <div className="flex justify-between text-[8px] font-black uppercase text-slate-400 mt-2">
                          <span>PAGAMENTO:</span>
                          <span className="text-emerald-600">PAGO ({mockOSData.financeiro.formaPagamento})</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                // 7. ASSINATURA
                if (section.id === "assinatura" && settings.exibirAssinatura) {
                  return (
                    <div key={section.id} className="border-b border-slate-200 pb-6 mb-4 grid grid-cols-2 gap-4 text-center text-[8px] font-bold text-slate-400 mt-4">
                      <div className="space-y-1">
                        <div className="h-8 border-b border-slate-200" />
                        <span>Assinatura do Cliente</span>
                      </div>
                      <div className="space-y-1">
                        <div className="h-8 border-b border-slate-200" />
                        <span>Assinatura do Operador</span>
                      </div>
                    </div>
                  );
                }

                // 8. RODAPÉ E TERMOS DE GARANTIA
                if (section.id === "rodape") {
                  return (
                    <div key={section.id} className="space-y-3.5 mt-4">
                      {settings.exibirGarantia && (
                        <div className="p-2 bg-slate-50 border border-slate-100 rounded text-slate-500 font-semibold text-[8px] leading-relaxed">
                          <span className="font-black text-slate-800 uppercase block mb-0.5">POLÍTICA DE GARANTIA</span>
                          <span>{settings.garantiaTexto}</span>
                        </div>
                      )}

                      {settings.exibirTermos && (
                        <div className="p-2 bg-slate-50 border border-slate-100 rounded text-slate-500 font-semibold text-[8px] leading-relaxed">
                          <span className="font-black text-slate-800 uppercase block mb-0.5">TERMOS E RESPONSABILIDADE</span>
                          <span>{settings.termosTexto}</span>
                        </div>
                      )}

                      {settings.exibirQRCode && (
                        <div className="flex flex-col items-center justify-center p-3 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 space-y-1 mt-3">
                          <QrCode className="w-16 h-16 text-slate-900" />
                          <span className="text-[7.5px] text-slate-400 block font-bold font-mono tracking-widest uppercase mt-1">EAN-{mockOSData.id}</span>
                          <span className="text-[7px] text-slate-400 block">Escaneie para consultar os status e fotos online</span>
                        </div>
                      )}

                      {settings.exibirCodigoBarras && (
                        <div className="flex flex-col items-center justify-center py-2 mt-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                          {/* Simulated Barcode */}
                          <div className="flex gap-0.5 items-center justify-center h-8 w-40">
                            {[2,4,1,3,1,4,2,3,1,2,4,1,3,1,2,1,4,2,3,1,2,4,3,1,2,3].map((w, i) => (
                              <div key={i} className="bg-slate-900 h-full" style={{ width: `${w}px` }} />
                            ))}
                          </div>
                          <span className="text-[7px] font-mono font-black tracking-widest text-slate-400 block mt-1">{settings.codigoBarrasTexto}</span>
                        </div>
                      )}

                      {settings.exibirAgradecimento && (
                        <div className="text-center font-bold text-[9.5px] text-slate-800 block mt-2">
                          "{settings.agradecimentoTexto}"
                        </div>
                      )}

                      <div className="text-center text-[7.5px] text-slate-400 font-medium border-t border-slate-100 pt-3 mt-4">
                        <span>{settings.rodapePersonalizado}</span>
                        <span className="block mt-0.5 font-mono">ERP AUTOMOTIVE CLOUD SYSTEM v1.0 • AUTO-GERADO</span>
                      </div>
                    </div>
                  );
                }

                return null;
              })}

            </div>

          </div>

        </div>

      </div>

      {/* DISPATCH/SEND DIGITAL SIMULATOR MODAL */}
      <AnimatePresence>
        {digitalModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-850"
            >
              <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Share2 className="w-4.5 h-4.5 text-blue-500" /> Disparador de Comprovantes
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Envio automático simulado ao canal selecionado.</p>
                </div>
                <button
                  onClick={() => setDigitalModalOpen(false)}
                  className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400"
                >
                  ✕
                </button>
              </div>

              {sendingState === "idle" && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block pl-0.5">
                      {simulatedPlatform === "email" ? "E-mail do Destinatário" : "Número de Telefone"}
                    </label>
                    <input
                      type="text"
                      value={simulatedInput}
                      onChange={(e) => setSimulatedInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850 text-xs text-slate-500 leading-relaxed font-semibold">
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Conteúdo da Mensagem:</span>
                    <span>
                      {simulatedPlatform === "whatsapp" && `Olá ${mockOSData.cliente.nome}, sua OS #${mockOSData.id} foi concluída! Acesse o comprovante completo, fotos das avarias e checklist clicando no link seguro: https://shn.me/os-872`}
                      {simulatedPlatform === "email" && `Prezado(a) ${mockOSData.cliente.nome}, enviamos em anexo a nota de serviços e checklist técnico de seu veículo BMW 320i. Atenciosamente, ${settings.nomeFantasia}.`}
                      {simulatedPlatform === "sms" && `AutoShine: ${mockOSData.cliente.nome}, seu veiculo BMW placa ${mockOSData.veiculo.placa} esta pronto. Veja o comprovante: https://shn.me/os-872`}
                      {simulatedPlatform === "portal" && `Upload seguro do checklist de entrada efetuado no Portal de Acompanhamento do Cliente.`}
                    </span>
                  </div>

                  <button
                    onClick={handleConfirmSend}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-blue-500/15"
                  >
                    Confirmar e Enviar Mensagem
                  </button>
                </div>
              )}

              {sendingState === "sending" && (
                <div className="py-8 text-center space-y-3">
                  <RefreshCw className="w-10 h-10 text-blue-500 animate-spin mx-auto" />
                  <span className="text-xs font-bold text-slate-400 block">Processando disparo e autenticando via gateway...</span>
                </div>
              )}

              {sendingState === "success" && (
                <div className="py-8 text-center space-y-4">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl">
                    ✓
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-black text-slate-900 dark:text-white block uppercase">Mensagem Disparada!</span>
                    <span className="text-[10px] text-slate-400 font-medium block">O comprovante digital foi entregue e arquivado no histórico de auditoria.</span>
                  </div>
                  
                  <button
                    onClick={() => setDigitalModalOpen(false)}
                    className="px-6 py-2 bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs rounded-xl hover:bg-slate-850"
                  >
                    Fechar
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
