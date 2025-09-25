import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

// UID của user cần cấp quyền admin
const TARGET_USER_UID = 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2';

// Cấp quyền admin cho user
export const grantAdminAccess = async () => {
  try {
    console.log(`Đang cấp quyền admin cho user: ${TARGET_USER_UID}`);
    
    const userRef = doc(db, 'users', TARGET_USER_UID);
    
    // Kiểm tra user có tồn tại không
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      // User đã tồn tại, chỉ cập nhật role
      await updateDoc(userRef, {
        role: 'admin'
      });
      console.log('✅ Đã cập nhật role thành admin cho user hiện có');
      return { success: true, action: 'updated', userData: userDoc.data() };
    } else {
      // User chưa tồn tại, tạo mới với role admin
      const newUserData = {
        uid: TARGET_USER_UID,
        role: 'admin',
        displayName: 'Admin User',
        email: 'admin@example.com', // Có thể cập nhật sau
        avatarUrl: `https://ui-avatars.com/api/?name=Admin+User&background=6366f1&color=fff`,
        createdAt: new Date().toISOString()
      };
      
      await setDoc(userRef, newUserData);
      console.log('✅ Đã tạo user mới với role admin');
      return { success: true, action: 'created', userData: newUserData };
    }
  } catch (error) {
    console.error('❌ Lỗi khi cấp quyền admin:', error);
    throw error;
  }
};

// Kiểm tra quyền hiện tại của user
export const checkUserPermissions = async () => {
  try {
    const userRef = doc(db, 'users', TARGET_USER_UID);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      console.log('User hiện tại:', userData);
      return {
        exists: true,
        role: userData.role,
        userData: userData
      };
    } else {
      console.log('User không tồn tại trong Firestore');
      return {
        exists: false,
        role: null,
        userData: null
      };
    }
  } catch (error) {
    console.error('Lỗi khi kiểm tra user:', error);
    throw error;
  }
};

// Cấp quyền admin cho cả 2 users được chỉ định
export const setupBothUsers = async () => {
  try {
    const users = [
      {
        uid: 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2',
        role: 'admin',
        displayName: 'Admin User',
        email: 'admin@teamflow.com'
      },
      {
        uid: 'd0od4iDZaiUa2sMQDz5bPJiCkQn1',
        role: 'user',
        displayName: 'Regular User',
        email: 'user@teamflow.com'
      }
    ];

    const results = [];

    for (const user of users) {
      try {
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);

        const userData = {
          uid: user.uid,
          role: user.role,
          displayName: user.displayName,
          email: user.email,
          avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName)}&background=${user.role === 'admin' ? '6366f1' : '10b981'}&color=fff`,
          updatedAt: new Date().toISOString()
        };

        if (userDoc.exists()) {
          await updateDoc(userRef, userData);
          results.push({ ...user, action: 'updated', success: true });
        } else {
          userData.createdAt = new Date().toISOString();
          await setDoc(userRef, userData);
          results.push({ ...user, action: 'created', success: true });
        }

        console.log(`✅ ${user.action || 'Processed'} user ${user.uid} with role ${user.role}`);
      } catch (error) {
        console.error(`❌ Error processing user ${user.uid}:`, error);
        results.push({ ...user, action: 'failed', success: false, error: error.message });
      }
    }

    return results;
  } catch (error) {
    console.error('Error setting up users:', error);
    throw error;
  }
};