// Utilitários de interface: criação de elementos, formatação, toasts e modais.

/** Cria um elemento DOM de forma segura (sem innerHTML, evitando XSS). */
function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") node.className = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, "");
    else node.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c);
  }
  return node;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmt = {
  money: (v) => brl.format(Number(v)),
  rate: (v) => "R$ " + Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
  percent: (v) => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %",
  decimal: (v) => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  date: (v) => {
    const [y, m, d] = String(v).slice(0, 10).split("-");
    return `${d}/${m}/${y}`;
  },
  datetime: (v) => {
    const dt = new Date(v);
    return isNaN(dt) ? String(v) : dt.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  },
};

/** Mensagem rápida (sucesso ou erro) que some sozinha. */
function toast(message, type = "ok") {
  const box = document.getElementById("toasts");
  const t = el("div", { class: `toast ${type}`, role: type === "erro" ? "alert" : null }, message);
  box.append(t);
  setTimeout(() => t.remove(), type === "erro" ? 7000 : 4000);
}

const modal = document.getElementById("modal");

function openModal(...nodes) {
  modal.replaceChildren(...nodes);
  if (!modal.open) modal.showModal();
}

function closeModal() {
  if (modal.open) modal.close();
  modal.replaceChildren();
}

// Fecha ao clicar fora da caixa
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

/** Diálogo de confirmação. Retorna Promise<boolean>. */
function confirmDialog(title, message, confirmLabel = "Confirmar") {
  return new Promise((resolve) => {
    const done = (value) => {
      modal.removeEventListener("close", onClose);
      closeModal();
      resolve(value);
    };
    const onClose = () => resolve(false);
    modal.addEventListener("close", onClose, { once: true });
    openModal(
      el("h2", { class: "modal-title" }, title),
      el("p", {}, message),
      el("div", { class: "actions" },
        el("button", { type: "button", class: "btn", onclick: () => done(false) }, "Cancelar"),
        el("button", { type: "button", class: "btn danger", onclick: () => done(true) }, confirmLabel))
    );
  });
}
