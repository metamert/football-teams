import { Injectable, signal } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { auth } from '../core/firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<User | null>(null);

  /** The signed-in user, or null when nobody is signed in. */
  readonly user = this._user.asReadonly();

  constructor() {
    onAuthStateChanged(auth, (user) => this._user.set(user));
  }

  /** Resolves once Firebase has restored the session from the previous visit. */
  ready(): Promise<void> {
    return auth.authStateReady();
  }

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async register(email: string, password: string): Promise<void> {
    await createUserWithEmailAndPassword(auth, email, password);
  }

  logout(): Promise<void> {
    return signOut(auth);
  }
}

/** Turns a Firebase Auth error into a sentence we can show in the form. */
export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Wrong e-mail or password.';
    case 'auth/email-already-in-use':
      return 'An account with this e-mail already exists.';
    case 'auth/weak-password':
      return 'The password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'The e-mail address is not valid.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
