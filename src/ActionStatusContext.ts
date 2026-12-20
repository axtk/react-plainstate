import type { ActionStatus } from "plainstate";
import { createContext } from "react";

export const ActionStatusContext = createContext(
  new Map<string, ActionStatus>(),
);
