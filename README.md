# CSV Cleaner & Deduplicator

Pay-per-call CSV cleanup (x402, USDC). Currently in test mode.

POST /csv-clean `{"csv": "..."}` $0.01

Trims spaces, removes identical rows, tidies headers and reports the changes. Options: trim, dedupe, normalize_headers. Uneven rows are refused. Limit: 50,000 characters.
