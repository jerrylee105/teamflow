import React, { useState } from 'react';
import { grantAdminAccess, checkUserPermissions, setupBothUsers } from '../utils/grantAdminAccess';

const AdminSetup = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [userStatus, setUserStatus] = useState(null);

  const handleCheckUser = async () => {
    setLoading(true);
    setResult(null);
    try {
      const status = await checkUserPermissions();
      setUserStatus(status);
      setResult({
        type: 'info',
        message: status.exists 
          ? `User tồn tại với role: ${status.role || 'chưa có'}` 
          : 'User chưa tồn tại trong Firestore'
      });
    } catch (error) {
      setResult({
        type: 'error',
        message: `Lỗi khi kiểm tra user: ${error.message}`
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGrantAdmin = async () => {
    setLoading(true);
    setResult(null);
    try {
      const grantResult = await grantAdminAccess();
      setResult({
        type: 'success',
        message: `Thành công! ${grantResult.action === 'created' ? 'Đã tạo user mới' : 'Đã cập nhật user'} với quyền admin.`,
        details: grantResult
      });
      // Cập nhật lại status
      await handleCheckUser();
    } catch (error) {
      setResult({
        type: 'error',
        message: `Lỗi khi cấp quyền admin: ${error.message}`
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSetupBothUsers = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn thiết lập cả 2 users với vai trò đã định?')) {
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const setupResults = await setupBothUsers();
      const successCount = setupResults.filter(r => r.success).length;
      const failCount = setupResults.filter(r => !r.success).length;
      
      setResult({
        type: successCount > 0 ? 'success' : 'error',
        message: `Thiết lập hoàn tất: ${successCount} thành công, ${failCount} thất bại.`,
        details: setupResults
      });
    } catch (error) {
      setResult({
        type: 'error',
        message: `Lỗi khi thiết lập users: ${error.message}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          🔧 Admin Setup Tool
        </h1>

        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-semibold text-yellow-800 mb-2">⚠️ Lưu ý:</h3>
          <p className="text-yellow-700 text-sm">
            Tool này được sử dụng để cấp quyền admin cho user <code>usyRB0rVV8fBj9wfEKpqmS8VdzJ2</code> 
            khi chưa thể đăng nhập vào hệ thống.
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <button
            onClick={handleCheckUser}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg transition-colors flex items-center justify-center"
          >
            🔍 Kiểm tra User hiện tại
          </button>

          <button
            onClick={handleGrantAdmin}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg transition-colors flex items-center justify-center"
          >
            👑 Cấp quyền Admin cho usyRB0rVV8fBj9wfEKpqmS8VdzJ2
          </button>

          <button
            onClick={handleSetupBothUsers}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-3 rounded-lg transition-colors flex items-center justify-center"
          >
            ⚡ Thiết lập cả 2 Users (Admin + User)
          </button>
        </div>

        {loading && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-600 mr-3"></div>
              <span className="text-yellow-800">Đang xử lý...</span>
            </div>
          </div>
        )}

        {result && (
          <div className={`mb-6 p-4 rounded-lg border ${
            result.type === 'success' 
              ? 'bg-green-50 border-green-200' 
              : result.type === 'error'
              ? 'bg-red-50 border-red-200'
              : 'bg-blue-50 border-blue-200'
          }`}>
            <h3 className={`font-semibold mb-2 ${
              result.type === 'success' 
                ? 'text-green-800' 
                : result.type === 'error'
                ? 'text-red-800'
                : 'text-blue-800'
            }`}>
              {result.type === 'success' ? '✅ Thành công!' : result.type === 'error' ? '❌ Lỗi!' : 'ℹ️ Thông tin'}
            </h3>
            <p className={
              result.type === 'success' 
                ? 'text-green-700' 
                : result.type === 'error'
                ? 'text-red-700'
                : 'text-blue-700'
            }>
              {result.message}
            </p>
            
            {result.details && (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-medium">
                  Chi tiết
                </summary>
                <pre className="mt-2 text-xs bg-gray-100 p-3 rounded overflow-auto">
                  {JSON.stringify(result.details, null, 2)}
                </pre>
              </details>
            )}
          </div>
        )}

        {userStatus && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3">
              📊 Trạng thái User hiện tại
            </h3>
            
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium">UID:</span> usyRB0rVV8fBj9wfEKpqmS8VdzJ2
              </div>
              <div>
                <span className="font-medium">Tồn tại:</span> 
                <span className={`ml-2 px-2 py-1 rounded text-xs ${
                  userStatus.exists ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {userStatus.exists ? 'Có' : 'Không'}
                </span>
              </div>
              <div>
                <span className="font-medium">Vai trò:</span> 
                <span className={`ml-2 px-2 py-1 rounded text-xs ${
                  userStatus.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {userStatus.role || 'Chưa có'}
                </span>
              </div>
              
              {userStatus.userData && (
                <div className="mt-3">
                  <span className="font-medium">Thông tin chi tiết:</span>
                  <pre className="mt-1 text-xs bg-white p-2 rounded border overflow-auto">
                    {JSON.stringify(userStatus.userData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h4 className="font-medium text-gray-800 mb-2">📝 Hướng dẫn:</h4>
          <ol className="text-sm text-gray-600 space-y-1">
            <li>1. Nhấn "Kiểm tra User hiện tại" để xem trạng thái</li>
            <li>2. Nhấn "Cấp quyền Admin" để cấp quyền admin cho user</li>
            <li>3. Hoặc nhấn "Thiết lập cả 2 Users" để setup đầy đủ</li>
            <li>4. Sau đó có thể đăng nhập và sử dụng User Management Tool</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default AdminSetup;