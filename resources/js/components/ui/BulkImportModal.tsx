import React from 'react';
import { useForm } from '@inertiajs/react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface BulkImportModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description: string;
    importUrl: string;
    templateUrl: string;
    columnsHint: string[];
}

export function BulkImportModal({
    open,
    onClose,
    title,
    description,
    importUrl,
    templateUrl,
    columnsHint,
}: BulkImportModalProps) {
    const form = useForm<{ file: File | null }>({
        file: null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.data.file) {
            return;
        }

        form.post(importUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    };

    return (
        <Modal
            open={open}
            onClose={() => {
                form.reset();
                form.clearErrors();
                onClose();
            }}
            title={title}
            maxWidth="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-gray-600">{description}</p>

                <div className="rounded-xl border border-soft-green/60 bg-soft-green/15 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-sm font-semibold text-dark-green">
                            <FileSpreadsheet className="h-4 w-4 shrink-0" />
                            <span>Langkah 1: Unduh Template CSV</span>
                        </div>
                        <a href={templateUrl}>
                            <Button type="button" variant="outline" size="sm">
                                <Download className="h-4 w-4" />
                                Download Template
                            </Button>
                        </a>
                    </div>
                    <p className="mt-2 text-xs text-gray-600">
                        Kolom yang didukung:{' '}
                        <span className="font-mono text-dark-green">{columnsHint.join(', ')}</span>
                    </p>
                </div>

                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-dark-green">
                        Langkah 2: Unggah File CSV (.csv / .txt)
                    </label>
                    <input
                        type="file"
                        accept=".csv,.txt,text/csv"
                        onChange={(e) => form.setData('file', e.target.files?.[0] ?? null)}
                        className="block w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-dark-green file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-dark-green/90"
                        required
                    />
                    {form.errors.file && (
                        <p className="text-xs font-medium text-red-600">{form.errors.file}</p>
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                            form.reset();
                            form.clearErrors();
                            onClose();
                        }}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={form.processing || !form.data.file}>
                        <Upload className="h-4 w-4" />
                        {form.processing ? 'Mengimpor...' : 'Mulai Import'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
