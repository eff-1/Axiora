import { OPERATING_MODES, type OperatingMode } from "./operating-modes";

/**
 * @deprecated Use OPERATING_MODES from `@/lib/ai/operating-modes` instead.
 * Preserved for backwards-compatibility.
 */
export interface AIPersona {
  id: string;
  name: string;
  role: string;
  iconName: string;
  badge: string;
  description: string;
  systemPrompt: string;
  suggestedPrompts: string[];
}

export const AI_PERSONAS: Record<string, AIPersona> = Object.fromEntries(
  Object.entries(OPERATING_MODES).map(([id, mode]) => [
    id,
    {
      id: mode.id,
      name: mode.name,
      role: mode.role,
      iconName: mode.icon,
      badge: mode.role,
      description: mode.description,
      systemPrompt: mode.systemDirective,
      suggestedPrompts: mode.suggestedPrompts,
    },
  ])
);
