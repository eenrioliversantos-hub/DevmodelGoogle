import { db } from './firebase';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';

// ─── Helper de path escopado ──────────────────────────────────────────────────
/**
 * Retorna o caminho escopado ao usuário quando autenticado.
 * Ex: scopedPath('uid123', 'projetos') → 'users/uid123/projetos'
 * Guest/não autenticado retorna o path bruto (dados não são persistidos no Firestore).
 */
export function scopedPath(userId: string | null, collectionName: string): string {
  if (userId) return `users/${userId}/${collectionName}`;
  return collectionName;
}

// ─── CRUD Genérico ────────────────────────────────────────────────────────────
export const firestoreService = {
  /** Busca todos os documentos de uma coleção. */
  async getList<T>(collectionName: string): Promise<T[]> {
    try {
      const snap = await getDocs(collection(db, collectionName));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
    } catch (error) {
      console.error(`[Firestore] getList "${collectionName}":`, error);
      return [];
    }
  },

  /** Salva ou atualiza um documento (merge: true). */
  async saveItem(collectionName: string, id: string, data: unknown): Promise<void> {
    try {
      const clean = JSON.parse(JSON.stringify(data)); // remove undefined
      await setDoc(doc(db, collectionName, id), clean, { merge: true });
    } catch (error) {
      console.error(`[Firestore] saveItem "${collectionName}/${id}":`, error);
    }
  },

  /** Salva uma lista de documentos. */
  async saveList(collectionName: string, items: Array<{ id: string }>): Promise<void> {
    try {
      await Promise.all(
        items.filter((i) => i?.id).map((i) => this.saveItem(collectionName, i.id, i))
      );
    } catch (error) {
      console.error(`[Firestore] saveList "${collectionName}":`, error);
    }
  },

  /** Remove um documento. */
  async deleteItem(collectionName: string, id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (error) {
      console.error(`[Firestore] deleteItem "${collectionName}/${id}":`, error);
    }
  },

  /**
   * Assina uma coleção em tempo real (real-time).
   * Retorna a função de cancelamento (unsubscribe).
   */
  watchCollection<T>(
    collectionName: string,
    onData: (items: T[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    return onSnapshot(
      collection(db, collectionName),
      (snap: QuerySnapshot<DocumentData>) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
        onData(items);
      },
      (err) => {
        console.error(`[Firestore] watchCollection "${collectionName}":`, err);
        onError?.(err);
      }
    );
  },
};
