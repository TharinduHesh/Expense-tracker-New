const { db, admin } = require('../config/firebase');

// Helper function to convert Firestore timestamp to Date
const convertTimestamp = (timestamp) => {
  if (!timestamp) return null;
  if (timestamp.toDate) return timestamp.toDate();
  if (timestamp instanceof Date) return timestamp;
  return new Date(timestamp);
};

// Helper function to convert document to plain object
const docToObject = (doc) => {
  if (!doc) return null;
  const data = doc.data();
  if (!data) return null;
  
  return {
    id: doc.id,
    ...data,
    createdAt: convertTimestamp(data.createdAt),
    updatedAt: convertTimestamp(data.updatedAt),
  };
};

// Generic CRUD operations
class FirebaseService {
  constructor(collectionName) {
    this.collection = collectionName;
  }

  // Create a new document
  async create(data) {
    try {
      const { admin } = require('../config/firebase');
      const docRef = await db.collection(this.collection).add({
        ...data,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      const doc = await docRef.get();
      return docToObject(doc);
    } catch (error) {
      throw new Error(`Error creating ${this.collection}: ${error.message}`);
    }
  }

  // Get document by ID
  async getById(id) {
    try {
      const doc = await db.collection(this.collection).doc(id).get();
      if (!doc.exists) return null;
      return docToObject(doc);
    } catch (error) {
      throw new Error(`Error getting ${this.collection}: ${error.message}`);
    }
  }

  // Get all documents with optional query
  async getAll(query = {}) {
    try {
      let ref = db.collection(this.collection);
      
      // Apply filters
      if (query.where) {
        query.where.forEach(condition => {
          ref = ref.where(condition.field, condition.operator, condition.value);
        });
      }
      
      // Apply ordering
      if (query.orderBy) {
        query.orderBy.forEach(order => {
          ref = ref.orderBy(order.field, order.direction || 'asc');
        });
      }
      
      // Apply limit
      if (query.limit) {
        ref = ref.limit(query.limit);
      }
      
      const snapshot = await ref.get();
      return snapshot.docs.map(doc => docToObject(doc));
    } catch (error) {
      throw new Error(`Error getting ${this.collection}: ${error.message}`);
    }
  }

  // Update document
  async update(id, data) {
    try {
      const { admin } = require('../config/firebase');
      const docRef = db.collection(this.collection).doc(id);
      await docRef.update({
        ...data,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      const doc = await docRef.get();
      return docToObject(doc);
    } catch (error) {
      throw new Error(`Error updating ${this.collection}: ${error.message}`);
    }
  }

  // Delete document
  async delete(id) {
    try {
      await db.collection(this.collection).doc(id).delete();
      return { success: true };
    } catch (error) {
      throw new Error(`Error deleting ${this.collection}: ${error.message}`);
    }
  }

  // Count documents
  async count(query = {}) {
    try {
      let ref = db.collection(this.collection);
      
      if (query.where) {
        query.where.forEach(condition => {
          ref = ref.where(condition.field, condition.operator, condition.value);
        });
      }
      
      const snapshot = await ref.get();
      return snapshot.size;
    } catch (error) {
      throw new Error(`Error counting ${this.collection}: ${error.message}`);
    }
  }
}

module.exports = { FirebaseService, docToObject, convertTimestamp };
