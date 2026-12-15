import { computed, Injectable, signal } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../core/firebase';
import { EXAMPLE_TEAMS } from '../data/example-teams';
import { NewTeam, Team } from '../models/team';

/**
 * Reads and writes the "teams" collection in Firestore.
 * The list is kept live with onSnapshot, so every page sees new and deleted teams at once.
 */
@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly teamsCollection = collection(db, 'teams');

  private readonly _teams = signal<Team[]>([]);
  private readonly _loading = signal(true);
  private readonly _error = signal<string | null>(null);

  readonly teams = this._teams.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly leagues = computed(() => [...new Set(this._teams().map((t) => t.league))].sort());

  constructor() {
    onSnapshot(
      query(this.teamsCollection, orderBy('name')),
      (snapshot) => {
        this._teams.set(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Team));
        this._loading.set(false);
        this._error.set(null);
      },
      () => {
        this._loading.set(false);
        this._error.set('Could not load the teams from the database.');
      },
    );
  }

  byId(id: string): Team | undefined {
    return this._teams().find((t) => t.id === id);
  }

  /** Adds a team. Only works for a signed-in user (see firestore.rules). */
  async add(team: NewTeam): Promise<string> {
    const user = auth.currentUser;
    if (!user) throw new Error('You must be signed in to add a team.');
    const ref = await addDoc(this.teamsCollection, {
      ...team,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  }

  /** Adds the example teams in one batch, so either all of them are saved or none. */
  async addExamples(): Promise<number> {
    const user = auth.currentUser;
    if (!user) throw new Error('You must be signed in to add teams.');
    const batch = writeBatch(db);
    for (const team of EXAMPLE_TEAMS) {
      batch.set(doc(this.teamsCollection), {
        ...team,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return EXAMPLE_TEAMS.length;
  }

  /** Deletes a team. Only works for a signed-in user (see firestore.rules). */
  remove(id: string): Promise<void> {
    return deleteDoc(doc(db, 'teams', id));
  }
}
