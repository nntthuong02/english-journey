type LocalChangeListener = () => void;

const listeners = new Set<LocalChangeListener>();
let suppressedDepth = 0;

export function onLocalDataChanged(listener: LocalChangeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyLocalDataChanged(): void {
  if (suppressedDepth > 0) return;
  for (const listener of listeners) {
    listener();
  }
}

export async function runWithoutSyncNotification<T>(fn: () => Promise<T> | T): Promise<T> {
  suppressedDepth += 1;
  try {
    return await fn();
  } finally {
    suppressedDepth = Math.max(0, suppressedDepth - 1);
  }
}
