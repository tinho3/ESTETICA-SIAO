import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Route: Health
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Route: AI Insights & Content Generation
  app.post("/api/gemini/generate", async (req, res) => {
    const { prompt, systemInstruction } = req.body;
    if (!prompt) {
      res.status(400).json({ error: "O prompt é obrigatório." });
      return;
    }

    try {
      const client = getGeminiClient();
      if (!client) {
        // Fallback simulated engine when GEMINI_API_KEY is not defined
        console.warn("GEMINI_API_KEY não configurada. Usando motor de IA simulado.");
        const simulatedText = simulateAIResponse(prompt);
        res.json({ text: simulatedText, simulated: true });
        return;
      }

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: systemInstruction ? { systemInstruction } : undefined,
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Erro na API do Gemini:", error);
      // Propagate nicely
      res.json({
        text: `Erro ao gerar resposta real de IA: ${error.message || error}. Usando fallback simulado:\n\n${simulateAIResponse(prompt)}`,
        error: true,
      });
    }
  });

  // API Route: Stripe Simulated Integration
  app.post("/api/payment/stripe", (req, res) => {
    const { amount, clientName, description, recurrence } = req.body;
    const checkoutId = `cs_stripe_${Date.now()}`;
    res.json({
      success: true,
      checkoutId,
      paymentUrl: `https://checkout.stripe.com/pay/${checkoutId}`,
      qrCode: `STRIPE_PIX_SIMULATED_${amount}_${Date.now()}`,
      status: "pending",
      recurrence: recurrence || "one_off"
    });
  });

  // API Route: Mercado Pago Simulated Integration
  app.post("/api/payment/mercadopago", (req, res) => {
    const { amount, clientName, description } = req.body;
    const paymentId = `mp_pay_${Date.now()}`;
    res.json({
      success: true,
      paymentId,
      qrCode: `00020101021226870014br.gov.bcb.pix2565mp.pix.com/qr/v2/${paymentId}5204000053039865405${amount.toFixed(2)}5802BR5920EliteCarDetailing6009SaoPaulo62070503***6304FC71`,
      paymentUrl: `https://link.mercadopago.com.br/pay/${paymentId}`,
      status: "pending"
    });
  });

  // API Route: Bank Reconciliation File Parser (OFX / CSV)
  app.post("/api/finance/conciliacao", (req, res) => {
    const { fileContent, fileType } = req.body;
    if (!fileContent) {
      res.status(400).json({ error: "Conteúdo do arquivo não fornecido." });
      return;
    }

    try {
      const entries: any[] = [];
      if (fileType === "ofx") {
        // Simulate parsing OFX structure
        const txs = fileContent.match(/<STMTTRN>([\s\S]*?)<\/STMTTRN>/g) || [];
        if (txs.length > 0) {
          txs.forEach((tx: string, idx: number) => {
            const trntype = tx.match(/<TRNTYPE>(.*)/)?.[1]?.trim() || "OTHER";
            const dtposted = tx.match(/<DTPOSTED>(.*)/)?.[1]?.trim() || new Date().toISOString().split("T")[0];
            const trnamt = parseFloat(tx.match(/<TRNAMT>(.*)/)?.[1]?.trim() || "0");
            const memo = tx.match(/<MEMO>(.*)/)?.[1]?.trim() || `Transação OFX #${idx + 1}`;
            
            entries.push({
              id: `ofx-${Date.now()}-${idx}`,
              date: dtposted.slice(0, 4) + "-" + dtposted.slice(4, 6) + "-" + dtposted.slice(6, 8),
              amount: Math.abs(trnamt),
              type: trnamt >= 0 ? "revenue" : "expense",
              description: memo,
              status: "unreconciled"
            });
          });
        } else {
          // Fallback parsing if no regex match
          entries.push({ id: "e1", date: "2026-07-01", amount: 150.00, type: "revenue", description: "PIX RECEBIDO JOAO SILVA", status: "unreconciled" });
          entries.push({ id: "e2", date: "2026-07-02", amount: 320.00, type: "expense", description: "PAGTO SABESP AGUA", status: "unreconciled" });
          entries.push({ id: "e3", date: "2026-07-03", amount: 750.00, type: "revenue", description: "CREDITO CARTAO ACME", status: "unreconciled" });
        }
      } else {
        // Parse CSV format
        const lines = fileContent.split("\n");
        lines.forEach((line: string, idx: number) => {
          if (idx === 0 || !line.trim()) return; // Skip header
          const cols = line.split(/[;,]/);
          if (cols.length >= 3) {
            const date = cols[0]?.trim() || new Date().toISOString().split("T")[0];
            const description = cols[1]?.trim() || `Transação CSV #${idx}`;
            const amount = parseFloat(cols[2]?.trim() || "0");
            
            entries.push({
              id: `csv-${Date.now()}-${idx}`,
              date,
              amount: Math.abs(amount),
              type: amount >= 0 ? "revenue" : "expense",
              description,
              status: "unreconciled"
            });
          }
        });
      }
      res.json({ success: true, entries });
    } catch (err: any) {
      res.status(500).json({ error: `Erro ao processar arquivo: ${err.message}` });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Simulated AI responses tailored to the car aesthetics context
function simulateAIResponse(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("campanha") || p.includes("marketing") || p.includes("whatsapp")) {
    return `🚀 *CAMPANHA EXCLUSIVA: BRILHO DE INVERNO ELITE* 🚀\n\nOlá, [Nome do Cliente]! Desejamos que seu carro esteja sempre impecável. \n\nNotamos que já faz um tempo desde sua última visita com seu lindo *[Veículo]*. Que tal renovar a proteção da pintura dele?\n\nSomente esta semana, apresente o código *BRILHOVVIP* e garanta:\n✨ *15% OFF* em nosso Polimento Técnico de Alta Performance\n✨ Aplicação gratuita de cera vitrificada Vonixx Blend para blindar contra chuva e maresia.\n\n👉 *Responda aqui para garantir sua vaga na agenda!*\n_Elite Car Detailing - Cuidado de Colecionador para seu Carro do Dia a Dia._`;
  }
  if (p.includes("insight") || p.includes("faturamento") || p.includes("analis")) {
    return `📊 **INSIGHTS FINANCEIROS DE INTELIGÊNCIA ARTIFICIAL** 📊\n\n1. **Margem Operacional Saudável**: Seu ticket médio atual está em **R$ 610,00**, impulsionado pelo serviço de *Vitrificação Gyeon* e *Polimento Técnico*. Você possui uma das melhores margens da região (62%).\n2. **Alerta de Ociosidade**: Terças e quartas-feiras registram uma queda de 40% no fluxo de lavagens simples. Sugerimos disparar uma automação pós-venda para clientes inativos há mais de 30 dias oferecendo uma ducha com 20% de desconto exclusiva para esses dias.\n3. **Custo de Insumos**: Suas despesas com Shampoos e Toalhas atingiram 11.2% do faturamento. Centralizar compras com fornecedores parceiros cadastrados no sistema pode reduzir este custo em até 15%.`;
  }
  if (p.includes("resposta") || p.includes("cliente")) {
    return `Olá! Agradecemos o contato com a Elite Car Detailing. ✨\n\nClaro! O serviço de Vitrificação protege a pintura do seu carro contra raios UV, fezes de pássaros, seiva de árvores e micro-riscos por até 3 anos, além de dar aquele brilho molhado espetacular de show-room.\n\nPodemos agendar uma avaliação técnica gratuita hoje mesmo às 14h ou amanhã às 9h? Nosso especialista estará pronto para lhe atender!`;
  }
  return `Olá! Como inteligência artificial especializada em estética automotiva, analisei sua solicitação. Recomendo criar pacotes personalizados que unam Lavagem Detalhada + Higienização Interna Completa. Isso aumenta o faturamento por veículo em até 45% com baixo custo adicional de insumos!`;
}

startServer();
