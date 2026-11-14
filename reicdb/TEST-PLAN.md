# REICDB Contract Test Plan

This checklist is framework-neutral because the repository's AIREBER package does not currently declare Vitest.

- [ ] Default page limit resolves to 50.
- [ ] Page limits 1 and 500 are accepted.
- [ ] Zero, negative, fractional, non-numeric, and greater-than-500 limits are rejected.
- [ ] Missing tenant ID is rejected.
- [ ] Missing actor ID is rejected.
- [ ] Cross-tenant reads and writes are denied by the concrete provider.
- [ ] Transaction rollback leaves no partial writes.
- [ ] Cursor pagination is stable for identical sort keys.
- [ ] Health check does not disclose connection strings or credentials.
- [ ] Audit events never include password, session token, or secret values.
- [ ] Backup restore is tested against a staging copy before production use.

The first six contract guard checks can be automated when the repository selects and installs a test runner. Provider, isolation, transaction, and restore checks require a concrete server-side adapter and staging environment.
