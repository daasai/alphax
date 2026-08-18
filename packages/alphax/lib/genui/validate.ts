import { generativeAnswerSchema } from "./contracts";
import { validateRegisteredComponent } from "./registry";
import type { GenerativeAnswer } from "./contracts";

export function validateGenerativeAnswer(input: unknown) {
  const parsed = generativeAnswerSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, answer: null, errors: parsed.error.issues.map((issue) => issue.message) };
  const accepted: GenerativeAnswer["components"] = [];
  const errors: string[] = [];
  for (const component of parsed.data.components) {
    const result = validateRegisteredComponent(component);
    if (result.ok) accepted.push(result.node);
    else errors.push(`${component.id}: ${result.reason}`);
  }
  return { ok: errors.length === 0, answer: { ...parsed.data, components: accepted, status: errors.length ? "partial" : parsed.data.status }, errors };
}
