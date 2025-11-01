import React, { useState } from 'react';
import { auth } from "../../firebase/config";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', isError: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback({ message: '', isError: false });

    const user = auth.currentUser;
    if (!user) {
      setFeedback({ message: 'No user is currently logged in.', isError: true });
      setLoading(false);
      return;
    }

    const credential = EmailAuthProvider.credential(user.email, oldPassword);

    // Re-authenticate the user before changing the password
    reauthenticateWithCredential(user, credential)
      .then(() => {
        // If re-authentication is successful, then update the password
        return updatePassword(user, newPassword);
      })
      .then(() => {
        // This runs if updatePassword was successful
        setFeedback({ message: 'Password updated successfully!', isError: false });
        setOldPassword('');
        setNewPassword('');
      })
      .catch((error) => {
        // This .catch() block handles errors from BOTH re-authentication and password update
        console.error('Password change error:', error.code);
        let errorMessage = 'An error occurred. Please try again.'; // Default message

        // --- IMPROVED ERROR HANDLING ---
        // Check for specific error codes from Firebase
        if (error.code === 'auth/wrong-password') {
          errorMessage = 'The old password you entered is incorrect. Please try again.';
        } else if (error.code === 'auth/weak-password') {
          errorMessage = 'The new password is too weak. It must be at least 6 characters long.';
        }
        
        setFeedback({ message: errorMessage, isError: true });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center text-white">Change Password</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-300 mb-2" htmlFor="old-password">Old Password</label>
          <input
            type="password"
            id="old-password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-300 mb-2" htmlFor="new-password">New Password</label>
          <input
            type="password"
            id="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        {feedback.message && <p className={`text-sm mb-4 ${feedback.isError ? 'text-red-500' : 'text-green-500'}`}>{feedback.message}</p>}

        <button type="submit" disabled={loading} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded transition duration-300 disabled:bg-gray-500">
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}