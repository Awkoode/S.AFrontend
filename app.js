/* ==========================================================================
   FinTech Flow · camada de interface do aplicativo (demo)

   Os dados abaixo são fictícios e existem só para a interface funcionar.
   Quando o backend estiver integrado, substitua TX, RECEBIVEIS e AUDITORIA
   por chamadas à API (ex.: GET /transacoes, POST /transacoes, PATCH para
   arquivar). A lógica de tela não precisa mudar.
   ========================================================================== */

(() => {
  /* ---------- utilidades ---------- */
  const $ = (id) => document.getElementById(id);
  const setText = (id, txt) => { const el = $(id); if (el) el.textContent = txt; };
  const setHTML = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };

  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmt = (v) => BRL.format(v);
  const pctTxt = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const ESC = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const SALDO_INICIAL = 30000;

  const dataBR = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR');
  const dataHoraBR = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const mesKey = (iso) => iso.slice(0, 7);
  const diasEntre = (de, ate) => Math.round((new Date(ate + 'T00:00:00') - new Date(de + 'T00:00:00')) / 86400000);
  const somar = (lista) => lista.reduce((s, t) => s + t.valor, 0);

  // Interpreta "1.250,50", "1250.5" ou "1250". Retorna NaN se inválido.
  function parseBRL(texto) {
    let s = String(texto).trim().replace(/\s/g, '');
    if (!s) return NaN;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    return /^-?\d+(\.\d{1,2})?$/.test(s) ? Number(s) : NaN;
  }

  function toast(msg, tipo = 'ok') {
    const stack = $('toasts');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = `toast toast-${tipo}`;
    el.textContent = msg;
    stack.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 3400);
  }

  function baixarCsv(nome, linhas) {
    const esc = (v) => {
      const s = String(v);
      return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const conteudo = '﻿' + linhas.map((l) => l.map(esc).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nome });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Arquivo ${nome} gerado.`);
  }

  /* ---------- dados de demonstração ---------- */
  const TX = [
    { id: 'TX-4821', desc: 'Antecipação de recebível #4821', cat: 'Antecipação', tipo: 'entrada', valor: 5000,    data: '2026-11-21', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4820', desc: 'Pagamento de aluguel',           cat: 'Aluguel',     tipo: 'saida',   valor: 2000,    data: '2026-11-20', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4819', desc: 'Recebível #3310',                cat: 'Recebíveis',  tipo: 'entrada', valor: 8750,    data: '2026-11-18', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4818', desc: 'Fornecedor — embalagens',        cat: 'Fornecedores', tipo: 'saida',  valor: 3420.5,  data: '2026-11-17', status: 'pendente',  resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4817', desc: 'Folha de pagamento',             cat: 'Folha',       tipo: 'saida',   valor: 12800,   data: '2026-11-05', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4816', desc: 'Antecipação #4790',              cat: 'Antecipação', tipo: 'entrada', valor: 4200,    data: '2026-11-04', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4815', desc: 'Impostos — DAS',                 cat: 'Impostos',    tipo: 'saida',   valor: 1875.3,  data: '2026-11-03', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4814', desc: 'Recebível #3289',                cat: 'Recebíveis',  tipo: 'entrada', valor: 6300,    data: '2026-10-29', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4813', desc: 'Serviços de contabilidade',      cat: 'Serviços',    tipo: 'saida',   valor: 900,     data: '2026-10-27', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4812', desc: 'Fornecedor — matéria-prima',     cat: 'Fornecedores', tipo: 'saida',  valor: 7150,    data: '2026-10-22', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4811', desc: 'Antecipação #4755',              cat: 'Antecipação', tipo: 'entrada', valor: 3600,    data: '2026-10-15', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4810', desc: 'Pagamento de aluguel',           cat: 'Aluguel',     tipo: 'saida',   valor: 2000,    data: '2026-10-10', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4809', desc: 'Recebível #3201',                cat: 'Recebíveis',  tipo: 'entrada', valor: 9400,    data: '2026-10-08', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4808', desc: 'Folha de pagamento',             cat: 'Folha',       tipo: 'saida',   valor: 12800,   data: '2026-10-05', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4807', desc: 'Recebível #3188',                cat: 'Recebíveis',  tipo: 'entrada', valor: 5100,    data: '2026-09-30', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4806', desc: 'Impostos — ISS',                 cat: 'Impostos',    tipo: 'saida',   valor: 1320,    data: '2026-09-22', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4805', desc: 'Fornecedor — frete',             cat: 'Fornecedores', tipo: 'saida',  valor: 980,     data: '2026-09-18', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4804', desc: 'Antecipação #4702',              cat: 'Antecipação', tipo: 'entrada', valor: 2900,    data: '2026-09-12', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4803', desc: 'Folha de pagamento',             cat: 'Folha',       tipo: 'saida',   valor: 12500,   data: '2026-09-05', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4802', desc: 'Recebível #3140',                cat: 'Recebíveis',  tipo: 'entrada', valor: 7800,    data: '2026-08-28', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4801', desc: 'Pagamento de aluguel',           cat: 'Aluguel',     tipo: 'saida',   valor: 2000,    data: '2026-08-10', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4800', desc: 'Serviços de TI',                 cat: 'Serviços',    tipo: 'saida',   valor: 2450,    data: '2026-08-07', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
    { id: 'TX-4799', desc: 'Recebível #3097',                cat: 'Recebíveis',  tipo: 'entrada', valor: 6900,    data: '2026-07-26', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4798', desc: 'Folha de pagamento',             cat: 'Folha',       tipo: 'saida',   valor: 12200,   data: '2026-07-05', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4797', desc: 'Antecipação #4650',              cat: 'Antecipação', tipo: 'entrada', valor: 4100,    data: '2026-06-18', status: 'concluido', resp: 'Ana Souza',   arquivado: false },
    { id: 'TX-4796', desc: 'Fornecedor — embalagens',        cat: 'Fornecedores', tipo: 'saida',  valor: 2300,    data: '2026-06-12', status: 'concluido', resp: 'Bruno Lima',  arquivado: false },
  ];

  const RECEBIVEIS = [
    { id: 'REC-3310', sacado: 'Mercado Aurora Ltda.',   vence: '2026-12-03', bruto: 9000,  taxa: 1.89, status: 'aberto' },
    { id: 'REC-3314', sacado: 'Padaria Brasa ME',       vence: '2026-12-10', bruto: 2400,  taxa: 1.89, status: 'aberto' },
    { id: 'REC-3318', sacado: 'Construtora Vale Norte', vence: '2026-12-18', bruto: 15800, taxa: 1.45, status: 'antecipado' },
    { id: 'REC-3321', sacado: 'Clínica Vitta S/S',      vence: '2026-11-28', bruto: 4300,  taxa: 1.72, status: 'aberto' },
    { id: 'REC-3289', sacado: 'Agro Campos Ltda.',      vence: '2026-11-02', bruto: 6300,  taxa: 1.6,  status: 'liquidado' },
    { id: 'REC-3275', sacado: 'Loja Central Eletro',    vence: '2026-11-12', bruto: 3750,  taxa: 1.6,  status: 'liquidado' },
    { id: 'REC-3330', sacado: 'Transportes Rota Sul',   vence: '2027-01-08', bruto: 22000, taxa: 1.38, status: 'antecipado' },
    { id: 'REC-3336', sacado: 'Farmácia Bem Viver',     vence: '2026-12-27', bruto: 5100,  taxa: 1.72, status: 'aberto' },
  ];

  const ACOES = {
    criou:    { rotulo: 'criou',     icone: '+' },
    editou:   { rotulo: 'editou',    icone: '~' },
    arquivou: { rotulo: 'arquivou',  icone: '⊘' },
    bloqueou: { rotulo: 'bloqueou',  icone: '!' },
    login:    { rotulo: 'acessou',   icone: '→' },
  };

  const AUDITORIA = [
    { quando: '2026-11-21T14:32', usuario: 'Ana Souza',  acao: 'criou',    alvo: 'TX-4821', detalhe: 'Antecipação de recebível #4821 · entrada de R$ 5.000,00' },
    { quando: '2026-11-20T09:10', usuario: 'Bruno Lima', acao: 'criou',    alvo: 'TX-4820', detalhe: 'Pagamento de aluguel · saída de R$ 2.000,00' },
    { quando: '2026-11-19T17:45', usuario: 'Ana Souza',  acao: 'editou',   alvo: 'TX-4815', detalhe: 'Valor alterado de R$ 1.800,00 para R$ 1.875,30' },
    { quando: '2026-11-18T11:02', usuario: 'Ana Souza',  acao: 'arquivou', alvo: 'TX-4790', detalhe: 'Lançamento arquivado (soft delete) · motivo: duplicidade' },
    { quando: '2026-11-17T16:20', usuario: 'Sistema',    acao: 'bloqueou', alvo: 'TX-4818', detalhe: 'Tentativa de valor negativo bloqueada pela validação da API' },
    { quando: '2026-11-17T08:55', usuario: 'Bruno Lima', acao: 'criou',    alvo: 'TX-4818', detalhe: 'Fornecedor — embalagens · saída de R$ 3.420,50' },
    { quando: '2026-11-16T10:14', usuario: 'Bruno Lima', acao: 'login',    alvo: 'Sessão',  detalhe: 'Autenticação concluída com token JWT' },
    { quando: '2026-11-15T13:40', usuario: 'Ana Souza',  acao: 'editou',   alvo: 'REC-3321', detalhe: 'Taxa de antecipação ajustada de 1,80% para 1,72%' },
  ];

  /* ---------- cálculos financeiros ---------- */
  const hojeISO = () => TX.map((t) => t.data).sort().at(-1); // referência dos dados de demo
  const ativas = () => TX.filter((t) => !t.arquivado);
  const concluidas = () => ativas().filter((t) => t.status === 'concluido');

  function ultimosMeses(n) {
    const ref = new Date(hojeISO() + 'T00:00:00');
    return Array.from({ length: n }, (_, i) => {
      const d = new Date(ref.getFullYear(), ref.getMonth() - (n - 1 - i), 1);
      return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: MESES[d.getMonth()] };
    });
  }

  function fluxo(key) {
    const l = concluidas().filter((t) => mesKey(t.data) === key);
    return {
      entradas: somar(l.filter((t) => t.tipo === 'entrada')),
      saidas: somar(l.filter((t) => t.tipo === 'saida')),
    };
  }

  // Saldo ao fim do mês informado (chave "AAAA-MM").
  function saldoAte(key) {
    return concluidas()
      .filter((t) => mesKey(t.data) <= key)
      .reduce((s, t) => s + (t.tipo === 'entrada' ? t.valor : -t.valor), SALDO_INICIAL);
  }
  const saldoAtual = () => saldoAte('9999-12');

  const liquidoRecebivel = (r) =>
    r.bruto * (1 - (r.taxa / 100) * Math.max(diasEntre(hojeISO(), r.vence), 0) / 30);

  /* ---------- componentes de renderização ---------- */
  const pillStatus = (t) => {
    if (t.arquivado) return '<span class="pill muted">Arquivado</span>';
    return t.status === 'pendente'
      ? '<span class="pill warn">Pendente</span>'
      : '<span class="pill ok">Concluído</span>';
  };

  function linhaTx(t, comAcoes = false) {
    const entrada = t.tipo === 'entrada';
    return `<tr class="${t.arquivado ? 'is-archived' : ''}">
      <td class="mono muted">${t.id}</td>
      <td><div class="cell-main">${ESC(t.desc)}</div><div class="cell-sub">${ESC(t.resp)}</div></td>
      <td>${ESC(t.cat)}</td>
      <td class="mono">${dataBR(t.data)}</td>
      <td>${pillStatus(t)}</td>
      <td class="num ${entrada ? 'pos' : 'neg'}">${entrada ? '+' : '−'} ${fmt(t.valor)}</td>
      ${comAcoes ? `<td class="actions"><button class="btn btn-ghost btn-sm" data-arquivar="${t.id}">${t.arquivado ? 'Restaurar' : 'Arquivar'}</button></td>` : ''}
    </tr>`;
  }

  // Desenha uma linha do tempo de saldo em SVG (sem bibliotecas).
  function linhaSvg(valores) {
    const w = 600, h = 220, pad = 14;
    const min = Math.min(...valores) * 0.96;
    const max = Math.max(...valores) * 1.04;
    const x = (i) => pad + (i * (w - 2 * pad)) / (valores.length - 1);
    const y = (v) => h - pad - ((v - min) / (max - min || 1)) * (h - 2 * pad);
    const pts = valores.map((v, i) => [x(i), y(v)]);
    const linha = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const area = `${linha} L${x(valores.length - 1)} ${h} L${x(0)} ${h} Z`;
    const bolas = pts.map((p) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#FFFFFF" stroke="#6B47C2" stroke-width="1.6"/>`).join('');
    return `<svg class="line-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Evolução do saldo ao longo dos meses">
      <defs>
        <linearGradient id="areaSaldo" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#8163D3" stop-opacity="0.28"/>
          <stop offset="1" stop-color="#8163D3" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#areaSaldo)"/>
      <path d="${linha}" fill="none" stroke="#6B47C2" stroke-width="2" stroke-linejoin="round"/>
      ${bolas}
    </svg>`;
  }

  function setDelta(id, atual, anterior, invertido = false) {
    const el = $(id);
    if (!el) return;
    const d = anterior ? ((atual - anterior) / Math.abs(anterior)) * 100 : 0;
    const bom = invertido ? d <= 0 : d >= 0;
    el.className = 'delta ' + (bom ? 'up' : 'down');
    el.textContent = `${d >= 0 ? '▲' : '▼'} ${pctTxt(Math.abs(d))} vs. mês anterior`;
  }

  /* ---------- Dashboard ---------- */
  function renderDashboard() {
    const meses = ultimosMeses(6);
    const cur = meses.at(-1).key, prev = meses.at(-2).key;
    const f = fluxo(cur), fp = fluxo(prev);
    const serie = meses.map((m) => saldoAte(m.key));
    const aberto = RECEBIVEIS.filter((r) => r.status === 'aberto');

    setText('kpiSaldo', fmt(saldoAtual()));
    setDelta('kpiSaldoDelta', serie.at(-1), serie.at(-2));
    setText('kpiEntradas', fmt(f.entradas));
    setDelta('kpiEntradasDelta', f.entradas, fp.entradas);
    setText('kpiSaidas', fmt(f.saidas));
    setDelta('kpiSaidasDelta', f.saidas, fp.saidas, true);
    setText('kpiReceber', fmt(aberto.reduce((s, r) => s + r.bruto, 0)));
    setText('kpiReceberSub', `${aberto.length} títulos em aberto`);

    const fluxos = meses.map((m) => fluxo(m.key));
    const max = Math.max(...fluxos.map((x) => Math.max(x.entradas, x.saidas)), 1);
    const alt = (v) => ((v / max) * 100).toFixed(1) + '%';
    setHTML('chartFluxo', meses.map((m, i) => `
      <div class="bar-col">
        <div class="bar-pair">
          <span class="bar in" style="--h:${alt(fluxos[i].entradas)}" title="Entradas: ${fmt(fluxos[i].entradas)}"></span>
          <span class="bar out" style="--h:${alt(fluxos[i].saidas)}" title="Saídas: ${fmt(fluxos[i].saidas)}"></span>
        </div>
        <span class="bar-label">${m.label}</span>
      </div>`).join(''));

    setHTML('chartSaldo', linhaSvg(serie));
    setHTML('chartSaldoLabels', meses.map((m) => `<span>${m.label}</span>`).join(''));

    const recentes = [...ativas()].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 6);
    setHTML('ultimasTx', recentes.map((t) => linhaTx(t)).join(''));

    const alertas = [];
    ativas().filter((t) => t.status === 'pendente').forEach((t) =>
      alertas.push({ tom: 'warn', txt: t.desc, extra: `${fmt(t.valor)} · pendente` }));
    aberto.filter((r) => diasEntre(hojeISO(), r.vence) <= 10).forEach((r) =>
      alertas.push({ tom: 'info', txt: `${r.sacado} · vencimento próximo`, extra: `em ${diasEntre(hojeISO(), r.vence)} dia(s)` }));
    setHTML('alertas', alertas.length
      ? alertas.map((a) => `<li><i class="dot ${a.tom}"></i>${ESC(a.txt)}<small>${ESC(a.extra)}</small></li>`).join('')
      : '<li class="muted"><i class="dot ok"></i>Nenhuma pendência no momento.</li>');
  }

  /* ---------- Transações ---------- */
  function renderTransacoes() {
    const PER = 8;
    const st = { q: '', tipo: 'todos', cat: 'todas', status: 'todos', arq: false, pag: 1 };

    const cats = [...new Set(TX.map((t) => t.cat))].sort();
    $('fCat')?.insertAdjacentHTML('beforeend', cats.map((c) => `<option value="${ESC(c)}">${ESC(c)}</option>`).join(''));

    const filtrar = () => TX.filter((t) =>
      (st.arq || !t.arquivado) &&
      (st.tipo === 'todos' || t.tipo === st.tipo) &&
      (st.cat === 'todas' || t.cat === st.cat) &&
      (st.status === 'todos' || t.status === st.status) &&
      (!st.q || `${t.id} ${t.desc} ${t.cat} ${t.resp}`.toLowerCase().includes(st.q))
    ).sort((a, b) => b.data.localeCompare(a.data));

    function desenhar() {
      const lista = filtrar();
      const totPag = Math.max(1, Math.ceil(lista.length / PER));
      st.pag = Math.min(st.pag, totPag);
      const pagina = lista.slice((st.pag - 1) * PER, st.pag * PER);

      setHTML('txBody', pagina.length
        ? pagina.map((t) => linhaTx(t, true)).join('')
        : '<tr><td colspan="7" class="empty">Nenhum lançamento encontrado com esses filtros.</td></tr>');

      const ent = somar(lista.filter((t) => t.tipo === 'entrada' && !t.arquivado));
      const sai = somar(lista.filter((t) => t.tipo === 'saida' && !t.arquivado));
      setText('resumoEnt', fmt(ent));
      setText('resumoSai', fmt(sai));
      setText('resumoLiq', fmt(ent - sai));
      setText('resumoQtd', `${lista.length} registro(s)`);

      setHTML('pager', `
        <button class="btn btn-ghost btn-sm" data-pag="${st.pag - 1}" ${st.pag <= 1 ? 'disabled' : ''}>← Anterior</button>
        <span class="mono">Página ${st.pag} de ${totPag}</span>
        <button class="btn btn-ghost btn-sm" data-pag="${st.pag + 1}" ${st.pag >= totPag ? 'disabled' : ''}>Próxima →</button>`);
    }

    $('busca')?.addEventListener('input', (e) => { st.q = e.target.value.trim().toLowerCase(); st.pag = 1; desenhar(); });
    $('fTipo')?.addEventListener('change', (e) => { st.tipo = e.target.value; st.pag = 1; desenhar(); });
    $('fCat')?.addEventListener('change', (e) => { st.cat = e.target.value; st.pag = 1; desenhar(); });
    $('fStatus')?.addEventListener('change', (e) => { st.status = e.target.value; st.pag = 1; desenhar(); });
    $('mostrarArq')?.addEventListener('change', (e) => { st.arq = e.target.checked; st.pag = 1; desenhar(); });

    // Arquivar é soft delete: o registro continua no banco e pode ser restaurado.
    $('txBody')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-arquivar]');
      if (!b) return;
      const t = TX.find((x) => x.id === b.dataset.arquivar);
      t.arquivado = !t.arquivado;
      toast(t.arquivado
        ? `${t.id} arquivado. O registro foi preservado (soft delete).`
        : `${t.id} restaurado.`, t.arquivado ? 'warn' : 'ok');
      desenhar();
    });

    $('pager')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pag]');
      if (!b || b.disabled) return;
      st.pag = Number(b.dataset.pag);
      desenhar();
    });

    $('exportar')?.addEventListener('click', () => {
      const linhas = filtrar().map((t) => [
        t.id, t.desc, t.cat, t.tipo, t.valor.toFixed(2).replace('.', ','), t.data, t.status, t.resp,
      ]);
      baixarCsv('lancamentos.csv', [['ID', 'Descrição', 'Categoria', 'Tipo', 'Valor', 'Data', 'Status', 'Responsável'], ...linhas]);
    });

    desenhar();
  }

  /* ---------- Nova transação ---------- */
  function initNovaTransacao() {
    const form = $('txForm');
    if (!form) return;

    const hoje = (() => {
      const d = new Date();
      return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    })();
    form.data.value = hoje;
    form.data.max = hoje;

    const duplicata = () => {
      const v = parseBRL(form.valor.value);
      const desc = form.desc.value.trim().toLowerCase();
      if (!Number.isFinite(v) || !desc || !form.data.value) return null;
      return TX.find((t) => !t.arquivado && t.valor === v && t.data === form.data.value && t.desc.toLowerCase() === desc) || null;
    };

    const marcaErro = (campo, msg) => {
      setText('err-' + campo, msg || '');
      const input = form.elements[campo];
      if (input && input.classList) input.classList.toggle('is-invalid', Boolean(msg));
    };

    function atualizarPreview() {
      const tipo = form.tipo.value;
      const v = parseBRL(form.valor.value);
      const ok = Number.isFinite(v) && v > 0;
      setText('pvValor', ok ? `${tipo === 'entrada' ? '+' : '−'} ${fmt(v)}` : fmt(0));
      $('pvValor').className = 'pv-valor ' + (tipo === 'entrada' ? 'pos' : 'neg');
      setText('pvDesc', form.desc.value.trim() || 'Descrição do lançamento');
      setText('pvTipo', tipo === 'entrada' ? 'Entrada' : 'Saída');
      setText('pvCat', form.cat.value);
      setText('pvData', form.data.value ? dataBR(form.data.value) : '—');

      const dup = duplicata();
      $('boxDup')?.classList.toggle('hidden', !dup);
      if (dup) setText('txtDup', `Já existe o lançamento ${dup.id} com mesmo valor, data e descrição.`);
      if (!dup) $('confirmaDup').checked = false;
    }

    form.addEventListener('input', atualizarPreview);
    form.addEventListener('change', atualizarPreview);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const desc = form.desc.value.trim();
      const v = parseBRL(form.valor.value);
      let primeiro = null;
      const checa = (campo, erro) => {
        marcaErro(campo, erro);
        if (erro && !primeiro) primeiro = form.elements[campo];
      };

      checa('desc', desc.length < 3 ? 'Informe uma descrição com pelo menos 3 caracteres.' : '');
      checa('valor',
        !Number.isFinite(v) ? 'Informe um valor numérico, por exemplo 1.250,00.'
          : v < 0 ? 'Valores negativos não são aceitos. Para registrar uma saída, selecione o tipo Saída.'
          : v === 0 ? 'O valor precisa ser maior que zero.'
          : '');
      checa('data',
        !form.data.value ? 'Informe a data do lançamento.'
          : form.data.value > form.data.max ? 'A data não pode ser futura.'
          : '');

      const dup = duplicata();
      const dupPendente = Boolean(dup) && !$('confirmaDup').checked;
      setText('err-dup', dupPendente ? 'Confirme que este lançamento não é uma duplicidade.' : '');
      if (dupPendente && !primeiro) primeiro = $('confirmaDup');

      if (primeiro || dupPendente) {
        toast('Revise os campos destacados antes de salvar.', 'err');
        primeiro?.focus();
        return;
      }

      toast(`Lançamento de ${fmt(v)} salvo. (Demo: a gravação depende da API.)`);
      form.reset();
      form.data.value = hoje;
      atualizarPreview();
    });

    atualizarPreview();
  }

  /* ---------- Recebíveis ---------- */
  function renderRecebiveis() {
    const hoje = hojeISO();

    function desenhar() {
      const abertos = RECEBIVEIS.filter((r) => r.status === 'aberto');
      const antecipados = RECEBIVEIS.filter((r) => r.status === 'antecipado');
      const taxaMedia = RECEBIVEIS.reduce((s, r) => s + r.taxa, 0) / RECEBIVEIS.length;
      const sacados = new Set(RECEBIVEIS.filter((r) => r.status !== 'liquidado').map((r) => r.sacado)).size;

      setText('rAberto', fmt(abertos.reduce((s, r) => s + r.bruto, 0)));
      setText('rAbertoSub', `${abertos.length} título(s) aguardando vencimento`);
      setText('rAntec', fmt(antecipados.reduce((s, r) => s + liquidoRecebivel(r), 0)));
      setText('rAntecSub', `${antecipados.length} título(s) já antecipados (líquido)`);
      setText('rTaxa', pctTxt(taxaMedia) + ' a.m.');
      setText('rSacados', String(sacados));

      setHTML('recBody', RECEBIVEIS.map((r) => {
        const d = diasEntre(hoje, r.vence);
        const pill = r.status === 'aberto' ? '<span class="pill info">Em aberto</span>'
          : r.status === 'antecipado' ? '<span class="pill gold">Antecipado</span>'
          : '<span class="pill ok">Liquidado</span>';
        const prazo = r.status === 'liquidado' ? '<span class="muted">—</span>'
          : `<span class="mono ${d <= 7 ? 'neg' : ''}">${d} d</span>`;
        const acao = r.status === 'aberto'
          ? `<button class="btn btn-ghost btn-sm" data-antecipar="${r.id}">Antecipar</button>` : '';
        return `<tr>
          <td class="mono muted">${r.id}</td>
          <td class="cell-main">${ESC(r.sacado)}</td>
          <td class="mono">${dataBR(r.vence)}</td>
          <td>${prazo}</td>
          <td class="num">${fmt(r.bruto)}</td>
          <td class="num">${pctTxt(r.taxa)}</td>
          <td class="num">${fmt(liquidoRecebivel(r))}</td>
          <td>${pill}</td>
          <td class="actions">${acao}</td>
        </tr>`;
      }).join(''));
    }

    $('recBody')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-antecipar]');
      if (!b) return;
      const r = RECEBIVEIS.find((x) => x.id === b.dataset.antecipar);
      r.status = 'antecipado';
      toast(`Antecipação de ${r.id} solicitada. Valor líquido: ${fmt(liquidoRecebivel(r))}.`);
      desenhar();
    });

    desenhar();
  }

  /* ---------- Relatórios ---------- */
  function renderRelatorios() {
    const sel = $('periodo');
    if (!sel) return;

    function desenhar() {
      const n = Number(sel.value);
      const meses = ultimosMeses(n);
      const fl = meses.map((m) => ({ ...m, ...fluxo(m.key) }));
      const te = fl.reduce((s, m) => s + m.entradas, 0);
      const ts = fl.reduce((s, m) => s + m.saidas, 0);
      const margem = (r, e) => (e ? pctTxt((r / e) * 100) : '—');

      const linha = (rotulo, celulas, total, cls = '') =>
        `<tr class="${cls}"><td>${rotulo}</td>${celulas.map((c) => `<td class="num">${c}</td>`).join('')}<td class="num">${total}</td></tr>`;

      setHTML('dre', `
        <thead><tr>
          <th>Demonstrativo</th>
          ${fl.map((m) => `<th class="num">${m.label}</th>`).join('')}
          <th class="num">Total</th>
        </tr></thead>
        <tbody>
          ${linha('Receitas', fl.map((m) => fmt(m.entradas)), fmt(te))}
          ${linha('Despesas', fl.map((m) => `− ${fmt(m.saidas)}`), `− ${fmt(ts)}`)}
          ${linha('Resultado',
            fl.map((m) => `<span class="${m.entradas - m.saidas >= 0 ? 'pos' : 'neg'}">${fmt(m.entradas - m.saidas)}</span>`),
            `<span class="${te - ts >= 0 ? 'pos' : 'neg'}">${fmt(te - ts)}</span>`, 'row-strong')}
          ${linha('Margem',
            fl.map((m) => margem(m.entradas - m.saidas, m.entradas)),
            margem(te - ts, te), 'row-muted')}
        </tbody>`);

      const porCat = {};
      concluidas()
        .filter((t) => t.tipo === 'saida' && meses.some((m) => m.key === mesKey(t.data)))
        .forEach((t) => { porCat[t.cat] = (porCat[t.cat] || 0) + t.valor; });
      const maxCat = Math.max(1, ...Object.values(porCat));
      setHTML('cats', Object.entries(porCat)
        .sort((a, b) => b[1] - a[1])
        .map(([c, v]) => `<li>
            <div class="hbar-head"><span>${ESC(c)}</span><span class="mono">${fmt(v)}</span></div>
            <div class="hbar"><span style="width:${((v / maxCat) * 100).toFixed(1)}%"></span></div>
          </li>`).join('') || '<li class="empty">Sem despesas no período.</li>');
    }

    sel.addEventListener('change', desenhar);
    $('exportarDre')?.addEventListener('click', () => {
      const n = Number(sel.value);
      const f2 = (v) => v.toFixed(2).replace('.', ',');
      const linhas = ultimosMeses(n).map((m) => {
        const f = fluxo(m.key);
        return [m.label, f2(f.entradas), f2(f.saidas), f2(f.entradas - f.saidas)];
      });
      baixarCsv(`demonstrativo-${n}-meses.csv`, [['Mês', 'Receitas', 'Despesas', 'Resultado'], ...linhas]);
    });

    desenhar();
  }

  /* ---------- Auditoria ---------- */
  function renderAuditoria() {
    const st = { acao: 'todas', q: '' };

    setHTML('resumoAcoes', Object.keys(ACOES).map((a) =>
      `<li><span class="tl-dot ${a}">${ACOES[a].icone}</span>${ACOES[a].rotulo[0].toUpperCase() + ACOES[a].rotulo.slice(1)}
         <strong>${AUDITORIA.filter((e) => e.acao === a).length}</strong></li>`).join(''));

    function desenhar() {
      const lista = AUDITORIA
        .filter((e) => (st.acao === 'todas' || e.acao === st.acao) &&
          (!st.q || `${e.usuario} ${e.alvo} ${e.detalhe}`.toLowerCase().includes(st.q)))
        .sort((a, b) => b.quando.localeCompare(a.quando));

      setHTML('timeline', lista.length ? lista.map((e) => `
        <li class="tl-item">
          <span class="tl-dot ${e.acao}" aria-hidden="true">${ACOES[e.acao].icone}</span>
          <div>
            <div class="tl-head"><strong>${ESC(e.usuario)}</strong> ${ACOES[e.acao].rotulo} <span class="mono muted">${ESC(e.alvo)}</span></div>
            <p>${ESC(e.detalhe)}</p>
            <time class="mono">${dataHoraBR(e.quando)}</time>
          </div>
        </li>`).join('') : '<li class="empty">Nenhum evento encontrado com esses filtros.</li>');
      setText('auditQtd', `${lista.length} evento(s)`);
    }

    $('fAcao')?.addEventListener('change', (e) => { st.acao = e.target.value; desenhar(); });
    $('buscaAud')?.addEventListener('input', (e) => { st.q = e.target.value.trim().toLowerCase(); desenhar(); });
    desenhar();
  }

  /* ---------- Shell (comum a todas as telas do app) ---------- */
  function initShell() {
    const page = document.body.dataset.page;

    document.querySelectorAll('[data-nav]').forEach((a) => {
      if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
    });

    const abre = (v) => document.body.classList.toggle('nav-open', v);
    $('menuBtn')?.addEventListener('click', () => abre(!document.body.classList.contains('nav-open')));
    $('scrim')?.addEventListener('click', () => abre(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abre(false); });

    document.querySelectorAll('[data-today]').forEach((el) => {
      { const t = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); el.textContent = t.charAt(0).toUpperCase() + t.slice(1); }
    });

    document.querySelectorAll('[data-logout]').forEach((b) =>
      b.addEventListener('click', () => { window.location.href = 'login.html'; }));

    // Formulários com data-save (ex.: configurações): valida e confirma.
    document.querySelectorAll('form[data-save]').forEach((f) =>
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!f.checkValidity()) { f.reportValidity(); return; }
        if (f.nova && f.nova.value !== f.confirma.value) {
          toast('As novas senhas não coincidem.', 'err');
          f.confirma.focus();
          return;
        }
        toast(f.dataset.msg || 'Alterações salvas.');
        if (f.nova) f.reset();
      }));
  }

  const PAGINAS = {
    dashboard: renderDashboard,
    transacoes: renderTransacoes,
    'nova-transacao': initNovaTransacao,
    recebiveis: renderRecebiveis,
    relatorios: renderRelatorios,
    auditoria: renderAuditoria,
  };

  initShell();
  PAGINAS[document.body.dataset.page]?.();
})();
