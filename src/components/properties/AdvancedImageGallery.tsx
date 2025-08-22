'use client';

import React, { useState, useRef } from 'react';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { cn } from '@/lib/utils';
import {
  Upload,
  X,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Eye,
  Download,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move
} from 'lucide-react';

interface AdvancedImageGalleryProps {
  propertyId: string;
  images: string[];
  onImagesUpdate: (newImages: string[]) => void;
  maxImages?: number;
  allowUpload?: boolean;
  allowDelete?: boolean;
}

interface ImageViewerProps {
  images: string[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

const ImageViewer: React.FC<ImageViewerProps> = ({
  images,
  currentIndex,
  onClose,
  onNext,
  onPrevious
}) => {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
      {/* Header */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center text-white z-10">
        <div className="flex items-center gap-4">
          <span className="text-sm">
            {currentIndex + 1} of {images.length}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
            className="p-2 bg-black bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setZoom(Math.min(3, zoom + 0.25))}
            className="p-2 bg-black bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          
          <button
            onClick={resetView}
            className="p-2 bg-black bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          <a
            href={images[currentIndex]}
            download
            className="p-2 bg-black bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-colors"
          >
            <Download className="w-4 h-4" />
          </a>
          
          <button
            onClick={onClose}
            className="p-2 bg-black bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      {images.length > 1 && (
        <>
          <button
            onClick={onPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-colors z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button
            onClick={onNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-colors z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Image */}
      <div
        className="flex items-center justify-center w-full h-full cursor-move"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <img
          src={images[currentIndex]}
          alt={`Property image ${currentIndex + 1}`}
          className="max-w-none transition-transform duration-200"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
            cursor: isDragging ? 'grabbing' : 'grab'
          }}
          draggable={false}
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black bg-opacity-50 p-2 rounded-lg">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => {
                // This would be handled by parent component
                resetView();
              }}
              className={cn(
                "w-12 h-12 rounded overflow-hidden border-2 transition-colors",
                currentIndex === index ? "border-white" : "border-transparent hover:border-gray-300"
              )}
            >
              <img
                src={image}
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdvancedImageGallery: React.FC<AdvancedImageGalleryProps> = ({
  propertyId,
  images,
  onImagesUpdate,
  maxImages = 20,
  allowUpload = true,
  allowDelete = true
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const fileArray = Array.from(files);
    const remainingSlots = maxImages - images.length;
    const filesToUpload = fileArray.slice(0, remainingSlots);
    
    if (filesToUpload.length < fileArray.length) {
      alert(`Only ${remainingSlots} more images can be uploaded (maximum ${maxImages} total)`);
    }
    
    uploadImages(filesToUpload);
  };

  const uploadImages = async (files: File[]) => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('images', file);
      });

      const response = await fetchWithAuth(`/api/properties/${propertyId}/images`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.property.images) {
          onImagesUpdate(data.data.property.images);
          console.log('✅ Images uploaded successfully');
        }
      } else {
        console.error('Failed to upload images');
        alert('Failed to upload images. Please try again.');
      }
    } catch (error) {
      console.error('Error uploading images:', error);
      alert('An error occurred while uploading images.');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteImage = async (imageUrl: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;
    
    try {
      const response = await fetchWithAuth(
        `/api/properties/${propertyId}/images?imageUrl=${encodeURIComponent(imageUrl)}`,
        {
          method: 'DELETE',
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.property.images) {
          onImagesUpdate(data.data.property.images);
          console.log('✅ Image deleted successfully');
        }
      } else {
        console.error('Failed to delete image');
        alert('Failed to delete image. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      alert('An error occurred while deleting the image.');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    const imageFiles = Array.from(files).filter(file => 
      file.type.startsWith('image/')
    );
    
    if (imageFiles.length === 0) {
      alert('Please drop only image files.');
      return;
    }
    
    handleFileSelect(imageFiles as any);
  };

  const openViewer = (index: number) => {
    setViewerIndex(index);
  };

  const closeViewer = () => {
    setViewerIndex(null);
  };

  const nextImage = () => {
    if (viewerIndex !== null) {
      setViewerIndex((viewerIndex + 1) % images.length);
    }
  };

  const previousImage = () => {
    if (viewerIndex !== null) {
      setViewerIndex(viewerIndex === 0 ? images.length - 1 : viewerIndex - 1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {allowUpload && images.length < maxImages && (
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-neutral-300 hover:border-neutral-400"
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
          />
          
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              <p className="text-sm text-neutral-600">Uploading images...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="w-8 h-8 text-neutral-400" />
              <p className="text-sm text-neutral-600">
                Drag and drop images here, or{' '}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-blue-600 hover:text-blue-700 underline"
                >
                  browse files
                </button>
              </p>
              <p className="text-xs text-neutral-500">
                {images.length} of {maxImages} images uploaded
              </p>
            </div>
          )}
        </div>
      )}

      {/* Image Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <div
              key={index}
              className="relative group aspect-square bg-neutral-100 rounded-lg overflow-hidden border border-neutral-200"
            >
              <img
                src={image}
                alt={`Property image ${index + 1}`}
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 flex items-center justify-center">
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openViewer(index)}
                    className="p-2 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-colors"
                  >
                    <Eye className="w-4 h-4 text-neutral-700" />
                  </button>
                  
                  {allowDelete && (
                    <button
                      onClick={() => deleteImage(image)}
                      className="p-2 bg-red-500 bg-opacity-90 rounded-full hover:bg-opacity-100 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-white" />
                    </button>
                  )}
                </div>
              </div>
              
              {/* Image number */}
              <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                {index + 1}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <ImageIcon className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <p className="text-neutral-500 mb-2">No images uploaded yet</p>
          {allowUpload && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Upload First Image
            </button>
          )}
        </div>
      )}

      {/* Image Viewer Modal */}
      {viewerIndex !== null && (
        <ImageViewer
          images={images}
          currentIndex={viewerIndex}
          onClose={closeViewer}
          onNext={nextImage}
          onPrevious={previousImage}
        />
      )}
    </div>
  );
};
