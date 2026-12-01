// Aplicação Web do Câmbio Claro: roteamento por hash (#/), telas e operações CRUD.

const root = document.getElementById("conteudo");
const menu = document.getElementById("menu");
const menuToggle = document.getElementById("menu-toggle");

/* ---------- Navegação ---------- */

function renderMenu(active) {
  const links = [{ key: "", label: "Início" }].concat(
    Object.entries(ENTITIES).map(([key, def]) => ({ key, label: def.title }))
  );
  menu.replaceChildren(
    el("ul", {},
      links.map((l) =>
        el("li", {},
          el("a", {
            href: l.key ? `#/${l.key}` : "#/",
            "aria-current": l.key === active ? "page" : null,
            class: l.key === active ? "ativo" : null,
          }, l.label))))
  );
}

menuToggle.addEventListener("click", () => {
  const open = menu.classList.toggle("aberto");
  menuToggle.setAttribute("aria-expanded", String(open));
});

async function route() {
  const key = location.hash.replace(/^#\/?/, "").split("/")[0];
  renderMenu(key);
  menu.classList.remove("aberto");
  menuToggle.setAttribute("aria-expanded", "false");
  closeModal();

  if (!key) await renderDashboard();
  else if (ENTITIES[key]) await renderList(key);
  else root.replaceChildren(el("h1", {}, "Página não encontrada"), el("a", { href: "#/" }, "Voltar ao início"));

  root.focus({ preventScroll: true });
}

window.addEventListener("hashchange", route);
window.addEventListener("DOMContentLoaded", route);

/* ---------- Blocos reutilizáveis ---------- */

function loadingBox() {
  return el("p", { class: "estado", role: "status" }, "Carregando…");
}

function errorBox(message, retry) {
  return el("div", { class: "banner erro", role: "alert" },
    el("p", {}, message),
    retry ? el("button", { type: "button", class: "btn", onclick: retry }, "Tentar novamente") : null);
}

function buildTable(def, items, actions) {
  const cols = def.columns.map((name) => fieldOf(def, name));
  const head = el("tr", {}, cols.map((c) => el("th", { scope: "col" }, c.label)), actions ? el("th", { scope: "col" }, "Ações") : null);
  const rows = items.map((item) =>
    el("tr", {},
      cols.map((c) => el("td", { "data-label": c.label }, displayValue(c, item))),
      actions ? el("td", { "data-label": "Ações", class: "col-acoes" }, actions(item)) : null));
  return el("div", { class: "tabela-wrap" },
    el("table", {}, el("thead", {}, head), el("tbody", {}, rows)));
}

/* ---------- Dashboard ---------- */

async function renderDashboard() {
  root.replaceChildren(el("h1", {}, "Câmbio Claro"), loadingBox());
  const keys = Object.keys(ENTITIES);
  const results = await Promise.allSettled(keys.map((k) => api.list(ENTITIES[k].path)));

  if (results.every((r) => r.status === "rejected")) {
    root.replaceChildren(el("h1", {}, "Câmbio Claro"), errorBox(results[0].reason.message, renderDashboard));
    return;
  }

  const data = {};
  keys.forEach((k, i) => (data[k] = results[i].status === "fulfilled" ? results[i].value : null));

  const cards = keys.map((k) =>
    el("a", { class: "card-stat", href: `#/${k}` },
      el("span", { class: "num" }, data[k] ? String(data[k].length) : "–"),
      el("span", { class: "rotulo" }, ENTITIES[k].title)));

  // Última cotação de cada moeda
  const ultimas = new Map();
  (data.cotacoes || []).forEach((c) => {
    const atual = ultimas.get(c.moeda.id);
    if (!atual || c.dataCotacao > atual.dataCotacao || (c.dataCotacao === atual.dataCotacao && c.id > atual.id)) {
      ultimas.set(c.moeda.id, c);
    }
  });

  const recentes = (data.simulacoes || [])
    .slice()
    .sort((a, b) => String(b.dataSimulacao).localeCompare(String(a.dataSimulacao)))
    .slice(0, 5);

  root.replaceChildren(
    el("h1", {}, "Câmbio Claro"),
    el("p", { class: "lead" }, "Entenda o câmbio e descubra quanto custa, de verdade, comprar moeda estrangeira: cotação, spread e IOF em um só lugar."),
    results.some((r) => r.status === "rejected")
      ? errorBox("Alguns dados não puderam ser carregados. Atualize a página para tentar de novo.") : null,
    el("section", { "aria-labelledby": "h-resumo" },
      el("h2", { id: "h-resumo" }, "Resumo"),
      el("div", { class: "grid-stats" }, cards)),
    el("section", { "aria-labelledby": "h-cot" },
      el("h2", { id: "h-cot" }, "Cotações mais recentes"),
      ultimas.size
        ? buildTable(ENTITIES.cotacoes, [...ultimas.values()])
        : el("p", { class: "estado" }, "Nenhuma cotação cadastrada ainda. Cadastre uma em Cotações para poder simular.")),
    el("section", { "aria-labelledby": "h-sim" },
      el("h2", { id: "h-sim" }, "Últimas simulações"),
      recentes.length
        ? buildTable(ENTITIES.simulacoes, recentes)
        : el("p", { class: "estado" }, "Nenhuma simulação feita ainda.")),
    el("p", {}, el("a", { class: "btn primary", href: "#/simulacoes" }, "Fazer uma simulação"))
  );
}

/* ---------- Listagem ---------- */

async function renderList(key) {
  const def = ENTITIES[key];
  root.replaceChildren(el("h1", {}, def.title), loadingBox());

  let items;
  try {
    items = await api.list(def.path);
  } catch (e) {
    root.replaceChildren(el("h1", {}, def.title), errorBox(e.message, () => renderList(key)));
    return;
  }

  const tableBox = el("div", {});
  let filter = "";

  const drawTable = () => {
    const q = filter.trim().toLowerCase();
    const shown = items.filter((item) =>
      !q || def.columns.some((c) => displayValue(fieldOf(def, c), item).toLowerCase().includes(q)));
    if (!items.length) {
      tableBox.replaceChildren(el("p", { class: "estado" }, `Nenhum registro cadastrado. Clique em “Novo cadastro” para adicionar ${def.singular}.`));
    } else if (!shown.length) {
      tableBox.replaceChildren(el("p", { class: "estado" }, "Nenhum resultado para a busca."));
    } else {
      tableBox.replaceChildren(buildTable(def, shown, (item) =>
        el("div", { class: "botoes-linha" },
          el("button", { type: "button", class: "btn sm", "aria-label": `Ver detalhes: ${def.titleOf(item)}`, onclick: () => openDetail(key, item.id) }, "Ver"),
          el("button", { type: "button", class: "btn sm", "aria-label": `Editar: ${def.titleOf(item)}`, onclick: () => openForm(key, item) }, "Editar"),
          el("button", { type: "button", class: "btn sm danger", "aria-label": `Excluir: ${def.titleOf(item)}`, onclick: () => removeItem(key, item) }, "Excluir"))));
    }
  };

  const search = el("input", {
    type: "search", id: "busca", placeholder: "Buscar…", class: "busca",
    oninput: (e) => { filter = e.target.value; drawTable(); },
  });

  root.replaceChildren(
    el("div", { class: "cabecalho-pagina" },
      el("h1", {}, def.title),
      el("button", { type: "button", class: "btn primary", onclick: () => openForm(key, null) }, "Novo cadastro")),
    key === "simulacoes"
      ? el("p", { class: "lead" }, "Escolha o usuário, a moeda e a forma de pagamento. O sistema usa a cotação mais recente da moeda e calcula o spread e o IOF para você.")
      : null,
    items.length ? el("label", { for: "busca", class: "sr-only" }, "Buscar") : null,
    items.length ? search : null,
    tableBox);
  drawTable();
}

/* ---------- Detalhe ---------- */

async function openDetail(key, id) {
  const def = ENTITIES[key];
  let item;
  try {
    item = await api.get(def.path, id);
  } catch (e) {
    toast(e.message, "erro");
    return;
  }

  const lista = el("dl", { class: "detalhe" },
    def.fields.map((f) => [
      el("dt", {}, f.label.replace(" – opcional", "")),
      el("dd", { class: f.type === "textarea" ? "texto-longo" : null }, displayValue(f, item)),
    ]));

  openModal(
    el("h2", { class: "modal-title" }, def.titleOf(item)),
    lista,
    el("div", { class: "actions" },
      el("button", { type: "button", class: "btn", onclick: closeModal }, "Fechar"),
      el("button", { type: "button", class: "btn primary", onclick: () => openForm(key, item) }, "Editar")));
}

/* ---------- Formulário (cadastro e edição) ---------- */

async function openForm(key, item) {
  const def = ENTITIES[key];
  const editing = item !== null;
  const editable = def.fields.filter((f) => !f.readonly);

  // Carrega as opções das referências (ex.: lista de moedas)
  const refKeys = [...new Set(editable.filter((f) => f.type === "ref").map((f) => f.ref))];
  const refData = {};
  try {
    const lists = await Promise.all(refKeys.map((r) => api.list(ENTITIES[r].path)));
    refKeys.forEach((r, i) => (refData[r] = lists[i]));
  } catch (e) {
    toast(e.message, "erro");
    return;
  }

  // Impede abrir o formulário se faltar cadastro de que ele depende
  for (const f of editable.filter((x) => x.type === "ref")) {
    if (!refData[f.ref].length) {
      toast(`Cadastre ao menos um registro em “${ENTITIES[f.ref].title}” antes de continuar.`, "erro");
      return;
    }
  }

  const form = el("form", { novalidate: false, class: "form" });

  editable.forEach((f) => {
    const id = `campo-${f.name}`;
    const current = editing ? item[f.name] : undefined;
    let control;

    if (f.type === "textarea") {
      control = el("textarea", { id, name: f.name, rows: 5 });
      control.value = current ?? "";
    } else if (f.type === "select" || f.type === "ref") {
      const options = f.type === "select"
        ? f.options
        : refData[f.ref].map((r) => ({ value: String(r.id), label: ENTITIES[f.ref].titleOf(r) }));
      control = el("select", { id, name: f.name },
        el("option", { value: "" }, "Selecione…"),
        options.map((o) => el("option", { value: o.value }, o.label)));
      if (current !== undefined && current !== null) {
        control.value = f.type === "ref" ? String(current.id) : current;
      }
    } else {
      control = el("input", {
        id, name: f.name, type: f.type,
        step: f.type === "number" ? "0.01" : null,
        min: f.type === "number" ? "0" : null,
        maxlength: f.maxlength || null,
      });
      if (current !== undefined && current !== null) control.value = current;
    }

    if (f.required) control.required = true;
    control.setAttribute("aria-describedby", `erro-${f.name}`);

    form.append(
      el("div", { class: "campo" },
        el("label", { for: id }, f.label, f.required ? el("span", { class: "obrigatorio", "aria-hidden": "true" }, " *") : null),
        control,
        el("p", { class: "erro-campo", id: `erro-${f.name}`, "aria-live": "polite" })));
  });

  const saveBtn = el("button", { type: "submit", class: "btn primary" }, "Salvar");
  form.append(el("div", { class: "actions" },
    el("button", { type: "button", class: "btn", onclick: closeModal }, "Cancelar"),
    saveBtn));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.querySelectorAll(".erro-campo").forEach((p) => (p.textContent = ""));

    const payload = {};
    for (const f of editable) {
      const raw = form.elements[f.name].value.trim();
      if (raw === "") continue; // campo opcional vazio
      if (f.type === "number") payload[f.name] = Number(raw);
      else if (f.type === "ref") payload[f.name] = { id: Number(raw) };
      else payload[f.name] = raw;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Salvando…";
    try {
      if (editing) await api.update(def.path, item.id, payload);
      else await api.create(def.path, payload);
      closeModal();
      toast(editing ? "Alterações salvas com sucesso." : "Cadastro realizado com sucesso.");
      await renderList(key);
    } catch (err) {
      Object.entries(err.fields || {}).forEach(([name, msg]) => {
        const p = document.getElementById(`erro-${name}`);
        if (p) p.textContent = msg;
      });
      toast(err.message, "erro");
      saveBtn.disabled = false;
      saveBtn.textContent = "Salvar";
    }
  });

  openModal(
    el("h2", { class: "modal-title" }, editing ? `Editar ${def.singular}` : `Novo(a) ${def.singular}`),
    form);
  const first = form.querySelector("input, select, textarea");
  if (first) first.focus();
}

/* ---------- Exclusão ---------- */

async function removeItem(key, item) {
  const def = ENTITIES[key];
  const ok = await confirmDialog(
    "Excluir registro",
    `Tem certeza de que deseja excluir “${def.titleOf(item)}”? Esta ação não pode ser desfeita.`,
    "Excluir");
  if (!ok) return;
  try {
    await api.remove(def.path, item.id);
    toast("Registro excluído com sucesso.");
  } catch (e) {
    toast(e.message, "erro");
  }
  await renderList(key);
}
