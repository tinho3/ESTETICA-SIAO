/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { CompanyDocSettings, getInitialDocSettings } from "./documentStorage";
import { ServiceOrder, Client, Vehicle, ServiceItem, ProductItem } from "../types";

export const printServiceOrderReceipt = (
  order: ServiceOrder,
  client: Client | undefined,
  vehicle: Vehicle | undefined,
  tenantId: string
) => {
  const settings = getInitialDocSettings(tenantId);
  
  // Arrange elements according to settings.posicoes
  const sections = [
    { id: "cabecalho", label: "Cabeçalho" },
    { id: "cliente", label: "Cliente" },
    { id: "veiculo", label: "Veículo" },
    { id: "checklist", label: "Checklist" },
    { id: "itens", label: "Itens" },
    { id: "financeiro", label: "Financeiro" },
    { id: "assinatura", label: "Assinatura" },
    { id: "rodape", label: "Rodapé" }
  ].sort((a, b) => {
    return (settings.posicoes[a.id as keyof typeof settings.posicoes] || 0) - 
           (settings.posicoes[b.id as keyof typeof settings.posicoes] || 0);
  });

  const widthStyle = settings.tamanhoImpressao === "58mm" ? "210px" : settings.tamanhoImpressao === "80mm" ? "290px" : "100%";
  const isA4 = settings.tamanhoImpressao === "A4";

  // Build clean print-friendly HTML string
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Imprimir OS #${order.id}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@500;700;900&family=JetBrains+Mono:wght@400;700&family=Outfit:wght@400;600;800&display=swap');
        
        body {
          margin: 0;
          padding: ${isA4 ? "40px" : "10px"};
          font-family: ${
            settings.fonteFamilia === "Space Grotesk" ? "'Space Grotesk', sans-serif" :
            settings.fonteFamilia === "JetBrains Mono" ? "'JetBrains Mono', monospace" :
            settings.fonteFamilia === "Outfit" ? "'Outfit', sans-serif" :
            "'Inter', sans-serif"
          };
          color: #0f172a;
          background-color: #ffffff;
          font-size: ${
            settings.tamanhoFonte === "small" ? "10px" :
            settings.tamanhoFonte === "large" ? "13px" :
            "11.5px"
          };
          line-height: 1.4;
          width: ${widthStyle};
          margin-left: auto;
          margin-right: auto;
        }

        @media print {
          body {
            padding: 0;
            width: 100%;
          }
          @page {
            margin: 0.5cm;
          }
        }

        .primary-color {
          color: ${settings.corPrimaria};
        }
        
        .border-color {
          border-color: ${settings.corPrimaria};
        }

        .section-title {
          font-size: 9px;
          font-weight: 900;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
          margin-top: 12px;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 2px;
        }

        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .grid-4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
        }

        .card {
          background-color: #f8fafc;
          border: 1px solid #f1f5f9;
          padding: 8px;
          border-radius: 6px;
        }

        .bold {
          font-weight: 700;
        }

        .black {
          font-weight: 950;
        }

        .text-right {
          text-align: right;
        }

        .text-center {
          text-align: center;
        }

        .uppercase {
          text-transform: uppercase;
        }

        .italic {
          font-style: italic;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 6px;
        }

        th {
          font-size: 8px;
          font-weight: 900;
          color: #94a3b8;
          text-transform: uppercase;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 4px;
          text-align: left;
        }

        td {
          padding: 6px 0;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: top;
        }

        .font-mono {
          font-family: 'JetBrains Mono', monospace;
        }

        .flex {
          display: flex;
        }

        .justify-between {
          justify-content: space-between;
        }

        .align-center {
          align-items: center;
        }

        .signature-line {
          border-bottom: 1px solid #cbd5e1;
          height: 35px;
          margin-bottom: 4px;
        }

        .barcode-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: 15px;
          border: 1px dashed #e2e8f0;
          padding: 8px;
          border-radius: 8px;
          background-color: #fafafa;
        }

        .barcode-bars {
          display: flex;
          height: 30px;
          align-items: center;
        }

        .barcode-bar {
          background-color: #000000;
          height: 100%;
        }

        .qr-placeholder {
          font-size: 40px;
          margin-bottom: 4px;
        }
      </style>
    </head>
    <body>
  `;

  // Staggered sections based on priority order
  sections.forEach((section) => {
    
    // CABECALHO
    if (section.id === "cabecalho") {
      html += `
        <div style="border-bottom: 2px solid ${settings.corPrimaria}; padding-bottom: 8px; margin-bottom: 12px;">
          <div class="flex justify-between align-center">
            <div>
              ${settings.exibirLogomarca && settings.logoPrincipal ? 
                `<img src="${settings.logoPrincipal}" style="height: 35px; max-width: 130px; object-fit: contain; border-radius: 4px;" />` : 
                `<div style="width: 32px; height: 32px; background-color: ${settings.corPrimaria}; color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; border-radius: 6px; font-size: 14px;">${settings.nomeFantasia.charAt(0)}</div>`
              }
            </div>
            <div class="text-right">
              <span class="bold uppercase" style="font-size: 8px; color: #94a3b8;">ORDEM DE SERVIÇO</span>
              <div class="font-mono bold" style="font-size: 13px; margin-top: 1px; color: ${settings.corPrimaria};">#${order.id}</div>
              <span style="font-size: 7.5px; color: #94a3b8; display: block; margin-top: 1px;">${new Date(order.createdAt).toLocaleString("pt-BR")}</span>
            </div>
          </div>
          
          <div style="margin-top: 6px; font-size: 9px; color: #475569;">
            <div class="bold" style="font-size: 10px; color: #0f172a; margin-bottom: 1px;">${settings.empresaNome}</div>
            ${settings.exibirSlogan ? `<div class="italic" style="color: #64748b; margin-bottom: 3px;">"${settings.sloganTexto}"</div>` : ""}
            ${settings.exibirFiscais ? `
              <div>CNPJ: ${settings.cnpj} • IE: ${settings.inscricaoEstadual}</div>
              <div>Endereço: ${settings.endereco}</div>
              <div>Contato: ${settings.telefone} • E-mail: ${settings.email}</div>
            ` : ""}
          </div>
        </div>
      `;
    }

    // CLIENTE
    if (section.id === "cliente") {
      html += `
        <div style="margin-bottom: 8px;">
          <div class="section-title">DADOS DO CLIENTE</div>
          <div class="card ${isA4 ? "grid" : ""}">
            <div>
              <span style="font-size: 7px; color: #94a3b8; display: block; text-transform: uppercase;">Cliente</span>
              <span class="bold" style="color: #0f172a; font-size: 10.5px;">${client?.name || "Cliente Não Cadastrado"}</span>
            </div>
            <div style="${isA4 ? "" : "margin-top: 4px;"}">
              <span style="font-size: 7px; color: #94a3b8; display: block; text-transform: uppercase;">Telefone</span>
              <span style="color: #334155;">${client?.phone || "Não informado"}</span>
            </div>
            ${isA4 ? `
              <div style="grid-column: span 2; margin-top: 4px; border-top: 1px solid #f1f5f9; padding-top: 4px;">
                <span style="font-size: 7px; color: #94a3b8; display: block; text-transform: uppercase;">Endereço</span>
                <span style="color: #334155;">${client?.address || "Não informado"}</span>
              </div>
            ` : ""}
          </div>
        </div>
      `;
    }

    // VEICULO
    if (section.id === "veiculo" && vehicle) {
      html += `
        <div style="margin-bottom: 8px;">
          <div class="section-title">DADOS DO VEÍCULO</div>
          <div class="card grid">
            <div>
              <span style="font-size: 7px; color: #94a3b8; display: block; text-transform: uppercase;">Veículo</span>
              <span class="bold" style="color: #0f172a;">${vehicle.brand} ${vehicle.model}</span>
            </div>
            <div>
              <span style="font-size: 7px; color: #94a3b8; display: block; text-transform: uppercase;">Placa</span>
              <span class="bold font-mono" style="color: #0f172a; text-transform: uppercase;">${vehicle.plate}</span>
            </div>
            <div>
              <span style="font-size: 7px; color: #94a3b8; display: block; text-transform: uppercase;">Cor</span>
              <span style="color: #334155;">${vehicle.color || "Não informada"}</span>
            </div>
            <div>
              <span style="font-size: 7px; color: #94a3b8; display: block; text-transform: uppercase;">KM</span>
              <span style="color: #334155;">${vehicle.mileage ? `${Number(vehicle.mileage).toLocaleString("pt-BR")} KM` : "Não informado"}</span>
            </div>
          </div>
        </div>
      `;
    }

    // CHECKLIST
    if (section.id === "checklist" && order.checklistId) {
      html += `
        <div style="margin-bottom: 8px;">
          <div class="section-title">Checklist Vistoria Técnica</div>
          <div class="card" style="font-size: 9px; line-height: 1.5;">
            <div class="bold" style="font-size: 8px; color: #475569; border-bottom: 1px solid #f1f5f9; padding-bottom: 2px; margin-bottom: 3px; text-transform: uppercase;">Status do Recebimento:</div>
            <div class="flex justify-between" style="padding: 1.5px 0;">
              <span>Pintura e Lataria Externa</span>
              <span class="bold uppercase" style="color: #10b981;">Conforme OK</span>
            </div>
            <div class="flex justify-between" style="padding: 1.5px 0;">
              <span>Vidros e Faróis</span>
              <span class="bold uppercase" style="color: #10b981;">Conforme OK</span>
            </div>
            <div class="flex justify-between" style="padding: 1.5px 0;">
              <span>Rodas e Calotas</span>
              <span class="bold uppercase" style="color: #10b981;">Conforme OK</span>
            </div>
            <div class="flex justify-between" style="padding: 1.5px 0;">
              <span>Pertences Internos / Som</span>
              <span class="bold uppercase" style="color: #f59e0b;">Atenção (Marcado)</span>
            </div>
          </div>
        </div>
      `;
    }

    // ITENS TABLE
    if (section.id === "itens") {
      html += `
        <div style="margin-bottom: 8px;">
          <div class="section-title">PRODUTOS & SERVIÇOS PRESTADOS</div>
          <table>
            <thead>
              <tr>
                <th>Descrição Item</th>
                <th class="text-center" style="width: 30px;">Qtd</th>
                <th class="text-right" style="width: 65px;">Unitário</th>
                <th class="text-right" style="width: 65px;">Total</th>
              </tr>
            </thead>
            <tbody>
      `;

      order.items.forEach((item) => {
        html += `
          <tr>
            <td>
              <span class="bold" style="color: #0f172a; display: block;">${item.name}</span>
              <span style="font-size: 7.5px; color: #94a3b8; text-transform: uppercase;">${item.type === "service" ? "Serviço Técnico" : "Produto Aplicado"}</span>
            </td>
            <td class="text-center font-mono">${item.quantity}</td>
            <td class="text-right font-mono text-slate-500">R$ ${item.price.toFixed(2)}</td>
            <td class="text-right font-mono bold" style="color: #0f172a;">R$ ${(item.price * item.quantity).toFixed(2)}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>
        </div>
      `;
    }

    // FINANCEIRO
    if (section.id === "financeiro") {
      html += `
        <div style="display: flex; justify-content: flex-end; margin-bottom: 12px; border-top: 1px solid #f1f5f9; padding-top: 6px;">
          <div style="width: 180px; font-size: 9.5px; line-height: 1.4;">
            <div class="flex justify-between" style="color: #64748b;">
              <span>Subtotal:</span>
              <span class="font-mono">R$ ${order.subtotal.toFixed(2)}</span>
            </div>
            ${order.discount > 0 ? `
              <div class="flex justify-between" style="color: #ef4444;">
                <span>Desconto:</span>
                <span class="font-mono">- R$ ${order.discount.toFixed(2)}</span>
              </div>
            ` : ""}
            <div style="border-top: 1px solid #cbd5e1; margin: 3px 0;"></div>
            <div class="flex justify-between bold" style="font-size: 11.5px; color: ${settings.corPrimaria};">
              <span>VALOR TOTAL:</span>
              <span class="font-mono">R$ ${order.total.toFixed(2)}</span>
            </div>
            
            <div class="flex justify-between uppercase bold" style="font-size: 7.5px; margin-top: 4px;">
              <span style="color: #94a3b8;">F. Pagamento:</span>
              <span style="color: #10b981;">PAGO (${order.paymentMethod?.toUpperCase() || "PIX"})</span>
            </div>
          </div>
        </div>
      `;
    }

    // ASSINATURA
    if (section.id === "assinatura" && settings.exibirAssinatura) {
      html += `
        <div class="grid" style="margin-top: 25px; margin-bottom: 15px; text-align: center; font-size: 8px; color: #94a3b8; font-weight: 700;">
          <div>
            <div class="signature-line"></div>
            <span>ASSINATURA DO CLIENTE</span>
          </div>
          <div>
            <div class="signature-line"></div>
            <span>ASSINATURA DO OPERADOR</span>
          </div>
        </div>
      `;
    }

    // RODAPE
    if (section.id === "rodape") {
      html += `
        <div style="margin-top: 15px;">
          ${settings.exibirGarantia ? `
            <div class="card" style="font-size: 7.5px; color: #64748b; margin-bottom: 6px; line-height: 1.4;">
              <span class="bold uppercase" style="color: #475569; display: block; margin-bottom: 1px;">Termos de Garantia</span>
              <span>${settings.garantiaTexto}</span>
            </div>
          ` : ""}

          ${settings.exibirTermos ? `
            <div class="card" style="font-size: 7.5px; color: #64748b; margin-bottom: 6px; line-height: 1.4;">
              <span class="bold uppercase" style="color: #475569; display: block; margin-bottom: 1px;">Contrato de Responsabilidade</span>
              <span>${settings.termosTexto}</span>
            </div>
          ` : ""}

          ${settings.exibirQRCode ? `
            <div class="barcode-container">
              <span class="qr-placeholder">▞▚</span>
              <span style="font-size: 7.5px; color: #64748b; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;">CONSULTA ONLINE OS-${order.id}</span>
              <span style="font-size: 6.5px; color: #94a3b8; margin-top: 1px;">Escaneie o QR Code para acessar laudo de avarias</span>
            </div>
          ` : ""}

          ${settings.exibirCodigoBarras ? `
            <div class="barcode-container" style="margin-top: 8px;">
              <div class="barcode-bars">
                <div class="barcode-bar" style="width: 2px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 4px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 1px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 3px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 1px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 4px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 2px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 3px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 1px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 2px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 4px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 1px; margin-right: 1px;"></div>
                <div class="barcode-bar" style="width: 3px; margin-right: 1px;"></div>
              </div>
              <span style="font-size: 7px; color: #64748b; font-family: 'JetBrains Mono', monospace; font-weight: bold; margin-top: 2px;">${settings.codigoBarrasTexto}</span>
            </div>
          ` : ""}

          ${settings.exibirAgradecimento ? `
            <div class="text-center bold" style="font-size: 9px; margin-top: 10px; color: #334155;">
              "${settings.agradecimentoTexto}"
            </div>
          ` : ""}

          <div class="text-center" style="font-size: 7px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 6px; margin-top: 12px; font-weight: 500;">
            <span>${settings.rodapePersonalizado}</span>
            <div style="margin-top: 2px; font-family: 'JetBrains Mono', monospace;">AUTOSHINE ERP SYSTEM • ORIGINAL COPY</div>
          </div>
        </div>
      `;
    }

  });

  html += `
    </body>
    </html>
  `;

  // Create clean hidden printing iframe
  const iframe = document.createElement("iframe");
  iframe.style.position = "absolute";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "none";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();

    // Trigger print
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      
      // Cleanup DOM node after printing is closed/finished
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 500);
  }
};
