import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export const createSampleUser = async (userData) => {
  try {
    const docRef = await addDoc(collection(db, 'users'), {
      ...userData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    console.log('Sample user created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating sample user:', error);
    throw error;
  }
};

export const createSampleTask = async (taskData) => {
  try {
    const docRef = await addDoc(collection(db, 'tasks'), {
      ...taskData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    console.log('Sample task created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating sample task:', error);
    throw error;
  }
};

export const createSampleStory = async (storyData) => {
  try {
    const docRef = await addDoc(collection(db, 'stories'), {
      ...storyData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    console.log('Sample story created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating sample story:', error);
    throw error;
  }
};

export const createSampleDataSet = async (currentUserId) => {
  try {
    console.log('Creating sample data set for user:', currentUserId);
    
    // Create sample story
    const storyId = await createSampleStory({
      title: 'Sample Project',
      description: 'A sample project for testing',
      status: 'active'
    });
    
    // Create sample tasks
    const tasks = [
      {
        title: 'Complete login feature',
        description: 'Implement user authentication',
        status: 'To Do',
        priority: 'High',
        assigneeId: currentUserId,
        storyId: storyId,
        estimate: 5,
        deadline: new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
      },
      {
        title: 'Design dashboard',
        description: 'Create dashboard mockups',
        status: 'In Progress',
        priority: 'Medium',
        assigneeId: currentUserId,
        storyId: storyId,
        estimate: 3,
        deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) // Day after tomorrow
      },
      {
        title: 'Write documentation',
        description: 'Document the API endpoints',
        status: 'To Do',
        priority: 'Low',
        assigneeId: currentUserId,
        storyId: storyId,
        estimate: 2,
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
      }
    ];
    
    const taskIds = [];
    for (const task of tasks) {
      const taskId = await createSampleTask(task);
      taskIds.push(taskId);
    }
    
    console.log('Sample data created successfully!');
    console.log('Story ID:', storyId);
    console.log('Task IDs:', taskIds);
    
    return { storyId, taskIds };
  } catch (error) {
    console.error('Error creating sample data set:', error);
    throw error;
  }
};