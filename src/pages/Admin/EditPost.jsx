import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../../firebase/config'; 

export default function EditPost() {
  const { postId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState({ title: '', content: '', author: '', category: '' });
  const [newImage, setNewImage] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      const docRef = doc(db, 'posts', postId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const postData = docSnap.data();
        setPost(postData);
        setExistingImageUrl(postData.imageUrl || '');
      } else {
        setFeedback('Post not found.');
      }
    };
    fetchPost();
  }, [postId]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setPost(prevPost => ({ ...prevPost, [id]: value }));
  };

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setNewImage(e.target.files[0]);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback('');

    try {
      let imageUrl = existingImageUrl;
      
      // If a new image is uploaded
      if (newImage) {
        // Delete the old image from storage if it exists
        if (existingImageUrl) {
          const oldImageRef = ref(storage, existingImageUrl);
          await deleteObject(oldImageRef).catch(err => console.log("Old image deletion failed, maybe it didn't exist.", err));
        }
        // Upload the new image
        const imageRef = ref(storage, `posts/${Date.now()}_${newImage.name}`);
        await uploadBytes(imageRef, newImage);
        imageUrl = await getDownloadURL(imageRef);
      }

      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, {
        ...post,
        imageUrl,
        updatedAt: serverTimestamp()
      });

      setFeedback('Post updated successfully!');
      setTimeout(() => navigate('/admin/dashboard'), 1500);

    } catch (error) {
      console.error('Error updating post: ', error);
      setFeedback('Error updating post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center pt-24 pb-12">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-6 text-center text-white">Edit Post</h2>
        <form onSubmit={handleUpdate}>
          {/* Form fields are the same as CreatePost, but use `post` state */}
          <div className="mb-4">
            <label className="block text-gray-300 mb-2" htmlFor="title">Title</label>
            <input type="text" id="title" value={post.title} onChange={handleChange} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500" />
          </div>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2" htmlFor="content">Content</label>
            <textarea id="content" value={post.content} onChange={handleChange} rows="10" className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"></textarea>
          </div>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2" htmlFor="author">Author</label>
            <input type="text" id="author" value={post.author} onChange={handleChange} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500" />
          </div>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2" htmlFor="category">Category</label>
            <input type="text" id="category" value={post.category} onChange={handleChange} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500" />
          </div>
          <div className="mb-6">
            <label className="block text-gray-300 mb-2" htmlFor="image-input">Change Image (Optional)</label>
            {existingImageUrl && <img src={existingImageUrl} alt="Current" className="w-32 h-auto rounded mb-2" />}
            <input type="file" id="image-input" onChange={handleImageChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          </div>
          {feedback && <p className={`text-sm mb-4 ${feedback.includes('Error') ? 'text-red-500' : 'text-green-500'}`}>{feedback}</p>}
          <button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-300 disabled:bg-gray-500">
            {loading ? 'Updating...' : 'Update Post'}
          </button>
        </form>
      </div>
    </div>
  );
}