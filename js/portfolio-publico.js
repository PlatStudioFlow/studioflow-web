// ============================================================
// STUDIO REINO — Página pública do portfólio
// Usada por portfolio-publico.html?u=link e pelas pastas curtas
// (ex: /lucasmendesfotografia/).
// ============================================================
  import { supabase } from './supabase-client.js?v=5';

  function escapeHtml(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }

  function detectarEmbed(url) {
    try {
      const u = new URL(url);
      const host = u.hostname.replace('www.', '');
      if (host === 'youtube.com' || host === 'm.youtube.com') {
        let id = u.searchParams.get('v');
        if (!id && u.pathname.startsWith('/shorts/')) id = u.pathname.split('/')[2];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      if (host === 'youtu.be') {
        const id = u.pathname.slice(1);
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      if (host === 'instagram.com') {
        const m = u.pathname.match(/\/(reel|p|tv)\/([^/]+)/);
        if (m) return `https://www.instagram.com/${m[1]}/${m[2]}/embed`;
      }
      if (host === 'tiktok.com') {
        const m = u.pathname.match(/\/video\/(\d+)/);
        if (m) return `https://www.tiktok.com/embed/v2/${m[1]}`;
      }
    } catch (e) { /* link inválido */ }
    return null;
  }

  function ehArquivoDeVideo(url) {
    return !!url && (url.includes('/storage/v1/object/public/') || /\.(mp4|mov|webm)(\?|#|$)/i.test(url));
  }

  const ICON_WHATS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.03c-.25.69-1.44 1.32-1.98 1.37-.51.05-.99.24-3.33-.69-2.82-1.11-4.6-3.99-4.74-4.18-.14-.19-1.13-1.5-1.13-2.86s.71-2.03.97-2.31c.25-.28.55-.35.73-.35l.53.01c.17.01.4-.06.62.48.25.6.85 2.06.92 2.21.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.45.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.69-.18 1.38z"/></svg>';
  const ICON_INSTA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';

  // ordem aleatória a cada visita
  function embaralhar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // quantas fotos cabem numa linha da grade, do jeito que o CSS montou
  function colunasDaGrade(grade) {
    return getComputedStyle(grade).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
  }

  // Fechada: uma fileira + botão "+N". Aberta: tudo (fotos em mosaico, sem cortar) + "mostrar menos" embaixo.
  function montarFileira(grade) {
    const ehVideo = grade.classList.contains('grid-videos');
    const itens = [...grade.querySelectorAll(ehVideo ? ':scope > .video-card' : ':scope > img')];
    const nomeItem = ehVideo ? 'vídeos' : 'fotos';
    grade.querySelector('.ver-mais')?.remove();
    if (grade.nextElementSibling?.classList.contains('ver-menos')) grade.nextElementSibling.remove();
    const aberta = grade.dataset.aberta === '1';
    grade.classList.toggle('mosaico', aberta && !ehVideo);
    grade.classList.remove('mosaico-pronto');
    const cols = colunasDaGrade(grade);

    if (aberta) {
      itens.forEach(f => f.classList.remove('escondida'));
      if (itens.length > cols || grade.classList.contains('mosaico')) {
        const menos = document.createElement('button');
        menos.type = 'button'; menos.className = 'ver-menos';
        menos.textContent = '− mostrar menos';
        menos.addEventListener('click', () => {
          grade.querySelectorAll('video').forEach(v => v.pause());
          grade.dataset.aberta = '0'; montarFileira(grade);
          grade.closest('.bloco-cat')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        if (!grade.closest('.bloco-cat')?.classList.contains('filtrado')) grade.after(menos);
      }
      return;
    }

    // fechada: mostra (colunas - 1) itens e o botão ocupa a última posição da linha.
    // Com 2 colunas ou menos (celular), mostra a linha cheia e o botão vira uma barra embaixo.
    const visiveis = cols <= 2 ? cols : cols - 1;
    if (itens.length <= visiveis) { itens.forEach(f => f.classList.remove('escondida')); return; }
    itens.forEach((f, i) => f.classList.toggle('escondida', i >= visiveis));
    const resto = itens.length - visiveis;
    const mais = document.createElement('button');
    mais.type = 'button'; mais.className = 'ver-mais';
    mais.innerHTML = `+${resto}<small>${ehVideo ? 'ver todos' : 'ver todas'}</small>`;
    mais.setAttribute('aria-label', `Ver mais ${resto} ${nomeItem}`);
    if (cols <= 2) mais.classList.add('barra');
    mais.addEventListener('click', () => {
      grade.dataset.aberta = '1';
      itens.forEach((f, i) => { if (i >= visiveis) f.classList.add('surgindo'); });
      montarFileira(grade);
    });
    grade.appendChild(mais);
  }

  // ---------- foto em tela cheia: setas, deslizar, teclado e contador ----------
  function criarVisualizador() {
    let lb = document.getElementById('lightbox');
    if (!lb) { lb = document.createElement('div'); lb.id = 'lightbox'; document.body.appendChild(lb); }
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Foto em tela cheia');
    lb.innerHTML = `
      <div class="lb-topo"><span class="lb-contador"></span><span class="lb-titulo"></span>
        <button type="button" class="lb-fechar" aria-label="Fechar">✕</button></div>
      <button type="button" class="lb-seta lb-ant" aria-label="Foto anterior">‹</button>
      <img class="lb-img" alt="">
      <button type="button" class="lb-seta lb-prox" aria-label="Próxima foto">›</button>`;
    const img = lb.querySelector('.lb-img');
    let lista = [], pos = 0, titulo = '';

    function mostrar(i) {
      pos = (i + lista.length) % lista.length;
      img.classList.remove('lb-entrou'); void img.offsetWidth;
      img.src = lista[pos]; img.classList.add('lb-entrou');
      lb.querySelector('.lb-contador').textContent = `${pos + 1} de ${lista.length}`;
      lb.querySelector('.lb-titulo').textContent = titulo;
      lb.classList.toggle('uma-so', lista.length < 2);
      [lista[pos + 1], lista[pos - 1]].forEach(u => { if (u) { const p = new Image(); p.src = u; } }); // pré-carrega vizinhas
    }
    function fechar() { lb.classList.remove('aberto'); document.body.style.overflow = ''; img.src = ''; }

    lb.querySelector('.lb-ant').addEventListener('click', e => { e.stopPropagation(); mostrar(pos - 1); });
    lb.querySelector('.lb-prox').addEventListener('click', e => { e.stopPropagation(); mostrar(pos + 1); });
    lb.querySelector('.lb-fechar').addEventListener('click', fechar);
    lb.addEventListener('click', e => { if (e.target === lb) fechar(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('aberto')) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowLeft') mostrar(pos - 1);
      if (e.key === 'ArrowRight') mostrar(pos + 1);
    });
    let x0 = null, y0 = null;   // deslizar com o dedo
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) mostrar(pos + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) fechar();   // puxar para baixo fecha
      x0 = null;
    });

    return {
      abrir(urls, inicio, nome) {
        lista = urls; titulo = nome || '';
        lb.classList.add('aberto'); document.body.style.overflow = 'hidden';
        mostrar(inicio);
      },
    };
  }

  const app = document.getElementById('app');
  // o endereço curto (ex: /lucasmendesfotografia/) informa o link em data-slug; o antigo usa ?u=
  const slug = new URLSearchParams(window.location.search).get('u') || document.body.dataset.slug;

  if (!slug) {
    app.innerHTML = `<div class="estado-erro">Nenhuma página informada.</div>`;
  } else {
    carregar(slug);
  }

  async function carregar(slug) {
    const { data: portfolio, error } = await supabase
      .from('portfolios').select('*').eq('slug', slug).eq('publicado', true).maybeSingle();

    if (error || !portfolio) {
      app.innerHTML = `<div class="estado-erro">Essa página não existe ou não está disponível no momento.</div>`;
      return;
    }

    const { data: categorias } = await supabase
      .from('portfolio_categorias').select('*').eq('tenant_id', portfolio.tenant_id).order('created_at');
    const { data: itens } = await supabase
      .from('portfolio_itens').select('*').eq('tenant_id', portfolio.tenant_id).order('created_at');

    const itensPorCategoria = {};
    (itens || []).forEach(it => { (itensPorCategoria[it.categoria_id] ||= []).push(it); });

    const catsFoto = (categorias || []).filter(c => c.tipo === 'foto');
    const catsVideo = (categorias || []).filter(c => c.tipo === 'video');

    document.title = portfolio.nome_exibicao || 'Portfólio';

    const whats = String(portfolio.whatsapp || '').replace(/\D/g, '');
    const insta = String(portfolio.instagram || '').replace(/[^A-Za-z0-9._]/g, '');
    const linkWhats = (msg) => `https://wa.me/${whats}?text=${encodeURIComponent(msg)}`;
    const planos = (Array.isArray(portfolio.planos) ? portfolio.planos : []).filter(pl => pl && pl.nome);
    const faq = (Array.isArray(portfolio.faq) ? portfolio.faq : []).filter(f => f && f.pergunta && f.resposta);
    const inclusos = String(portfolio.planos_inclusos || '').split('\n').map(x => x.trim()).filter(Boolean);
    const MSG_ORCAMENTO = 'Olá! Vim pelo seu portfólio e quero fazer um orçamento.';
    const comItens = (c) => (itensPorCategoria[c.id] || []).length > 0;
    const abas = [{ id: 'todos', nome: 'Todos' },
      ...catsFoto.filter(comItens).map(c => ({ id: c.id, nome: c.nome })),
      ...(catsVideo.some(comItens) ? [{ id: 'videos', nome: 'Vídeos' }] : [])];

    app.innerHTML = `
      ${portfolio.foto_capa_url ? `<img class="capa" src="${portfolio.foto_capa_url}" alt="">` : `<div class="capa-vazia"></div>`}
      <div class="header-wrap">
        <div class="perfil-row">
          ${portfolio.foto_perfil_url
            ? `<img class="perfil-foto" src="${portfolio.foto_perfil_url}" alt="">`
            : `<div class="perfil-foto-vazia"></div>`}
        </div>
        <h1 class="nome-exibicao">${escapeHtml(portfolio.nome_exibicao || '')}</h1>
        ${(whats || insta) ? `<div class="acoes-topo">
          ${whats ? `<a class="btn-orcamento" href="${linkWhats(MSG_ORCAMENTO)}" target="_blank" rel="noopener">${ICON_WHATS} Pedir orçamento</a>` : ''}
          ${insta ? `<a class="btn-insta" href="https://instagram.com/${encodeURIComponent(insta)}" target="_blank" rel="noopener">${ICON_INSTA} @${escapeHtml(insta)}</a>` : ''}
        </div>` : ''}
        ${portfolio.bio ? `<div class="bio">${escapeHtml(portfolio.bio)}</div>` : ''}

        ${abas.length > 2 ? `<nav class="abas" aria-label="Filtrar trabalhos">
          ${abas.map((a, i) => `<button type="button" class="aba${i === 0 ? ' ativa' : ''}" data-aba="${a.id}">${escapeHtml(a.nome)}</button>`).join('')}
        </nav>` : ''}

        ${catsFoto.map(cat => `
          <section class="bloco-cat" data-cat="${cat.id}" data-tipo="foto">
          <div class="categoria-nome">${escapeHtml(cat.nome)} <small>${(itensPorCategoria[cat.id] || []).length} fotos</small></div>
          <div class="grid-fotos">
            ${embaralhar(itensPorCategoria[cat.id] || []).map(it => `<img src="${it.foto_url}" data-lightbox="${it.foto_url}" alt="${escapeHtml(cat.nome)}" loading="lazy">`).join('')}
          </div>
          </section>
        `).join('')}

        ${catsVideo.map(cat => `
          <section class="bloco-cat" data-cat="${cat.id}" data-tipo="video">
          <div class="categoria-nome">${escapeHtml(cat.nome)} <small>${(itensPorCategoria[cat.id] || []).length} vídeos</small></div>
          <div class="grid-videos">
            ${(itensPorCategoria[cat.id] || []).map(it => {
              const legenda = it.legenda ? `<p class="video-legenda">${escapeHtml(it.legenda)}</p>` : '';
              if (ehArquivoDeVideo(it.video_url)) {
                return `<div class="video-card"><video src="${escapeHtml(it.video_url)}#t=1.5" controls preload="metadata" playsinline></video>${legenda}</div>`;
              }
              const embed = detectarEmbed(it.video_url || '');
              return embed
                ? `<div class="video-card"><iframe src="${embed}" allowfullscreen loading="lazy"></iframe>${legenda}</div>`
                : `<div class="video-card"><a href="${escapeHtml(it.video_url)}" target="_blank" rel="noopener" style="color:var(--blue)">Ver vídeo</a>${legenda}</div>`;
            }).join('')}
          </div>
          </section>
        `).join('')}

        ${planos.length ? `
          <div class="secao-titulo" style="margin-top:48px">Planos</div>
          ${portfolio.planos_titulo ? `<h2 class="planos-titulo">${escapeHtml(portfolio.planos_titulo)}</h2>` : ''}
          <div class="grid-planos">
            ${planos.map(pl => `
              <div class="plano ${pl.selo ? 'destaque' : ''}">
                ${pl.selo ? `<span class="plano-selo">${escapeHtml(pl.selo)}</span>` : ''}
                ${pl.frase ? `<div class="plano-frase">${escapeHtml(pl.frase)}</div>` : ''}
                <div class="plano-nome">${escapeHtml(pl.nome)}</div>
                <ul>${(pl.itens || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
                ${pl.preco ? `<div class="plano-preco">${escapeHtml(pl.preco)} <small>${escapeHtml(pl.periodo || '')}</small></div>` : ''}
                ${whats ? `<a class="plano-btn" href="${linkWhats(`Olá! Vim pelo seu portfólio e quero saber mais sobre o pacote ${pl.nome}.`)}" target="_blank" rel="noopener">Quero esse</a>` : ''}
              </div>`).join('')}
          </div>
          ${inclusos.length ? `<div class="inclusos"><b>Incluso em todos os planos</b><ul>${inclusos.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>` : ''}
          ${portfolio.planos_condicoes ? `<p class="condicoes">${escapeHtml(portfolio.planos_condicoes)}</p>` : ''}
        ` : ''}

        ${faq.length ? `
          <div class="secao-titulo" style="margin-top:48px;margin-bottom:14px">Perguntas frequentes</div>
          ${faq.map(f => `<details class="faq-item"><summary>${escapeHtml(f.pergunta)}</summary><p>${escapeHtml(f.resposta)}</p></details>`).join('')}
        ` : ''}
        ${whats ? `<section class="fechamento">
          <h2>Vamos registrar o seu momento?</h2>
          <p>Me conta sobre o seu evento ou o seu negócio e eu te mando uma proposta.</p>
          <div class="acoes-topo centro">
            <a class="btn-orcamento" href="${linkWhats(MSG_ORCAMENTO)}" target="_blank" rel="noopener">${ICON_WHATS} Pedir orçamento</a>
            ${insta ? `<a class="btn-insta" href="https://instagram.com/${encodeURIComponent(insta)}" target="_blank" rel="noopener">${ICON_INSTA} Ver o Instagram</a>` : ''}
          </div>
        </section>` : ''}
      </div>
      ${whats ? `<a class="whats-float" href="${linkWhats(MSG_ORCAMENTO)}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${ICON_WHATS}</a>` : ''}
      <footer>
        <span>© ${new Date().getFullYear()} ${escapeHtml(portfolio.nome_exibicao || '')}</span>
        <a href="https://studioreino.com.br/">Um site <b>Studio Reino</b></a>
      </footer>
    `;

    // Cada categoria mostra só uma fileira (fotos sorteadas) + botão "+N" que abre o resto aqui mesmo
    const grades = [...app.querySelectorAll('.grid-fotos, .grid-videos')];
    grades.forEach(g => montarFileira(g));
    let larguraAnterior = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === larguraAnterior) return;
      larguraAnterior = window.innerWidth;
      grades.forEach(g => montarFileira(g));
    });

    // foto em tela cheia: navega pelas fotos da mesma categoria
    const visualizador = criarVisualizador();
    app.querySelectorAll('.grid-fotos').forEach(grade => {
      const fotos = [...grade.querySelectorAll('img[data-lightbox]')];
      const nome = grade.closest('.bloco-cat')?.querySelector('.categoria-nome')?.firstChild?.textContent.trim();
      fotos.forEach((img, i) => img.addEventListener('click', () => visualizador.abrir(fotos.map(f => f.dataset.lightbox), i, nome)));
    });

    // abas: "Todos" mostra cada categoria em uma fileira; uma categoria mostra todas as fotos dela
    const blocos = [...app.querySelectorAll('.bloco-cat')];
    app.querySelectorAll('.aba').forEach(btn => btn.addEventListener('click', () => {
      app.querySelectorAll('.aba').forEach(b => b.classList.toggle('ativa', b === btn));
      const alvo = btn.dataset.aba;
      blocos.forEach(b => {
        const mostra = alvo === 'todos' || b.dataset.cat === alvo || (alvo === 'videos' && b.dataset.tipo === 'video');
        b.hidden = !mostra;
        b.classList.toggle('filtrado', alvo !== 'todos');
        const g = b.querySelector('.grid-fotos, .grid-videos');
        g.querySelectorAll('video').forEach(v => v.pause());
        g.dataset.aberta = alvo === 'todos' ? '0' : '1';
        if (mostra) montarFileira(g);
      });
      const nav = app.querySelector('.abas');
      if (nav.getBoundingClientRect().top < 0) nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }
