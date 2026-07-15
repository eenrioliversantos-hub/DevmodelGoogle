import { initializeApp, cert, getApps, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import dotenv from 'dotenv';

dotenv.config();

let db: any = null;
let useMemoryDb = true;

// Attempt to initialize Firebase Admin SDK if service account environment variable is provided
const serviceAccountBase64 = process.env.FIREBASE_SERVICE_ACCOUNT;
if (serviceAccountBase64) {
  try {
    const serviceAccountJson = Buffer.from(serviceAccountBase64, 'base64').toString('utf8');
    const serviceAccount = JSON.parse(serviceAccountJson);
    
    const app = getApps().length === 0 
      ? initializeApp({ credential: cert(serviceAccount) }) 
      : getApp();
      
    db = getFirestore(app);
    useMemoryDb = false;
    console.log('🔥 Firebase Admin SDK inicializado com sucesso.');
  } catch (err) {
    console.error('⚠️ Falha ao inicializar Firebase Admin SDK, usando banco em memória:', err);
  }
}

// In-Memory Database fallback for offline local runs and tests
class MemoryDatabase {
  private store: Record<string, Record<string, any>> = {
    users: {},
    projects: {},
    proposals: {},
    contracts: {},
    invoices: {},
    quoteRequests: {},
    messages: {}
  };

  async list(collection: string): Promise<any[]> {
    return Object.values(this.store[collection] || {});
  }

  async get(collection: string, id: string): Promise<any | null> {
    return this.store[collection]?.[id] || null;
  }

  async save(collection: string, id: string, data: any): Promise<void> {
    if (!this.store[collection]) {
      this.store[collection] = {};
    }
    this.store[collection][id] = { ...data, id };
  }

  async delete(collection: string, id: string): Promise<void> {
    if (this.store[collection]) {
      delete this.store[collection][id];
    }
  }

  reset() {
    this.store = {
      users: {},
      projects: {},
      proposals: {},
      contracts: {},
      invoices: {},
      quoteRequests: {},
      messages: {}
    };
  }
}

const memoryDb = new MemoryDatabase();

export const database = {
  async getCollection<T>(name: string): Promise<T[]> {
    if (useMemoryDb) {
      return memoryDb.list(name) as Promise<T[]>;
    }
    const snapshot = await db.collection(name).get();
    return snapshot.docs.map((doc: any) => doc.data() as T);
  },

  async getDoc<T>(collection: string, id: string): Promise<T | null> {
    if (useMemoryDb) {
      return memoryDb.get(collection, id) as Promise<T | null>;
    }
    const doc = await db.collection(collection).doc(id).get();
    return doc.exists ? (doc.data() as T) : null;
  },

  async saveDoc(collection: string, id: string, data: any): Promise<void> {
    if (useMemoryDb) {
      return memoryDb.save(collection, id, data);
    }
    await db.collection(collection).doc(id).set(data, { merge: true });
  },

  async deleteDoc(collection: string, id: string): Promise<void> {
    if (useMemoryDb) {
      return memoryDb.delete(collection, id);
    }
    await db.collection(collection).doc(id).delete();
  },
  
  resetMemoryDb() {
    memoryDb.reset();
  }
};
