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

  function montarFileira(grade) {
    const ehVideo = grade.classList.contains('grid-videos');
    const fotos = [...grade.querySelectorAll(ehVideo ? ':scope > .video-card' : ':scope > img')];
    const nomeItem = ehVideo ? 'vídeos' : 'fotos';
    grade.querySelector('.ver-mais')?.remove();
    const aberta = grade.dataset.aberta === '1';
    const cols = colunasDaGrade(grade);

    if (aberta || fotos.length <= cols) {
      fotos.forEach(f => f.classList.remove('escondida'));
      if (aberta && fotos.length > cols) {
        const menos = document.createElement('button');
        menos.type = 'button'; menos.className = 'ver-mais';
        menos.innerHTML = '−<small>mostrar menos</small>';
        if (cols <= 2) menos.classList.add('barra');
        menos.addEventListener('click', () => {
          grade.querySelectorAll('video').forEach(v => v.pause());
          grade.dataset.aberta = '0'; montarFileira(grade);
          grade.previousElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        grade.appendChild(menos);
      }
      return;
    }

    // fechada: mostra (colunas - 1) itens e o botão ocupa a última posição da linha.
    // Com 2 colunas ou menos (celular), mostra a linha cheia e o botão vira uma barra embaixo.
    const visiveis = cols <= 2 ? cols : cols - 1;
    if (fotos.length <= visiveis) { fotos.forEach(f => f.classList.remove('escondida')); return; }
    fotos.forEach((f, i) => f.classList.toggle('escondida', i >= visiveis));
    const resto = fotos.length - visiveis;
    const mais = document.createElement('button');
    mais.type = 'button'; mais.className = 'ver-mais';
    mais.innerHTML = `+${resto}<small>${ehVideo ? 'ver todos' : 'ver todas'}</small>`;
    mais.setAttribute('aria-label', `Ver mais ${resto} ${nomeItem}`);
    if (cols <= 2) mais.classList.add('barra');
    mais.addEventListener('click', () => {
      grade.dataset.aberta = '1';
      fotos.forEach((f, i) => { if (i >= visiveis) f.classList.add('surgindo'); });
      montarFileira(grade);
    });
    grade.appendChild(mais);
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

    app.innerHTML = `
      ${portfolio.foto_capa_url ? `<img class="capa" src="${portfolio.foto_capa_url}" alt="">` : `<div class="capa-vazia"></div>`}
      <div class="header-wrap">
        <div class="perfil-row">
          ${portfolio.foto_perfil_url
            ? `<img class="perfil-foto" src="${portfolio.foto_perfil_url}" alt="">`
            : `<div class="perfil-foto-vazia"></div>`}
        </div>
        <h1 class="nome-exibicao">${escapeHtml(portfolio.nome_exibicao || '')}</h1>
        ${(whats || insta) ? `<div class="contatos">
          ${whats ? `<a href="${linkWhats('Olá! Vim pelo seu portfólio e quero fazer um orçamento.')}" target="_blank" rel="noopener">${ICON_WHATS} WhatsApp</a>` : ''}
          ${insta ? `<a href="https://instagram.com/${encodeURIComponent(insta)}" target="_blank" rel="noopener">${ICON_INSTA} @${escapeHtml(insta)}</a>` : ''}
        </div>` : ''}
        ${portfolio.bio ? `<div class="bio">${escapeHtml(portfolio.bio)}</div>` : ''}

        ${catsFoto.length ? `<div class="secao-titulo">Fotos</div>` : ''}
        ${catsFoto.map(cat => `
          <div class="categoria-nome">${escapeHtml(cat.nome)}</div>
          <div class="grid-fotos">
            ${embaralhar(itensPorCategoria[cat.id] || []).map(it => `<img src="${it.foto_url}" data-lightbox="${it.foto_url}" alt="${escapeHtml(cat.nome)}" loading="lazy">`).join('')}
          </div>
        `).join('')}

        ${catsVideo.length ? `<div class="secao-titulo">Vídeos</div>` : ''}
        ${catsVideo.map(cat => `
          <div class="categoria-nome">${escapeHtml(cat.nome)}</div>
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
      </div>
      ${whats ? `<a class="whats-float" href="${linkWhats('Olá! Vim pelo seu portfólio e quero fazer um orçamento.')}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${ICON_WHATS}</a>` : ''}
      <footer></footer>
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

    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    app.querySelectorAll('[data-lightbox]').forEach(img => {
      img.addEventListener('click', () => {
        lightboxImg.src = img.dataset.lightbox;
        lightbox.style.display = 'flex';
      });
    });
    lightbox.addEventListener('click', () => { lightbox.style.display = 'none'; lightboxImg.src = ''; });
  }
