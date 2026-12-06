import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

export interface FirebaseClient {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let clientPromise: Promise<FirebaseClient | null> | null = null;

export function readFirebaseConfig(): FirebaseWebConfig | null {
  const env = import.meta.env;
  const apiKey = typeof env.VITE_FIREBASE_API_KEY === 'string' ? env.VITE_FIREBASE_API_KEY.trim() : '';
  const authDomain =
    typeof env.VITE_FIREBASE_AUTH_DOMAIN === 'string' ? env.VITE_FIREBASE_AUTH_DOMAIN.trim() : '';
  const projectId =
    typeof env.VITE_FIREBASE_PROJECT_ID === 'string' ? env.VITE_FIREBASE_PROJECT_ID.trim() : '';
  const appId = typeof env.VITE_FIREBASE_APP_ID === 'string' ? env.VITE_FIREBASE_APP_ID.trim() : '';

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    appId,
  };
}

declare global {
  interface Window {
    __KIDDO_CLOUD_MOCK__?: {
      configured?: boolean;
    };
  }
}

export function isFirebaseConfigured(): boolean {
  if (
    typeof window !== 'undefined' &&
    window.__KIDDO_CLOUD_MOCK__ &&
    typeof window.__KIDDO_CLOUD_MOCK__.configured === 'boolean'
  ) {
    return window.__KIDDO_CLOUD_MOCK__.configured;
  }
  return readFirebaseConfig() !== null;
}

/**
 * Dynamically imports Firebase modular SDKs (App, Auth, Firestore only — never Analytics/Storage/Messaging).
 * Returns null when Firebase environment variables are missing.
 */
export async function getFirebaseClient(): Promise<FirebaseClient | null> {
  const config = readFirebaseConfig();
  if (!config) {
    return null;
  }

  if (!clientPromise) {
    clientPromise = (async () => {
      try {
        const [{ initializeApp, getApps, getApp }, { getAuth }, { getFirestore }] =
          await Promise.all([
            import('firebase/app'),
            import('firebase/auth'),
            import('firebase/firestore'),
          ]);

        const app = getApps().length > 0 ? getApp() : initializeApp(config);
        const auth = getAuth(app);
        const db = getFirestore(app);
        return { app, auth, db };
      } catch {
        clientPromise = null;
        return null;
      }
    })();
  }

  return clientPromise;
}

export function resetFirebaseClientForTests(): void {
  clientPromise = null;
}
