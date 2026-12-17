import type { State, StatePayloadMap } from "plainstate";

export type SetExternalStateValue<
  T,
  P extends StatePayloadMap<T> = StatePayloadMap<T>,
> = State<T, P>["setValue"];
