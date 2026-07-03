/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Sparkles,
  CheckCircle,
  TrendingUp,
  Calendar,
  Users,
  Car,
  FileText,
  DollarSign,
  Shield,
  Clock,
  ArrowRight,
  MessageSquare,
  Play,
  HelpCircle,
  Menu,
  X,
  ChevronDown,
  Award,
  ChevronUp,
  Check
} from "lucide-react";

interface LandingPageProps {
  onStartSignUp: (selectedPlan?: "basic" | "pro" | "premium") => void;
  onNavigateLogin: () => void;
}

export default function LandingPage({ onStartSignUp, onNavigateLogin }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const benefits = [
    {
      title: "Controle Financeiro",
      desc: "Fluxo de caixa completo, contas a pagar/receber e relatórios de lucratividade em tempo real.",
      icon: DollarSign,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40"
    },
    {
      title: "Agenda Inteligente",
      desc: "Evite furos de horário com nossa agenda dinâmica em blocos integrada com lembretes automáticos.",
      icon: Calendar,
      color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40"
    },
    {
      title: "Ordens de Serviço e Checklist",
      desc: "Checklist com mapa do veículo, marcação de avarias por toque e assinatura digital do cliente.",
      icon: FileText,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40"
    },
    {
      title: "CRM e Fidelidade",
      desc: "Pontuação por lavagem, histórico de serviços por placa e disparos de cupons exclusivos.",
      icon: Users,
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
    },
    {
      title: "Controle de Estoque",
      desc: "Evite desperdício ou desabastecimento de produtos com o nosso PDV ágil e avisos de estoque mínimo.",
      icon: TrendingUp,
      color: "text-rose-500 bg-rose-50 dark:bg-rose-950/40"
    },
    {
      title: "Comissão de Colaboradores",
      desc: "Cálculo 100% automático de comissões por lavador, polidor ou detalhador de acordo com o serviço.",
      icon: Award,
      color: "text-violet-500 bg-violet-50 dark:bg-violet-950/40"
    }
  ];

  const plans = [
    {
      id: "basic",
      name: "Plano Start",
      price: "R$ 99",
      period: "/mês",
      desc: "Para pequenos lava rápidos que estão começando a se organizar.",
      features: [
        "Até 2 usuários inclusos",
        "Agenda integrada de lavagens",
        "Controle de clientes e veículos",
        "Ordens de serviço básicas",
        "Controle financeiro simples",
        "Suporte por E-mail"
      ],
      limits: "Limite: Até 150 serviços/mês",
      badge: "Iniciante",
      popular: false
    },
    {
      id: "pro",
      name: "Plano Pro Studio",
      price: "R$ 189",
      period: "/mês",
      desc: "O plano perfeito para centros de estética e estúdios de detalhamento.",
      features: [
        "Até 5 usuários inclusos",
        "Agenda em tempo real",
        "Checklist digital de avarias",
        "Assinatura digital no celular/tablet",
        "Gestão de estoque e alertas mínimos",
        "Comissões automatizadas",
        "CRM com programa fidelidade",
        "Suporte Prioritário via WhatsApp"
      ],
      limits: "Limite: Até 500 serviços/mês",
      badge: "Mais Vendido",
      popular: true
    },
    {
      id: "premium",
      name: "Plano Premium ERP",
      price: "R$ 299",
      period: "/mês",
      desc: "SaaS completo com todos os recursos, ideal para redes ou grandes estúdios.",
      features: [
        "Usuários ilimitados",
        "Tudo do Plano Pro",
        "Checklists avançados ilimitados",
        "PDV Checkout completo",
        "Mapeamento de faturamento por gráficos",
        "Logs de segurança e auditoria (LGPD)",
        "Suporte Gerencial Dedicado (Call)",
        "Multitransações e exportações ilimitadas"
      ],
      limits: "Limite: Serviços ilimitados",
      badge: "Completo",
      popular: false
    }
  ];

  const faqs = [
    {
      q: "O sistema funciona em celular ou tablet?",
      a: "Sim! O ERP é 100% responsivo e otimizado para celulares e tablets. Você pode inclusive fazer o checklist e coletar a assinatura do cliente na rampa usando um celular ou iPad."
    },
    {
      q: "Como funciona a assinatura digital no checklist?",
      a: "Assim que o carro dá entrada, você preenche o checklist (avarias, nível de combustível). O cliente pode assinar direto na tela do seu tablet ou celular com o dedo, e o PDF final é gerado instantaneamente."
    },
    {
      q: "Posso gerenciar o faturamento de mais de uma empresa?",
      a: "Sim. Nossa plataforma é multi-tenant e multiempresa. Se você gerencia filiais, cada uma pode ter seu banco de dados totalmente isolado, mas com controle unificado se desejar."
    },
    {
      q: "Os dados dos meus clientes estão seguros?",
      a: "Com certeza. Nossos servidores contam com backups diários automáticos, criptografia avançada de ponta a ponta e total conformidade com a LGPD (Lei Geral de Proteção de Dados)."
    },
    {
      q: "Existe taxa de fidelidade ou multa de cancelamento?",
      a: "Nenhuma! Nossos planos são mensais sem qualquer fidelidade. Você pode contratar, alterar seu plano ou cancelar a qualquer momento sem nenhuma burocracia ou cobrança surpresa."
    }
  ];

  const testimonials = [
    {
      name: "Thiago Ferrari",
      role: "Proprietário da Ferrari Car Care",
      text: "Antes do sistema, eu me perdia nos cadernos de agendamentos e esquecia de cobrar comissão dos polidores. Hoje controlo tudo na tela do meu iPad em segundos.",
      stars: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80"
    },
    {
      name: "Aline Mendes",
      role: "Gerente do EcoWash Campinas",
      text: "O programa fidelidade mudou nosso negócio. Os clientes adoram acumular pontos e voltar para ganhar a lavagem grátis. Nosso ticket médio subiu 35%!",
      stars: 5,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80"
    }
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 min-h-screen selection:bg-blue-600 selection:text-white transition-colors duration-300">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-50 glass border-b border-slate-200/80 dark:border-slate-900 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/20">
              <Car className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent">
                AUTOSHINE
              </span>
              <span className="text-[10px] block font-semibold text-slate-400 tracking-widest mt-[-2px]">
                ERP SAAS
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#beneficios" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Benefícios</a>
            <a href="#recursos" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Funcionalidades</a>
            <a href="#depoimentos" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Depoimentos</a>
            <a href="#planos" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Planos</a>
            <a href="#faq" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={onNavigateLogin}
              className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-3 py-2 rounded-lg"
            >
              Entrar
            </button>
            <button
              onClick={() => onStartSignUp()}
              className="text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Experimentar Grátis
            </button>
          </div>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden glass border-b border-slate-200 dark:border-slate-900 px-4 pt-2 pb-6 flex flex-col gap-4 animate-fadeIn">
            <a
              href="#beneficios"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium hover:text-blue-600 dark:hover:text-blue-400 py-1"
            >
              Benefícios
            </a>
            <a
              href="#recursos"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium hover:text-blue-600 dark:hover:text-blue-400 py-1"
            >
              Funcionalidades
            </a>
            <a
              href="#depoimentos"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium hover:text-blue-600 dark:hover:text-blue-400 py-1"
            >
              Depoimentos
            </a>
            <a
              href="#planos"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium hover:text-blue-600 dark:hover:text-blue-400 py-1"
            >
              Planos
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium hover:text-blue-600 dark:hover:text-blue-400 py-1"
            >
              FAQ
            </a>
            <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateLogin();
                }}
                className="w-full text-center py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 font-medium"
              >
                Entrar
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartSignUp();
                }}
                className="w-full text-center py-2.5 rounded-xl bg-blue-600 text-white font-medium"
              >
                Experimentar Grátis
              </button>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-32">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none overflow-hidden opacity-50 dark:opacity-20">
          <div className="absolute -top-40 left-10 w-96 h-96 bg-blue-400 rounded-full blur-3xl animate-pulse duration-[10s]" />
          <div className="absolute top-20 right-10 w-96 h-96 bg-indigo-500 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            O ERP mais completo e fluido do mercado
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight text-slate-900 dark:text-white">
            Domine a Gestão da sua <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent">
              Estética Automotiva
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mt-6 leading-relaxed">
            Abandone os papéis e planilhas confusas. Agenda em blocos, checklists fotográficos de avarias, PDV, comissões de lavadores e fluxo de caixa completo em um único sistema multiempresa.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <button
              onClick={() => onStartSignUp("pro")}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 group hover:scale-105 active:scale-95"
            >
              Criar Conta Grátis
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="https://wa.me/5511987654321?text=Ol%C3%A1!%20Gostaria%20de%20saber%20mais%20sobre%20o%20SaaS%20de%20Est%C3%A9tica%20Automotiva."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
              Falar no WhatsApp
            </a>
          </div>

          {/* MOCKUP OF SYSTEM TOUR / FLOATING LAYOUT */}
          <div className="mt-16 md:mt-24 relative max-w-5xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-900 shadow-2xl overflow-hidden group bg-slate-900">
            {/* Window header */}
            <div className="h-10 bg-slate-100 dark:bg-slate-900 flex items-center px-4 gap-2 border-b border-slate-200 dark:border-slate-800">
              <div className="w-3 h-3 rounded-full bg-rose-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <div className="text-xs text-slate-400 mx-auto font-medium pr-10">Autoshine ERP Cloud Platform</div>
            </div>
            
            {/* Simulated Video/Screenshots with CTA */}
            <div className="relative aspect-[16/9] w-full flex items-center justify-center bg-slate-950">
              <img
                src="https://images.unsplash.com/photo-1616788494707-ec28f08d05a1?w=1200&auto=format&fit=crop&q=80"
                alt="Car Detailing Dashboard Mockup"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              
              {/* Floating Widgets Demonstration in CSS for premium feel */}
              <div className="absolute top-6 left-6 hidden md:block bg-slate-900/90 border border-slate-800 p-4 rounded-xl text-left shadow-lg backdrop-blur animate-bounce duration-[6s]">
                <div className="text-xs text-slate-400 font-semibold">Faturamento de Hoje</div>
                <div className="text-lg font-bold text-emerald-400">R$ 1.835,00</div>
                <div className="text-[10px] text-emerald-400">▲ +12% vs. ontem</div>
              </div>

              <div className="absolute bottom-12 right-6 hidden md:block bg-slate-900/90 border border-slate-800 p-4 rounded-xl text-left shadow-lg backdrop-blur">
                <div className="text-xs text-slate-400 font-semibold">Carros na Rampa</div>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                  <span className="text-xs text-slate-200 font-medium">BMW 320i • Polimento</span>
                </div>
              </div>

              {/* Central Play/Interactive button */}
              <div className="relative z-10 text-center px-4 max-w-lg">
                <button
                  onClick={() => onStartSignUp()}
                  className="w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-all mx-auto mb-4 group"
                >
                  <Play className="w-6 h-6 fill-white ml-1" />
                </button>
                <h3 className="font-bold text-lg md:text-xl text-white">Veja a Plataforma em Produção</h3>
                <p className="text-slate-400 text-xs md:text-sm mt-1">Multiempresa, relatórios de comissões, checklists e fluxo financeiro integrados para alavancar seu negócio.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section id="beneficios" className="py-20 bg-white dark:bg-slate-900/50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Feito sob medida para profissionais de Detalhamento
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
              Diga adeus ao descontrole. Desenvolvemos o sistema ideal para organizar todas as frentes da sua empresa de estética automotiva.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
            {benefits.map((b, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 transition-all hover:shadow-md hover:scale-[1.01]"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${b.color}`}>
                  <b.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">{b.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DETAILED FEATURES MOCK CARDS */}
      <section id="recursos" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest block mb-2">ENTRADA E SAÍDA</span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                Checklist Digital Fotográfico & <br />Assinatura Digital no Tablet
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
                Proteja-se contra falsas acusações de avarias. Nosso módulo de checklist permite que você faça a vistoria de entrada do carro, marque os amassados ou riscos tocando na representação visual do veículo, tire fotos das avarias e colete a assinatura do cliente na mesma hora.
              </p>
              <ul className="mt-6 space-y-3 font-medium">
                <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Mapeamento de riscos e amassados por setor
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Controle de nível de combustível e quilometragem
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Coleta de assinatura digital direto na rampa de lavagem
                </li>
              </ul>
            </div>
            
            <div className="mt-12 lg:mt-0 bg-slate-100 dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md">
              <div className="bg-white dark:bg-slate-950 rounded-xl p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Checklist de Entrada #1024</h4>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-500 font-semibold">Corolla Altis Prata</span>
                </div>
                
                {/* Visual mock checklist status lines */}
                <div className="space-y-3 mb-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Pintura e Polimento</span>
                    <span className="px-2 py-0.5 rounded font-bold bg-rose-500/15 text-rose-500 text-[10px]">Risco no Capô</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Vidros / Retrovisores</span>
                    <span className="px-2 py-0.5 rounded font-bold bg-emerald-500/15 text-emerald-500 text-[10px]">OK</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Nível de Combustível</span>
                    <span className="font-bold text-slate-600 dark:text-slate-300 text-[11px]">1/2 Tanque</span>
                  </div>
                </div>

                <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-lg p-3 text-center mb-4">
                  <span className="text-[10px] text-slate-400 block mb-2 font-mono">Assinatura Digital Coletada</span>
                  <div className="h-10 flex items-center justify-center">
                    {/* Simulated SVG Signature scribble */}
                    <svg className="w-40 h-6 text-blue-500" viewBox="0 0 100 20" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M10,12 C20,5 30,18 45,6 C60,2 75,15 90,8" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
                
                <button
                  onClick={() => onStartSignUp()}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-850 dark:bg-slate-900 dark:hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  Experimentar Checklist Completo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section id="depoimentos" className="py-20 bg-white dark:bg-slate-900/40 border-y border-slate-200/50 dark:border-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest block mb-2">QUEM USA, RECOMENDA</span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Depoimentos Reais de Clientes</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Dono de estúdios e estéticas de sucesso contam como o sistema transformou seus negócios.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mt-12">
            {testimonials.map((t, idx) => (
              <div key={idx} className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm text-left">
                <div className="flex gap-1 text-amber-400 mb-4">
                  {[...Array(t.stars)].map((_, i) => (
                    <Sparkles key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-600 dark:text-slate-300 italic text-base leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-11 h-11 rounded-full object-cover" />
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{t.name}</h4>
                    <span className="text-xs text-slate-400">{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING PLANS */}
      <section id="planos" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Planos Transparentes e Sem Surpresas
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
              Escolha o plano ideal para a sua estrutura atual. Todos os planos dão acesso gratuito de testes para que você decida com calma.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
            {plans.map((p) => (
              <div
                key={p.id}
                className={`rounded-3xl border p-8 flex flex-col justify-between relative transition-all ${
                  p.popular
                    ? "border-blue-600 dark:border-blue-500 bg-white dark:bg-slate-900 shadow-xl scale-[1.02]"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50"
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                    {p.badge}
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{p.name}</h3>
                  <p className="text-xs text-slate-400 mb-6">{p.desc}</p>
                  
                  <div className="flex items-baseline mb-6">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{p.price}</span>
                    <span className="text-slate-400 text-sm font-semibold ml-1">{p.period}</span>
                  </div>

                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-6">{p.limits}</p>
                  
                  <div className="h-px bg-slate-200 dark:bg-slate-800 mb-6" />

                  <ul className="space-y-3.5 mb-8">
                    {p.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onStartSignUp(p.id as any)}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-[1.01] active:scale-[0.99] ${
                    p.popular
                      ? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
                      : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-white"
                  }`}
                >
                  Experimentar Grátis
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-20 bg-white dark:bg-slate-900/50 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Perguntas Frequentes (FAQ)</h2>
            <p className="text-slate-400 mt-2">Dúvidas rápidas sobre nossa plataforma e recursos.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-slate-200/80 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900 overflow-hidden"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full px-6 py-5 text-left flex justify-between items-center font-bold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? <ChevronUp className="w-5 h-5 text-blue-500" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-200/50 dark:border-slate-850">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA HEADER */}
      <section className="py-20 relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500 rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Pronto para elevar o padrão da sua Estética Automotiva?</h2>
          <p className="text-slate-300 mt-4 text-base md:text-lg max-w-xl mx-auto">
            Cadastre sua empresa em menos de 1 minuto e mude sua rotina financeira e de serviços imediatamente.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onStartSignUp("pro")}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all hover:scale-105 active:scale-95"
            >
              Criar Conta Grátis
            </button>
            <a
              href="https://wa.me/5511987654321?text=Quero%20falar%20com%20um%20atendente%20sobre%20o%20SaaS%20Autoshine."
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold border border-slate-750 transition-all flex items-center justify-center gap-2"
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-12 text-sm border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow">
              <Car className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-200">AUTOSHINE ERP</span>
          </div>
          
          <div className="flex items-center gap-6">
            <a href="#beneficios" className="hover:text-white transition-colors">Termos de Uso</a>
            <a href="#recursos" className="hover:text-white transition-colors">Privacidade (LGPD)</a>
            <a href="#faq" className="hover:text-white transition-colors">Suporte</a>
          </div>

          <p>© {new Date().getFullYear()} Autoshine Cloud. Todos os direitos reservados. CNPJ: 12.345.678/0001-90</p>
        </div>
      </footer>
    </div>
  );
}
