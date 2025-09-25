import { useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp,
  getDocs
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { 
  MOCK_STORIES, 
  MOCK_TASKS, 
  MOCK_USERS,
  getStoriesForUser, 
  getTasksForUser,
  addStoryPermission,
  removeStoryPermission,
  addMockTask,
  updateMockTask,
  deleteMockTask,
  addMockStory,
  updateMockStory,
  deleteMockStory
} from '../data/mockData';

// Hook for real-time collection data
export const useCollection = (collectionName, queryConstraints = []) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    let q = collection(db, collectionName);
    
    // Apply query constraints if provided
    if (queryConstraints.length > 0) {
      q = query(q, ...queryConstraints);
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = [];
        snapshot.forEach((doc) => {
          docs.push({ id: doc.id, ...doc.data() });
        });
        setDocuments(docs);
        setLoading(false);
      },
      (err) => {
        console.error('Firestore error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, JSON.stringify(queryConstraints)]);

  return { documents, loading, error };
};

// Hook for real-time document data
export const useDocument = (collectionName, documentId) => {
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!documentId) {
      setDocument(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      doc(db, collectionName, documentId),
      (doc) => {
        if (doc.exists()) {
          setDocument({ id: doc.id, ...doc.data() });
        } else {
          setDocument(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Firestore error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, documentId]);

  return { document, loading, error };
};

// Hook for Firestore operations
export const useFirestore = (collectionName) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Add a new document
  const addDocument = async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      const docRef = await addDoc(collection(db, collectionName), {
        ...data,
        createdAt: serverTimestamp()
      });
      setLoading(false);
      return docRef;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Update an existing document
  const updateDocument = async (id, updates) => {
    setLoading(true);
    setError(null);
    
    try {
      await updateDoc(doc(db, collectionName, id), {
        ...updates,
        updatedAt: serverTimestamp()
      });
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Delete a document
  const deleteDocument = async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      await deleteDoc(doc(db, collectionName, id));
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Get documents with a query (one-time fetch)
  const getDocuments = async (queryConstraints = []) => {
    setLoading(true);
    setError(null);
    
    try {
      let q = collection(db, collectionName);
      
      if (queryConstraints.length > 0) {
        q = query(q, ...queryConstraints);
      }
      
      const snapshot = await getDocs(q);
      const docs = [];
      snapshot.forEach((doc) => {
        docs.push({ id: doc.id, ...doc.data() });
      });
      
      setLoading(false);
      return docs;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  return {
    addDocument,
    updateDocument,
    deleteDocument,
    getDocuments,
    loading,
    error
  };
};

// Mock-based Firestore operations for RBAC demo
export const useMockFirestore = (collectionName) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Add a new document (mock)
  const addDocument = async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      let result;
      if (collectionName === 'tasks') {
        result = addMockTask(data);
      } else if (collectionName === 'stories') {
        result = addMockStory(data);
      } else {
        throw new Error(`Mock operations not supported for collection: ${collectionName}`);
      }
      
      setLoading(false);
      return { id: result.id };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Update an existing document (mock)
  const updateDocument = async (id, updates) => {
    setLoading(true);
    setError(null);
    
    try {
      if (collectionName === 'tasks') {
        updateMockTask(id, updates);
      } else if (collectionName === 'stories') {
        updateMockStory(id, updates);
      } else {
        throw new Error(`Mock operations not supported for collection: ${collectionName}`);
      }
      
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Delete a document (mock)
  const deleteDocument = async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      if (collectionName === 'tasks') {
        deleteMockTask(id);
      } else if (collectionName === 'stories') {
        deleteMockStory(id);
      } else {
        throw new Error(`Mock operations not supported for collection: ${collectionName}`);
      }
      
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  return {
    addDocument,
    updateDocument,
    deleteDocument,
    loading,
    error
  };
};

// Specific hooks for tasks
export const useTasks = (filters = {}) => {
  const constraints = [];
  
  console.log('useTasks called with filters:', filters);
  
  // Add filters as query constraints
  if (filters.assigneeId) {
    console.log('Adding assigneeId filter:', filters.assigneeId);
    constraints.push(where('assigneeId', '==', filters.assigneeId));
  }
  
  if (filters.status) {
    constraints.push(where('status', '==', filters.status));
  }
  
  if (filters.priority) {
    constraints.push(where('priority', '==', filters.priority));
  }
  
  // Always order by creation date
  constraints.push(orderBy('createdAt', 'desc'));
  
  console.log('useTasks constraints:', constraints);
  
  return useCollection('tasks', constraints);
};

// Hook for users
export const useUsers = () => {
  return useCollection('users', [orderBy('displayName')]);
};

// Role-based hooks using mock data for RBAC demonstration
export const useStoriesWithRBAC = () => {
  const { currentUser } = useAuth();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      setStories([]);
      setLoading(false);
      return;
    }

    try {
      const userStories = getStoriesForUser(currentUser.role, currentUser.uid);
      setStories(userStories);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, [currentUser]);

  return { documents: stories, loading, error };
};

export const useTasksWithRBAC = (filters = {}) => {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      let userTasks = getTasksForUser(currentUser.role, currentUser.uid);
      
      // Apply additional filters
      if (filters.assigneeId) {
        userTasks = userTasks.filter(task => task.assigneeId === filters.assigneeId);
      }
      
      if (filters.status) {
        userTasks = userTasks.filter(task => task.status === filters.status);
      }
      
      if (filters.priority) {
        userTasks = userTasks.filter(task => task.priority === filters.priority);
      }

      if (filters.storyId) {
        userTasks = userTasks.filter(task => task.storyId === filters.storyId);
      }
      
      // Sort by creation date (newest first)
      userTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setTasks(userTasks);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, [currentUser, JSON.stringify(filters)]);

  return { documents: tasks, loading, error };
};

// Hook for getting all users (for admin permissions management)
export const useAllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const allUsers = Object.values(MOCK_USERS);
      setUsers(allUsers);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  return { documents: users, loading, error };
};

// Hook for managing story permissions (admin only)
export const useStoryPermissions = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const grantStoryAccess = async (userId, storyId) => {
    if (currentUser?.role !== 'admin') {
      throw new Error('Only admins can manage story permissions');
    }

    setLoading(true);
    setError(null);

    try {
      const permission = addStoryPermission(userId, storyId, currentUser.uid);
      setLoading(false);
      return permission;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  const revokeStoryAccess = async (userId, storyId) => {
    if (currentUser?.role !== 'admin') {
      throw new Error('Only admins can manage story permissions');
    }

    setLoading(true);
    setError(null);

    try {
      const success = removeStoryPermission(userId, storyId);
      setLoading(false);
      return success;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  return {
    grantStoryAccess,
    revokeStoryAccess,
    loading,
    error
  };
};