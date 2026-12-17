import { createContext } from "react";
import { Route } from "plainstate";

export const RouteContext = createContext(
  new Route(null, { autoStart: false }),
);
