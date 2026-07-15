import { db } from './firebase';
import { 
  collection, doc, getDocs, setDoc, deleteDoc, query, where, getDoc 
} from 'firebase/firestore';

export const firestoreService = {
  // Generic list fetcher
  async getList<T>(collectionName: string): Promise<T[]> {
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      const items: T[] = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as T);
      });
      return items;
    } catch (error) {
      console.error(`Error fetching collection ${collectionName}:`, error);
      return [];
    }
  },

  // Save/Update a single item in a collection
  async saveItem(collectionName: string, id: string, data: any): Promise<void> {
    try {
      const cleanedData = JSON.parse(JSON.stringify(data)); // strip undefined/non-serializable
      await setDoc(doc(db, collectionName, id), cleanedData, { merge: true });
    } catch (error) {
      console.error(`Error saving item in ${collectionName}:`, error);
    }
  },

  // Save/Update all items (useful for bulk sync)
  async saveList(collectionName: string, items: any[]): Promise<void> {
    try {
      for (const item of items) {
        if (item && item.id) {
          await this.saveItem(collectionName, item.id, item);
        }
      }
    } catch (error) {
      console.error(`Error saving bulk list in ${collectionName}:`, error);
    }
  },

  // Delete an item
  async deleteItem(collectionName: string, id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (error) {
      console.error(`Error deleting item ${id} from ${collectionName}:`, error);
    }
  },

  // Save project artifact specifically
  async saveArtifact(projectId: string, field: string, data: any): Promise<void> {
    try {
      const cleanedData = JSON.parse(JSON.stringify(data));
      await setDoc(doc(db, 'projectArtifacts', projectId), {
        [field]: cleanedData,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      console.error(`Error saving project artifact for ${projectId}:`, error);
    }
  },

  // Get project artifacts
  async getArtifacts(): Promise<Record<string, any>> {
    try {
      const querySnapshot = await getDocs(collection(db, 'projectArtifacts'));
      const artifacts: Record<string, any> = {};
      querySnapshot.forEach((doc) => {
        artifacts[doc.id] = doc.data();
      });
      return artifacts;
    } catch (error) {
      console.error('Error fetching project artifacts:', error);
      return {};
    }
  }
};
