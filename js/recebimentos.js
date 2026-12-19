// ============================================================
// STUDIO REINO — Alerta de vencimentos (contas a receber)
// Conta quanto já foi pago, quanto falta e o que está atrasado.
// Os pagamentos abatem as parcelas na ordem do vencimento: se o
// cliente pagar R$ 700 e a 1ª parcela é de R$ 500, os R$ 200 que
// sobram já entram na 2ª.
// ============================================================

const C = (v) => Math.round((parseFloat(v) || 0) * 100); // trabalha em centavos para não errar conta

export function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function diasAte(iso) {
  const h = new Date(); h.setHours(0, 0, 0, 0);
  const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return Math.round((new Date(a, m - 1, d) - h) / 864e5);
}

// rec: { valor_falta, data_evento, parcelas:[{vencimento, valor}], pagamentos:[{data, valor}] }
export function calcular(rec, hoje = hojeISO()) {
  const falta = C(rec.valor_falta);
  const pago = (rec.pagamentos || []).reduce((s, p) => s + C(p.valor), 0);
  let parcelas = (rec.parcelas || [])
    .filter(p => p && p.vencimento && C(p.valor) > 0)
    .map(p => ({ vencimento: String(p.vencimento).slice(0, 10), valor: C(p.valor) }))
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  // se as parcelas não fecham o valor, o restante vence na data do evento
  const somaParc = parcelas.reduce((s, p) => s + p.valor, 0);
  if (somaParc < falta) parcelas.push({ vencimento: (rec.data_evento || hoje).slice(0, 10), valor: falta - somaParc, restante: true });
  parcelas.sort((a, b) => a.vencimento.localeCompare(b.vencimento));

  let sobra = pago, atrasado = 0, proxima = null;
  const lista = parcelas.map((p) => {
    const coberto = Math.min(p.valor, Math.max(0, sobra)); sobra -= coberto;
    const aberto = p.valor - coberto;
    let status = aberto <= 0 ? 'paga' : coberto > 0 ? 'parcial' : 'aberta';
    if (aberto > 0 && p.vencimento < hoje) { status = 'atrasada'; atrasado += aberto; }
    if (aberto > 0 && !proxima && p.vencimento >= hoje) proxima = { vencimento: p.vencimento, valor: aberto / 100 };
    return { vencimento: p.vencimento, valor: p.valor / 100, coberto: coberto / 100, aberto: aberto / 100, status, restante: !!p.restante };
  });

  const saldo = Math.max(0, falta - pago);
  let status = 'em_dia';
  if (saldo <= 0) status = 'quitado';
  else if (atrasado > 0) status = 'atrasado';
  else if (proxima && diasAte(proxima.vencimento) <= 7) status = 'vence_breve';

  // valor que deveria ser cobrado agora: o que está atrasado, ou a próxima parcela
  const sugestao = atrasado > 0 ? atrasado / 100 : proxima ? proxima.valor : saldo / 100;
  return {
    falta: falta / 100, pago: pago / 100, saldo: saldo / 100, atrasado: atrasado / 100,
    proxima, parcelas: lista, status, sugestao,
    progresso: falta > 0 ? Math.min(1, pago / falta) : 1,
  };
}

// Divide um valor em N parcelas mensais (centavos que sobram vão na última)
export function dividir(total, n, primeira) {
  const t = C(total); n = Math.max(1, Math.min(24, parseInt(n, 10) || 1));
  const base = Math.floor(t / n);
  const [a, m, d] = String(primeira).slice(0, 10).split('-').map(Number);
  const out = [];
  for (let i = 0; i < n; i++) {
    const ult = new Date(a, m - 1 + i + 1, 0).getDate(); // último dia do mês (para dia 31 em fevereiro, etc.)
    const dt = new Date(a, m - 1 + i, Math.min(d, ult));
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    out.push({ vencimento: iso, valor: (i === n - 1 ? t - base * (n - 1) : base) / 100 });
  }
  return out;
}

export const STATUS_TXT = { quitado: 'Quitado', atrasado: 'Atrasado', vence_breve: 'Vence em breve', em_dia: 'Em dia' };
