import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signOut as fbSignOut, deleteUser, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { auth, db, firebaseEnabled } from './firebase';
import { ensureUid } from './cloud';
import { usePrefs } from './prefs';

WebBrowser.maybeCompleteAuthSession();

export type Profile = {
  displayName: string;
  email: string;
  photoURL?: string;
  location?: string;
  readings: number;
  recordings: number;
  likesReceived: number;
  followers: number;
  following: number;
};

const GUEST: Profile = {
  displayName: 'אורח/ת',
  email: '',
  readings: 0,
  recordings: 0,
  likesReceived: 0,
  followers: 0,
  following: 0,
};

type Ctx = {
  user: User | null;
  profile: Profile;
  canSignIn: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  updateProfile: (p: Partial<Profile>) => Promise<void>;
};

const AuthContext = createContext<Ctx | null>(null);

const clientIds = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
};
const platformClientId = Platform.select({
  web: clientIds.webClientId,
  ios: clientIds.iosClientId,
  android: clientIds.androidClientId,
});
const googleConfigured = firebaseEnabled && !!platformClientId;

/** Mounted only when a client ID exists: the Google hook throws without one. */
function GoogleBridge({ onReady }: { onReady: (prompt: (() => Promise<unknown>) | null) => void }) {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(clientIds);
  useEffect(() => onReady(request ? promptAsync : null), [request, promptAsync, onReady]);
  useEffect(() => {
    if (response?.type !== 'success' || !auth) return;
    const idToken = response.params.id_token;
    if (idToken) signInWithCredential(auth, GoogleAuthProvider.credential(idToken)).catch(() => {});
  }, [response]);
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile>(GUEST);
  const { prefs } = usePrefs();
  const promptRef = useRef<(() => Promise<unknown>) | null>(null);
  const [googleReady, setGoogleReady] = useState(false);
  const onGoogleReady = useMemo(
    () => (prompt: (() => Promise<unknown>) | null) => {
      promptRef.current = prompt;
      setGoogleReady(!!prompt);
    },
    [],
  );

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (u) => {
      // The anonymous account (for votes and usage counts) is not a sign-in: the person is still a guest.
      if (u?.isAnonymous) u = null;
      setUser(u);
      if (!u || !db) {
        setProfile(GUEST);
        return;
      }
      const ref = doc(db, 'users', u.uid);
      const snap = await getDoc(ref).catch(() => null);
      const base: Profile = {
        ...GUEST,
        displayName: u.displayName ?? 'משתמש/ת',
        email: u.email ?? '',
        photoURL: u.photoURL ?? undefined,
      };
      if (snap?.exists()) setProfile({ ...base, ...(snap.data() as Partial<Profile>) });
      else {
        setProfile(base);
        await setDoc(ref, { ...base, tradition: prefs.tradition, createdAt: serverTimestamp() }).catch(() => {});
      }
    });
    // prefs.tradition is only used for the first write of a new user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the user's tradition in their profile row.
  useEffect(() => {
    if (user && db) setDoc(doc(db, 'users', user.uid), { tradition: prefs.tradition }, { merge: true }).catch(() => {});
  }, [user, prefs.tradition]);

  const value = useMemo<Ctx>(
    () => ({
      user,
      profile,
      canSignIn: googleReady,
      signIn: async () => {
        await promptRef.current?.();
      },
      signOut: async () => {
        if (auth) await fbSignOut(auth);
        ensureUid();
      },
      deleteAccount: async () => {
        if (!auth?.currentUser || !db) return;
        await setDoc(doc(db, 'users', auth.currentUser.uid), { deleted: true }, { merge: true }).catch(() => {});
        await deleteUser(auth.currentUser);
      },
      updateProfile: async (p) => {
        setProfile((prev) => ({ ...prev, ...p }));
        if (user && db) await setDoc(doc(db, 'users', user.uid), p, { merge: true });
      },
    }),
    [user, profile, googleReady],
  );

  return (
    <AuthContext.Provider value={value}>
      {googleConfigured && <GoogleBridge onReady={onGoogleReady} />}
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
