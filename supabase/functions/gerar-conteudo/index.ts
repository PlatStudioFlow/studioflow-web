// ============================================================
// STUDIO REINO — Edge Function "gerar-conteudo" (OPCIONAL)
// Gera ideias de conteúdo com IA (Claude, da Anthropic).
// Sem esta função publicada, a aba Conteúdo usa os modelos prontos.
//
// Segurança: o trabalho é buscado com o login de quem chamou
// (regras do banco valem), então ninguém pede ideias sobre o
// trabalho de outra conta. A chave da IA fica só no Supabase.
//
// Também gera as ideias do Planner mensal (modo "planner").
//
// Segredo necessário (Edge Functions > Secrets):
//   ANTHROPIC_API_KEY = sua chave da API da Anthropic
// ============================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const TIPOS = ["Reels", "Stories", "Carrossel", "Legenda", "Título", "CTA", "Bastidores", "Depoimento", "Anúncio", "Sequência de Stories"];
const MODELO_IA = "claude-haiku-5-5";

const resposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  try {
    const chave = Deno.env.get("ANTHROPIC_API_KEY");
    if (!chave) return resposta({ error: "IA não configurada" }, 503);

    // cliente com o login de quem chamou: as regras do banco (RLS) decidem o que ele pode ler
    const auth = req.headers.get("Authorization") ?? "";
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: auth } },
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return resposta({ error: "Faça login novamente" }, 401);

    const pedidoJson = await req.json();
    const { job_id, modo } = pedidoJson;
    if (modo === "planner") return await planner(pedidoJson, chave);
    if (!job_id || !["sugestoes", "30dias"].includes(modo)) return resposta({ error: "Pedido inválido" }, 400);

    const { data: job } = await supabase
      .from("jobs").select("tipo_trabalho, data_evento, local, clients(nome)").eq("id", job_id).maybeSingle();
    if (!job) return resposta({ error: "Trabalho não encontrado" }, 404);

    const cliente = (job.clients as { nome?: string } | null)?.nome?.split(" ")[0] ?? "o cliente";
    const contexto =
      `Sou fotógrafo e videomaker em Volta Redonda/RJ (perfil @_lucasmfotografia). ` +
      `Trabalho: ${job.tipo_trabalho ?? "evento"}; cliente: ${cliente}; local: ${job.local ?? "não informado"}. ` +
      `Quero ideias de posts para o MEU Instagram usando as fotos e vídeos deste trabalho, para atrair novos clientes. ` +
      `Escreva em português do Brasil, frases curtas e práticas.`;

    const pedido = modo === "sugestoes"
      ? `${contexto}\nResponda SOMENTE com um JSON no formato {"sugestoes": {"Reels": ["...","...","..."], ...}} ` +
        `com exatamente 3 ideias para cada um destes tipos: ${TIPOS.join(", ")}.`
      : `${contexto}\nResponda SOMENTE com um JSON no formato {"dias": [{"tipo": "Reels", "idea": "..."}, ...]} ` +
        `com exatamente 30 itens (um por dia), alternando entre estes tipos: ${TIPOS.join(", ")}.`;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": chave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODELO_IA, max_tokens: 4000, messages: [{ role: "user", content: pedido }] }),
    });
    if (!r.ok) {
      console.error("Erro da IA:", r.status, await r.text());
      return resposta({ error: "A IA não respondeu agora" }, 502);
    }
    const corpo = await r.json();
    const texto: string = corpo?.content?.[0]?.text ?? "";
    const json = JSON.parse(texto.slice(texto.indexOf("{"), texto.lastIndexOf("}") + 1));

    if (modo === "sugestoes" && json.sugestoes) return resposta({ sugestoes: json.sugestoes });
    if (modo === "30dias" && Array.isArray(json.dias)) return resposta({ dias: json.dias.slice(0, 30) });
    return resposta({ error: "Resposta da IA em formato inesperado" }, 502);
  } catch (e) {
    console.error(e);
    return resposta({ error: "Não foi possível gerar agora" }, 500);
  }
});

// ---------- Planner mensal ----------
// O sistema já manda os dias do mês e as datas comemorativas; a IA só escreve as ideias.
const FORMATOS = ["Reels", "Carrossel", "Stories", "Foto", "Vídeo longo"];
const PILARES = ["Educativo", "Bastidores", "Prova social", "Serviço", "Conexão", "Entretenimento", "Venda", "Data especial"];
const txt = (v: unknown, max: number) => String(v ?? "").slice(0, max);

async function chamarIA(chave: string, pedido: string, maxTokens: number) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": chave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODELO_IA, max_tokens: maxTokens, messages: [{ role: "user", content: pedido }] }),
  });
  if (!r.ok) { console.error("Erro da IA:", r.status, await r.text()); return null; }
  const corpo = await r.json();
  const texto: string = corpo?.content?.[0]?.text ?? "";
  return JSON.parse(texto.slice(texto.indexOf("{"), texto.lastIndexOf("}") + 1));
}

async function planner(b: Record<string, unknown>, chave: string) {
  const slots = Array.isArray(b.slots) ? b.slots.slice(0, 40) : [];
  if (!slots.length) return resposta({ error: "Pedido inválido" }, 400);
  const dias = slots.map((s: Record<string, unknown>, i: number) => {
    const esp = s.especial as { nome?: string } | null;
    return `${i + 1}. ${txt(s.data, 10)} (${txt(s.dia_semana, 10)})${esp?.nome ? ` — data especial: ${txt(esp.nome, 80)}` : ""}`;
  }).join("\n");

  const pedido =
    `Sou fotógrafo e videomaker em Volta Redonda/RJ e faço a CAPTAÇÃO de conteúdo mensal para um cliente. ` +
    `Monte o planejamento de conteúdo do mês ${txt(b.mes_nome, 30)} para o Instagram desse cliente.\n` +
    `Nicho do cliente: ${txt(b.nicho, 120)}.\n` +
    `Conteúdos por semana: ${Number(b.posts_por_semana) || 3}.\n` +
    (b.observacoes ? `Observações sobre o cliente (siga com atenção): ${txt(b.observacoes, 1500)}\n` : "") +
    (b.campanha ? `Campanha do mês: ${txt(b.campanha, 80)}.\n` : "") +
    `Dias de postagem:\n${dias}\n\n` +
    `Para CADA dia acima, crie uma ideia de conteúdo que eu consiga GRAVAR em um dia de captação. ` +
    `Nos dias com data especial, a ideia deve ser sobre aquela data, ligada ao nicho. ` +
    `Varie os formatos e os pilares e não repita ideias. Português do Brasil, frases curtas e práticas.\n` +
    `Responda SOMENTE com um JSON: {"itens": [{"formato": "...", "pilar": "...", "titulo": "...", "ideia": "...", "gravar": "..."}]} ` +
    `com exatamente ${slots.length} itens, na mesma ordem dos dias. ` +
    `formato: um de ${FORMATOS.join(", ")}. pilar: um de ${PILARES.join(", ")}. ` +
    `titulo: gancho curto (até 70 caracteres). ideia: o que mostrar e falar (até 260 caracteres). ` +
    `gravar: dica prática de como gravar (até 160 caracteres).`;

  const json = await chamarIA(chave, pedido, 6000);
  if (!json || !Array.isArray(json.itens)) return resposta({ error: "A IA não respondeu agora" }, 502);
  const itens = json.itens.slice(0, slots.length).map((x: Record<string, unknown>) => ({
    formato: FORMATOS.includes(String(x.formato)) ? String(x.formato) : "Reels",
    pilar: PILARES.includes(String(x.pilar)) ? String(x.pilar) : "Educativo",
    titulo: txt(x.titulo, 120), ideia: txt(x.ideia, 500), gravar: txt(x.gravar, 300),
  }));
  return resposta({ itens });
}
