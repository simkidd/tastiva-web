import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False until the page's code is running. A form sent before then goes the browser's own
 * way, which puts every field in the address. Keep the button of a password form off until
 * this is true: a form whose button is off can't be sent with Enter either.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
