/**
 * Lets heavy client work (WebGL scenes, large decodes) wait for a running
 * page transition, so the transition keeps the main thread to itself.
 */
let settled: Promise<void> | undefined;

export function holdPageTransition(done: Promise<unknown>) {
  const current = done.then(
    () => undefined,
    () => undefined,
  );
  settled = current;
  void current.then(() => {
    if (settled === current) settled = undefined;
  });
}

/** Resolves on the frame after the current page transition ends (if any). */
export function whenPageSettled(): Promise<void> {
  return (settled ?? Promise.resolve()).then(
    () => new Promise((resolve) => requestAnimationFrame(() => resolve())),
  );
}
