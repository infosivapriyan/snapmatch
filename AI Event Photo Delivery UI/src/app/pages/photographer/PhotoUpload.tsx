import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";
import { ArrowLeft, Upload, Trash2, Download, Check, Sparkles, AlertCircle } from "lucide-react";
import axios from "axios";
import { getToken } from "../../../lib/auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

interface UploadedFile {
  id: string | number;
  name: string;
  size: string;
  progress: number;
  status: "uploading" | "processing" | "complete" | "error";
  error?: string;
  url?: string;
}

export default function PhotoUpload() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!id) return;
    axios.get(`${BASE_URL}/api/events/${id}/photos`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    .then(({ data }) => {
      if (data.success && data.data) {
        const existing: UploadedFile[] = data.data.map((p: any) => ({
          id: p._id,
          name: p.filename || "photo.jpg",
          size: p.size ? `${(p.size / (1024 * 1024)).toFixed(1)} MB` : "Unknown",
          progress: 100,
          status: p.faceIndexed ? "complete" : "processing",
          url: `${BASE_URL}${p.watermarkedPath || p.originalPath}`
        }));
        setUploadedFiles(existing);
      }
    })
    .catch(console.error);
  }, [id]);

  const uploadFiles = async (files: File[]) => {
    if (!id || files.length === 0) return;
    setIsUploading(true);

    const fileEntries: UploadedFile[] = files.map((f, i) => ({
      id: `temp-${Date.now()}-${i}`,
      name: f.name,
      size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
      progress: 0,
      status: "uploading",
      url: URL.createObjectURL(f)
    }));
    
    // Add new files to top of the list
    setUploadedFiles((prev) => [...fileEntries, ...prev]);

    const fd = new FormData();
    files.forEach((f) => fd.append("photos", f));

    try {
      const { data } = await axios.post(`${BASE_URL}/api/events/${id}/photos`, fd, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${getToken()}`,
        },
        onUploadProgress: (evt) => {
          if (evt.total) {
            const pct = Math.round((evt.loaded / evt.total) * 100);
            setUploadedFiles((prev) =>
              prev.map((f) => 
                fileEntries.find(fe => fe.id === f.id) 
                  ? { ...f, progress: pct, status: pct < 100 ? "uploading" : "processing" }
                  : f
              )
            );
          }
        },
      });

      // Replace temp ids with real database ids
      if (data.success && data.photoIds) {
        setUploadedFiles((prev) => 
          prev.map((f, index) => {
            const entryIndex = fileEntries.findIndex(fe => fe.id === f.id);
            if (entryIndex !== -1) {
               return { ...f, id: data.photoIds[entryIndex], progress: 100, status: "complete" };
            }
            return f;
          })
        );
      }

    } catch (err: any) {
      const msg = err.response?.data?.message || "Upload failed";
      setUploadedFiles((prev) => 
        prev.map((f) => 
          fileEntries.find(fe => fe.id === f.id) 
            ? { ...f, status: "error", error: msg }
            : f
        )
      );
    } finally {
      setIsUploading(false);
    }
  };

  const deletePhoto = async (photoId: string | number) => {
    if (typeof photoId === "string" && photoId.startsWith("temp-")) {
       setUploadedFiles(prev => prev.filter(f => f.id !== photoId));
       return;
    }
    try {
      if (confirm("Are you sure you want to delete this photo from the event?")) {
        await axios.delete(`${BASE_URL}/api/photos/${photoId}`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        setUploadedFiles(prev => prev.filter(f => f.id !== photoId));
      }
    } catch (err) {
      alert("Failed to delete photo");
      console.error(err);
    }
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
    uploadFiles(files);
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    uploadFiles(files);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/photographer/events")} className="rounded-xl">
          <ArrowLeft className="w-4 h-4 mr-2" />Back
        </Button>
        <div>
          <h1 className="text-4xl font-bold mb-2">Upload Photos</h1>
          <p className="text-muted-foreground">Event ID: {id}</p>
        </div>
      </div>

      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardHeader>
          <CardTitle>Photo Upload</CardTitle>
          <CardDescription>Drag and drop photos or click to browse — Max 50MB per file</CardDescription>
        </CardHeader>
        <CardContent>
          <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${
              isDragging ? "border-primary bg-primary/5 scale-105" : "border-border hover:border-primary/50 hover:bg-muted/30"
            }`}
            onClick={() => !isUploading && document.getElementById("file-upload")?.click()}>
            <div className="flex flex-col items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-xl shadow-primary/25">
                <Upload className="w-10 h-10 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">{isDragging ? "Drop photos here" : "Upload Event Photos"}</h3>
                <p className="text-sm text-muted-foreground">Drag and drop your photos here, or click to browse</p>
                <p className="text-xs text-muted-foreground">Supports: JPG, PNG, HEIC, WEBP</p>
              </div>
              <Button className="rounded-xl bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/25" disabled={isUploading}>
                Select Photos
              </Button>
              <input id="file-upload" type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
            </div>
          </div>
        </CardContent>
      </Card>

      {uploadedFiles.length > 0 && uploadedFiles.some((f) => f.status === "processing" || f.status === "complete") && (
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 shadow-lg shadow-primary/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0 animate-pulse">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold mb-1 text-lg">AI is indexing faces...</h3>
                <p className="text-sm text-muted-foreground">
                  Watermarks are being applied and face embeddings are being generated in the background. Guests can search for themselves once indexing is complete.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {uploadedFiles.length > 0 && (
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Uploaded Photos</CardTitle>
                <CardDescription>{uploadedFiles.length} files</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {uploadedFiles.map((file) => (
                <div key={file.id} className="group relative rounded-xl border border-border overflow-hidden bg-muted/30 aspect-square flex flex-col">
                  {/* Image Preview Container */}
                  <div className="relative flex-1 bg-black/5">
                    {file.url ? (
                      <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Preview</div>
                    )}

                    {/* Status Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs text-white">
                          <span className="truncate max-w-[80px]" title={file.name}>{file.name}</span>
                          <span>
                            {file.status === "complete" ? "✓" : file.status === "processing" ? "AI..." : file.status === "error" ? "!" : `${file.progress}%`}
                          </span>
                        </div>
                        {(file.status === "uploading" || file.status === "processing") && (
                          <Progress value={file.progress} className="h-1 bg-white/20" />
                        )}
                      </div>
                    </div>

                    {/* Action Icons Overlay (Shows on Hover if not uploading) */}
                    {file.status !== "uploading" && (
                      <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="secondary"
                          size="icon"
                          className="h-8 w-8 rounded-full shadow-lg bg-white/90 hover:bg-white text-zinc-800"
                          onClick={() => window.open(`${BASE_URL}/api/photos/${file.id}/download`, "_blank")}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-8 w-8 rounded-full shadow-lg"
                          onClick={() => deletePhoto(file.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    )}

                    {/* Error State Overlay */}
                    {file.status === "error" && (
                      <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center backdrop-blur-sm">
                        <AlertCircle className="w-8 h-8 text-red-500" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
