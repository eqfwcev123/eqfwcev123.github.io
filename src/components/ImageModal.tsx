'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

interface ImageModalProps {
    images: {
        src: string;
        caption: string;
        alt?: string;
    }[];
    currentIndex: number;
    onClose: () => void;
}

const ImageModal = ({ images, currentIndex, onClose }: ImageModalProps) => {
    const currentImage = images[currentIndex];
    // 0 = fit the whole image on screen; 1, 2, 3 = fill the width at 100%, 200%, 300% and scroll.
    const [zoom, setZoom] = useState(0);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        
        document.addEventListener('keydown', handleEscape);
        
        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [onClose]);

    if (!currentImage) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={onClose}
        >
            <div className="relative w-[90vw] h-[90vh] max-w-7xl">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
                >
                    <svg
                        className="w-8 h-8"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>

                {/* Zoom controls */}
                <div
                    className="absolute -top-12 left-0 flex items-center gap-2 text-white"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={() => setZoom((z) => Math.max(0, z - 1))}
                        disabled={zoom === 0}
                        className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-xl leading-none"
                        aria-label="Zoom out"
                    >
                        −
                    </button>
                    <button
                        onClick={() => setZoom((z) => Math.min(3, z + 1))}
                        disabled={zoom === 3}
                        className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-xl leading-none"
                        aria-label="Zoom in"
                    >
                        +
                    </button>
                    <span className="text-sm text-white/80 ml-1">
                        {zoom === 0 ? 'Click the image or + to zoom' : 'Scroll to move around'}
                    </span>
                </div>

                {/* Image container */}
                {zoom === 0 ? (
                    <div className="relative w-full h-full">
                        <Image
                            src={currentImage.src}
                            alt={currentImage.alt || currentImage.caption}
                            fill
                            className="object-contain cursor-zoom-in"
                            sizes="90vw"
                            priority
                            onClick={(e) => {
                                e.stopPropagation();
                                setZoom(1);
                            }}
                        />
                        {currentImage.caption && (
                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-4 text-center">
                                {currentImage.caption}
                            </div>
                        )}
                    </div>
                ) : (
                    <div
                        className="w-full h-full overflow-auto bg-white rounded"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={currentImage.src}
                            alt={currentImage.alt || currentImage.caption}
                            style={{ width: `${zoom * 100}%`, maxWidth: 'none' }}
                            className="block"
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageModal;
