import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Upload, Trash2, FileText, Image, ArrowLeft, Eye, X, FolderOpen, Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'
import { documentsApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import imageCompression from 'browser-image-compression'

const FOLDER_ICONS = ['📁','🏍️','🏠','🏥','💼','🚗','🎓','💰','📋','🔑','🛵','✈️','🏦','⚡','🛡️']
const FOLDER_COLORS = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-amber-600',
  'from-rose-500 to-pink-600',
  'from-indigo-500 to-blue-600',
]

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getColor(name: string) {
  const idx = name.charCodeAt(0) % FOLDER_COLORS.length
  return FOLDER_COLORS[idx]
}

export default function Documents() {
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const [selectedFolder, setSelectedFolder] = useState<{ id: string; name: string; icon: string } | null>(null)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [folderIcon, setFolderIcon] = useState('📁')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewType, setPreviewType] = useState('')
  const [previewName, setPreviewName] = useState('')
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<string | null>(null)
  const [confirmDeleteFolder, setConfirmDeleteFolder] = useState(false)

  const { data: folders = [] } = useQuery({ queryKey: ['doc-folders'], queryFn: documentsApi.getFolders })
  const { data: files = [] } = useQuery({
    queryKey: ['doc-files', selectedFolder?.id],
    queryFn: () => documentsApi.getFiles(selectedFolder!.id),
    enabled: !!selectedFolder,
  })

  const createFolder = useMutation({
    mutationFn: documentsApi.createFolder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['doc-folders'] })
      setShowNewFolder(false); setFolderName(''); setFolderIcon('📁')
      toast({ title: 'Folder created' })
    },
  })

  const deleteFolder = useMutation({
    mutationFn: documentsApi.deleteFolder,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['doc-folders'] }); setSelectedFolder(null) },
  })

  const deleteFile = useMutation({
    mutationFn: async ({ id, filePath }: { id: string; filePath: string }) => {
      await supabase.storage.from('documents').remove([filePath])
      await documentsApi.deleteFile(id)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['doc-files', selectedFolder?.id] })
      qc.invalidateQueries({ queryKey: ['doc-folders'] })
    },
  })

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !selectedFolder) return
    setUploading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      let uploadFile: File = file
      let finalSize = file.size

      if (file.type.startsWith('image/')) {
        setUploadProgress('Compressing...')
        uploadFile = await imageCompression(file, { maxSizeMB: 0.3, maxWidthOrHeight: 1920, useWebWorker: true })
        finalSize = uploadFile.size
      }

      setUploadProgress('Uploading...')
      const filePath = `${user.id}/${selectedFolder.id}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, uploadFile)
      if (uploadError) throw uploadError

      await documentsApi.saveFile(selectedFolder.id, { name: file.name, filePath, fileSize: finalSize, fileType: file.type })
      qc.invalidateQueries({ queryKey: ['doc-files', selectedFolder.id] })
      qc.invalidateQueries({ queryKey: ['doc-folders'] })
      toast({ title: '✓ Uploaded', description: file.type.startsWith('image/') ? `Compressed: ${formatSize(file.size)} → ${formatSize(finalSize)}` : file.name })
    } catch (err: any) {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' })
    } finally {
      setUploading(false); setUploadProgress('')
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handlePreview = async (filePath: string, fileType: string, name: string) => {
    const { data, error } = await supabase.storage.from('documents').createSignedUrl(filePath, 3600)
    if (error) { toast({ title: 'Preview failed', variant: 'destructive' }); return }
    setPreviewUrl(data.signedUrl); setPreviewType(fileType); setPreviewName(name)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {selectedFolder && (
            <button onClick={() => setSelectedFolder(null)}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h1 className="text-lg font-bold leading-tight">
              {selectedFolder ? selectedFolder.name : 'My Documents'}
            </h1>
            {selectedFolder && <p className="text-xs text-muted-foreground">{(files as any[]).length} files</p>}
          </div>
        </div>
        {selectedFolder ? (
          <button onClick={() => fileRef.current?.click()} disabled={uploading}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium disabled:opacity-60">
            {uploading ? (
              <><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />{uploadProgress}</>
            ) : (
              <><Upload className="w-4 h-4" />Upload</>
            )}
          </button>
        ) : (
          <button onClick={() => setShowNewFolder(true)}
            className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shadow-lg">
            <Plus className="w-5 h-5 text-primary-foreground" />
          </button>
        )}
      </div>

      <input ref={fileRef} type="file" accept="image/*,.pdf,.doc,.docx" className="hidden" onChange={handleUpload} />

      <div className="p-4 pb-28 space-y-4 max-w-2xl mx-auto">

        {/* New folder sheet */}
        {showNewFolder && (
          <div className="fixed inset-0 z-20 bg-black/50 flex items-end" onClick={() => setShowNewFolder(false)}>
            <div className="w-full bg-background rounded-t-2xl p-5 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="w-10 h-1 bg-muted rounded-full mx-auto" />
              <h2 className="text-base font-semibold">New Folder</h2>

              <Input placeholder="Folder name (e.g. Bike Documents)" value={folderName}
                onChange={e => setFolderName(e.target.value)} autoFocus
                onKeyDown={e => e.key === 'Enter' && folderName && createFolder.mutate({ name: folderName, icon: folderIcon })} />

              <div>
                <p className="text-xs text-muted-foreground mb-2">Choose icon</p>
                <div className="flex flex-wrap gap-2">
                  {FOLDER_ICONS.map(icon => (
                    <button key={icon} onClick={() => setFolderIcon(icon)}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${folderIcon === icon ? 'bg-primary/20 ring-2 ring-primary scale-110' : 'bg-muted'}`}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <Button className="flex-1 rounded-xl h-11" onClick={() => createFolder.mutate({ name: folderName, icon: folderIcon })} disabled={!folderName || createFolder.isPending}>
                  {createFolder.isPending ? 'Creating...' : 'Create Folder'}
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl h-11" onClick={() => setShowNewFolder(false)}>Cancel</Button>
              </div>
            </div>
          </div>
        )}

        {/* Folders grid */}
        {!selectedFolder && (
          <>
            {(folders as any[]).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 rounded-3xl bg-muted flex items-center justify-center mb-4">
                  <FolderOpen className="w-10 h-10 text-muted-foreground" />
                </div>
                <p className="font-semibold text-lg">No folders yet</p>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs">Create folders to organise your documents — Bike, Home, Medical and more</p>
                <button onClick={() => setShowNewFolder(true)}
                  className="mt-5 bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-medium">
                  Create First Folder
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {(folders as any[]).map((f: any) => (
                  <button key={f.id} onClick={() => setSelectedFolder(f)}
                    className="text-left rounded-2xl overflow-hidden shadow-sm active:scale-95 transition-transform">
                    <div className={`bg-gradient-to-br ${getColor(f.name)} p-4 h-24 flex flex-col justify-between`}>
                      <span className="text-3xl">{f.icon}</span>
                      <span className="text-xs text-white/80 font-medium">{f.count} file{f.count !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="bg-card border border-t-0 border-border rounded-b-2xl px-3 py-2">
                      <p className="font-semibold text-sm truncate">{f.name}</p>
                    </div>
                  </button>
                ))}
                {/* New folder card */}
                <button onClick={() => setShowNewFolder(true)}
                  className="rounded-2xl border-2 border-dashed border-border active:scale-95 transition-transform flex flex-col items-center justify-center gap-2 min-h-[7.5rem] text-muted-foreground">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <Plus className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium">New Folder</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* Files list */}
        {selectedFolder && (
          <>
            {/* Folder header card */}
            <div className={`bg-gradient-to-br ${getColor(selectedFolder.name)} rounded-2xl p-5 flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <span className="text-4xl">{selectedFolder.icon}</span>
                <div>
                  <p className="text-white font-bold text-lg">{selectedFolder.name}</p>
                  <p className="text-white/70 text-sm">{(files as any[]).length} documents</p>
                </div>
              </div>
              {confirmDeleteFolder ? (
                <div className="flex items-center gap-2">
                  <button onClick={() => { deleteFolder.mutate(selectedFolder.id); setConfirmDeleteFolder(false) }}
                    className="px-3 py-1.5 rounded-full bg-white text-red-600 text-xs font-bold">
                    Delete
                  </button>
                  <button onClick={() => setConfirmDeleteFolder(false)}
                    className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmDeleteFolder(true)}
                  className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Trash2 className="w-4 h-4 text-white" />
                </button>
              )}
            </div>

            {(files as any[]).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-3">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="font-semibold">No documents yet</p>
                <p className="text-sm text-muted-foreground mt-1">Tap Upload to add documents</p>
                <p className="text-xs text-muted-foreground mt-1">📸 Images auto-compressed before saving</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(files as any[]).map((f: any) => (
                  <div key={f.id} className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${f.fileType?.startsWith('image/') ? 'bg-blue-500/10' : 'bg-orange-500/10'}`}>
                      {f.fileType?.startsWith('image/') ? (
                        <Image className="w-5 h-5 text-blue-500" />
                      ) : (
                        <FileText className="w-5 h-5 text-orange-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{f.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatSize(f.fileSize)} · {new Date(f.createdAt).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex gap-1 items-center">
                      {confirmDeleteFile === f.id ? (
                        <>
                          <button
                            onClick={() => { deleteFile.mutate({ id: f.id, filePath: f.filePath }); setConfirmDeleteFile(null) }}
                            className="px-3 h-9 rounded-xl bg-destructive text-destructive-foreground text-xs font-bold">
                            Delete
                          </button>
                          <button onClick={() => setConfirmDeleteFile(null)}
                            className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => handlePreview(f.filePath, f.fileType, f.name)}
                            className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Eye className="w-4 h-4 text-primary" />
                          </button>
                          <button onClick={() => setConfirmDeleteFile(f.id)}
                            className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Preview modal */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-black/80 backdrop-blur">
            <p className="text-white text-sm font-medium truncate flex-1 mr-4">{previewName}</p>
            <button onClick={() => setPreviewUrl(null)}
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-2">
            {previewType.startsWith('image/') ? (
              <img src={previewUrl} alt={previewName}
                className="max-w-full max-h-full object-contain rounded-lg" />
            ) : (
              <iframe src={previewUrl} className="w-full h-full rounded-lg bg-white" title={previewName} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
