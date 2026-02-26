# Specification

## Summary
**Goal:** Add a persistent customer database to the QuickBill app, with backend storage and a new Customers tab in the frontend.

**Planned changes:**
- Add a persistent customer data store to the backend with fields: unique ID, name, WhatsApp number, and associated bill IDs.
- Implement backend API functions: `addCustomer`, `getCustomers`, `getCustomer`, `deleteCustomer`, and `getCustomerBills`.
- When a new bill is created, automatically link it to the matching customer (by WhatsApp number) if one exists.
- Provide a migration to preserve existing stable state during the canister upgrade.
- Add a "Customers" tab to the main navigation in the frontend.
- Display a searchable list of customer cards showing name, masked WhatsApp number, and bill count.
- Allow expanding a customer card to reveal past bills with date and grand total.
- Add a delete button per customer card with a confirmation prompt before removal.

**User-visible outcome:** Users can view and manage a customer database within QuickBill — searching customers, seeing their bill history, and deleting records — while new bills automatically link to existing customers by WhatsApp number.
