// ============================================================
// STUDIO REINO — Financeiro > "A receber" (alerta de vencimentos)
// ============================================================
import { parseMoney, fmtMoney, fmtDate } from './utils.js?v=6';
import { calcular, dividir, diasAte, hojeISO, STATUS_TXT } from './recebimentos.js?v=1';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (v) => (parseFloat(v) || 0).toFixed(2).replace('.', ',');
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'p' + Date.now().toString(16) + Math.random().toString(16).slice(2));
const tabelaFalta = (e) => e && (e.code === '42P01' || e.code === 'PGRST205' || (/recebimentos/.test(e.message || '') && /(not exist|schema cache)/i.test(e.message || '')));

const CSS = `
  .rec-head { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin: 0 0 12px; }
  .rec-head h2 { margin:0; font-size:17px; font-weight:800; text-transform:uppercase; letter-spacing:.02em; }
  .rec-head .resumo-rec { color:var(--ink-soft); font-size:13px; }
  .rec-head .sp { flex:1; }
  .rec-head label.mostrar { font-size:12.5px; color:var(--ink-soft); display:flex; gap:6px; align-items:center; cursor:pointer; }
  .rec-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:12px; margin-bottom:28px; }
  .rec-card { background:#fff; border:1px solid var(--line); border-radius:10px; padding:15px 16px; display:flex; flex-direction:column; gap:8px; }
  .rec-card.atrasado { border-color:#E9B4AC; box-shadow: inset 4px 0 0 #C0473A; }
  .rec-card.vence_breve { border-color:#EED9A4; box-shadow: inset 4px 0 0 #D49B12; }
  .rec-card.quitado { opacity:.75; }
  .rec-card .top { display:flex; justify-content:space-between; gap:8px; align-items:flex-start; }
  .rec-card h3 { margin:0; font-size:15.5px; line-height:1.3; }
  .rec-card .sub { font-size:12.5px; color:var(--ink-soft); }
  .rec-pill { font-size:11px; font-weight:700; border-radius:999px; padding:3px 9px; white-space:nowrap; }
  .rec-pill.atrasado { background:#FBE9E6; color:#A33A2E; }
  .rec-pill.vence_breve { background:#FFF4D6; color:#8A6300; }
  .rec-pill.em_dia { background:#E8F1FC; color:#1B5FA8; }
  .rec-pill.quitado { background:#E9F5EE; color:#2C6B45; }
  .rec-nums { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
  .rec-nums div { background:var(--surface2); border-radius:6px; padding:7px 8px; min-width:0; }
  .rec-nums b { display:block; font-size:13px; white-space:nowrap; }
  .rec-nums span { font-size:11px; color:var(--ink-soft); }
  .rec-nums .saldo b { color:var(--ink); }
  .rec-barra { height:7px; background:var(--surface2); border-radius:9px; overflow:hidden; }
  .rec-barra i { display:block; height:100%; background:#3F8B5D; border-radius:9px; }
  .rec-alerta { font-size:13px; font-weight:600; }
  .rec-alerta.atrasado { color:#A33A2E; } .rec-alerta.vence_breve { color:#8A6300; } .rec-alerta.em_dia { color:var(--ink-soft); font-weight:500; } .rec-alerta.quitado { color:#2C6B45; }
  .rec-acoes { display:flex; gap:6px; flex-wrap:wrap; margin-top:2px; }
  .rec-acoes button { font:inherit; font-size:12.5px; font-weight:600; border-radius:6px; padding:7px 11px; cursor:pointer; border:1px solid var(--line); background:var(--surface2); color:var(--ink); }
  .rec-acoes button.pagar { background:#3F8B5D; border-color:#3F8B5D; color:#fff; }
  .rec-det { border-top:1px solid var(--line); padding-top:8px; font-size:12.5px; }
  .rec-det .tit { font-weight:700; font-size:11px; text-transform:uppercase; letter-spacing:.05em; color:var(--ink-soft); margin:6px 0 4px; }
  .rec-det .ln { display:flex; gap:8px; align-items:center; padding:3px 0; }
  .rec-det .ln .v { margin-left:auto; font-weight:600; }
  .rec-det .ln .st { font-size:11px; font-weight:700; }
  .st-paga { color:#2C6B45; } .st-parcial { color:#1B5FA8; } .st-aberta { color:var(--ink-soft); } .st-atrasada { color:#A33A2E; }
  .rec-det .del { border:none; background:none; color:#C0473A; cursor:pointer; font-size:15px; padding:0 2px; }
  .rec-vazio { background:#fff; border:1px dashed var(--line); border-radius:10px; padding:22px; color:var(--ink-soft); font-size:13.5px; text-align:center; margin-bottom:28px; }
  .rec-aviso-sql { background:#FFF4D6; border:1px solid #F0DFAE; color:#6B4E00; border-radius:10px; padding:14px 16px; font-size:13.5px; line-height:1.55; margin-bottom:28px; }
  .parc-row { display:grid; grid-template-columns: 1fr 1fr 28px; gap:8px; margin-bottom:6px; }
  .parc-row input { padding:8px 10px; border:1px solid var(--line); border-radius:6px; font:inherit; font-size:14px; background:var(--bg); }
  .parc-row button { border:none; background:none; color:#C0473A; font-size:18px; cursor:pointer; }
  .parc-gerar { display:flex; gap:8px; align-items:flex-end; flex-wrap:wrap; background:var(--surface2); border-radius:8px; padding:10px; margin-bottom:10px; }
  .parc-gerar .field { margin:0; flex:1; min-width:110px; }
  .parc-gerar button { white-space:nowrap; font:inherit; font-size:13.5px; font-weight:600; padding:10px 14px; border-radius:6px; border:1px solid var(--line); background:#fff; color:var(--ink); cursor:pointer; }
  .rec-modal .hint-small { font-size:12.5px; color:var(--ink-soft); }
  .parc-conf { font-size:12.5px; margin-top:4px; }
  .parc-conf.ok { color:#2C6B45; } .parc-conf.erro { color:#A33A2E; }
  .rec-modal .modal-box { max-width:560px; }
  .rec-modal .chk { display:flex; gap:8px; align-items:center; font-size:13.5px; margin-top:6px; }
`;

const HTML_MODAIS = `
<div class="modal-overlay form-modal rec-modal" id="modal-rec" style="display:none">
  <div class="modal-box">
    <div class="modal-head"><h2 id="rec-titulo">Novo alerta de vencimento</h2></div>
    <div class="modal-body">
      <form id="form-rec">
        <div class="field">
          <label for="r-job">Orçamento</label>
          <select class="select-input" id="r-job"></select>
        </div>
        <div class="field" id="r-pacote-wrap" style="display:none">
          <label for="r-pacote">Pacote fechado</label>
          <select class="select-input" id="r-pacote"></select>
        </div>
        <div class="field-row">
          <div class="field"><label for="r-cliente">Cliente</label><input type="text" id="r-cliente"></div>
          <div class="field"><label for="r-data">Data do evento</label><input type="date" id="r-data"></div>
        </div>
        <div class="field"><label for="r-desc">Descrição</label><input type="text" id="r-desc" placeholder="Ex.: Festa de 15 anos da Julia"></div>
        <div class="field-row">
          <div class="field"><label for="r-total">Valor total (R$)</label><input type="text" id="r-total" inputmode="decimal" placeholder="0,00"></div>
          <div class="field"><label for="r-falta">Falta receber (R$)</label><input type="text" id="r-falta" inputmode="decimal" placeholder="0,00"></div>
        </div>
        <div class="hint-small" id="r-ja">Se o cliente já pagou o sinal, coloque em "Falta receber" só o que ainda falta.</div>

        <hr class="job-divider">
        <div class="job-section-label">Parcelas (quando o cliente vai pagar)</div>
        <div class="parc-gerar">
          <div class="field"><label for="r-n">Nº de parcelas</label><input type="number" id="r-n" min="1" max="24" value="1"></div>
          <div class="field"><label for="r-primeira">1ª parcela em</label><input type="date" id="r-primeira"></div>
          <button type="button" class="btn-secondary" id="r-dividir">Dividir</button>
        </div>
        <div id="r-parcelas"></div>
        <button type="button" class="link-btn" id="r-add-parc">+ adicionar parcela</button>
        <div class="parc-conf" id="r-conf"></div>

        <div class="field" style="margin-top:12px"><label for="r-obs">Observações</label><textarea id="r-obs" placeholder="Ex.: paga por Pix; combinou o restante até a semana do evento"></textarea></div>
        <div class="status-msg" id="r-status"></div>
      </form>
    </div>
    <div class="modal-foot">
      <button type="button" class="btn-danger" id="r-excluir" style="display:none">Excluir alerta</button>
      <div class="spacer"></div>
      <button type="button" class="btn-secondary" id="r-cancelar">Cancelar</button>
      <button type="submit" form="form-rec" id="r-salvar">Salvar</button>
    </div>
  </div>
</div>

<div class="modal-overlay form-modal rec-modal" id="modal-pag" style="display:none">
  <div class="modal-box" style="max-width:440px">
    <div class="modal-head"><h2>Registrar pagamento</h2><p class="modal-sub" id="p-sub"></p></div>
    <div class="modal-body">
      <form id="form-pag">
        <div class="field-row">
          <div class="field"><label for="p-valor">Valor recebido (R$)</label><input type="text" id="p-valor" inputmode="decimal"></div>
          <div class="field"><label for="p-data">Data</label><input type="date" id="p-data"></div>
        </div>
        <label class="chk"><input type="checkbox" id="p-caixa" checked> Lançar também como entrada no caixa do Financeiro</label>
        <div class="status-msg" id="p-status"></div>
      </form>
    </div>
    <div class="modal-foot">
      <div class="spacer"></div>
      <button type="button" class="btn-secondary" id="p-cancelar">Cancelar</button>
      <button type="submit" form="form-pag">Registrar</button>
    </div>
  </div>
</div>`;

export async function iniciarReceber({ supabase, tenant, area, aoMudarCaixa }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', HTML_MODAIS);
  const $ = (id) => document.getElementById(id);

  let recs = [], jobs = [], mostrarQuitados = false, abertos = new Set();
  let editando = null, pagando = null;

  async function carregarJobs() {
    const { data } = await supabase.from('jobs').select('id, tipo_trabalho, data_evento, stage, clients(nome), packages(nome, valor, ordem)').order('data_evento', { ascending: false });
    jobs = data || [];
  }

  async function carregar() {
    const { data, error } = await supabase.from('recebimentos').select('*').order('data_evento', { ascending: true });
    if (error) {
      console.error(error);
      area.innerHTML = tabelaFalta(error)
        ? `<div class="rec-aviso-sql"><b>Falta um passo no Supabase para o "A receber" funcionar.</b><br>Abra o Supabase &gt; <b>SQL Editor</b> &gt; <b>New query</b>, cole o conteúdo do arquivo <code>supabase/recebimentos.sql</code> e clique em <b>Run</b>. Depois recarregue a página.</div>`
        : `<div class="rec-vazio">Não foi possível carregar os valores a receber.</div>`;
      return false;
    }
    recs = (data || []).map(r => ({ ...r, calc: calcular(r) }));
    desenhar();
    return true;
  }

  function linhaAlerta(r) {
    const c = r.calc;
    if (c.status === 'quitado') return '✓ Tudo recebido';
    if (c.status === 'atrasado') {
      const venc = c.parcelas.filter(p => p.status === 'atrasada');
      const dias = -diasAte(venc[0].vencimento);
      return `⚠ ${fmtMoney(c.atrasado)} em atraso · venceu ${fmtDate(venc[0].vencimento)} (${dias} dia${dias === 1 ? '' : 's'})`;
    }
    if (c.proxima) {
      const d = diasAte(c.proxima.vencimento);
      const quando = d === 0 ? 'vence hoje' : d === 1 ? 'vence amanhã' : `vence ${fmtDate(c.proxima.vencimento)} (em ${d} dias)`;
      return `Próxima: ${fmtMoney(c.proxima.valor)} · ${quando}`;
    }
    return '';
  }

  function desenhar() {
    const ativos = recs.filter(r => r.calc.status !== 'quitado');
    const ordem = { atrasado: 0, vence_breve: 1, em_dia: 2, quitado: 3 };
    const lista = (mostrarQuitados ? recs : ativos).slice().sort((a, b) => ordem[a.calc.status] - ordem[b.calc.status] || String(a.data_evento || '9').localeCompare(String(b.data_evento || '9')));
    const totalSaldo = ativos.reduce((s, r) => s + r.calc.saldo, 0);
    const totalAtraso = ativos.reduce((s, r) => s + r.calc.atrasado, 0);
    const qtdQuit = recs.length - ativos.length;

    let html = `<div class="rec-head">
      <h2>A receber</h2>
      <span class="resumo-rec">${ativos.length ? `${fmtMoney(totalSaldo)} em aberto${totalAtraso > 0 ? ` · <b style="color:#A33A2E">${fmtMoney(totalAtraso)} atrasado</b>` : ''}` : ''}</span>
      <span class="sp"></span>
      ${qtdQuit ? `<label class="mostrar"><input type="checkbox" id="rec-quitados" ${mostrarQuitados ? 'checked' : ''}> mostrar quitados (${qtdQuit})</label>` : ''}
      <button class="btn-primary" id="rec-novo" type="button" style="width:auto">+ Novo alerta</button>
    </div>`;
    if (!lista.length) {
      html += `<div class="rec-vazio">${recs.length ? 'Tudo recebido! Nenhum valor em aberto.' : 'Nenhum alerta ainda. Ao fechar uma festa, abra o orçamento e clique em <b>Alerta de vencimento</b>, ou use o botão <b>+ Novo alerta</b>.'}</div>`;
    } else {
      html += `<div class="rec-grid">${lista.map(r => {
        const c = r.calc;
        const det = abertos.has(r.id) ? `
          <div class="rec-det">
            <div class="tit">Parcelas</div>
            ${c.parcelas.map(p => `<div class="ln"><span>${fmtDate(p.vencimento)}${p.restante ? ' · restante' : ''}</span><span class="st st-${p.status}">${{ paga: 'paga', parcial: `faltam ${fmtMoney(p.aberto)}`, aberta: 'em aberto', atrasada: p.coberto > 0 ? `atrasada · faltam ${fmtMoney(p.aberto)}` : 'atrasada' }[p.status]}</span><span class="v">${fmtMoney(p.valor)}</span></div>`).join('') || '<div class="ln">—</div>'}
            <div class="tit">Pagamentos recebidos</div>
            ${(r.pagamentos || []).length ? r.pagamentos.slice().sort((a, b) => String(a.data).localeCompare(String(b.data))).map(p => `<div class="ln"><span>${fmtDate(p.data)}${p.transaction_id ? ' · no caixa' : ''}</span><span class="v">${fmtMoney(p.valor)}</span><button class="del" data-acao="del-pag" data-id="${r.id}" data-pag="${esc(p.id)}" title="Excluir este pagamento">×</button></div>`).join('') : '<div class="ln" style="color:var(--ink-soft)">Nenhum ainda.</div>'}
            ${Number(r.valor_total) > Number(r.valor_falta) ? `<div class="ln" style="color:var(--ink-soft)"><span>Já recebido antes do alerta (sinal)</span><span class="v">${fmtMoney(r.valor_total - r.valor_falta)}</span></div>` : ''}
            ${r.observacoes ? `<div class="tit">Observações</div><div>${esc(r.observacoes)}</div>` : ''}
          </div>` : '';
        return `
        <div class="rec-card ${c.status}" id="rec-${r.id}">
          <div class="top">
            <div><h3>${esc(r.descricao)}</h3><div class="sub">${esc(r.cliente_nome)}${r.data_evento ? ` · evento ${fmtDate(r.data_evento)}` : ''}</div></div>
            <span class="rec-pill ${c.status}">${STATUS_TXT[c.status]}</span>
          </div>
          <div class="rec-nums">
            <div><b>${fmtMoney(c.falta)}</b><span>a receber</span></div>
            <div><b style="color:#2C6B45">${fmtMoney(c.pago)}</b><span>recebido</span></div>
            <div class="saldo"><b>${fmtMoney(c.saldo)}</b><span>falta</span></div>
          </div>
          <div class="rec-barra"><i style="width:${Math.round(c.progresso * 100)}%"></i></div>
          <div class="rec-alerta ${c.status}">${linhaAlerta(r)}</div>
          <div class="rec-acoes">
            ${c.status !== 'quitado' ? `<button class="pagar" data-acao="pagar" data-id="${r.id}">Registrar pagamento</button>` : ''}
            <button data-acao="detalhes" data-id="${r.id}">${abertos.has(r.id) ? 'Esconder' : 'Detalhes'}</button>
            <button data-acao="editar" data-id="${r.id}">Editar</button>
          </div>
          ${det}
        </div>`;
      }).join('')}</div>`;
    }
    area.innerHTML = html;
  }

  area.addEventListener('click', async (e) => {
    if (e.target.id === 'rec-novo') return abrirRec(null);
    const b = e.target.closest('[data-acao]'); if (!b) return;
    const r = recs.find(x => x.id === b.dataset.id); if (!r) return;
    const a = b.dataset.acao;
    if (a === 'detalhes') { abertos.has(r.id) ? abertos.delete(r.id) : abertos.add(r.id); desenhar(); }
    if (a === 'editar') abrirRec(r);
    if (a === 'pagar') abrirPag(r);
    if (a === 'del-pag') {
      const p = (r.pagamentos || []).find(x => x.id === b.dataset.pag); if (!p) return;
      if (!confirm(`Excluir o pagamento de ${fmtMoney(p.valor)} de ${fmtDate(p.data)}?${p.transaction_id ? '\nA entrada que foi lançada no caixa também será excluída.' : ''}`)) return;
      const novos = r.pagamentos.filter(x => x.id !== p.id);
      const { error } = await supabase.from('recebimentos').update({ pagamentos: novos, updated_at: new Date().toISOString() }).eq('id', r.id);
      if (error) { alert('Não foi possível excluir: ' + error.message); return; }
      if (p.transaction_id) { await supabase.from('transactions').delete().eq('id', p.transaction_id); aoMudarCaixa && aoMudarCaixa(); }
      carregar();
    }
  });
  area.addEventListener('change', (e) => { if (e.target.id === 'rec-quitados') { mostrarQuitados = e.target.checked; desenhar(); } });

  // ---------- modal: criar / editar alerta ----------
  function nomeJob(j) { return `${j.clients ? j.clients.nome : 'Sem cliente'} · ${j.tipo_trabalho || 'Trabalho'}${j.data_evento ? ' · ' + fmtDate(j.data_evento) : ''}`; }

  function preencherJobs(selecionado) {
    const usados = new Set(recs.filter(r => r.job_id && (!editando || r.id !== editando.id)).map(r => r.job_id));
    const disp = jobs.filter(j => !usados.has(j.id) && j.stage !== 'nao_fechado');
    $('r-job').innerHTML = '<option value="">Sem orçamento (preencher à mão)</option>' +
      disp.map(j => `<option value="${j.id}">${esc(nomeJob(j))}</option>`).join('');
    $('r-job').value = selecionado || '';
  }

  function aplicarJob(jobId, manterValores) {
    const j = jobs.find(x => x.id === jobId);
    if (!j) { $('r-pacote-wrap').style.display = 'none'; return; }
    const pk = (j.packages || []).slice().sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
    $('r-pacote-wrap').style.display = pk.length ? '' : 'none';
    $('r-pacote').innerHTML = pk.map(p => `<option value="${p.valor}">${esc(p.nome || 'Pacote')} — ${fmtMoney(p.valor)}</option>`).join('') + '<option value="">Outro valor</option>';
    if (manterValores) return;
    $('r-cliente').value = j.clients ? j.clients.nome : '';
    $('r-data').value = j.data_evento || '';
    $('r-desc').value = `${j.tipo_trabalho || 'Trabalho'}${j.clients ? ' — ' + j.clients.nome : ''}`;
    if (pk.length) { $('r-pacote').value = String(pk[0].valor); $('r-total').value = num(pk[0].valor); $('r-falta').value = num(pk[0].valor); }
    sugerirParcelas();
  }

  function sugerirParcelas() {
    const falta = parseMoney($('r-falta').value);
    const evento = $('r-data').value;
    const hoje = hojeISO();
    $('r-primeira').value = evento && evento >= hoje ? evento : hoje;
    $('r-n').value = 1;
    desenharParcelas(falta > 0 ? [{ vencimento: $('r-primeira').value, valor: falta }] : []);
  }

  function desenharParcelas(lista) {
    $('r-parcelas').innerHTML = lista.map(p => `
      <div class="parc-row"><input type="date" class="pv" value="${esc(p.vencimento)}"><input type="text" class="pval" inputmode="decimal" value="${num(p.valor)}" placeholder="valor"><button type="button" title="Remover">×</button></div>`).join('');
    conferir();
  }
  function lerParcelas() {
    return [...$('r-parcelas').querySelectorAll('.parc-row')].map(row => ({ vencimento: row.querySelector('.pv').value, valor: parseMoney(row.querySelector('.pval').value) }))
      .filter(p => p.vencimento && p.valor > 0);
  }
  function conferir() {
    const falta = parseMoney($('r-falta').value), total = parseMoney($('r-total').value);
    const soma = lerParcelas().reduce((s, p) => s + p.valor, 0);
    const dif = Math.round((falta - soma) * 100) / 100;
    const el = $('r-conf');
    if (!falta) { el.textContent = ''; }
    else if (Math.abs(dif) < 0.01) { el.className = 'parc-conf ok'; el.textContent = `✓ As parcelas somam ${fmtMoney(soma)}, igual ao que falta receber.`; }
    else if (dif > 0) { el.className = 'parc-conf erro'; el.textContent = `As parcelas somam ${fmtMoney(soma)}. Faltam ${fmtMoney(dif)}, que vão vencer na data do evento se você não ajustar.`; }
    else { el.className = 'parc-conf erro'; el.textContent = `As parcelas somam ${fmtMoney(soma)}, ${fmtMoney(-dif)} a mais do que falta receber.`; }
    $('r-ja').textContent = total > falta && falta > 0 ? `Já recebido antes (sinal): ${fmtMoney(total - falta)}.` : 'Se o cliente já pagou o sinal, coloque em "Falta receber" só o que ainda falta.';
    const ev = $('r-data').value;
    if (ev && lerParcelas().some(p => p.vencimento > ev)) { el.className = 'parc-conf erro'; el.textContent += ' Atenção: tem parcela depois da data do evento.'; }
  }

  $('r-job').addEventListener('change', () => aplicarJob($('r-job').value, false));
  $('r-pacote').addEventListener('change', () => { const v = $('r-pacote').value; if (v) { $('r-total').value = num(v); $('r-falta').value = num(v); sugerirParcelas(); } else $('r-total').focus(); });
  $('r-total').addEventListener('change', () => { if (!$('r-falta').value || !editando) { $('r-falta').value = $('r-total').value; $('r-falta').dispatchEvent(new Event('change')); } else conferir(); });
  $('r-falta').addEventListener('change', () => { const ps = lerParcelas(); if (ps.length <= 1) { const venc = ps[0] ? ps[0].vencimento : ($('r-data').value || hojeISO()); desenharParcelas([{ vencimento: venc, valor: parseMoney($('r-falta').value) }]); } else conferir(); });
  $('r-data').addEventListener('change', conferir);
  $('r-parcelas').addEventListener('input', conferir);
  $('r-parcelas').addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') { e.target.closest('.parc-row').remove(); conferir(); } });
  $('r-add-parc').addEventListener('click', () => {
    const ps = lerParcelas(); const soma = ps.reduce((s, p) => s + p.valor, 0);
    ps.push({ vencimento: $('r-data').value || hojeISO(), valor: Math.max(0, parseMoney($('r-falta').value) - soma) });
    desenharParcelas(ps);
  });
  $('r-dividir').addEventListener('click', () => {
    const falta = parseMoney($('r-falta').value);
    if (!falta) { alert('Coloque primeiro quanto falta receber.'); return; }
    if (!$('r-primeira').value) { alert('Escolha a data da 1ª parcela.'); return; }
    desenharParcelas(dividir(falta, $('r-n').value, $('r-primeira').value));
  });

  function abrirRec(r, jobInicial) {
    editando = r;
    $('rec-titulo').textContent = r ? 'Editar alerta de vencimento' : 'Novo alerta de vencimento';
    $('r-excluir').style.display = r ? '' : 'none';
    $('r-status').textContent = ''; $('r-status').className = 'status-msg';
    preencherJobs(r ? r.job_id : jobInicial);
    if (r) {
      aplicarJob(r.job_id, true);
      if ($('r-pacote-wrap').style.display !== 'none') { const op = [...$('r-pacote').options].find(o => o.value && Number(o.value) === Number(r.valor_total)); $('r-pacote').value = op ? op.value : ''; }
      $('r-cliente').value = r.cliente_nome; $('r-data').value = r.data_evento || ''; $('r-desc').value = r.descricao;
      $('r-total').value = num(r.valor_total); $('r-falta').value = num(r.valor_falta); $('r-obs').value = r.observacoes || '';
      $('r-primeira').value = (r.parcelas[0] && r.parcelas[0].vencimento) || hojeISO(); $('r-n').value = Math.max(1, r.parcelas.length);
      desenharParcelas(r.parcelas);
    } else {
      ['r-cliente', 'r-data', 'r-desc', 'r-total', 'r-falta', 'r-obs'].forEach(id => $(id).value = '');
      $('r-pacote-wrap').style.display = 'none'; desenharParcelas([]); $('r-primeira').value = hojeISO(); $('r-n').value = 1;
      if (jobInicial) aplicarJob(jobInicial, false);
    }
    $('modal-rec').style.display = 'flex';
  }
  const fecharRec = () => { $('modal-rec').style.display = 'none'; };
  $('r-cancelar').addEventListener('click', fecharRec);
  $('modal-rec').addEventListener('click', (e) => { if (e.target.id === 'modal-rec') fecharRec(); });

  $('form-rec').addEventListener('submit', async (e) => {
    e.preventDefault();
    const erro = (t) => { $('r-status').className = 'status-msg status-erro'; $('r-status').textContent = t; };
    const total = parseMoney($('r-total').value), falta = parseMoney($('r-falta').value);
    const registro = {
      job_id: $('r-job').value || null,
      cliente_nome: $('r-cliente').value.trim(),
      descricao: $('r-desc').value.trim() || $('r-cliente').value.trim(),
      data_evento: $('r-data').value || null,
      valor_total: total, valor_falta: falta,
      parcelas: lerParcelas().sort((a, b) => a.vencimento.localeCompare(b.vencimento)),
      observacoes: $('r-obs').value.trim() || null,
      updated_at: new Date().toISOString(),
    };
    if (!registro.cliente_nome) return erro('Informe o cliente.');
    if (falta <= 0) return erro('Informe quanto falta receber.');
    if (total && falta > total) return erro('"Falta receber" não pode ser maior que o valor total.');
    if (!registro.valor_total) registro.valor_total = falta;
    const res = editando
      ? await supabase.from('recebimentos').update(registro).eq('id', editando.id)
      : await supabase.from('recebimentos').insert({ ...registro, tenant_id: tenant.id, pagamentos: [] });
    if (res.error) {
      console.error(res.error);
      if (tabelaFalta(res.error)) return erro('A tabela ainda não existe no Supabase. Rode o arquivo supabase/recebimentos.sql.');
      if (res.error.code === '23505') return erro('Esse orçamento já tem um alerta de vencimento.');
      return erro('Não foi possível salvar: ' + res.error.message);
    }
    fecharRec(); carregar();
  });

  $('r-excluir').addEventListener('click', async () => {
    if (!editando) return;
    if (!confirm(`Excluir o alerta "${editando.descricao}"?\nAs entradas já lançadas no caixa continuam no Financeiro.`)) return;
    const { error } = await supabase.from('recebimentos').delete().eq('id', editando.id);
    if (error) { alert('Não foi possível excluir: ' + error.message); return; }
    fecharRec(); carregar();
  });

  // ---------- modal: registrar pagamento ----------
  function abrirPag(r) {
    pagando = r;
    $('p-sub').textContent = `${r.descricao} · falta ${fmtMoney(r.calc.saldo)}`;
    $('p-valor').value = num(Math.min(r.calc.sugestao, r.calc.saldo));
    $('p-data').value = hojeISO(); $('p-caixa').checked = true;
    $('p-status').textContent = ''; $('p-status').className = 'status-msg';
    $('modal-pag').style.display = 'flex'; setTimeout(() => $('p-valor').select(), 50);
  }
  const fecharPag = () => { $('modal-pag').style.display = 'none'; };
  $('p-cancelar').addEventListener('click', fecharPag);
  $('modal-pag').addEventListener('click', (e) => { if (e.target.id === 'modal-pag') fecharPag(); });
  $('form-pag').addEventListener('submit', async (e) => {
    e.preventDefault();
    const erro = (t) => { $('p-status').className = 'status-msg status-erro'; $('p-status').textContent = t; };
    const valor = parseMoney($('p-valor').value), data = $('p-data').value || hojeISO();
    if (valor <= 0) return erro('Informe o valor recebido.');
    if (valor > pagando.calc.saldo + 0.009 && !confirm(`Esse valor é maior que o que falta (${fmtMoney(pagando.calc.saldo)}). Registrar mesmo assim?`)) return;
    let transaction_id = null;
    if ($('p-caixa').checked) {
      const t = await supabase.from('transactions').insert({ tenant_id: tenant.id, tipo: 'entrada', valor, data, descricao: `Recebimento — ${pagando.descricao}` }).select('id').single();
      if (t.error) { console.error(t.error); return erro('Não foi possível lançar no caixa: ' + t.error.message); }
      transaction_id = t.data.id;
    }
    const pagamentos = [...(pagando.pagamentos || []), { id: uid(), data, valor, transaction_id }];
    const { error } = await supabase.from('recebimentos').update({ pagamentos, updated_at: new Date().toISOString() }).eq('id', pagando.id);
    if (error) {
      if (transaction_id) await supabase.from('transactions').delete().eq('id', transaction_id);
      return erro('Não foi possível registrar: ' + error.message);
    }
    fecharPag(); await carregar();
    if (transaction_id && aoMudarCaixa) aoMudarCaixa();
  });

  // ---------- início ----------
  await carregarJobs();
  const ok = await carregar();
  const params = new URLSearchParams(location.search);
  const jobParam = params.get('receber'), recParam = params.get('rec');
  if (ok && jobParam) {
    const ja = recs.find(r => r.job_id === jobParam);
    if (ja) { abertos.add(ja.id); desenhar(); document.getElementById('rec-' + ja.id)?.scrollIntoView({ block: 'center' }); }
    else abrirRec(null, jobParam);
  }
  if (ok && recParam) {
    const r = recs.find(x => x.id === recParam);
    if (r) { abertos.add(r.id); if (r.calc.status === 'quitado') mostrarQuitados = true; desenhar(); setTimeout(() => document.getElementById('rec-' + r.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); }
  }
  if (jobParam || recParam) history.replaceState(null, '', location.pathname);
}
