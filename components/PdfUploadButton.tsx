'use client';

import React, { useState } from 'react';
import { Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PdfUploadButton() {
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string; urls?: { supplierPreviewUrl: string; qePreviewUrl: string } } | null>(null);
    const router = useRouter();

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            setResult({ success: false, message: 'Please upload a valid PDF file.' });
            return;
        }

        setUploading(true);
        setResult(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            console.log("Initiating PDF upload to /api/spps-upload");
            const response = await fetch('/api/spps-upload', {
                method: 'POST',
                body: formData,
            });

            console.log("Response status:", response.status, response.statusText);

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Server Error Response:", errorText.substring(0, 500));
                setResult({ success: false, message: `Server Error (${response.status}): ${response.statusText}. See console.` });
                return;
            }

            const data = await response.json();

            if (data.success) {
                setResult({
                    success: true,
                    message: 'SPPS Processed Successfully!',
                    urls: data.previewUrls
                });
                router.refresh(); // Refresh the dashboard to see the new project
            } else {
                console.error("Upload API Error:", data.error);
                setResult({ success: false, message: `Upload Error: ${data.error || 'Failed to process PDF'}` });
            }
        } catch (error: any) {
            console.error("Fetch Exception:", error);
            setResult({ success: false, message: `Network/Fetch Error: ${error.message}` });
        } finally {
            setUploading(false);
            // Don't auto-clear if we have URLs to show
        }
    };

    return (
        <div className="flex flex-col items-end gap-3">
            <label className={`
                relative cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all
                ${uploading ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'}
            `}>
                {uploading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing SPPS...</span>
                    </>
                ) : (
                    <>
                        <Upload className="w-4 h-4" />
                        <span>Upload SPPS PDF</span>
                    </>
                )}
                <input
                    type="file"
                    className="hidden"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    disabled={uploading}
                />
            </label>

            {result && (
                <div className={`flex flex-col items-end gap-2 text-sm font-medium animate-in fade-in slide-in-from-top-1 ${result.success ? 'text-green-600' : 'text-red-600'}`}>
                    <div className="flex items-center gap-2">
                        {result.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        {result.message}
                    </div>
                    {result.urls && (
                        <div className="flex flex-col items-end gap-1 mt-1">
                            <a
                                href={result.urls.supplierPreviewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline flex items-center gap-1"
                            >
                                <Upload className="w-3 h-3 rotate-180" /> View Service Agreement (Supplier)
                            </a>
                            <a
                                href={result.urls.qePreviewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline flex items-center gap-1"
                            >
                                <Upload className="w-3 h-3 rotate-180" /> View Work Inst & Time Study (QE)
                            </a>
                            <button
                                onClick={() => setResult(null)}
                                className="text-gray-400 hover:text-gray-600 mt-1 text-xs"
                            >
                                Dismiss
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
