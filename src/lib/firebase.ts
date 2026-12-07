import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const firebaseProjectInfo = {
  projectId: firebaseConfig.projectId,
  databaseId: firebaseConfig.firestoreDatabaseId,
  storageBucket: firebaseConfig.storageBucket,
  authDomain: firebaseConfig.authDomain,
} as const;

export interface FirebaseHealthReport {
  projectId: string;
  databaseId: string;
  storageBucket: string;
  firestoreReachable: boolean;
  siteSettingsExists: boolean;
  latencyMs: number;
  checkedAt: string;
  errorMessage?: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function checkFirebaseHealth(): Promise<FirebaseHealthReport> {
  const startedAt = performance.now();
  try {
    const snap = await getDocFromServer(doc(db, 'siteSettings', 'public'));
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      projectId: firebaseProjectInfo.projectId,
      databaseId: firebaseProjectInfo.databaseId,
      storageBucket: firebaseProjectInfo.storageBucket,
      firestoreReachable: true,
      siteSettingsExists: snap.exists(),
      latencyMs,
      checkedAt: new Date().toISOString(),
    };
  } catch (error) {
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      projectId: firebaseProjectInfo.projectId,
      databaseId: firebaseProjectInfo.databaseId,
      storageBucket: firebaseProjectInfo.storageBucket,
      firestoreReachable: false,
      siteSettingsExists: false,
      latencyMs,
      checkedAt: new Date().toISOString(),
      errorMessage: error instanceof Error ? error.message : String(error),
    };
  }
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'siteSettings', 'public'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
