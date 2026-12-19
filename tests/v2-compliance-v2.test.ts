import { describe, it, expect } from 'vitest';
import { runDemurrageLedgerCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-demurrage-ledger v2 compliance', () => {
  it('warns when container dwell exceeds free time', () => {
    const res = runDemurrageLedgerCheckV2(
      { docId: 'CNTR-1', text: 'Port dwell log', fields: { dwellDays: 10, freeDays: 7 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.schemaVersion).toBe('ComplianceResult/v2');
    expect(res.deterministicFindings[0]?.severity).toBe('warning');
  });
});
