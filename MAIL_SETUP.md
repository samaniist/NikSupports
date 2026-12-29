# Website enquiries
The server sends contact and referral messages from swallper@gmail.com to admin@niksupports.com, with a copy to swallper@gmail.com. Configure NIK_GMAIL_APP_PASSWORD as a sensitive Production environment variable on Vercel (a Google app password, not the usual login password). Never commit it. Redeploy after setting the variable. The form reports unavailability until configured.

## Production receipt checks

The private Nik Supports Blob store is linked to production only. Use its Vercel OIDC connection (BLOB_STORE_ID), never a public token or a client-side credential. The build checks that two writes against the same ETag have one winner. It creates enquiries/v1.json only if absent. A failed gate must be resolved before deploying. GET /api/enquiry reports availability and version only. The separate feedback route uses ?kind=feedback and never contributes to lead totals.

For daily counts, read the private ledger's totals section. It groups Melbourne dates by form kind, coarse source and first public path. A retry of an accepted request may return HTTP 200 again with replayed=true. Count the ledger entry once. Only the initial primary-recipient acceptance emits enquiry.accepted. Never infer unique conversions from HTTP traffic or assume a Google referral is organic. Exclude staff or spam in reporting. Explicit test flags and reserved example addresses are rejected before SMTP. Production tests should use the read-only status endpoint. The offline suite sends no mail.

The recent section contains keyed fingerprints for retry checks. The next write removes receipts older than 48 hours and aggregate days outside the latest 90 Melbourne dates. A repeated key with different content conflicts. Identical accepted content submitted with another key is suppressed for 10 minutes. An ambiguous timeout or lost receipt update stays on hold to avoid a second email. Reconcile any enquiry.receipt_unconfirmed or stale pending/unknown receipt with the existing mail channel before manually retrying. Do not copy raw messages or private store data into analytics or CRM.

Run npm test with Node 24, then npm run build. The store probe runs during a production Vercel build. Keep the delivery account, store and production environment connected when rolling back or redeploying.
