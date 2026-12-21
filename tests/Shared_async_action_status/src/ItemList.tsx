import { type CSSProperties, useCallback, useEffect, useState } from "react";
import { useActionStatus } from "../../../index.ts";
import { fetchList as rawFetchList, type Item } from "./fetchList.ts";

export function ItemList() {
  const [items, setItems] = useState<Item[]>([]);

  // This hook returns the async action's status and a trackable
  // version of the async action
  const [{ initial, pending, error }, fetchList] = useActionStatus(
    "items",
    rawFetchList,
  );
  // By using a string key as a parameter, this hook makes the
  // action's status accessible to other components in the app
  // (see `Status.tsx` that accesses this state)

  const loadItems = useCallback(async () => {
    try {
      // The fetched items can be stored in any app state without
      // affecting the async action state handling
      setItems(await fetchList());
    } catch {
      // The error is available via `useActionStatus()`
    }
  }, [fetchList]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  if (initial || pending) return <p>Loading...</p>;

  if (error)
    return (
      <>
        <p>
          <button onClick={loadItems}>Reload items</button>
        </p>
        <p className="error">⚠️ Failed to load items.</p>
      </>
    );

  return (
    <>
      <p>
        <button onClick={loadItems}>Reload items</button>
      </p>
      <ul>
        {items.map(({ id, text, color }) => (
          <li key={id} style={{ "--color": color } as CSSProperties}>
            <span className="badge" />
            {text}
          </li>
        ))}
      </ul>
    </>
  );
}
