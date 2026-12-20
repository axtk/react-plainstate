import { ActionStatus, type ActionStatusData } from "plainstate";
import type { ReactNode } from "react";
import { ActionStatusContext } from "./ActionStatusContext.ts";
import { useInitialValue } from "./useInitialValue.ts";

export type ActionStatusProviderProps = {
  value?:
    | Record<string, ActionStatusData>
    | Map<string, ActionStatus>
    | null
    | undefined;
  children?: ReactNode;
};

/**
 * This components provides a scoped transient state container. Its `value`
 * prop defines the initial value of the transient state map.
 */
export const ActionStatusProvider = ({
  value,
  children,
}: ActionStatusProviderProps) => {
  let stateMap = useInitialValue(() => {
    if (value instanceof Map) return value;

    if (typeof value === "object" && value !== null)
      return new Map(
        Object.entries(value).map(([key, value]) => [
          key,
          new ActionStatus(value),
        ]),
      );

    return new Map<string, ActionStatus>();
  });

  return (
    <ActionStatusContext.Provider value={stateMap}>
      {children}
    </ActionStatusContext.Provider>
  );
};
