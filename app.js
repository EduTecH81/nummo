const STORAGE_KEY = "nummo-data-v1";
const LEGACY_STORAGE_KEY = "ledgerly-data-v1";

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const demoData = {
  business: {
    name: "Nummo Studio",
    taxId: "00000000A",
    email: "hola@nummo.app",
    phone: "+34 600 000 000",
    address: "Calle Mayor 12, Madrid",
    iban: "ES00 0000 0000 0000 0000 0000",
  },
  clients: [
    {
      id: createId(),
      name: "Marta Soler",
      email: "marta@northstudio.es",
      company: "North Studio",
      taxId: "B12884520",
    },
    {
      id: createId(),
      name: "Diego Martin",
      email: "diego@atelierdigital.es",
      company: "Atelier Digital",
      taxId: "B99418362",
    },
    {
      id: createId(),
      name: "Laura Reyes",
      email: "laura@nomadfit.es",
      company: "Nomad Fit",
      taxId: "B67200491",
    },
  ],
  invoices: [],
  expenses: [],
};

demoData.invoices = [
  {
    id: createId(),
    number: "INV-2026-001",
    clientId: demoData.clients[0].id,
    concept: "Mantenimiento web",
    amount: 850,
    status: "paid",
    dueDate: "2026-05-12",
  },
  {
    id: createId(),
    number: "INV-2026-002",
    clientId: demoData.clients[1].id,
    concept: "Diseno landing page",
    amount: 1400,
    status: "pending",
    dueDate: "2026-05-28",
  },
  {
    id: createId(),
    number: "INV-2026-003",
    clientId: demoData.clients[2].id,
    concept: "Automatizacion CRM",
    amount: 620,
    status: "paid",
    dueDate: "2026-05-20",
  },
  {
    id: createId(),
    number: "INV-2026-004",
    clientId: demoData.clients[0].id,
    concept: "Consultoria de marca",
    amount: 760,
    status: "paid",
    dueDate: "2026-04-18",
  },
  {
    id: createId(),
    number: "INV-2026-005",
    clientId: demoData.clients[1].id,
    concept: "Auditoria UX",
    amount: 540,
    status: "paid",
    dueDate: "2026-03-22",
  },
  {
    id: createId(),
    number: "INV-2026-006",
    clientId: demoData.clients[2].id,
    concept: "Soporte mensual",
    amount: 390,
    status: "paid",
    dueDate: "2026-02-24",
  },
];

demoData.expenses = [
  {
    id: createId(),
    date: "2026-05-04",
    category: "Software",
    description: "Herramientas de diseno",
    amount: 79,
  },
  {
    id: createId(),
    date: "2026-05-08",
    category: "Marketing",
    description: "Campana de captacion",
    amount: 230,
  },
  {
    id: createId(),
    date: "2026-05-13",
    category: "Impuestos",
    description: "Provision trimestral",
    amount: 310,
  },
  {
    id: createId(),
    date: "2026-04-05",
    category: "Software",
    description: "CRM y productividad",
    amount: 96,
  },
  {
    id: createId(),
    date: "2026-03-15",
    category: "Oficina",
    description: "Material de trabajo",
    amount: 145,
  },
  {
    id: createId(),
    date: "2026-02-10",
    category: "Marketing",
    description: "Creatividades para anuncios",
    amount: 180,
  },
];

let state = loadState();
let toastTimeout;

const formatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!saved) {
    return structuredClone(demoData);
  }

  try {
    return normalizeState(JSON.parse(saved));
  } catch {
    return structuredClone(demoData);
  }
}

function normalizeState(savedState) {
  return {
    ...structuredClone(demoData),
    ...savedState,
    business: {
      ...demoData.business,
      ...(savedState.business ?? {}),
    },
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("visible");
  }, 2600);
}

function getClient(clientId) {
  return state.clients.find((client) => client.id === clientId);
}

function setActiveView(viewId) {
  document.querySelectorAll("[data-view]").forEach((view) => {
    view.classList.toggle("active", view.dataset.view === viewId);
  });

  document.querySelectorAll("[data-view-link]").forEach((link) => {
    link.classList.toggle("active", link.dataset.viewLink === viewId);
  });
}

function renderMetrics() {
  const paidRevenue = state.invoices
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const pendingInvoices = state.invoices.filter((invoice) => invoice.status === "pending");
  const pendingRevenue = pendingInvoices.reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const totalExpenses = state.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const profit = paidRevenue - totalExpenses;
  const ratio = paidRevenue > 0 ? Math.round((totalExpenses / paidRevenue) * 100) : 0;

  document.querySelector("#paidRevenue").textContent = formatter.format(paidRevenue);
  document.querySelector("#totalExpenses").textContent = formatter.format(totalExpenses);
  document.querySelector("#estimatedProfit").textContent = formatter.format(profit);
  document.querySelector("#pendingRevenue").textContent = formatter.format(pendingRevenue);
  document.querySelector("#pendingCount").textContent = `${pendingInvoices.length} facturas pendientes`;
  document.querySelector("#expenseRatio").textContent = `${ratio}% sobre ingresos cobrados`;
  document.querySelector("#paidRevenueTrend").textContent =
    paidRevenue >= totalExpenses ? "Margen positivo" : "Revisar costes";
}

function statusBadge(status) {
  const label = status === "paid" ? "Pagada" : "Pendiente";
  return `<span class="status ${status}">${label}</span>`;
}

function emptyState(title, text, action = "") {
  return `
    <div class="empty-state">
      <strong>${title}</strong>
      <span>${text}</span>
      ${action ? `<small>${action}</small>` : ""}
    </div>
  `;
}

function renderRecentInvoices() {
  const rows = state.invoices
    .slice(-5)
    .reverse()
    .map((invoice) => {
      const client = getClient(invoice.clientId);
      return `
        <tr>
          <td>${client?.company ?? "Sin cliente"}</td>
          <td>${formatter.format(invoice.amount)}</td>
          <td>${statusBadge(invoice.status)}</td>
          <td>${formatDate(invoice.dueDate)}</td>
        </tr>
      `;
    })
    .join("");

  document.querySelector("#recentInvoices").innerHTML =
    rows ||
    `<tr><td colspan="4">${emptyState("Sin actividad todavia", "Las ultimas facturas apareceran aqui.", "Crea una factura o carga la demo.")}</td></tr>`;
}

function renderInvoiceTable() {
  const filters = getInvoiceFilters();
  const filteredInvoices = state.invoices.filter((invoice) => {
    const client = getClient(invoice.clientId);
    const haystack = `${invoice.number} ${invoice.concept} ${client?.company ?? ""} ${client?.name ?? ""}`
      .toLowerCase()
      .trim();
    const matchesSearch = !filters.search || haystack.includes(filters.search);
    const matchesStatus = filters.status === "all" || invoice.status === filters.status;
    const matchesClient = filters.clientId === "all" || invoice.clientId === filters.clientId;

    return matchesSearch && matchesStatus && matchesClient;
  });

  const rows = filteredInvoices
    .map((invoice) => {
      const client = getClient(invoice.clientId);
      return `
        <tr>
          <td>${invoice.number}</td>
          <td>${client?.company ?? "Sin cliente"}</td>
          <td>${invoice.concept}</td>
          <td>${formatter.format(invoice.amount)}</td>
          <td>${statusBadge(invoice.status)}</td>
          <td>${formatDate(invoice.dueDate)}</td>
          <td class="table-actions">
            <button class="ghost-button" data-preview-invoice="${invoice.id}" type="button">Ver PDF</button>
            <button class="ghost-button" data-toggle-invoice="${invoice.id}" type="button">
              ${invoice.status === "paid" ? "Marcar pendiente" : "Marcar pagada"}
            </button>
          </td>
        </tr>
      `;
    })
    .join("");

  document.querySelector("#invoiceTable").innerHTML =
    rows ||
    `<tr><td colspan="7">${state.invoices.length ? emptyState("Sin resultados", "Prueba con otro cliente, estado o termino de busqueda.") : emptyState("Tu primera factura empieza aqui", "Crea una factura para registrar cobros y generar su PDF.", "Tambien puedes cargar datos demo.")}</td></tr>`;
}

function getInvoiceFilters() {
  return {
    search: document.querySelector("#invoiceSearch")?.value.toLowerCase().trim() ?? "",
    status: document.querySelector("#invoiceStatusFilter")?.value ?? "all",
    clientId: document.querySelector("#invoiceClientFilter")?.value ?? "all",
  };
}

function renderExpenseBreakdown() {
  const totals = state.expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount);
    return acc;
  }, {});
  const max = Math.max(...Object.values(totals), 1);

  const rows = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount]) => {
      const width = Math.max(8, Math.round((amount / max) * 100));
      return `
        <div class="breakdown-row">
          <div class="breakdown-label">
            <strong>${category}</strong>
            <span>${formatter.format(amount)}</span>
          </div>
          <div class="progress" aria-hidden="true"><span style="width: ${width}%"></span></div>
        </div>
      `;
    })
    .join("");

  document.querySelector("#expenseBreakdown").innerHTML =
    rows ||
    emptyState("Sin gastos registrados", "Cuando anadas gastos, veras aqui el peso de cada categoria.");
}

function renderCashflowChart() {
  const months = getRecentMonths(4);
  const values = months.map((month) => {
    const revenue = state.invoices
      .filter((invoice) => invoice.status === "paid" && invoice.dueDate.startsWith(month.key))
      .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
    const expenses = state.expenses
      .filter((expense) => expense.date.startsWith(month.key))
      .reduce((sum, expense) => sum + Number(expense.amount), 0);

    return { ...month, revenue, expenses };
  });
  const max = Math.max(...values.flatMap((item) => [item.revenue, item.expenses]), 1);

  document.querySelector("#cashflowChart").innerHTML = values
    .map((item) => {
      const revenueHeight = Math.max(6, Math.round((item.revenue / max) * 140));
      const expenseHeight = Math.max(6, Math.round((item.expenses / max) * 140));
      return `
        <div class="bar-group">
          <div class="bars" title="${item.label}">
            <span class="bar revenue" style="height: ${revenueHeight}px"></span>
            <span class="bar expense" style="height: ${expenseHeight}px"></span>
          </div>
          <strong>${item.label}</strong>
        </div>
      `;
    })
    .join("");
}

function renderInvoiceStatusChart() {
  const paid = state.invoices.filter((invoice) => invoice.status === "paid").length;
  const pending = state.invoices.filter((invoice) => invoice.status === "pending").length;
  const total = Math.max(paid + pending, 1);
  const paidPercent = Math.round((paid / total) * 100);
  const pendingPercent = 100 - paidPercent;

  document.querySelector("#invoiceStatusChart").innerHTML = `
    <div class="status-meter" aria-hidden="true">
      <span class="paid" style="width: ${paidPercent}%"></span>
      <span class="pending" style="width: ${pendingPercent}%"></span>
    </div>
    <div class="status-chart-row">
      <span><i class="legend paid"></i>Pagadas</span>
      <strong>${paid}</strong>
    </div>
    <div class="status-chart-row">
      <span><i class="legend pending"></i>Pendientes</span>
      <strong>${pending}</strong>
    </div>
  `;
}

function getRecentMonths(count) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("es-ES", { month: "short" }).format(date);
    return { key, label };
  });
}

function renderExpenseTable() {
  const filters = getExpenseFilters();
  const filteredExpenses = state.expenses.filter((expense) => {
    const haystack = `${expense.category} ${expense.description}`.toLowerCase().trim();
    const matchesSearch = !filters.search || haystack.includes(filters.search);
    const matchesCategory = filters.category === "all" || expense.category === filters.category;

    return matchesSearch && matchesCategory;
  });

  const rows = filteredExpenses
    .map(
      (expense) => `
        <tr>
          <td>${formatDate(expense.date)}</td>
          <td>${expense.category}</td>
          <td>${expense.description}</td>
          <td>${formatter.format(expense.amount)}</td>
          <td><button class="danger-button" data-delete-expense="${expense.id}" type="button">Eliminar</button></td>
        </tr>
      `,
    )
    .join("");

  document.querySelector("#expenseTable").innerHTML =
    rows ||
    `<tr><td colspan="5">${state.expenses.length ? emptyState("Sin resultados", "Ajusta la busqueda o cambia la categoria.") : emptyState("Controla tus costes", "Registra gastos para calcular beneficio y ver categorias.", "Empieza con un gasto o carga la demo.")}</td></tr>`;
}

function getExpenseFilters() {
  return {
    search: document.querySelector("#expenseSearch")?.value.toLowerCase().trim() ?? "",
    category: document.querySelector("#expenseCategoryFilter")?.value ?? "all",
  };
}

function renderClients() {
  const cards = state.clients
    .map((client) => {
      const invoices = state.invoices.filter((invoice) => invoice.clientId === client.id);
      const total = invoices.reduce((sum, invoice) => sum + Number(invoice.amount), 0);
      return `
        <article class="client-card">
          <h4>${client.company}</h4>
          <p>${client.name}</p>
          <p>${client.email}</p>
          <p>${client.taxId ?? "Sin CIF/NIF"}</p>
          <strong>${formatter.format(total)} facturado</strong>
        </article>
      `;
    })
    .join("");

  document.querySelector("#clientGrid").innerHTML =
    cards ||
    emptyState("Crea tu primer cliente", "Los clientes conectan facturas, datos fiscales y seguimiento de cobros.", "Despues podras generar facturas para cada uno.");
}

function renderClientOptions() {
  const selectedFilter = document.querySelector("#invoiceClientFilter")?.value ?? "all";
  const options = state.clients
    .map((client) => `<option value="${client.id}">${client.company} - ${client.name}</option>`)
    .join("");

  document.querySelector("#invoiceClient").innerHTML = options;
  document.querySelector("#invoiceClientFilter").innerHTML =
    `<option value="all">Todos</option>${options}`;
  document.querySelector("#invoiceClientFilter").value = state.clients.some(
    (client) => client.id === selectedFilter,
  )
    ? selectedFilter
    : "all";
}

function renderBusinessForm() {
  document.querySelector("#businessName").value = state.business.name;
  document.querySelector("#businessTaxId").value = state.business.taxId;
  document.querySelector("#businessEmail").value = state.business.email;
  document.querySelector("#businessPhone").value = state.business.phone;
  document.querySelector("#businessAddress").value = state.business.address;
  document.querySelector("#businessIban").value = state.business.iban;
}

function render() {
  renderMetrics();
  renderRecentInvoices();
  renderInvoiceTable();
  renderExpenseBreakdown();
  renderCashflowChart();
  renderInvoiceStatusChart();
  renderExpenseTable();
  renderClients();
  renderClientOptions();
  renderBusinessForm();
}

function renderInvoiceDocument(invoiceId) {
  const invoice = state.invoices.find((item) => item.id === invoiceId);
  if (!invoice) return;

  const client = getClient(invoice.clientId);
  const subtotal = Number(invoice.amount);
  const tax = subtotal * 0.21;
  const total = subtotal + tax;

  document.querySelector("#invoiceDocument").innerHTML = `
    <div class="invoice-doc-header">
      <div>
        <span class="invoice-brand">Nummo</span>
        <h3>Factura ${invoice.number}</h3>
        <p>Emitida el ${formatDate(new Date().toISOString().slice(0, 10))}</p>
      </div>
      <div class="invoice-status">${invoice.status === "paid" ? "Pagada" : "Pendiente"}</div>
    </div>

    <div class="invoice-parties">
      <section>
        <span>Emisor</span>
        <strong>${state.business.name}</strong>
        <p>NIF: ${state.business.taxId}</p>
        <p>${state.business.email}</p>
        <p>${state.business.phone}</p>
        <p>${state.business.address}</p>
      </section>
      <section>
        <span>Cliente</span>
        <strong>${client?.company ?? "Sin cliente"}</strong>
        <p>${client?.name ?? ""}</p>
        <p>${client?.taxId ?? "Sin CIF/NIF"}</p>
        <p>${client?.email ?? ""}</p>
      </section>
    </div>

    <table class="invoice-lines">
      <thead>
        <tr>
          <th>Concepto</th>
          <th>Vencimiento</th>
          <th>Base</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${invoice.concept}</td>
          <td>${formatDate(invoice.dueDate)}</td>
          <td>${formatter.format(subtotal)}</td>
        </tr>
      </tbody>
    </table>

    <div class="invoice-totals">
      <div><span>Base imponible</span><strong>${formatter.format(subtotal)}</strong></div>
      <div><span>IVA 21%</span><strong>${formatter.format(tax)}</strong></div>
      <div class="grand-total"><span>Total</span><strong>${formatter.format(total)}</strong></div>
    </div>

    <footer class="invoice-footer">
      <p>Gracias por confiar en nuestro trabajo.</p>
      <p>Pago por transferencia bancaria: ${state.business.iban}</p>
    </footer>
  `;

  setActiveView("invoicePreview");
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function nextInvoiceNumber() {
  return `INV-2026-${String(state.invoices.length + 1).padStart(3, "0")}`;
}

function closeModal(id) {
  const modal = document.querySelector(`#${id}`);
  if (modal?.open) modal.close();
}

function setTodayDefaults() {
  document.querySelector("#invoiceDueDate").valueAsDate = new Date();
  document.querySelector("#expenseDate").valueAsDate = new Date();
}

document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setActiveView(link.dataset.viewLink);
  });
});

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    const modal = document.querySelector(`#${button.dataset.openModal}`);
    setTodayDefaults();
    if (button.dataset.openModal === "invoiceModal" && state.clients.length === 0) {
      document.querySelector("#clientModal").showModal();
      return;
    }
    modal.showModal();
  });
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.dataset.closeModal));
});

document.querySelectorAll("#invoiceSearch, #invoiceStatusFilter, #invoiceClientFilter").forEach((field) => {
  field.addEventListener("input", renderInvoiceTable);
  field.addEventListener("change", renderInvoiceTable);
});

document.querySelectorAll("#expenseSearch, #expenseCategoryFilter").forEach((field) => {
  field.addEventListener("input", renderExpenseTable);
  field.addEventListener("change", renderExpenseTable);
});

document.querySelector("#invoiceForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.invoices.push({
    id: createId(),
    number: nextInvoiceNumber(),
    clientId: document.querySelector("#invoiceClient").value,
    concept: document.querySelector("#invoiceConcept").value,
    amount: Number(document.querySelector("#invoiceAmount").value),
    status: document.querySelector("#invoiceStatus").value,
    dueDate: document.querySelector("#invoiceDueDate").value,
  });
  saveState();
  event.target.reset();
  closeModal("invoiceModal");
  render();
  showToast("Factura creada correctamente.");
});

document.querySelector("#expenseForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.expenses.push({
    id: createId(),
    date: document.querySelector("#expenseDate").value,
    category: document.querySelector("#expenseCategory").value,
    description: document.querySelector("#expenseDescription").value,
    amount: Number(document.querySelector("#expenseAmount").value),
  });
  saveState();
  event.target.reset();
  closeModal("expenseModal");
  render();
  showToast("Gasto registrado.");
});

document.querySelector("#clientForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.clients.push({
    id: createId(),
    name: document.querySelector("#clientName").value,
    email: document.querySelector("#clientEmail").value,
    company: document.querySelector("#clientCompany").value,
    taxId: document.querySelector("#clientTaxId").value,
  });
  saveState();
  event.target.reset();
  closeModal("clientModal");
  render();
  showToast("Cliente guardado.");
});

document.querySelector("#businessForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.business = {
    name: document.querySelector("#businessName").value,
    taxId: document.querySelector("#businessTaxId").value,
    email: document.querySelector("#businessEmail").value,
    phone: document.querySelector("#businessPhone").value,
    address: document.querySelector("#businessAddress").value,
    iban: document.querySelector("#businessIban").value,
  };
  saveState();
  document.querySelector("#businessFeedback").textContent = "Ajustes guardados.";
  render();
  showToast("Ajustes guardados.");
});

document.addEventListener("click", (event) => {
  const toggleButton = event.target.closest("[data-toggle-invoice]");
  const previewButton = event.target.closest("[data-preview-invoice]");
  const linkButton = event.target.closest("button[data-view-link]");

  if (linkButton) {
    setActiveView(linkButton.dataset.viewLink);
  }

  if (previewButton) {
    renderInvoiceDocument(previewButton.dataset.previewInvoice);
  }

  if (toggleButton) {
    const invoice = state.invoices.find((item) => item.id === toggleButton.dataset.toggleInvoice);
    invoice.status = invoice.status === "paid" ? "pending" : "paid";
    saveState();
    render();
    showToast(invoice.status === "paid" ? "Factura marcada como pagada." : "Factura marcada como pendiente.");
  }

  const deleteButton = event.target.closest("[data-delete-expense]");
  if (deleteButton) {
    state.expenses = state.expenses.filter((item) => item.id !== deleteButton.dataset.deleteExpense);
    saveState();
    render();
    showToast("Gasto eliminado.");
  }
});

document.querySelector("#seedDataBtn").addEventListener("click", () => {
  state = structuredClone(demoData);
  saveState();
  render();
  showToast("Datos demo cargados.");
});

document.querySelector("#printInvoiceBtn").addEventListener("click", () => {
  window.print();
});

setTodayDefaults();

render();
