import { useEffect, type ReactNode } from 'react';
import { setupIOSAudioUnlock } from '../audio';
import { initCloudSync } from '../cloud';
import { ErrorBoundary } from './ErrorBoundary';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  useEffect(() => {
    const cleanupAudio = setupIOSAudioUnlock();
    const cleanupCloud = initCloudSync();
    return () => {
      cleanupAudio();
      cleanupCloud();
    };
  }, []);

  return <ErrorBoundary>{children}</ErrorBoundary>;
}
