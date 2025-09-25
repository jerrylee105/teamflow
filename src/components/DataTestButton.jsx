import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createSampleDataSet } from '../utils/createSampleData';

const DataTestButton = () => {
  const { currentUser } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [message, setMessage] = useState('');

  const handleCreateSampleData = async () => {
    if (!currentUser) {
      setMessage('Please log in first');
      return;
    }

    setIsCreating(true);
    setMessage('Creating sample data...');

    try {
      await createSampleDataSet(currentUser.uid);
      setMessage('Sample data created successfully! Refresh the page to see tasks.');
    } catch (error) {
      console.error('Error creating sample data:', error);
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
      <h3 className="text-lg font-semibold text-blue-900 mb-2">Data Test</h3>
      <p className="text-blue-700 mb-3">
        Current User: {currentUser?.email || 'Not logged in'}
      </p>
      <button
        onClick={handleCreateSampleData}
        disabled={isCreating || !currentUser}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isCreating ? 'Creating...' : 'Create Sample Data'}
      </button>
      {message && (
        <p className={`mt-2 ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
};

export default DataTestButton;