import React, { useState, useEffect } from 'react';
import { Book, ReadingStatus } from '../types';
import { X, Upload, Camera, Link, Image as ImageIcon, Check } from 'lucide-react';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (bookData: Partial<Book>) => void;
  initialBook?: Book | null;
}

const PRESET_COVERS = [
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=800&auto=format&fit=crop',
];

export const AddBookModal: React.FC<AddBookModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialBook,
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState<number | ''>(300);
  const [currentPage, setCurrentPage] = useState<number | ''>(0);
  const [genre, setGenre] = useState('Self-Improvement');
  const [status, setStatus] = useState<ReadingStatus>('reading');
  const [coverUrl, setCoverUrl] = useState(PRESET_COVERS[0]);
  const [notes, setNotes] = useState('');
  const [coverMode, setCoverMode] = useState<'preset' | 'upload' | 'url'>('preset');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');
  const [urlApplied, setUrlApplied] = useState(false);

  const formatUrl = (raw: string) => {
    let url = raw.trim();
    if (!url) return '';
    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:')) {
      url = 'https://' + url;
    }
    return url;
  };

  useEffect(() => {
    if (initialBook) {
      setTitle(initialBook.title);
      setAuthor(initialBook.author);
      setTotalPages(initialBook.totalPages);
      setCurrentPage(initialBook.currentPage);
      setGenre(initialBook.genre);
      setStatus(initialBook.status);
      setNotes(initialBook.notes || '');

      const currentCover = initialBook.coverUrl || PRESET_COVERS[0];
      setCoverUrl(currentCover);

      const isPreset = PRESET_COVERS.includes(currentCover);
      const isData = currentCover.startsWith('data:');
      if (isPreset) {
        setCoverMode('preset');
        setCustomUrlInput('');
      } else if (isData) {
        setCoverMode('upload');
        setCustomUrlInput('');
      } else {
        setCoverMode('url');
        setCustomUrlInput(currentCover);
      }
    } else {
      setTitle('');
      setAuthor('');
      setTotalPages(300);
      setCurrentPage(0);
      setGenre('Self-Improvement');
      setStatus('reading');
      setCoverUrl(PRESET_COVERS[0]);
      setNotes('');
      setCoverMode('preset');
      setCustomUrlInput('');
    }
    setUploadFileName('');
    setUrlApplied(false);
  }, [initialBook, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setCoverUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleApplyCustomUrl = () => {
    if (customUrlInput.trim()) {
      const formatted = formatUrl(customUrlInput);
      setCustomUrlInput(formatted);
      setCoverUrl(formatted);
      setUrlApplied(true);
      setTimeout(() => setUrlApplied(false), 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !totalPages) return;

    let finalCoverUrl = coverUrl;
    if (coverMode === 'url' && customUrlInput.trim()) {
      finalCoverUrl = formatUrl(customUrlInput);
    } else if (coverMode === 'preset' && (!finalCoverUrl || !PRESET_COVERS.includes(finalCoverUrl))) {
      finalCoverUrl = coverUrl || PRESET_COVERS[0];
    }

    onSave({
      id: initialBook ? initialBook.id : `book-${Date.now()}`,
      title: title.trim(),
      author: author.trim(),
      totalPages: Number(totalPages),
      currentPage: Number(currentPage) || 0,
      genre: genre || 'Buku',
      status,
      coverUrl: finalCoverUrl || PRESET_COVERS[0],
      notes: notes.trim(),
      chapters: initialBook ? initialBook.chapters : [],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-amber-950 border border-amber-200 dark:border-amber-900 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl transition-all my-auto animate-fadeIn relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-200 dark:border-amber-900 bg-amber-50/90 dark:bg-amber-950/90 shrink-0 rounded-t-3xl backdrop-blur-md z-10">
          <h2 className="font-semibold text-lg text-stone-900 dark:text-amber-100">
            {initialBook ? 'Edit Buku Bacaan' : 'Tambah Buku Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors"
            title="Tutup (X)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 overflow-x-hidden">
          {/* Cover Selector */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2">
              Sampul / Cover Buku
            </label>

            {/* Preview & Cover Tab Selector */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center sm:items-start mb-3 min-w-0">
              <div className="w-20 h-28 rounded-xl overflow-hidden shrink-0 border-2 border-amber-500/40 shadow-xs bg-amber-800 dark:bg-amber-950 relative flex items-center justify-center">
                <img
                  src={coverUrl}
                  alt="Cover Preview"
                  className="w-full h-full object-cover relative z-10"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-1 text-center bg-gradient-to-tr from-amber-900 via-orange-800 to-amber-950 text-white z-0">
                  <ImageIcon className="w-6 h-6 mb-1 opacity-75" />
                  <span className="text-[9px] font-bold line-clamp-2 px-1 leading-tight">{title || 'Sampul Buku'}</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 w-full min-w-0">
                <div className="flex bg-amber-100/60 dark:bg-amber-900/60 p-1 rounded-xl text-xs font-medium w-full min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCoverMode('preset');
                      if (!PRESET_COVERS.includes(coverUrl) && !coverUrl.startsWith('data:')) {
                        setCoverUrl(PRESET_COVERS[0]);
                      }
                    }}
                    className={`flex-1 min-w-0 py-1 rounded-lg transition-colors text-center text-[11px] sm:text-xs truncate ${
                      coverMode === 'preset'
                        ? 'bg-white dark:bg-amber-950 text-amber-900 dark:text-amber-200 shadow-xs font-semibold'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    Preset
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverMode('upload')}
                    className={`flex-1 min-w-0 py-1 rounded-lg transition-colors text-center text-[11px] sm:text-xs truncate ${
                      coverMode === 'upload'
                        ? 'bg-white dark:bg-amber-950 text-amber-900 dark:text-amber-200 shadow-xs font-semibold'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoverMode('url');
                      if (coverUrl && !coverUrl.startsWith('data:') && !PRESET_COVERS.includes(coverUrl)) {
                        setCustomUrlInput(coverUrl);
                      }
                    }}
                    className={`flex-1 min-w-0 py-1 rounded-lg transition-colors text-center text-[11px] sm:text-xs truncate ${
                      coverMode === 'url'
                        ? 'bg-white dark:bg-amber-950 text-amber-900 dark:text-amber-200 shadow-xs font-semibold'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    URL Gambar
                  </button>
                </div>

                {coverMode === 'preset' && (
                  <div className="grid grid-cols-6 gap-1.5 pt-1">
                    {PRESET_COVERS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCoverUrl(preset)}
                        className={`h-10 rounded-lg overflow-hidden border-2 transition-all ${
                          coverUrl === preset
                            ? 'border-amber-600 scale-105'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={preset} alt="preset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </button>
                    ))}
                  </div>
                )}

                {coverMode === 'upload' && (
                  <div className="pt-1 space-y-1.5">
                    <label className="flex items-center justify-center gap-2 border-2 border-dashed border-amber-300 dark:border-amber-800 rounded-xl py-2.5 px-3 cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-900/40 transition-colors text-xs font-semibold text-amber-900 dark:text-amber-200">
                      <Upload className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span className="truncate">
                        {uploadFileName ? `File: ${uploadFileName}` : 'Pilih Foto dari Perangkat'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    {uploadFileName && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-400 font-medium flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Gambar berhasil diunggah!
                      </p>
                    )}
                  </div>
                )}

                {coverMode === 'url' && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex flex-col sm:flex-row gap-2 min-w-0 w-full">
                      <input
                        type="text"
                        placeholder="https://example.com/cover.jpg"
                        value={customUrlInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomUrlInput(val);
                          setUrlApplied(false);
                          const trimmed = val.trim();
                          if (trimmed.length > 8 && (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:'))) {
                            setCoverUrl(trimmed);
                          }
                        }}
                        onBlur={() => {
                          if (customUrlInput.trim()) {
                            const formatted = formatUrl(customUrlInput);
                            setCustomUrlInput(formatted);
                            setCoverUrl(formatted);
                          }
                        }}
                        className="w-full min-w-0 flex-1 px-3 py-1.5 text-xs rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCustomUrl}
                        className="w-full sm:w-auto shrink-0 px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold whitespace-nowrap transition-colors active:scale-95 flex items-center justify-center gap-1"
                      >
                        {urlApplied ? <Check className="w-3.5 h-3.5" /> : null}
                        <span>{urlApplied ? 'Terapkan' : 'Terapkan'}</span>
                      </button>
                    </div>
                    {urlApplied && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-400 font-medium flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Sampul URL berhasil diterapkan!
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Title & Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Judul Buku *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Filosofi Teras"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Penulis / Author *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Henry Manampiring"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Page Counts */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Total Halaman *
              </label>
              <input
                type="number"
                min="1"
                required
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Halaman Saat Ini
              </label>
              <input
                type="number"
                min="0"
                max={Number(totalPages) || 9999}
                value={currentPage}
                onChange={(e) => setCurrentPage(e.target.value ? Number(e.target.value) : 0)}
                className="w-full px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Genre & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Genre / Kategori
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="Self-Improvement">Self-Improvement</option>
                <option value="Productivity">Productivity / Bisnis</option>
                <option value="Fiction">Novel / Fiksi</option>
                <option value="Finance">Keuangan & Ekonomi</option>
                <option value="Sejarah">Sejarah & Biografi</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Status Membaca
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ReadingStatus)}
                className="w-full px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="reading">Sedang Membaca</option>
                <option value="completed">Selesai Dibaca</option>
                <option value="plan_to_read">Rencana Dibaca</option>
                <option value="paused">Ditunda</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Catatan / Kesan Awal (Opsional)
            </label>
            <textarea
              rows={2}
              placeholder="Catatan singkat tentang alasan membaca buku ini..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-amber-950 text-stone-900 dark:text-amber-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Buttons */}
          <div className="pt-3 flex items-center justify-end gap-2 border-t border-amber-200 dark:border-amber-900">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold rounded-xl text-stone-600 dark:text-stone-300 hover:bg-amber-100/50 dark:hover:bg-amber-900/40 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20 transition-all active:scale-95"
            >
              {initialBook ? 'Simpan Perubahan' : 'Tambah ke Rak'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
