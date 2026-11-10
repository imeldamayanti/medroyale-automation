/** JSON Schema for --json-schema; mirrors BrainOutputSchema in @mr/contracts (kept in sync by schema.test.ts). Cut points, score and sfx are worked out by code, so they are not asked for. */
const num = { type: 'number' } as const;
const str = { type: 'string' } as const;
const side = { type: 'string', enum: ['left', 'right'] } as const;
const obj = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false });

export const analysisJsonSchema = obj({
  contextSummary: str,
  players: obj({ left: str, right: str, leftRole: str, rightRole: str }, ['left', 'right']),
  questions: { type: 'array', items: obj({ start: num, end: num, number: { type: 'integer', minimum: 1 }, text: str }) },
  captions: {
    type: 'array',
    items: obj({
      start: num,
      end: num,
      text: str,
      speaker: side,
      answer: { anyOf: [obj({ text: str, verdict: { type: 'string', enum: ['correct', 'wrong'] } }), { type: 'null' }] },
    }),
  },
  hooks: { type: 'array', minItems: 1, maxItems: 5, items: obj({ text: str, reason: str }) },
  corrections: { type: 'array', items: obj({ heard: str, fixed: str, at: num }) },
});
