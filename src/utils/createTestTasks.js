import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

// Function to create test tasks
export const createTestTasks = async () => {
  const testTasks = [
    {
      title: 'Test Task 1 - Toan Diep',
      description: 'This is a test task assigned to Toan Diep',
      assigneeId: 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2', // Toan Diep UID
      priority: 'Medium',
      deadline: new Date('2025-02-01'),
      estimate: 4,
      timeSpent: 0,
      status: 'To Do',
      creatorId: 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2',
      createdAt: serverTimestamp()
    },
    {
      title: 'Test Task 2 - Phuc Toan',
      description: 'This is a test task assigned to Phuc Toan',
      assigneeId: 'd0od4iDZaiUa2sMQDz5bPJiCkQn1', // Phuc Toan UID
      priority: 'High',
      deadline: new Date('2025-01-30'),
      estimate: 6,
      timeSpent: 2,
      status: 'In Progress',
      creatorId: 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2',
      createdAt: serverTimestamp()
    },
    {
      title: 'Test Task 3 - Toan Diep',
      description: 'Another test task for Toan Diep',
      assigneeId: 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2', // Toan Diep UID
      priority: 'Low',
      deadline: new Date('2025-02-05'),
      estimate: 2,
      timeSpent: 0,
      status: 'To Do',
      creatorId: 'usyRB0rVV8fBj9wfEKpqmS8VdzJ2',
      createdAt: serverTimestamp()
    }
  ];

  try {
    const results = [];
    for (const task of testTasks) {
      const docRef = await addDoc(collection(db, 'tasks'), task);
      results.push({ id: docRef.id, ...task });
      console.log('Created test task:', docRef.id, task.title);
    }
    return results;
  } catch (error) {
    console.error('Error creating test tasks:', error);
    throw error;
  }
};

// Function to check current tasks
export const checkCurrentTasks = async () => {
  try {
    const { getDocs } = await import('firebase/firestore');
    const tasksSnapshot = await getDocs(collection(db, 'tasks'));
    const tasks = [];
    tasksSnapshot.forEach((doc) => {
      tasks.push({ id: doc.id, ...doc.data() });
    });
    console.log('Current tasks in Firestore:', tasks);
    return tasks;
  } catch (error) {
    console.error('Error checking tasks:', error);
    throw error;
  }
};