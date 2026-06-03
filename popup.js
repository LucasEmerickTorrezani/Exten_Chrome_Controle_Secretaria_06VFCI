'use strict';

// Mapeamento dos tipos de atendimento
const TIPOS = [
  { key: 'balcaoFisico',  label: 'Balcão Físico'  },
  { key: 'balcaoVirtual', label: 'Balcão Virtual' },
  { key: 'zoom',          label: 'Zoom'           },
  { key: 'telefone',      label: 'Telefone'       },
  { key: 'email',         label: 'E-mail'         },
  { key: 'whatsapp',      label: 'WhatsApp'       },
];

const MESES_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

// ─── Helpers de data ────────────────────────────────────────────────────────

/** Retorna a data de hoje no formato YYYY-MM-DD (chave interna). */
function getChaveHoje() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Retorna a data de hoje no formato DD/MM/AAAA (exibição). */
function getDataExibicao() {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${d}/${m}/${y}`;
}

/** Retorna o prefixo do mês atual no formato YYYY-MM. */
function getPrefixoMes() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/** Retorna "Junho/2026" (mês por extenso). */
function getMesAnoExibicao() {
  const now = new Date();
  return `${MESES_PT[now.getMonth()]}/${now.getFullYear()}`;
}

// ─── Registro vazio ─────────────────────────────────────────────────────────

function registroVazio() {
  const r = {};
  TIPOS.forEach(t => { r[t.key] = 0; });
  return r;
}

// ─── Cálculos ───────────────────────────────────────────────────────────────

function calcularTotal(registro) {
  return TIPOS.reduce((soma, t) => soma + (registro[t.key] || 0), 0);
}

// ─── Atualização de interface ────────────────────────────────────────────────

function atualizarSecaoHoje(registro) {
  TIPOS.forEach(t => {
    const el = document.getElementById(`val-${t.key}`);
    if (el) el.textContent = registro[t.key] || 0;
  });
  document.getElementById('totalDia').textContent = calcularTotal(registro);
}

function atualizarResumoMensal(todos) {
  const prefixo = getPrefixoMes();
  const totais = registroVazio();

  Object.keys(todos).forEach(data => {
    if (data.startsWith(prefixo)) {
      const reg = todos[data];
      TIPOS.forEach(t => {
        totais[t.key] += reg[t.key] || 0;
      });
    }
  });

  TIPOS.forEach(t => {
    const el = document.getElementById(`mes-${t.key}`);
    if (el) el.textContent = totais[t.key];
  });

  document.getElementById('mes-total').textContent = calcularTotal(totais);
}

// ─── Persistência ───────────────────────────────────────────────────────────

/**
 * Salva o registro do dia em chrome.storage.local e atualiza toda a interface.
 * @param {string}  hoje     - Chave YYYY-MM-DD
 * @param {object}  registro - Objeto com os contadores do dia
 * @param {object}  todos    - Objeto completo { "YYYY-MM-DD": {...}, ... }
 */
function salvarEAtualizar(hoje, registro, todos) {
  todos[hoje] = registro;
  chrome.storage.local.set({ atendimentos: todos }, () => {
    atualizarSecaoHoje(registro);
    atualizarResumoMensal(todos);
  });
}

// ─── Exportação CSV ─────────────────────────────────────────────────────────

function exportarCSV(todos) {
  const prefixo = getPrefixoMes();
  const now = new Date();
  const anoStr = now.getFullYear();
  const mesStr = String(now.getMonth() + 1).padStart(2, '0');

  const diasDoMes = Object.keys(todos)
    .filter(d => d.startsWith(prefixo))
    .sort();

  if (diasDoMes.length === 0) {
    alert('Não há dados registrados para o mês atual.');
    return;
  }

  // Cabeçalho
  const cabecalho = 'Data;Balcão físico;Balcão virtual;Zoom;Telefone;E-mail;WhatsApp;Total do dia';

  // Linhas de dados
  const linhas = diasDoMes.map(data => {
    const [y, m, d] = data.split('-');
    const dataFmt = `${d}/${m}/${y}`;
    const reg = todos[data];
    const bf  = reg.balcaoFisico  || 0;
    const bv  = reg.balcaoVirtual || 0;
    const zm  = reg.zoom          || 0;
    const tel = reg.telefone      || 0;
    const eml = reg.email         || 0;
    const wpp = reg.whatsapp      || 0;
    const tot = bf + bv + zm + tel + eml + wpp;
    return `${dataFmt};${bf};${bv};${zm};${tel};${eml};${wpp};${tot}`;
  });

  // BOM UTF-8 + conteúdo
  const csvContent = '﻿' + cabecalho + '\r\n' + linhas.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const nome = `atendimentos-06vfci-${anoStr}-${mesStr}.csv`;

  chrome.downloads.download({ url, filename: nome, saveAs: false }, () => {
    // Revoga a URL temporária após o download ser iniciado
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
}

// ─── Inicialização ───────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {

  const hoje = getChaveHoje();

  // Preenche data e mês na interface
  document.getElementById('dataAtual').textContent = getDataExibicao();
  document.getElementById('mesAno').textContent    = getMesAnoExibicao();

  // Carrega todos os dados salvos
  chrome.storage.local.get('atendimentos', (result) => {

    const todos    = result.atendimentos || {};
    const registro = todos[hoje]
      ? Object.assign(registroVazio(), todos[hoje])   // garante campos presentes
      : registroVazio();

    // Renderiza estado inicial
    atualizarSecaoHoje(registro);
    atualizarResumoMensal(todos);

    // ── Botões + ──────────────────────────────────────────────────────
    document.querySelectorAll('.btn-increment').forEach(btn => {
      btn.addEventListener('click', () => {
        const tipo = btn.dataset.tipo;
        registro[tipo] = (registro[tipo] || 0) + 1;
        salvarEAtualizar(hoje, registro, todos);
      });
    });

    // ── Botões − ──────────────────────────────────────────────────────
    document.querySelectorAll('.btn-decrement').forEach(btn => {
      btn.addEventListener('click', () => {
        const tipo = btn.dataset.tipo;
        if ((registro[tipo] || 0) > 0) {
          registro[tipo]--;
          salvarEAtualizar(hoje, registro, todos);
        }
        // Silenciosamente ignora clique quando já está em zero
      });
    });

    // ── Limpar dia atual ──────────────────────────────────────────────
    document.getElementById('btnLimpar').addEventListener('click', () => {
      const dataFmt = getDataExibicao();
      const ok = confirm(
        `Deseja limpar todos os registros de hoje (${dataFmt})?\n\n` +
        `Esta ação não pode ser desfeita.\n` +
        `Os dados de outros dias não serão afetados.`
      );
      if (ok) {
        TIPOS.forEach(t => { registro[t.key] = 0; });
        salvarEAtualizar(hoje, registro, todos);
      }
    });

    // ── Exportar CSV ──────────────────────────────────────────────────
    document.getElementById('btnExportar').addEventListener('click', () => {
      // Garante que os dados de hoje estejam no objeto 'todos' antes de exportar
      todos[hoje] = registro;
      exportarCSV(todos);
    });

  });
});
