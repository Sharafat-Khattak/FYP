import { useState } from 'react';
import { API_ENDPOINTS } from '../../config/api';
import './FileUpload.css';

const FileUpload = ({ onFileUploaded, category = 'general', acceptedTypes = '.pdf,.docx,.pptx,.zip' }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            // Validate file size (50MB max)
            if (selectedFile.size > 50 * 1024 * 1024) {
                setError('File size exceeds 50MB limit');
                return;
            }
            setFile(selectedFile);
            setError('');
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError('Please select a file');
            return;
        }

        setUploading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', category);

        try {
            const response = await fetch(API_ENDPOINTS.FILE_UPLOAD, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Upload failed');
            }

            const result = await response.json();
            setUploadedFile(result);
            onFileUploaded?.(result.filePath);
            setFile(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = () => {
        setFile(null);
        setUploadedFile(null);
        setError('');
    };

    return (
        <div className="file-upload-container">
            {!uploadedFile ? (
                <div className="upload-area">
                    <input
                        type="file"
                        id="file-input"
                        accept={acceptedTypes}
                        onChange={handleFileChange}
                        className="file-input"
                    />
                    <label htmlFor="file-input" className="file-label">
                        <div className="upload-icon">📁</div>
                        <div className="upload-text">
                            {file ? file.name : 'Click to select file or drag and drop'}
                        </div>
                        <div className="upload-hint">PDF, DOCX, PPTX, ZIP (Max 50MB)</div>
                    </label>

                    {file && (
                        <div className="file-actions">
                            <button
                                onClick={handleUpload}
                                disabled={uploading}
                                className="btn-upload"
                            >
                                {uploading ? (
                                    <>
                                        <span className="spinner-small"></span>
                                        Uploading...
                                    </>
                                ) : (
                                    '📤 Upload File'
                                )}
                            </button>
                            <button
                                onClick={handleRemove}
                                disabled={uploading}
                                className="btn-remove"
                            >
                                ❌ Remove
                            </button>
                        </div>
                    )}

                    {error && (
                        <div className="upload-error">
                            ⚠️ {error}
                        </div>
                    )}
                </div>
            ) : (
                <div className="upload-success">
                    <div className="success-icon">✅</div>
                    <div className="success-text">
                        <strong>{uploadedFile.fileName}</strong>
                        <span className="file-size">
                            {(uploadedFile.fileSize / 1024 / 1024).toFixed(2)} MB
                        </span>
                    </div>
                    <button onClick={handleRemove} className="btn-change">
                        Change File
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
