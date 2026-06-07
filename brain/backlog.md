# Backlog

## Batch 1: Executable Static MVP
Priority is to create the complete browser experience with the required file convention: index.html, styles.css, and app.js. Tasks include building the semantic HTML shell, realistic invoice seed data, deterministic derived fields, filter/search behavior, selected invoice detail rendering, empty state, responsive styling, keyboard focus states, and manual verification. This batch should end with a locally openable MVP that has no backend, no persistence, and no misleading action-taking affordances.

## Batch 2: Rule Quality and Review Confidence
After the first executable desk is complete, improve confidence in the follow-up recommendation model. Tasks should refine rule ordering, add clear rationale text, expand seed invoices to cover edge cases, and add simple testable helper boundaries. Verification should prove that high-risk overdue invoices, portal delivery cases, disputed invoices, due-soon invoices, and low-risk paid or settled records receive distinct and defensible guidance.

## Batch 3: Workflow Expansion Candidates
Later work may add static presets, richer summaries, reviewed-state exploration, import/export discovery, or local storage experiments. These are candidates only after the MVP proves useful. Each candidate must include a product review because persistence, imports, exports, and communication flows change the product from a static review desk into a more operational finance-adjacent tool.

## Deferred
Payment processing, PDF generation, email sending, accounts, imports, exports, tax advice, and persistence are explicitly deferred. They should not appear in batch one as disabled buttons, mocked backend flows, or visual promises. If mentioned at all, they belong only in documentation or future planning notes.