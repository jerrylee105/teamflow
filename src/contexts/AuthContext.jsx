import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';



const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sign up function
  const signup = async (email, password, displayName) => {
    try {
      setError(null);
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update the user's display name
      await updateProfile(user, { displayName });
      
      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: displayName,
        email: email,
        avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=6366f1&color=fff`
      });
      
      return user;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  // Sign in function using Firebase Authentication
  const signin = async (email, password) => {
    try {
      setError(null);
      
      // Sign in with Firebase
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      
      // Get user data from Firestore
      const userData = await getUserData(user.uid);
      
      if (userData) {
        // Merge Firebase user with Firestore data
        const userWithRole = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || userData.displayName,
          role: userData.role || 'user',
          avatarUrl: userData.avatarUrl
        };
        setCurrentUser(userWithRole);
        return userWithRole;
      } else {
        throw new Error('Không tìm thấy thông tin người dùng');
      }
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  // Sign out function using Firebase
  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
      setCurrentUser(null);
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  // Get user data from Firestore
  const getUserData = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Get user data from Firestore
        const userData = await getUserData(user.uid);
        if (userData) {
          const userWithRole = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || userData.displayName,
            role: userData.role || 'user',
            avatarUrl: userData.avatarUrl
          };
          setCurrentUser(userWithRole);
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    signup,
    signin,
    logout,
    error,
    setError,
    getUserData
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};