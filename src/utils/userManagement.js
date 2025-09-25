import { collection, getDocs, doc, deleteDoc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

// UIDs của 2 users cần giữ lại
const KEEP_USERS = [
  'usyRB0rVV8fBj9wfEKpqmS8VdzJ2', // sẽ là admin
  'd0od4iDZaiUa2sMQDz5bPJiCkQn1'  // sẽ là user
];

// Lấy tất cả users từ Firestore
export const getAllUsers = async () => {
  try {
    const usersCollection = collection(db, 'users');
    const usersSnapshot = await getDocs(usersCollection);
    const users = [];
    
    usersSnapshot.forEach((doc) => {
      users.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return users;
  } catch (error) {
    console.error('Error getting users:', error);
    throw error;
  }
};

// Xóa users không cần thiết (chỉ giữ lại 2 users được chỉ định)
export const cleanupUsers = async () => {
  try {
    const users = await getAllUsers();
    const usersToDelete = users.filter(user => !KEEP_USERS.includes(user.uid || user.id));
    
    console.log(`Tìm thấy ${users.length} users, sẽ xóa ${usersToDelete.length} users`);
    
    const deletePromises = usersToDelete.map(async (user) => {
      const userId = user.uid || user.id;
      console.log(`Đang xóa user: ${user.displayName || user.email} (${userId})`);
      return deleteDoc(doc(db, 'users', userId));
    });
    
    await Promise.all(deletePromises);
    
    return {
      totalUsers: users.length,
      deletedCount: usersToDelete.length,
      keptUsers: users.filter(user => KEEP_USERS.includes(user.uid || user.id))
    };
  } catch (error) {
    console.error('Error cleaning up users:', error);
    throw error;
  }
};

// Cập nhật vai trò cho user
export const updateUserRole = async (uid, role) => {
  try {
    const userRef = doc(db, 'users', uid);
    
    // Kiểm tra user có tồn tại không
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) {
      throw new Error(`User với UID ${uid} không tồn tại`);
    }
    
    await updateDoc(userRef, {
      role: role
    });
    
    console.log(`Đã cập nhật vai trò ${role} cho user ${uid}`);
    return { uid, role, success: true };
  } catch (error) {
    console.error(`Error updating role for user ${uid}:`, error);
    throw error;
  }
};

// Xóa users theo danh sách UIDs
export const deleteUsers = async (userIds) => {
  try {
    const deletePromises = userIds.map(async (userId) => {
      console.log(`Đang xóa user: ${userId}`);
      return deleteDoc(doc(db, 'users', userId));
    });
    
    await Promise.all(deletePromises);
    
    return {
      deletedCount: userIds.length,
      deletedUsers: userIds
    };
  } catch (error) {
    console.error('Error deleting users:', error);
    throw error;
  }
};

// Cập nhật vai trò cho users (có thể nhận array hoặc sử dụng default)
export const updateUserRoles = async (roleUpdates = null) => {
  // Nếu không có input, sử dụng default roles
  const defaultRoleUpdates = [
    { uid: 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2', role: 'admin' },
    { uid: 'd0od4iDZaiUa2sMQDz5bPJiCkQn1', role: 'user' }
  ];

  const updates = roleUpdates || defaultRoleUpdates;
  const results = [];
  
  for (const update of updates) {
    try {
      await updateUserRole(update.uid, update.role);
      results.push({
        uid: update.uid,
        role: update.role,
        success: true,
        message: `Đã cập nhật vai trò ${update.role} cho user ${update.uid}`
      });
    } catch (error) {
      results.push({
        uid: update.uid,
        role: update.role,
        success: false,
        message: `Lỗi khi cập nhật user ${update.uid}: ${error.message}`
      });
    }
  }
  
  return results;
};

// Kiểm tra trạng thái users hiện tại
export const checkUserStatus = async () => {
  try {
    const users = await getAllUsers();
    
    const status = {
      totalUsers: users.length,
      targetUsers: [],
      otherUsers: []
    };
    
    users.forEach(user => {
      const uid = user.uid || user.id;
      if (KEEP_USERS.includes(uid)) {
        status.targetUsers.push({
          uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          isTarget: true
        });
      } else {
        status.otherUsers.push({
          uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          isTarget: false
        });
      }
    });
    
    return status;
  } catch (error) {
    console.error('Error checking user status:', error);
    throw error;
  }
};