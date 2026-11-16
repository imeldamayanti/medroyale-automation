import { createContext, useContext, type ReactNode } from 'react';
import { httpPlanSource, type PlanSource } from './planApi';

const Ctx = createContext<PlanSource>(httpPlanSource);

/** Tests (and a future Sheet-backed source) swap the plan source here; the app uses the engine by default. */
export function PlanSourceProvider({ source, children }: { source: PlanSource; children: ReactNode }) {
  return <Ctx.Provider value={source}>{children}</Ctx.Provider>;
}

export const usePlanSource = (): PlanSource => useContext(Ctx);
