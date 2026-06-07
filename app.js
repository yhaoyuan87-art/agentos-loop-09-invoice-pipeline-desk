const MS_PER_DAY = 24 * 60 * 60 * 1000;

const seedInvoices = [
  {
    id: "inv-lumen-q2-retainer",
    invoiceNumber: "INV-2026-041",
    clientName: "Lumen & Ledger Studio",
    clientType: "agency",
    amount: 12850,
    dueDate: offsetDate(-12),
    invoiceStatus: "overdue",
    deliveryMethod: "client portal",
    notes: "Q2 campaign analytics package was approved in Asana, but the portal upload has not been viewed by finance.",
    riskIndicator: "high"
  },
  {
    id: "inv-cedar-migration",
    invoiceNumber: "INV-2026-044",
    clientName: "Cedar Ridge Foods",
    clientType: "direct business",
    amount: 6400,
    dueDate: offsetDate(-3),
    invoiceStatus: "viewed",
    deliveryMethod: "accounting link",
    notes: "Owner viewed the Stripe invoice twice after requesting corrected purchase order wording.",
    riskIndicator: "medium"
  },
  {
    id: "inv-nova-sprint",
    invoiceNumber: "INV-2026-047",
    clientName: "NovaCart Labs",
    clientType: "startup",
    amount: 18400,
    dueDate: offsetDate(5),
    invoiceStatus: "sent",
    deliveryMethod: "email",
    notes: "Final sprint invoice includes the launch-readiness workshop and deferred scope from May.",
    riskIndicator: "medium"
  },
  {
    id: "inv-harbor-retainer",
    invoiceNumber: "INV-2026-048",
    clientName: "Harbor Street Legal",
    clientType: "retainer client",
    amount: 3200,
    dueDate: offsetDate(2),
    invoiceStatus: "sent",
    deliveryMethod: "email",
    notes: "Monthly accessibility retainer; client usually pays within one business day of reminder.",
    riskIndicator: "low"
  },
  {
    id: "inv-greenway-grant",
    invoiceNumber: "INV-2026-049",
    clientName: "Greenway Arts Fund",
    clientType: "nonprofit",
    amount: 980,
    dueDate: offsetDate(14),
    invoiceStatus: "draft",
    deliveryMethod: "manual handoff",
    notes: "Grant coordinator asked for a split line item before the board packet is finalized.",
    riskIndicator: "medium"
  },
  {
    id: "inv-apex-dispute",
    invoiceNumber: "INV-2026-050",
    clientName: "Apex Field Systems",
    clientType: "direct business",
    amount: 22500,
    dueDate: offsetDate(-21),
    invoiceStatus: "disputed",
    deliveryMethod: "client portal",
    notes: "Operations lead disputes two onsite training days and asked for meeting notes before payment review.",
    riskIndicator: "high"
  },
  {
    id: "inv-kindred-paid",
    invoiceNumber: "INV-2026-038",
    clientName: "Kindred Care Collective",
    clientType: "nonprofit",
    amount: 1750,
    dueDate: offsetDate(-7),
    invoiceStatus: "paid",
    deliveryMethod: "accounting link",
    notes: "Paid after the program director confirmed receipt; keep as a low-risk reference example.",
    riskIndicator: "low"
  }
];

const amountBands = {
  small: { label: "Under $2,500", min: 0, max: 2500 },
  standard: { label: "$2,500-$7,499", min: 2500, max: 7500 },
  high: { label: "$7,500-$14,999", min: 7500, max: 15000 },
  critical: { label: "$15,000+", min: 15000, max: Infinity }
};

const dueWindows = {
  overdue: "Overdue",
  dueSoon: "Due in 7 days",
  upcoming: "Due later",
  paid: "Paid or settled"
};

const riskDisplays = {
  high: { label: "High risk", tone: "high" },
  medium: { label: "Medium risk", tone: "medium" },
  low: { label: "Low risk", tone: "low" }
};

const statusLabels = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  overdue: "Overdue",
  disputed: "Disputed",
  paid: "Paid"
};

const clientTypeLabels = {
  agency: "Agency",
  "direct business": "Direct business",
  nonprofit: "Nonprofit",
  startup: "Startup",
  "retainer client": "Retainer client"
};

const deliveryLabels = {
  email: "Email",
  "client portal": "Client portal",
  "accounting link": "Accounting link",
  "manual handoff": "Manual handoff"
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const state = {
  selectedId: null,
  activeId: null
};

const els = {
  search: document.querySelector("#invoice-search"),
  clientType: document.querySelector("#client-type-filter"),
  status: document.querySelector("#status-filter"),
  amountBand: document.querySelector("#amount-band-filter"),
  dueWindow: document.querySelector("#due-window-filter"),
  delivery: document.querySelector("#delivery-filter"),
  risk: document.querySelector("#risk-filter"),
  actionState: document.querySelector("#action-state-filter"),
  resetFilters: document.querySelector("#reset-filters"),
  list: document.querySelector("#invoice-list"),
  empty: document.querySelector("#empty-state"),
  summary: document.querySelector("#results-summary"),
  statusPill: document.querySelector("#invoice-count"),
  detailTitle: document.querySelector("#detail-title"),
  detailRisk: document.querySelector("#detail-risk"),
  detailEmpty: document.querySelector("#detail-empty"),
  detailContent: document.querySelector("#detail-content"),
  detailNumber: document.querySelector("#detail-number"),
  detailClientType: document.querySelector("#detail-client-type"),
  detailStatus: document.querySelector("#detail-status"),
  detailAmount: document.querySelector("#detail-amount"),
  detailAmountBand: document.querySelector("#detail-amount-band"),
  detailDueDate: document.querySelector("#detail-due-date"),
  detailDueWindow: document.querySelector("#detail-due-window"),
  detailDelivery: document.querySelector("#detail-delivery"),
  detailNote: document.querySelector("#detail-note"),
  detailAction: document.querySelector("#detail-action"),
  detailRationale: document.querySelector("#detail-rationale")
};

const invoices = seedInvoices.map(enrichInvoice);
const filterControls = [els.search, els.clientType, els.status, els.amountBand, els.dueWindow, els.delivery, els.risk, els.actionState];

function offsetDate(dayOffset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + dayOffset);
  return date.toISOString().slice(0, 10);
}

function getDaysUntilDue(dueDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T00:00:00`);
  return Math.round((due - today) / MS_PER_DAY);
}

function getAmountBand(amount) {
  return Object.entries(amountBands).find(([, band]) => amount >= band.min && amount < band.max)[0];
}

function getDueWindow(invoice) {
  if (invoice.invoiceStatus === "paid") {
    return "paid";
  }

  const daysUntilDue = getDaysUntilDue(invoice.dueDate);

  if (daysUntilDue < 0 || invoice.invoiceStatus === "overdue" || invoice.invoiceStatus === "disputed") {
    return "overdue";
  }

  if (daysUntilDue <= 7) {
    return "dueSoon";
  }

  return "upcoming";
}

function getRiskDisplay(riskIndicator) {
  return riskDisplays[riskIndicator] ?? riskDisplays.medium;
}

function getActionState(invoice) {
  if (invoice.invoiceStatus === "paid") {
    return "settled";
  }

  if (invoice.invoiceStatus === "disputed") {
    return "resolve";
  }

  if (invoice.dueWindow === "overdue" || invoice.riskIndicator === "high") {
    return "urgent";
  }

  if (invoice.dueWindow === "dueSoon" || invoice.deliveryMethod === "client portal") {
    return "monitor";
  }

  return "prepare";
}

function getFollowUpAction(invoice) {
  if (invoice.invoiceStatus === "paid") {
    return {
      actionState: "settled",
      text: "No payment follow-up needed; keep this invoice as a settled reference when comparing similar nonprofit work.",
      rationale: "The invoice is marked paid, so the desk treats it as informational instead of active follow-up."
    };
  }

  if (invoice.invoiceStatus === "disputed") {
    return {
      actionState: "resolve",
      text: "Review the dispute notes and prepare a scope-specific reply before making another payment request.",
      rationale: "Disputed invoices need evidence and scope clarity before collection language, especially when the amount is high."
    };
  }

  if (invoice.dueWindow === "overdue" && invoice.amountBand === "critical") {
    return {
      actionState: "urgent",
      text: "Prepare a direct overdue reminder and verify the delivery channel before the next client check-in.",
      rationale: "The invoice is overdue, high-value, and carries elevated risk, so channel confirmation matters before follow-up."
    };
  }

  if (invoice.deliveryMethod === "client portal") {
    return {
      actionState: invoice.dueWindow === "overdue" ? "urgent" : "monitor",
      text: "Confirm the portal record is visible to the client's finance contact, then schedule a concise reminder.",
      rationale: "Portal delivery can hide invoices from the relationship owner, so visibility should be checked first."
    };
  }

  if (invoice.dueWindow === "dueSoon" && invoice.clientType === "retainer client") {
    return {
      actionState: "monitor",
      text: "Queue a light retainer check-in that references the standing cadence and upcoming due date.",
      rationale: "The client is on a recurring relationship and the invoice is not overdue, so a lighter touch is appropriate."
    };
  }

  if (invoice.invoiceStatus === "draft") {
    return {
      actionState: "prepare",
      text: "Finish the requested invoice detail and hand it off through the agreed delivery path before sending reminders.",
      rationale: "Draft invoices are not ready for payment follow-up; the next step is completing the client-facing facts."
    };
  }

  if (invoice.amountBand === "high" || invoice.amountBand === "critical") {
    return {
      actionState: "monitor",
      text: "Send a professional confirmation note that the invoice was received and ask whether anything blocks review.",
      rationale: "The amount is material, but the invoice is still within its due window and does not require escalation."
    };
  }

  return {
    actionState: "prepare",
    text: "Keep the invoice on the regular review list and prepare a simple reminder if it enters the due-soon window.",
    rationale: "No overdue, dispute, portal, or high-value trigger is active."
  };
}

function enrichInvoice(invoice) {
  const amountBand = getAmountBand(invoice.amount);
  const dueWindow = getDueWindow(invoice);
  const riskDisplay = getRiskDisplay(invoice.riskIndicator);
  const followUp = getFollowUpAction({ ...invoice, amountBand, dueWindow });

  return {
    ...invoice,
    amountBand,
    amountBandLabel: amountBands[amountBand].label,
    dueWindow,
    dueWindowLabel: dueWindows[dueWindow],
    daysUntilDue: getDaysUntilDue(invoice.dueDate),
    riskLabel: riskDisplay.label,
    riskTone: riskDisplay.tone,
    actionState: followUp.actionState,
    followUpAction: followUp.text,
    followUpRationale: followUp.rationale
  };
}

function formatDueDate(invoice) {
  const date = new Date(`${invoice.dueDate}T12:00:00`);
  const formattedDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  if (invoice.invoiceStatus === "paid") {
    return `${formattedDate} (settled)`;
  }

  if (invoice.daysUntilDue < 0) {
    return `${formattedDate} (${Math.abs(invoice.daysUntilDue)} days overdue)`;
  }

  if (invoice.daysUntilDue === 0) {
    return `${formattedDate} (due today)`;
  }

  return `${formattedDate} (in ${invoice.daysUntilDue} days)`;
}

function invoiceMatches(invoice) {
  const query = els.search.value.trim().toLowerCase();
  const haystack = [
    invoice.invoiceNumber,
    invoice.clientName,
    invoice.clientType,
    invoice.invoiceStatus,
    invoice.deliveryMethod,
    invoice.notes,
    invoice.riskLabel,
    invoice.followUpAction,
    invoice.followUpRationale
  ].join(" ").toLowerCase();

  return (!query || haystack.includes(query))
    && (els.clientType.value === "all" || invoice.clientType === els.clientType.value)
    && (els.status.value === "all" || invoice.invoiceStatus === els.status.value)
    && (els.amountBand.value === "all" || invoice.amountBand === els.amountBand.value)
    && (els.dueWindow.value === "all" || invoice.dueWindow === els.dueWindow.value)
    && (els.delivery.value === "all" || invoice.deliveryMethod === els.delivery.value)
    && (els.risk.value === "all" || invoice.riskIndicator === els.risk.value)
    && (els.actionState.value === "all" || invoice.actionState === els.actionState.value);
}

function getFilteredInvoices() {
  return invoices.filter(invoiceMatches);
}

function getActiveFilterCount() {
  return filterControls.filter((control) => {
    if (control.type === "search") {
      return control.value.trim() !== "";
    }

    return control.value !== "all";
  }).length;
}

function resetFilters() {
  filterControls.forEach((control) => {
    control.value = control.type === "search" ? "" : "all";
  });
  renderList();
  els.search.focus();
}

function renderList() {
  const filtered = getFilteredInvoices();
  const activeFilterCount = getActiveFilterCount();

  els.list.innerHTML = "";
  els.empty.hidden = filtered.length > 0;
  els.summary.textContent = filtered.length
    ? `Showing ${filtered.length} of ${invoices.length} seeded invoices for local review.`
    : "No seeded invoices match the current filters.";
  els.statusPill.textContent = activeFilterCount
    ? `${activeFilterCount} active`
    : `${invoices.length} seeded`;
  els.resetFilters.disabled = activeFilterCount === 0;

  if (!filtered.some((invoice) => invoice.id === state.selectedId)) {
    state.selectedId = getDefaultInvoice(filtered)?.id ?? null;
  }

  if (!filtered.some((invoice) => invoice.id === state.activeId)) {
    state.activeId = state.selectedId ?? filtered[0]?.id ?? null;
  }

  els.list.setAttribute("aria-activedescendant", state.activeId ? getInvoiceOptionId(state.activeId) : "");

  filtered.forEach((invoice) => {
    const card = document.createElement("div");
    const isSelected = invoice.id === state.selectedId;
    const isActive = invoice.id === state.activeId;
    card.id = getInvoiceOptionId(invoice.id);
    card.className = `invoice-card ${invoice.riskTone}${isActive ? " active" : ""}`;
    card.setAttribute("role", "option");
    card.setAttribute("aria-selected", String(isSelected));
    card.tabIndex = -1;
    card.setAttribute(
      "aria-label",
      `${invoice.clientName} ${invoice.invoiceNumber}, ${statusLabels[invoice.invoiceStatus]}, ${invoice.riskLabel}${isSelected ? ", selected" : ""}`
    );
    card.innerHTML = `
      <div class="invoice-top">
        <div>
          <p class="vendor">${invoice.clientName}</p>
          <span class="invoice-id">${invoice.invoiceNumber} &middot; ${clientTypeLabels[invoice.clientType]}</span>
        </div>
        <span class="amount">${currency.format(invoice.amount)}</span>
      </div>
      <p class="invoice-note">${invoice.notes}</p>
      <div class="invoice-meta">
        <span class="stage-chip status-${invoice.invoiceStatus}">${statusLabels[invoice.invoiceStatus]}</span>
        <span>${invoice.riskLabel} &middot; ${invoice.dueWindowLabel} &middot; ${deliveryLabels[invoice.deliveryMethod]}</span>
      </div>
      <span class="selection-indicator" aria-hidden="true">${isSelected ? "Selected" : isActive ? "Ready to select" : "Review"}</span>
    `;
    card.addEventListener("click", () => {
      selectInvoice(invoice.id);
    });
    els.list.append(card);
  });

  renderDetail();
}

function getInvoiceOptionId(invoiceId) {
  return `invoice-option-${invoiceId}`;
}

function selectInvoice(invoiceId) {
  state.selectedId = invoiceId;
  state.activeId = invoiceId;
  renderList();
  renderDetail();
}

function moveActiveInvoice(direction) {
  const filtered = getFilteredInvoices();
  if (!filtered.length) {
    return;
  }

  const currentIndex = Math.max(0, filtered.findIndex((invoice) => invoice.id === state.activeId));
  const nextIndex = (currentIndex + direction + filtered.length) % filtered.length;
  state.activeId = filtered[nextIndex].id;
  state.selectedId = filtered[nextIndex].id;
  renderList();
  renderDetail();
  document.querySelector(`#${getInvoiceOptionId(state.activeId)}`)?.scrollIntoView({ block: "nearest" });
}

function getDefaultInvoice(candidates = invoices) {
  return [...candidates].sort((a, b) => {
    const actionScore = { urgent: 4, resolve: 3, monitor: 2, prepare: 1, settled: 0 };
    const riskScore = { high: 3, medium: 2, low: 1 };
    return (actionScore[b.actionState] - actionScore[a.actionState])
      || (riskScore[b.riskIndicator] - riskScore[a.riskIndicator])
      || (b.amount - a.amount);
  })[0];
}

function renderDetail() {
  const invoice = invoices.find((item) => item.id === state.selectedId);

  if (!invoice) {
    els.detailTitle.textContent = "No invoice selected";
    els.detailRisk.textContent = "Idle";
    els.detailRisk.className = "risk-badge";
    els.detailEmpty.hidden = false;
    els.detailContent.hidden = true;
    return;
  }

  els.detailTitle.textContent = `${invoice.clientName} ${invoice.invoiceNumber}`;
  els.detailRisk.textContent = invoice.riskLabel;
  els.detailRisk.className = `risk-badge ${invoice.riskTone}`;
  els.detailEmpty.hidden = true;
  els.detailContent.hidden = false;
  els.detailNumber.textContent = invoice.invoiceNumber;
  els.detailClientType.textContent = clientTypeLabels[invoice.clientType];
  els.detailStatus.textContent = statusLabels[invoice.invoiceStatus];
  els.detailAmount.textContent = currency.format(invoice.amount);
  els.detailAmountBand.textContent = invoice.amountBandLabel;
  els.detailDueDate.textContent = formatDueDate(invoice);
  els.detailDueWindow.textContent = invoice.dueWindowLabel;
  els.detailDelivery.textContent = deliveryLabels[invoice.deliveryMethod];
  els.detailNote.textContent = invoice.notes;
  els.detailAction.textContent = invoice.followUpAction;
  els.detailRationale.textContent = invoice.followUpRationale;
}

function verifySeedFacts() {
  return invoices.every((invoice) => [
    invoice.id,
    invoice.invoiceNumber,
    invoice.clientName,
    invoice.clientType,
    invoice.amount,
    invoice.dueDate,
    invoice.invoiceStatus,
    invoice.deliveryMethod,
    invoice.notes,
    invoice.riskIndicator,
    invoice.amountBand,
    invoice.dueWindow,
    invoice.riskLabel,
    invoice.actionState,
    invoice.followUpAction,
    invoice.followUpRationale
  ].every(Boolean));
}

filterControls.forEach((control) => {
  control.addEventListener("input", renderList);
  control.addEventListener("change", renderList);
});
els.resetFilters.addEventListener("click", resetFilters);
els.list.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowRight") {
    event.preventDefault();
    moveActiveInvoice(1);
  }

  if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
    event.preventDefault();
    moveActiveInvoice(-1);
  }

  if (event.key === "Home") {
    event.preventDefault();
    const firstInvoice = getFilteredInvoices()[0];
    if (firstInvoice) {
      selectInvoice(firstInvoice.id);
    }
  }

  if (event.key === "End") {
    event.preventDefault();
    const filtered = getFilteredInvoices();
    const lastInvoice = filtered[filtered.length - 1];
    if (lastInvoice) {
      selectInvoice(lastInvoice.id);
    }
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (state.activeId) {
      selectInvoice(state.activeId);
    }
  }
});

state.selectedId = getDefaultInvoice()?.id ?? null;
state.activeId = state.selectedId;
console.info(`Invoice seed verification: ${verifySeedFacts() ? "complete" : "incomplete"}`);
renderList();
