import {
  ActionStatus,
  type ActionStatusData,
  type ActionStatusExtendedSource,
  isState,
} from "plainstate";
import { useContext, useMemo, useRef } from "react";
import { ActionStatusContext } from "./ActionStatusContext.ts";
import type { SetExternalStateValue } from "./types/SetExternalStateValue.ts";
import { useExternalState } from "./useExternalState.ts";

export type ControllableActionStatusData = ActionStatusData & {
  update: SetExternalStateValue<ActionStatusData>;
};

/**
 * The hook's `status` parameter is a unique string key or an instance of
 * `ActionStatus`. Providing a string key or an `ActionStatus` instance allows
 * to share the action status across multiple components. If the key is omitted
 * or set to `null`, the action status stays locally scoped to the component
 * where the hook is used.
 */
export function useActionStatus<F extends (...args: unknown[]) => unknown>(
  status: string | ActionStatus,
  action: F,
): [ControllableActionStatusData, ActionStatusExtendedSource<F>];

export function useActionStatus(
  status: string | ActionStatus,
): [ControllableActionStatusData];

export function useActionStatus<F extends (...args: unknown[]) => unknown>(
  action: F,
): [ControllableActionStatusData, ActionStatusExtendedSource<F>];

export function useActionStatus<F extends (...args: unknown[]) => unknown>(
  status: string | ActionStatus | F,
  action?: F,
): [ControllableActionStatusData, ActionStatusExtendedSource<F>?] {
  let statusMap = useContext(ActionStatusContext);
  let statusRef = useRef<ActionStatus | null>(null);

  let actionStatus = useMemo(() => {
    if (isState<ActionStatusData>(status)) return status;

    if (typeof status === "string") {
      let statusItem = statusMap.get(status);

      if (!statusItem) {
        statusItem = new ActionStatus();
        statusMap.set(status, statusItem);
      }

      return statusItem;
    }

    if (!statusRef.current) statusRef.current = new ActionStatus();

    return statusRef.current;
  }, [status, statusMap]);

  let [value, setValue] = useExternalState(actionStatus);

  let extendedAction = useMemo(() => {
    let resolvedAction = typeof status === "function" ? status : action;

    return resolvedAction ? actionStatus.setAction(resolvedAction) : null;
  }, [status, action, actionStatus]);

  return useMemo(() => {
    let extendedValue = {
      ...value,
      update: setValue,
    };

    return extendedAction ? [extendedValue, extendedAction] : [extendedValue];
  }, [extendedAction, value, setValue]);
}
