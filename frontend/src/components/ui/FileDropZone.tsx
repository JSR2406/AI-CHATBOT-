import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FileDropZoneProps {
    onFileDrop: (file: File) => void;
    accept?: string;
    maxSize?: number; // in MB
    isUploading?: boolean;
    uploadProgress?: number;
    className?: string;
}

export const FileDropZone: React.FC<FileDropZoneProps> = ({
    onFileDrop,
    accept = '.txt,.md,.csv',
    maxSize = 10,
    isUploading = false,
    uploadProgress = 0,
    className,
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const validateFile = (file: File): boolean => {
        // Check file size
        if (file.size > maxSize * 1024 * 1024) {
            setError(`File size must be less than ${maxSize}MB`);
            return false;
        }

        // Check file type
        const extension = '.' + file.name.split('.').pop()?.toLowerCase();
        if (!accept.includes(extension)) {
            setError(`Invalid file type. Accepted: ${accept}`);
            return false;
        }

        setError(null);
        return true;
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file && validateFile(file)) {
            setSelectedFile(file);
            onFileDrop(file);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && validateFile(file)) {
            setSelectedFile(file);
            onFileDrop(file);
        }
    };

    const handleClick = () => {
        inputRef.current?.click();
    };

    const clearFile = () => {
        setSelectedFile(null);
        setError(null);
        if (inputRef.current) inputRef.current.value = '';
    };

    return (
        <div className={cn('relative', className)}>
            <input
                ref={inputRef}
                type="file"
                accept={accept}
                onChange={handleFileSelect}
                className="hidden"
            />

            <motion.div
                className={cn(
                    'relative border-2 border-dashed rounded-2xl p-8',
                    'transition-colors duration-200 cursor-pointer',
                    isDragging
                        ? 'border-primary-500 bg-primary-500/10'
                        : 'border-dark-600 bg-dark-800/50 hover:border-dark-500 hover:bg-dark-700/50',
                    error && 'border-red-500/50 bg-red-500/5'
                )}
                onClick={handleClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                animate={{
                    scale: isDragging ? 1.02 : 1,
                }}
                transition={{ duration: 0.2 }}
            >
                {/* Animated border effect when dragging */}
                <AnimatePresence>
                    {isDragging && (
                        <motion.div
                            className="absolute inset-0 rounded-2xl border-2 border-primary-500"
                            initial={{ opacity: 0 }}
                            animate={{
                                opacity: [0.5, 1, 0.5],
                            }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1, repeat: Infinity }}
                        />
                    )}
                </AnimatePresence>

                <div className="flex flex-col items-center text-center">
                    {/* Icon */}
                    <motion.div
                        className={cn(
                            'w-16 h-16 rounded-full flex items-center justify-center mb-4',
                            isDragging
                                ? 'bg-primary-500/20 text-primary-400'
                                : 'bg-dark-700 text-slate-400'
                        )}
                        animate={{
                            y: isDragging ? -5 : 0,
                        }}
                        transition={{ duration: 0.2 }}
                    >
                        {isUploading ? (
                            <motion.div
                                className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            />
                        ) : selectedFile ? (
                            <FileText className="w-8 h-8 text-primary-400" />
                        ) : (
                            <Upload className="w-8 h-8" />
                        )}
                    </motion.div>

                    {/* Text */}
                    {selectedFile ? (
                        <div className="space-y-2">
                            <p className="font-medium text-white">{selectedFile.name}</p>
                            <p className="text-sm text-slate-400">
                                {(selectedFile.size / 1024).toFixed(1)} KB
                            </p>
                            {!isUploading && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        clearFile();
                                    }}
                                    className="text-sm text-red-400 hover:text-red-300"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <p className="font-medium text-white mb-1">
                                {isDragging ? 'Drop your file here' : 'Drag & drop a file'}
                            </p>
                            <p className="text-sm text-slate-400 mb-3">
                                or click to browse
                            </p>
                            <p className="text-xs text-slate-500">
                                Supports: {accept} (max {maxSize}MB)
                            </p>
                        </>
                    )}

                    {/* Progress bar */}
                    {isUploading && (
                        <motion.div
                            className="w-full mt-4 h-2 bg-dark-700 rounded-full overflow-hidden"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <motion.div
                                className="h-full bg-gradient-to-r from-primary-500 to-purple-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${uploadProgress}%` }}
                                transition={{ duration: 0.3 }}
                            />
                        </motion.div>
                    )}

                    {/* Error message */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                className="flex items-center gap-2 mt-4 text-sm text-red-400"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default FileDropZone;
