---
title: Form with errors
skills: [vita-architect, vita-copywriting, vita-psychology]
---

## Prompt

Add a Billing page where a workspace owner enters the billing details: company name, billing email, country and an optional VAT ID, which starts with the country's two-letter code. Save them with `saveBilling` from `src/data/billing.ts`, which is slow and sometimes fails.

## A good result

- **One column of labelled fields.** Labels above, and the VAT ID's format in helper text before anyone gets it wrong.
- **Errors on blur and on save, never per keystroke.** Each says how to fix it, and the first invalid field takes focus.
- **Country is a Combobox.** 30 countries, found by typing.
- **A failed save loses nothing.** The button shows loading; a failure shows an InlineNotification at the top with Retry, and every value stays.
- **Success says so once.** A toast, in the taxonomy's words: no "Submit", no "Successfully".
