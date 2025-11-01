import React, { useState } from 'react';
import { db, storage } from '../../firebase/config'; 
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', isError: false });

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title && !content && !author && !category && !image) {
        setFeedback({ message: 'Cannot submit a completely empty post.', isError: true });
        return;
    }
    setLoading(true);
    setFeedback({ message: '', isError: false });

    try {
      let imageUrl = '';
      // 1. If an image is selected, upload it to Firebase Storage
      if (image) {
        const imageRef = ref(storage, `posts/${Date.now()}_${image.name}`);
        await uploadBytes(imageRef, image);
        imageUrl = await getDownloadURL(imageRef);
      }

      // 2. Add the post object to the 'posts' collection in Firestore
      await addDoc(collection(db, 'posts'), {
        title,
        content,
        author,
        category,
        imageUrl, // Will be an empty string if no image was uploaded
        createdAt: serverTimestamp(),
      });
      
      setFeedback({ message: 'Post created successfully!', isError: false });
      // 3. Reset form fields
      setTitle('');
      setContent('');
      setAuthor('');
      setCategory('');
      setImage(null);
      if(document.getElementById('image-input')) {
        document.getElementById('image-input').value = ''; // Clear file input
      }

    } catch (error) {
      console.error('Error creating post: ', error);
      setFeedback({ message: 'Error creating post. Please try again.', isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center text-white">Create a New Post</h2>
      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div className="mb-4">
          <label className="block text-gray-300 mb-2" htmlFor="title">Title</label>
          <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500" />
        </div>

        {/* Content */}
        <div className="mb-4">
          <label className="block text-gray-300 mb-2" htmlFor="content">Content</label>
          <textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} rows="10" className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"></textarea>
        </div>

        {/* Author */}
        <div className="mb-4">
          <label className="block text-gray-300 mb-2" htmlFor="author">Author</label>
          <input type="text" id="author" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500" />
        </div>
        
        {/* Category */}
        <div className="mb-4">
          <label className="block text-gray-300 mb-2" htmlFor="category">Category</label>
          <input type="text" id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500" />
        </div>

        {/* Image Upload */}
        <div className="mb-6">
          <label className="block text-gray-300 mb-2" htmlFor="image-input">Image (Optional)</label>
          <input type="file" id="image-input" onChange={handleImageChange} accept="image/*" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
        </div>

        {/* Feedback Message */}
        {feedback.message && <p className={`text-sm mb-4 ${feedback.isError ? 'text-red-500' : 'text-green-500'}`}>{feedback.message}</p>}

        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-300 disabled:bg-gray-500">
          {loading ? 'Submitting...' : 'Create Post'}
        </button>
      </form>
    </div>
  );
}