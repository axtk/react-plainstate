import {
  ActionStatus,
  type ActionStatusData,
  type ActionStatusExtendedSource,
  isState,
} from "plainstate";
import { useContext, useMemo, useRef, useState } from "react";
import { ActionStatusContext } from "./ActionStatusContext.ts";
import type { SetExternalStateValue } from "./types/SetExternalStateValue.ts";
import { useExternalState } from "./useExternalState.ts";

export type ControllableActionStatusData = ActionStatusData & {
  update: SetExternalStateValue<ActionStatusData>;
};

/**
 * The hook's `state` parameter is a unique string key or an instance of
 * `State`. Providing a string key or a `State` instance allows to share the
 * action state across multiple components. If the key is omitted or set to
 * `null`, the action state stays locally scoped to the component where the
 * hook is used.
 */
export function useActionStatus<F extends (...args: unknown[]) => unknown>(
  state: string | ActionStatus | null,
  action: F,
): [ControllableActionStatusData, ActionStatusExtendedSource<F>];

export function useActionStatus(
  state: string | ActionStatus | null,
): [ControllableActionStatusData];

export function useActionStatus<F extends (...args: unknown[]) => unknown>(
  state: string | ActionStatus | null,
  action?: F,
): [ControllableActionStatusData, ActionStatusExtendedSource<F>?] {
  let stateMap = useContext(ActionStatusContext);
  let stateRef = useRef<ActionStatus | null>(null);
  let [stateItemInited, setStateItemInited] = useState(false);

  let resolvedState = useMemo(() => {
    if (isState<ActionStatusData>(state)) return state;

    if (typeof state === "string") {
      let stateItem = stateMap.get(state);

      if (!stateItem) {
        stateItem = new ActionStatus();
        stateMap.set(state, stateItem);

        if (!stateItemInited) setStateItemInited(true);
      }

      return stateItem;
    }

    if (!stateRef.current) stateRef.current = new ActionStatus();

    return stateRef.current;
  }, [state, stateMap, stateItemInited]);

  let [actionState, setActionState] = useExternalState(resolvedState);

  let trackableAction = useMemo(() => {
    return action ? resolvedState.setAction(action) : null;
  }, [action, resolvedState]);

  return useMemo(() => {
    let extendedActionState = {
      ...actionState,
      update: setActionState,
    };

    return trackableAction
      ? [extendedActionState, trackableAction]
      : [extendedActionState];
  }, [trackableAction, actionState, setActionState]);
}
