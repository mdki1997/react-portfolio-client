import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';

export default function PostDetail() {
  const { postId } = useParams(); // Gets the post ID from the URL
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const docRef = doc(db, 'posts', postId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setPost({ id: docSnap.id, ...docSnap.data() });
        } else {
          console.log("No such document!");
        }
      } catch (error) {
        console.error("Error fetching document: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  if (loading) {
    return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading post...</div>;
  }

  if (!post) {
    return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Post not found.</div>;
  }
  
  const postDate = post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString() : 'Date unavailable';

  return (
    <div className="min-h-screen bg-gray-900 text-white pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>
        <p className="text-gray-400 mb-8">By {post.author || 'Anonymous'} on {postDate}</p>

        {post.imageUrl && (
          <img 
            src={post.imageUrl} 
            alt={post.title} 
            className="w-full h-auto object-cover rounded-lg mb-8"
          />
        )}
        
        {/* Using 'whitespace-pre-wrap' to respect newlines from the textarea */}
        <div className="text-lg text-gray-300 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </div>
      </div>
    </div>
  );
}