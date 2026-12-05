import { useEffect, type ReactNode } from 'react';
import { setupIOSAudioUnlock } from '../audio';
import { ErrorBoundary } from './ErrorBoundary';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  useEffect(() => {
    return setupIOSAudioUnlock();
  }, []);

  return <ErrorBoundary>{children}</ErrorBoundary>;
}
