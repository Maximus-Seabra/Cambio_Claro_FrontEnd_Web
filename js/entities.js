// Descrição das entidades da API. A interface (listas, formulários, detalhes)
// é gerada a partir daqui, então todas as telas seguem o mesmo padrão.
//
// Tipos de campo: text, email, number, date, textarea, select, ref (referência a outra entidade)

const ENTITIES = {
  usuarios: {
    path: "usuarios",
    title: "Usuários",
    singular: "usuário",
    columns: ["nome", "email"],
    titleOf: (u) => u.nome,
    fields: [
      { name: "nome", label: "Nome", type: "text", required: true },
      { name: "email", label: "E-mail", type: "email", required: true },
    ],
  },

  moedas: {
    path: "moedas",
    title: "Moedas",
    singular: "moeda",
    columns: ["codigo", "nome", "simbolo"],
    titleOf: (m) => `${m.codigo} – ${m.nome}`,
    fields: [
      { name: "codigo", label: "Código (ex.: USD)", type: "text", required: true, maxlength: 3 },
      { name: "nome", label: "Nome", type: "text", required: true },
      { name: "simbolo", label: "Símbolo (ex.: US$)", type: "text", required: true },
    ],
  },

  cotacoes: {
    path: "cotacoes",
    title: "Cotações",
    singular: "cotação",
    columns: ["moeda", "valorCompra", "valorVenda", "dataCotacao"],
    titleOf: (c) => `${c.moeda ? c.moeda.codigo : "?"} em ${fmt.date(c.dataCotacao)}`,
    fields: [
      { name: "moeda", label: "Moeda", type: "ref", ref: "moedas", required: true },
      { name: "valorCompra", label: "Valor de compra (R$)", type: "number", required: true, fmt: "rate" },
      { name: "valorVenda", label: "Valor de venda (R$)", type: "number", required: true, fmt: "rate" },
      { name: "dataCotacao", label: "Data da cotação", type: "date", required: true, fmt: "date" },
    ],
  },

  simulacoes: {
    path: "simulacoes",
    title: "Simulações",
    singular: "simulação",
    columns: ["usuario", "moeda", "valorMoeda", "formaPagamento", "totalReais"],
    titleOf: (s) =>
      `${fmt.decimal(s.valorMoeda)} ${s.moeda ? s.moeda.codigo : ""} (${s.usuario ? s.usuario.nome : ""})`,
    fields: [
      { name: "usuario", label: "Usuário", type: "ref", ref: "usuarios", required: true },
      { name: "moeda", label: "Moeda", type: "ref", ref: "moedas", required: true },
      {
        name: "formaPagamento", label: "Forma de pagamento", type: "select", required: true,
        options: [
          { value: "ESPECIE", label: "Espécie" },
          { value: "CARTAO", label: "Cartão" },
          { value: "CONTA_GLOBAL", label: "Conta global" },
        ],
      },
      { name: "valorMoeda", label: "Quantia em moeda estrangeira", type: "number", required: true, fmt: "decimal" },
      { name: "spreadPercentual", label: "Spread da instituição (%) – opcional", type: "number", required: false, fmt: "percent" },
      // Calculados pelo servidor (somente exibição)
      { name: "cotacaoUtilizada", label: "Cotação utilizada", type: "number", readonly: true, fmt: "rate" },
      { name: "valorSemTaxas", label: "Valor sem taxas", type: "number", readonly: true, fmt: "money" },
      { name: "valorSpread", label: "Spread", type: "number", readonly: true, fmt: "money" },
      { name: "iofPercentual", label: "Alíquota de IOF", type: "number", readonly: true, fmt: "percent" },
      { name: "valorIof", label: "IOF", type: "number", readonly: true, fmt: "money" },
      { name: "totalReais", label: "Total a pagar", type: "number", readonly: true, fmt: "money" },
      { name: "dataSimulacao", label: "Data da simulação", type: "text", readonly: true, fmt: "datetime" },
    ],
  },

  metas: {
    path: "metas",
    title: "Metas de viagem",
    singular: "meta de viagem",
    columns: ["destino", "usuario", "valorMeta", "valorGuardadoReais", "dataViagem"],
    titleOf: (m) => `${m.destino} (${m.usuario ? m.usuario.nome : ""})`,
    fields: [
      { name: "usuario", label: "Usuário", type: "ref", ref: "usuarios", required: true },
      { name: "moeda", label: "Moeda", type: "ref", ref: "moedas", required: true },
      { name: "destino", label: "Destino", type: "text", required: true },
      { name: "valorMeta", label: "Meta (em moeda estrangeira)", type: "number", required: true, fmt: "decimal" },
      { name: "valorGuardadoReais", label: "Já guardado (R$)", type: "number", required: false, fmt: "money" },
      { name: "dataViagem", label: "Data da viagem", type: "date", required: true, fmt: "date" },
    ],
  },

  artigos: {
    path: "artigos",
    title: "Aprenda sobre câmbio",
    singular: "artigo",
    columns: ["pergunta", "categoria"],
    titleOf: (a) => a.pergunta,
    fields: [
      { name: "pergunta", label: "Pergunta", type: "text", required: true },
      { name: "categoria", label: "Categoria", type: "text", required: true },
      { name: "resposta", label: "Resposta", type: "textarea", required: true },
    ],
  },
};

function fieldOf(def, name) {
  return def.fields.find((f) => f.name === name);
}

/** Texto legível de um valor de campo, conforme o tipo. */
function displayValue(field, item) {
  const v = item[field.name];
  if (v === null || v === undefined || v === "") return "—";
  if (field.type === "ref") return ENTITIES[field.ref].titleOf(v);
  if (field.type === "select") {
    const o = field.options.find((opt) => opt.value === v);
    return o ? o.label : String(v);
  }
  if (field.fmt && fmt[field.fmt]) return fmt[field.fmt](v);
  return String(v);
}
