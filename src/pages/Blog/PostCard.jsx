import React from 'react';
import { Link } from 'react-router-dom';

export default function PostCard({ post }) {
  // Format the date nicely, if it exists
  const postDate = post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString() : 'Date unavailable';

  return (
    <Link to={`/blog/${post.id}`} className="block bg-gray-800 rounded-lg shadow-lg overflow-hidden group transition-transform duration-300 hover:scale-105 hover:shadow-cyan-500/30">
      {post.imageUrl && (
        <div className="overflow-hidden h-48">
          <img 
            src={post.imageUrl} 
            alt={post.title || 'Blog Post Image'} 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" 
          />
        </div>
      )}
      <div className="p-6">
        {post.category && <p className="text-xs text-cyan-400 mb-2 uppercase tracking-wider">{post.category}</p>}
        <h3 className="text-xl font-bold text-white mb-2">{post.title || 'Untitled Post'}</h3>
        <p className="text-gray-400 text-sm">By {post.author || 'Anonymous'} on {postDate}</p>
      </div>
    </Link>
  );
}