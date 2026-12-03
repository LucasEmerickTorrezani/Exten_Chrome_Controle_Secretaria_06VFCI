# Controle de Atendimentos — 06VFCI

Extensão para Google Chrome (Manifest V3) destinada ao controle diário de atendimentos da **Secretaria da 06VFCI**.

---

## O que a extensão faz

Permite registrar rapidamente, ao longo do dia, a quantidade de atendimentos realizados por tipo:

- **Balcão Físico**
- **Balcão Virtual**
- **Zoom**
- **Telefone**
- **E-mail**
- **Whatsapp**

Funcionalidades disponíveis:

- Exibição da data atual no formato DD/MM/AAAA.
- Botão **+1** para incrementar cada tipo de atendimento.
- Botão **−1** para corrigir lançamentos errados (não permite valores negativos).
- Total geral do dia em destaque.
- Resumo mensal com a soma de todos os tipos e total geral do mês.
- Navegação entre meses (setas ◀ ▶) para consultar meses anteriores.
- Limpeza dos dados do dia atual (com confirmação).
- Exportação do mês selecionado para arquivo CSV compatível com Excel.

---

## Estrutura dos arquivos

```
controle-atendimentos-06vfci/
├── manifest.json   ← Configuração da extensão (Manifest V3)
├── popup.html      ← Interface visual do popup
├── popup.css       ← Estilos da interface
├── popup.js        ← Toda a lógica da extensão
└── README.md       ← Este documento
```

---

## Como instalar no Chrome (modo desenvolvedor)

1. Abra o Chrome e acesse: `chrome://extensions`
2. Ative o **Modo do desenvolvedor** (botão no canto superior direito).
3. Clique em **"Carregar sem compactação"**.
4. Selecione a pasta `controle-atendimentos-06vfci` (onde estão os arquivos `.json`, `.html`, `.css` e `.js`).
5. A extensão aparecerá na lista e seu ícone será exibido na barra de ferramentas do Chrome.

> **Dica:** Se o ícone não aparecer automaticamente, clique no ícone de extensões (quebra-cabeça) e fixe a extensão na barra.

---

## Como usar

1. **Clique no ícone** da extensão na barra do Chrome para abrir o popup.
2. **Registre atendimentos** clicando no botão **+1** ao lado do tipo correspondente. O dado é salvo imediatamente.
3. **Corrija erros** clicando no botão **−1**. O contador não ficará negativo.
4. **Consulte o resumo mensal** na seção inferior do popup — ele é atualizado automaticamente.
5. **Exporte o mês** clicando em **"Exportar mês (CSV)"**. O arquivo será baixado automaticamente.
6. **Limpe o dia atual** clicando em **"Limpar dia atual"** (será pedida confirmação antes de apagar).

---

## Armazenamento dos dados

Os dados são salvos **exclusivamente no navegador**, utilizando `chrome.storage.local`. Nenhuma informação é transmitida para servidores externos, nuvem ou qualquer outro destino fora do navegador.

Estrutura interna dos dados:

```json
{
  "2026-06-02": {
    "balcaoFisico": 3,
    "balcaoVirtual": 1,
    "zoom": 2,
    "telefone": 4,
    "email": 0
  },
  "2026-06-03": {
    "balcaoFisico": 5,
    ...
  }
}
```

### Aviso importante

> Desinstalar a extensão **ou** limpar os dados de navegação do Chrome (opção "Dados de aplicativos hospedados") **apagará permanentemente todos os registros**. Recomenda-se exportar o CSV mensalmente para manter um histórico seguro.

---

## Arquivo CSV exportado

O arquivo gerado tem:

- **Nome:** `atendimentos-06vfci-AAAA-MM.csv` (exemplo: `atendimentos-06vfci-2026-06.csv`)
- **Separador:** ponto e vírgula (`;`) — padrão do Excel em português
- **Codificação:** UTF-8 com BOM — preserva acentos e cedilha no Excel
- **Colunas:** `Data; Balcão físico; Balcão virtual; Zoom; Telefone; E-mail; Total do dia`

Para abrir no Excel, basta dar **duplo clique** no arquivo `.csv`. Os acentos e a formatação serão exibidos corretamente.

---

## Requisitos

- Google Chrome (qualquer versão recente com suporte a Manifest V3)
- Modo desenvolvedor ativado (apenas para instalação manual)

---

*Extensão desenvolvida para uso interno da Secretaria da 06VFCI.*
