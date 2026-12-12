// ============================================================
// STUDIO REINO — Edge Function "gerar-conteudo" (OPCIONAL)
// Gera ideias de conteúdo com IA (Claude, da Anthropic).
// Sem esta função publicada, a aba Conteúdo usa os modelos prontos.
//
// Segurança: o trabalho é buscado com o login de quem chamou
// (regras do banco valem), então ninguém pede ideias sobre o
// trabalho de outra conta. A chave da IA fica só no Supabase.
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

    const { job_id, modo } = await req.json();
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
