import React, { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db, storage } from '../../firebase/config'; 
import { deleteObject, ref } from 'firebase/storage';
import { Link } from 'react-router-dom';

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    setLoading(true);
    const postsCollection = collection(db, 'posts');
    const q = query(postsCollection, orderBy('createdAt', 'desc'));
    const postSnapshot = await getDocs(q);
    const postList = postSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setPosts(postList);
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDelete = async (postId, imageUrl) => {
    if (window.confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
      try {
        // Delete the Firestore document
        await deleteDoc(doc(db, 'posts', postId));

        // If there's an image, delete it from Storage
        if (imageUrl) {
          const imageRef = ref(storage, imageUrl);
          await deleteObject(imageRef);
        }

        // Refresh the posts list
        fetchPosts(); 
        alert("Post deleted successfully!");
      } catch (error) {
        console.error("Error deleting post: ", error);
        alert("Error deleting post. Please try again.");
      }
    }
  };

  if (loading) {
    return <p className="text-center text-gray-400">Loading posts...</p>;
  }

  return (
    <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-4xl mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center text-white">Manage Posts</h2>
      <div className="space-y-4">
        {posts.length > 0 ? (
          posts.map(post => (
            <div key={post.id} className="bg-gray-700 p-4 rounded-lg flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white">{post.title || 'Untitled Post'}</h3>
                <p className="text-sm text-gray-400">
                  {post.createdAt ? new Date(post.createdAt.toDate()).toLocaleDateString() : ''}
                </p>
              </div>
              <div className="flex gap-4">
                <Link to={`/admin/edit/${post.id}`} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-300">
                  Edit
                </Link>
                <button 
                  onClick={() => handleDelete(post.id, post.imageUrl)}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-300"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400">No posts found.</p>
        )}
      </div>
    </div>
  );
}