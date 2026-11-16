# Domain Center 026–050

25 connected workspaces, 10 physical assets per menu (250 total): manifest/view .REIC; layout/responsive .REICSS; controller/validation .REICJS; schema/queries .REICDB; workflow/policy .REICG.

Shared entry: index.html, domain-center.css, domain-center.js. Capabilities: menu filtering, per-menu forms and validation, local draft CRUD, JSON export, IANA RDAP bootstrap lookup for global domains, .id lookup handoff to PANDI, and read-only tenant API check.

Production boundary: registrar mutations remain draft-only until an accredited/contracted registrar adapter, server-side credentials, authorization, approvals, idempotency, audit, and provider reconciliation are implemented and tested. IANA RDAP is registration metadata, not availability. APNIC RDAP is IP/ASN. PANDI is .id registry; registrations are through accredited registrars unless VendorDomain obtains accreditation.
