# Architecture

## Stack Recommendation
Use a static web stack: index.html, styles.css, and app.js. No framework is justified for batch one because the product has no persistence, routing, accounts, imports, exports, document generation, or remote integrations. Vanilla JavaScript keeps the MVP portable and easy to inspect. The implementation should still be structured deliberately: seed data, filter/search helpers, follow-up rule helpers, render functions, and event wiring should be separated inside app.js so the recommendation logic is easy to review and later migrate.

## Data Model
Each invoice seed object should include id, invoiceNumber, clientName, clientType, amount, dueDate, invoiceStatus, deliveryMethod, notes, and riskIndicator. Derived fields should not be stored as arbitrary prose when they can be calculated. Amount band should be derived from amount, due window should be derived from dueDate, and nextFollowUpAction should be generated from the rule helper. Status values should be finite, such as draft, sent, viewed, due-soon, overdue, disputed, and paid/reconciled only if the UI treats paid items as informational. Client types should be finite, such as agency, direct business, nonprofit, startup, and retainer client. Delivery methods should reflect review constraints, such as email, client portal, accounting link, or manual handoff.

## Execution Flow
On page load, app.js initializes the seed invoice array, computes derived display fields, renders filter controls, renders the invoice list, and selects a sensible default invoice, preferably the highest-risk unpaid item. When the user enters search text or changes a filter, the app recalculates the filtered collection using deterministic functions, updates summary counts, refreshes the list, and either preserves the selected invoice if still visible or selects the first visible result. If no invoices match, the list shows an empty state and the detail panel explains that no invoice is selected. Selecting a row or card updates the detail panel with invoice facts, risk signal, and the generated follow-up action.

## Follow-up Rule Model
The rule helper should derive the next action from invoiceStatus, due window, amount band, deliveryMethod, clientType, and riskIndicator. Example logic: overdue high-value invoices with elevated risk recommend preparing a specific reminder and checking the delivery channel; portal-delivered invoices recommend confirming portal visibility; due-soon retainer invoices recommend a light scheduled check-in; disputed invoices recommend reviewing notes before any payment request. The action text must explain the reason in product language without implying the app can send messages.

## Integrations
There are no external integrations in batch one. All data is local seed data in the browser. No analytics, storage, network requests, email APIs, payment providers, PDF libraries, or tax services should be added.

## Boundaries
The product is a review and decision-support desk. It can recommend what the freelancer should do next, but it cannot execute follow-ups, alter invoice state permanently, authenticate users, or certify tax/payment correctness. Controls must avoid misleading action language.

## Risks
The largest product risk is making follow-up actions look authoritative without enough context. The mitigation is deterministic, inspectable rules and concise rationale. Another risk is overbuilding a static MVP with framework complexity; plain files are preferred. A third risk is stale seed dates causing due windows to become confusing, so seed data should be chosen or computed to keep review scenarios meaningful.