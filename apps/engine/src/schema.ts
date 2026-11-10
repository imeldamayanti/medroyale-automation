/** JSON Schema for --json-schema; mirrors AnalysisSchema in @mr/contracts (kept in sync by schema.test.ts). */
const num = { type: 'number' } as const;
const str = { type: 'string' } as const;
const side = { type: 'string', enum: ['left', 'right'] } as const;
const obj = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false });

export const analysisJsonSchema = obj({
  contextSummary: str,
  trimIn: num,
  trimOut: num,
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
  scoreEvents: { type: 'array', items: obj({ t: num, side }) },
  sfx: { type: 'array', items: obj({ t: num, kind: { type: 'string', enum: ['correct', 'wrong'] } }) },
  hooks: { type: 'array', minItems: 1, maxItems: 5, items: obj({ text: str, reason: str }) },
  corrections: { type: 'array', items: obj({ heard: str, fixed: str, at: num }) },
});
