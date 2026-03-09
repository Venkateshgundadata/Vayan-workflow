'use client';

import React, { useState } from 'react';
import { Upload, Loader2, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SppsUploadButton() {
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<{
        success: boolean;
        message: string;
        previewUrls?: { supplierPreviewUrl: string; qePreviewUrl: string }
    } | null>(null);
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
            console.log("Initiating SPPS upload...");
            const response = await fetch('/api/projects/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Server Error:", errorText.substring(0, 500));
                setResult({ success: false, message: `Server Error (${response.status}): ${response.statusText}` });
                return;
            }

            const data = await response.json();

            if (data.success) {
                setResult({
                    success: true,
                    message: data.message || 'SPPS Processed Successfully!',
                    previewUrls: data.previewUrls
                });
                router.refresh();
            } else {
                setResult({ success: false, message: `Upload Error: ${data.error || 'Failed to process PDF'}` });
            }
        } catch (error: any) {
            console.error("Fetch Exception:", error);
            setResult({ success: false, message: `Network Error: ${error.message}` });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-end gap-3">
            <label className={`
                relative cursor-pointer flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all shadow-sm
                ${uploading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 hover:shadow-md'}
            `}>
                {uploading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Processing SPPS...</span>
                    </>
                ) : (
                    <>
                        <Upload className="w-5 h-5" />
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
                <div className={`flex flex-col items-end gap-2 text-sm p-4 rounded-xl border border-dotted animate-in fade-in slide-in-from-top-2 ${result.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
                    }`}>
                    <div className="flex items-center gap-2 font-bold">
                        {result.success ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        {result.message}
                    </div>

                    {result.previewUrls && (
                        <div className="flex flex-col items-end gap-2 mt-2 w-full">
                            <a
                                href={result.previewUrls.supplierPreviewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-green-200 rounded-lg hover:bg-green-100 transition-colors w-full justify-end"
                            >
                                <span className="font-medium">Service Agreement</span>
                                <FileText className="w-4 h-4" />
                            </a>
                            <a
                                href={result.previewUrls.qePreviewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-green-200 rounded-lg hover:bg-green-100 transition-colors w-full justify-end"
                            >
                                <span className="font-medium">Work Inst & Time Study</span>
                                <FileText className="w-4 h-4" />
                            </a>
                        </div>
                    )}

                    <button
                        onClick={() => setResult(null)}
                        className="text-slate-400 hover:text-slate-600 text-xs mt-1 underline underline-offset-2"
                    >
                        Dismiss
                    </button>
                </div>
            )}
        </div>
    );
}
