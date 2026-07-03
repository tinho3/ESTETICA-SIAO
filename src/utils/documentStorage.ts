/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CompanyDocSettings {
  // Informações da Empresa
  logoPrincipal: string; // Base64 or URL
  logoDark: string; // Base64 or URL
  favicon: string; // Base64 or URL
  empresaNome: string;
  nomeFantasia: string;
  razaoSocial: string;
  cnpj: string;
  inscricaoEstadual: string;
  inscricaoMunicipal: string;
  endereco: string;
  cep: string;
  cidade: string;
  estado: string;
  pais: string;
  telefone: string;
  whatsapp: string;
  email: string;
  website: string;
  redesSociais: { platform: string; handle: string }[];

  // Identidade Visual
  corPrimaria: string;
  corSecundaria: string;
  corDestaque: string;
  corBotoes: string;
  corRelatorios: string;
  rodapePersonalizado: string;

  // Configuração de Documentos
  exibirLogomarca: boolean;
  exibirSlogan: boolean;
  sloganTexto: string;
  exibirQRCode: boolean;
  exibirRedesSociais: boolean;
  exibirObservacoes: boolean;
  observacoesTexto: string;
  exibirAssinatura: boolean;
  exibirGarantia: boolean;
  garantiaTexto: string;
  exibirTermos: boolean;
  termosTexto: string;
  exibirAgradecimento: boolean;
  agradecimentoTexto: string;
  exibirFiscais: boolean;
  tamanhoImpressao: "58mm" | "80mm" | "A4";
  modeloSelecionado: "termico_58" | "termico_80" | "a4_retrato" | "a4_paisagem" | "pdf_digital";

  // Personalização de Posição & Elementos (Visual Editor)
  posicoes: {
    cabecalho: number; // Order index or visibility height
    cliente: number;
    veiculo: number;
    checklist: number;
    itens: number;
    financeiro: number;
    assinatura: number;
    rodape: number;
  };
  fonteFamilia: "Inter" | "Space Grotesk" | "JetBrains Mono" | "Outfit";
  tamanhoFonte: "small" | "medium" | "large";
  exibirCodigoBarras: boolean;
  codigoBarrasTexto: string;

  // S3 Cloud Storage Integration Settings
  usarS3Logo?: boolean;
  s3AccessKey?: string;
  s3SecretKey?: string;
  s3Region?: string;
  s3BucketName?: string;
  s3Endpoint?: string;
}

const STORAGE_PREFIX = "erp_automotive_doc_settings_";

export const getInitialDocSettings = (tenantId: string): CompanyDocSettings => {
  const local = localStorage.getItem(`${STORAGE_PREFIX}${tenantId}`);
  if (local) {
    try {
      return JSON.parse(local);
    } catch (e) {
      console.error("Erro ao analisar configurações de documentos", e);
    }
  }

  // Fallback defaults based on tenant
  const isElite = tenantId === "tenant-1";
  
  return {
    logoPrincipal: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
    logoDark: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
    favicon: "",
    empresaNome: isElite ? "Elite Car Detailing LTDA" : "Lava Jato Express S/A",
    nomeFantasia: isElite ? "Elite Car Detailing" : "Lava Jato Express",
    razaoSocial: isElite ? "Elite Detalhamento Automotivo LTDA" : "Lava Express Serviços de Limpeza S/A",
    cnpj: isElite ? "12.345.678/0001-90" : "98.765.432/0001-10",
    inscricaoEstadual: "111.222.333.444",
    inscricaoMunicipal: "555.666.777",
    endereco: isElite ? "Av. das Nações Unidas, 12500 - Brooklin, São Paulo - SP" : "Rua das Amoreiras, 450 - Centro, Campinas - SP",
    cep: isElite ? "04578-000" : "13010-000",
    cidade: isElite ? "São Paulo" : "Campinas",
    estado: isElite ? "SP" : "SP",
    pais: "Brasil",
    telefone: isElite ? "(11) 98765-4321" : "(19) 99888-7766",
    whatsapp: isElite ? "5511987654321" : "5519998887766",
    email: isElite ? "contato@elitedetailing.com.br" : "suporte@lavaexpress.com",
    website: isElite ? "www.elitedetailing.com.br" : "www.lavaexpress.com",
    redesSociais: [
      { platform: "Instagram", handle: isElite ? "@elitedetailing" : "@lavaexpress" },
      { platform: "Facebook", handle: isElite ? "elitedetailing" : "lavaexpress" }
    ],

    corPrimaria: isElite ? "#0f172a" : "#1e3a8a",
    corSecundaria: isElite ? "#3b82f6" : "#10b981",
    corDestaque: "#f59e0b",
    corBotoes: isElite ? "#2563eb" : "#059669",
    corRelatorios: "#475569",
    rodapePersonalizado: "Autoshine ERP - Gestão Automotiva Inteligente",

    exibirLogomarca: true,
    exibirSlogan: true,
    sloganTexto: isElite ? "O brilho que seu veículo merece." : "Rápido, limpo e ecológico.",
    exibirQRCode: true,
    exibirRedesSociais: true,
    exibirObservacoes: true,
    observacoesTexto: "Garantia estendida de 90 dias para vitrificação de pintura. Lavagem simples não possui cobertura para marcas de asfalto pré-existentes.",
    exibirAssinatura: true,
    exibirGarantia: true,
    garantiaTexto: "A garantia cobre defeitos de aplicação de produtos químicos por 30 dias. Serviços de martelinho possuem garantia de 6 meses.",
    exibirTermos: true,
    termosTexto: "Ao assinar este documento, o cliente concorda que o veículo foi entregue nas condições especificadas no checklist de entrada e autoriza a realização dos serviços descritos acima.",
    exibirAgradecimento: true,
    agradecimentoTexto: "Agradecemos a preferência! Volte sempre para manter seu veículo protegido.",
    exibirFiscais: true,
    tamanhoImpressao: "80mm",
    modeloSelecionado: "termico_80",

    posicoes: {
      cabecalho: 1,
      cliente: 2,
      veiculo: 3,
      checklist: 4,
      itens: 5,
      financeiro: 6,
      assinatura: 7,
      rodape: 8
    },
    fonteFamilia: "Inter",
    tamanhoFonte: "medium",
    exibirCodigoBarras: true,
    codigoBarrasTexto: "7891234567890",
    usarS3Logo: false,
    s3AccessKey: "",
    s3SecretKey: "",
    s3Region: "us-east-1",
    s3BucketName: "erp-automotive-assets",
    s3Endpoint: "https://s3.us-east-1.amazonaws.com"
  };
};

export const saveDocSettings = (tenantId: string, settings: CompanyDocSettings) => {
  localStorage.setItem(`${STORAGE_PREFIX}${tenantId}`, JSON.stringify(settings));
};
