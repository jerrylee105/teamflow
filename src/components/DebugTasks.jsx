import React, { useState } from 'react';
import { useCollection, useTasks } from '../hooks/useFirestore';
import { useAuth } from '../contexts/AuthContext';
import { orderBy } from 'firebase/firestore';
import { createTestTasks, checkCurrentTasks } from '../utils/createTestTasks';

const DebugTasks = () => {
  const { currentUser } = useAuth();
  const { documents: allTasks, loading: allTasksLoading } = useCollection('tasks', [orderBy('createdAt', 'desc')]);
  const { documents: myTasks, loading: myTasksLoading } = useTasks({ assigneeId: currentUser?.uid });
  const { documents: users } = useCollection('users', [orderBy('displayName')]);
  const [isCreating, setIsCreating] = useState(false);

  console.log('DebugTasks - currentUser:', currentUser);
  console.log('DebugTasks - currentUser.uid:', currentUser?.uid);
  console.log('DebugTasks - allTasks:', allTasks);
  console.log('DebugTasks - myTasks:', myTasks);
  console.log('DebugTasks - users:', users);

  const handleCreateTestTasks = async () => {
    setIsCreating(true);
    try {
      await createTestTasks();
      alert('Test tasks created successfully!');
    } catch (error) {
      alert('Error creating test tasks: ' + error.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleCheckTasks = async () => {
    try {
      await checkCurrentTasks();
    } catch (error) {
      alert('Error checking tasks: ' + error.message);
    }
  };

  if (allTasksLoading || myTasksLoading) {
    return <div>Loading debug info...</div>;
  }

  return (
    <div className="p-4 bg-gray-100 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">Debug Tasks Information</h3>
        <div className="space-x-2">
          <button
            onClick={handleCheckTasks}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
          >
            Check Tasks
          </button>
          <button
            onClick={handleCreateTestTasks}
            disabled={isCreating}
            className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:opacity-50"
          >
            {isCreating ? 'Creating...' : 'Create Test Tasks'}
          </button>
        </div>
      </div>
      
      <div className="space-y-4">
        <div>
          <h4 className="font-semibold">Current User:</h4>
          <pre className="text-sm bg-white p-2 rounded">
            {JSON.stringify({ uid: currentUser?.uid, email: currentUser?.email }, null, 2)}
          </pre>
        </div>

        <div>
          <h4 className="font-semibold">All Tasks ({allTasks?.length || 0}):</h4>
          <pre className="text-sm bg-white p-2 rounded max-h-40 overflow-auto">
            {JSON.stringify(allTasks?.map(task => ({
              id: task.id,
              title: task.title,
              assigneeId: task.assigneeId,
              status: task.status,
              createdAt: task.createdAt
            })), null, 2)}
          </pre>
        </div>

        <div>
          <h4 className="font-semibold">My Tasks ({myTasks?.length || 0}):</h4>
          <pre className="text-sm bg-white p-2 rounded max-h-40 overflow-auto">
            {JSON.stringify(myTasks?.map(task => ({
              id: task.id,
              title: task.title,
              assigneeId: task.assigneeId,
              status: task.status,
              createdAt: task.createdAt
            })), null, 2)}
          </pre>
        </div>

        <div>
          <h4 className="font-semibold">Users ({users?.length || 0}):</h4>
          <pre className="text-sm bg-white p-2 rounded max-h-40 overflow-auto">
            {JSON.stringify(users?.map(user => ({
              id: user.id,
              uid: user.uid,
              displayName: user.displayName,
              email: user.email
            })), null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default DebugTasks;