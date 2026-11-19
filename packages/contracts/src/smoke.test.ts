import { describe, expect, it } from 'vitest';
import { CONTRACTS_VERSION } from './index';

describe('contracts', () => {
  it('exports a version', () => expect(CONTRACTS_VERSION).toBe('0.1.0'));
});
