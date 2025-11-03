// /home/satya/imageviewer/client/src/components/imageviewer/ImageViewer.js
import React, { useState, useEffect, useContext } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCw, RotateCcw, X, Upload, Trash2, Maximize2, FlipHorizontal, FlipVertical, LogOut } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/Auth'; 

export default function ImageViewer() {
  const { logout } = useContext(AuthContext);
  const [images, setImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL;

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('jwttoken');
      const res = await axios.get(`${API_URL}/images/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setImages(res.data);
      if (res.data.length > 0) {
        setCurrentIndex(0);
      }
    } catch (error) {
      console.error('Failed to fetch images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    resetTransforms();
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    resetTransforms();
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleRotateLeft = () => {
    setRotation((prev) => (prev - 90 + 360) % 360);
  };

  const handleFlipHorizontal = () => {
    setFlipHorizontal((prev) => !prev);
  };

  const handleFlipVertical = () => {
    setFlipVertical((prev) => !prev);
  };

  const resetTransforms = () => {
    setZoom(1);
    setRotation(0);
    setFlipHorizontal(false);
    setFlipVertical(false);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    const token = localStorage.getItem('jwttoken');
    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('image', file);
        const res = await axios.post(`${API_URL}/images/upload`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        });
        setImages((prev) => [...prev, res.data]);
      } catch (error) {
        console.error('Failed to upload image:', error);
      }
    }
  };

  const handleDeleteImage = async () => {
    if (images.length > 1) {
      const imageToDelete = images[currentIndex];
      const token = localStorage.getItem('jwttoken');
      try {
        await axios.delete(`${API_URL}/images/delete/${imageToDelete._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const newImages = images.filter((_, idx) => idx !== currentIndex);
        setImages(newImages);
        setCurrentIndex((prev) => Math.min(prev, newImages.length - 1));
        resetTransforms();
      } catch (error) {
        console.error('Failed to delete image:', error);
      }
    }
  };

  const handleLogout = () => {
    logout();
  };

  const handleThumbnailClick = (index) => {
    setCurrentIndex(index);
    resetTransforms();
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentIndex, isFullscreen]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading images...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Image Viewer</h1>
          <div className="flex items-center gap-3">
            <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
              <Upload size={18} />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
            <span className="text-slate-300 text-sm">
              {currentIndex + 1} / {images.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Main Image Display */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 overflow-hidden mb-6">
          <div className="relative h-[500px] flex items-center justify-center bg-slate-900/50">
            {images.length > 0 && (
              <img
                src={images[currentIndex].url}
                alt={`Image ${currentIndex + 1}`}
                className="max-w-full max-h-full object-contain transition-transform duration-300"
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg) scaleX(${flipHorizontal ? -1 : 1}) scaleY(${flipVertical ? -1 : 1})`,
                }}
              />
            )}

            {/* Navigation Arrows */}
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-slate-800/80 hover:bg-slate-700 text-white p-3 rounded-full transition-all hover:scale-110"
              disabled={images.length <= 1}
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-slate-800/80 hover:bg-slate-700 text-white p-3 rounded-full transition-all hover:scale-110"
              disabled={images.length <= 1}
            >
              <ChevronRight size={24} />
            </button>

            {/* Fullscreen Button */}
            <button
              onClick={toggleFullscreen}
              className="absolute top-4 right-4 bg-slate-800/80 hover:bg-slate-700 text-white p-2 rounded-lg transition-colors"
            >
              <Maximize2 size={20} />
            </button>
          </div>

          {/* Controls */}
          <div className="bg-slate-800/80 backdrop-blur-sm px-6 py-4 flex items-center justify-center gap-4">
            <button
              onClick={handleZoomOut}
              className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg transition-colors"
              title="Zoom Out"
            >
              <ZoomOut size={20} />
            </button>
            <span className="text-slate-300 font-mono w-16 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg transition-colors"
              title="Zoom In"
            >
              <ZoomIn size={20} />
            </button>
            <div className="w-px h-8 bg-slate-600 mx-2"></div>
            <button
              onClick={handleRotateLeft}
              className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg transition-colors"
              title="Rotate Left"
            >
              <RotateCcw size={20} />
            </button>
            <button
              onClick={handleRotate}
              className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg transition-colors"
              title="Rotate Right"
            >
              <RotateCw size={20} />
            </button>
            <div className="w-px h-8 bg-slate-600 mx-2"></div>
            <button
              onClick={handleFlipHorizontal}
              className={`${flipHorizontal ? 'bg-blue-600' : 'bg-slate-700'} hover:bg-slate-600 text-white p-2 rounded-lg transition-colors`}
              title="Flip Horizontal"
            >
              <FlipHorizontal size={20} />
            </button>
            <button
              onClick={handleFlipVertical}
              className={`${flipVertical ? 'bg-blue-600' : 'bg-slate-700'} hover:bg-slate-600 text-white p-2 rounded-lg transition-colors`}
              title="Flip Vertical"
            >
              <FlipVertical size={20} />
            </button>
            <button
              onClick={resetTransforms}
              className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors text-sm"
              title="Reset"
            >
              Reset
            </button>
            <div className="w-px h-8 bg-slate-600 mx-2"></div>
            <button
              onClick={handleDeleteImage}
              disabled={images.length <= 1}
              className="bg-red-600 hover:bg-red-700 disabled:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
              title="Delete Image"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {/* Thumbnails */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
          <h2 className="text-white font-semibold mb-4">Gallery</h2>
          <div className="grid grid-cols-6 gap-4">
            {images.map((img, idx) => (
              <div
                key={img._id}
                onClick={() => handleThumbnailClick(idx)}
                className={`relative cursor-pointer rounded-lg overflow-hidden transition-all hover:scale-105 ${
                  idx === currentIndex
                    ? 'ring-4 ring-blue-500 shadow-lg shadow-blue-500/50'
                    : 'ring-2 ring-slate-600 hover:ring-slate-500'
                }`}
              >
                <img
                  src={img.url}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-24 object-cover"
                />
                {idx === currentIndex && (
                  <div className="absolute inset-0 bg-blue-500/20"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && images.length > 0 && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
          <button
            onClick={toggleFullscreen}
            className="absolute top-4 right-4 bg-slate-800/80 hover:bg-slate-700 text-white p-3 rounded-full transition-colors z-10"
          >
            <X size={24} />
          </button>
          <img
            src={images[currentIndex].url}
            alt={`Fullscreen ${currentIndex + 1}`}
            className="max-w-[95vw] max-h-[95vh] object-contain"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg) scaleX(${flipHorizontal ? -1 : 1}) scaleY(${flipVertical ? -1 : 1})`,
            }}
          />
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-slate-800/80 hover:bg-slate-700 text-white p-3 rounded-full transition-all hover:scale-110"
            disabled={images.length <= 1}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-slate-800/80 hover:bg-slate-700 text-white p-3 rounded-full transition-all hover:scale-110"
            disabled={images.length <= 1}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </div>
  );
}