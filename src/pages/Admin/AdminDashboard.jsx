import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../firebase/config';
import { signOut } from 'firebase/auth';
import CreatePost from './CreatePost';
import ChangePassword from './ChangePassword';
import PostList from './PostList'; // Import the new PostList component

export default function AdminDashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        navigate('/admin');
      })
      .catch((error) => {
        console.error('Logout Error:', error);
      });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center pt-24 pb-12">
      <div className="w-full max-w-4xl px-4 flex justify-between items-center">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-300"
        >
          Logout
        </button>
      </div>
      
      {/* Render the management components */}
      <CreatePost />
      <PostList /> {/* Add the list of posts here */}
      <ChangePassword />
    </div>
  );
}