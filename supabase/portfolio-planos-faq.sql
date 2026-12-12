-- ============================================================
-- STUDIOFLOW — Portfólio: contato, planos, perguntas frequentes
-- e vídeos enviados como arquivo
-- Rode UMA vez em: Supabase > SQL Editor > New query > Run
-- (pode rodar de novo sem problema: não apaga nada)
-- ============================================================

-- ---------- PARTE 1: novos campos (vale para todos os estúdios) ----------
alter table public.portfolios
  add column if not exists whatsapp          text,
  add column if not exists instagram         text,
  add column if not exists planos_titulo     text,
  add column if not exists planos            jsonb not null default '[]'::jsonb,
  add column if not exists planos_inclusos   text,
  add column if not exists planos_condicoes  text,
  add column if not exists faq               jsonb not null default '[]'::jsonb;

-- legenda embaixo de cada vídeo
alter table public.portfolio_itens
  add column if not exists legenda text;

-- Se a pasta "portfolio" do Storage aceita só imagens, passa a aceitar vídeo também.
-- (Se ela não tem restrição de tipo, esta linha não muda nada.)
update storage.buckets
   set allowed_mime_types = array(
         select distinct unnest(allowed_mime_types || array['video/mp4', 'video/quicktime', 'video/webm']))
 where id = 'portfolio' and allowed_mime_types is not null;


-- ---------- PARTE 2: preenche o SEU portfólio (lucasmfotografia) ----------
-- Só preenche se os planos ainda estiverem vazios — se rodar de novo depois
-- de editar pela plataforma, não apaga o que você mudou.
update public.portfolios set
  whatsapp = '5524992938680',
  instagram = '_lucasmfotografia',
  planos_titulo = 'Conteúdo semanal para o seu negócio',
  planos = '[
    {"nome": "Em Cena", "frase": "Constância na medida", "preco": "R$ 900,00", "periodo": "/mês", "selo": "",
     "itens": ["2 visitas por mês, em dias a combinar", "Pelo menos 6 vídeos gravados por visita", "Conteúdos publicados no dia da visita", "3 vídeos publicados por semana"]},
    {"nome": "Protagonista", "frase": "Presença todo dia", "preco": "R$ 1.500,00", "periodo": "/mês", "selo": "Mais completo",
     "itens": ["1 visita por semana, em dia fixo", "1 manhã ou 1 tarde de captação", "Conteúdos publicados no dia da visita", "1 vídeo publicado por dia, de segunda a sexta"]}
  ]'::jsonb,
  planos_inclusos = E'Uma manhã ou uma tarde de captação\nEdição profissional dos vídeos\nConteúdos postados no próprio dia da visita\nPublicação dos vídeos no seu perfil\nVídeo extra em datas especiais, sem custo',
  planos_condicoes = 'Pagamento Pix, cartão ou dinheiro · 1º mês de teste, sem contrato · Depois do teste, contrato mínimo de 3 meses',
  faq = '[
    {"pergunta": "Você atende fora de Volta Redonda?", "resposta": "Sim! Atendo toda a região do Médio Paraíba e cidades próximas. Para eventos mais distantes, pode haver uma taxa de deslocamento — me chama no WhatsApp que te passo os detalhes certinhos."},
    {"pergunta": "Quanto tempo demora para receber as fotos e vídeos?", "resposta": "Entrego em até 14 dias úteis após o evento. Nos pacotes de conteúdo semanal, os vídeos são publicados ao longo da própria semana."},
    {"pergunta": "Como funciona o pagamento?", "resposta": "Você pode parcelar no cartão em até 12x, ou pagar um sinal para reservar a data e o restante até o dia do evento. Aceito Pix e cartão. Combinamos tudo antes de fechar."},
    {"pergunta": "Com quanto tempo de antecedência preciso reservar a data?", "resposta": "O ideal é reservar com pelo menos 30 dias, principalmente em fins de semana e época de festas. Mas me chama mesmo em cima da hora — se a agenda estiver livre, topo!"},
    {"pergunta": "Você faz só fotografia ou também vídeo?", "resposta": "Faço os dois. Posso fechar cobertura só de foto, só de vídeo, ou o combo completo — depende do que faz mais sentido pro seu evento e orçamento."}
  ]'::jsonb
where slug = 'lucasmfotografia' and planos = '[]'::jsonb;
