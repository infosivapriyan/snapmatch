import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent } from "../../components/ui/card";
import { Upload, Camera, Search, Download, Share2, X, Image as ImageIcon, Loader2, AlertCircle } from "lucide-react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type ViewState = "upload" | "loading" | "results" | "no-results";

interface Photo {
  id: string;
  url: string;
  downloadUrl: string;
}

interface EventInfo {
  name: string;
  photographerName: string;
  photographerLogo?: string;
}

export default function QRScanEvent() {
  const { eventId } = useParams<{ eventId: string }>();
  const [viewState, setViewState] = useState<ViewState>("upload");
  const [whatsapp, setWhatsapp] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [eventInfo, setEventInfo] = useState<EventInfo | null>(null);
  const [error, setError] = useState("");

  // Load event info on mount
  useEffect(() => {
    if (!eventId) return;
    axios.get(`${BASE_URL}/api/events/${eventId}`)
      .then(({ data }) => { if (data.success) setEventInfo(data.data); })
      .catch(() => setEventInfo({ name: "Event", photographerName: "Photographer" }));
  }, [eventId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelfieFile(file);
      setSelfiePreview(URL.createObjectURL(file));
    }
  };

  const handleFindPhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selfieFile) { setError("Please upload a selfie first"); return; }
    setError("");
    setViewState("loading");

    try {
      const fd = new FormData();
      fd.append("selfie", selfieFile);
      if (whatsapp) fd.append("whatsappNumber", whatsapp);

      const { data } = await axios.post(`${BASE_URL}/api/events/${eventId}/search`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      if (data.success && data.matched && data.photos?.length > 0) {
        setPhotos(data.photos);
        setViewState("results");
      } else {
        // No match — register for WhatsApp notification if number provided
        if (whatsapp && !data.matched) {
          await axios.post(`${BASE_URL}/api/events/${eventId}/notify`, { whatsappNumber: whatsapp });
        }
        setViewState("no-results");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Search failed. Please try again.");
      setViewState("upload");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      {/* Header */}
      <div className="bg-white border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg overflow-hidden">
              {eventInfo?.photographerLogo ? (
                <img src={`${BASE_URL}${eventInfo.photographerLogo}`} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-7 h-7 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{eventInfo?.name || "Loading event..."}</h1>
              <p className="text-sm text-muted-foreground">{eventInfo?.photographerName || ""}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Upload Section */}
        {viewState === "upload" && (
          <div className="space-y-6">
            <Card className="border-border/50 shadow-xl shadow-black/10">
              <CardContent className="p-6 md:p-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-3">Find Your Photos</h2>
                  <p className="text-muted-foreground">Upload a selfie and our AI will find all your photos from the event</p>
                </div>

                <form onSubmit={handleFindPhotos} className="space-y-6">
                  {error && (
                    <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-destructive text-sm">
                      <AlertCircle className="w-4 h-4 shrink-0" />{error}
                    </div>
                  )}

                  <div className="space-y-3">
                    <Label className="text-base">Upload Your Selfie</Label>
                    {selfiePreview ? (
                      <div className="relative w-40 h-40 mx-auto">
                        <img src={selfiePreview} alt="Selfie preview" className="w-full h-full object-cover rounded-2xl border-2 border-primary/30" />
                        <button type="button" className="absolute -top-2 -right-2 w-7 h-7 bg-destructive text-white rounded-full flex items-center justify-center"
                          onClick={() => { setSelfieFile(null); setSelfiePreview(null); }}>
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-2xl hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group">
                          <Upload className="w-12 h-12 text-muted-foreground group-hover:text-primary mb-3 transition-colors" />
                          <span className="font-medium mb-1">Upload Photo</span>
                          <span className="text-sm text-muted-foreground">From your device</span>
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        </label>
                        <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-2xl hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group">
                          <Camera className="w-12 h-12 text-muted-foreground group-hover:text-primary mb-3 transition-colors" />
                          <span className="font-medium mb-1">Take Selfie</span>
                          <span className="text-sm text-muted-foreground">Use your camera</span>
                          <input type="file" accept="image/*" capture="user" onChange={handleFileChange} className="hidden" />
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="whatsapp" className="text-base">WhatsApp Number (Optional)</Label>
                    <Input id="whatsapp" type="tel" placeholder="+91 98765 43210" value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="h-14 rounded-xl bg-white border-border text-base" />
                    <p className="text-sm text-muted-foreground">We'll notify you when new photos are uploaded</p>
                  </div>

                  <Button type="submit" disabled={!selfieFile}
                    className="w-full h-14 rounded-xl text-base bg-gradient-to-r from-primary to-secondary hover:shadow-xl hover:shadow-primary/25 transition-all disabled:opacity-60">
                    <Search className="w-5 h-5 mr-2" />Find My Photos
                  </Button>
                </form>

                <div className="mt-6 p-4 rounded-xl bg-accent/10 border border-accent/20">
                  <p className="text-sm text-center text-foreground">
                    💡 <span className="font-semibold">Tip:</span> If your photos aren't ready yet, we'll notify you on WhatsApp when they're available.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Loading State */}
        {viewState === "loading" && (
          <Card className="border-border/50 shadow-xl shadow-black/10">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-6">
                  <Loader2 className="w-10 h-10 text-white animate-spin" />
                </div>
                <h2 className="text-2xl font-bold mb-3">AI is searching for your photos...</h2>
                <p className="text-muted-foreground mb-6">Our facial recognition AI is analyzing thousands of photos to find you</p>
                <div className="w-full max-w-md">
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary to-secondary animate-pulse w-3/4 rounded-full"></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* No Results */}
        {viewState === "no-results" && (
          <Card className="border-border/50 shadow-xl shadow-black/10">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mb-6">
                  <Search className="w-10 h-10 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-3">No photos found yet</h2>
                <p className="text-muted-foreground mb-6 max-w-md">
                  Our photographer may still be uploading photos.
                  {whatsapp ? " You'll receive a WhatsApp notification when your photos are available! 📱" : " Enter your WhatsApp number to get notified."}
                </p>
                <Button onClick={() => setViewState("upload")} variant="outline" className="rounded-xl">Try Again</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {viewState === "results" && (
          <div className="space-y-6">
            <Card className="border-border/50 shadow-lg shadow-black/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h2 className="text-2xl font-bold">We found {photos.length} photos of you! 🎉</h2>
                    <p className="text-muted-foreground">Click on any photo to download or share</p>
                  </div>
                  <Button onClick={() => setViewState("upload")} variant="outline" size="sm" className="rounded-xl">New Search</Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <Card key={photo.id} className="border-border/50 shadow-lg overflow-hidden group cursor-pointer hover:shadow-xl transition-all"
                  onClick={() => setSelectedPhoto(photo)}>
                  <div className="aspect-square relative bg-muted">
                    <img src={photo.url} alt="Event photo" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex gap-2">
                        <a href={photo.downloadUrl} download onClick={(e) => e.stopPropagation()}>
                          <Button size="icon" className="rounded-full bg-white text-foreground hover:bg-white/90">
                            <Download className="w-4 h-4" />
                          </Button>
                        </a>
                        <Button size="icon" className="rounded-full bg-white text-foreground hover:bg-white/90"
                          onClick={(e) => { e.stopPropagation(); navigator.share?.({ url: photo.url }); }}>
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Photo Modal */}
        {selectedPhoto && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedPhoto(null)}>
            <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
              <Button size="icon" variant="ghost" className="absolute -top-12 right-0 text-white hover:bg-white/20 rounded-full"
                onClick={() => setSelectedPhoto(null)}>
                <X className="w-6 h-6" />
              </Button>
              <Card className="border-border/50 shadow-2xl overflow-hidden">
                <img src={selectedPhoto.url} alt="Selected photo" className="w-full max-h-[70vh] object-contain bg-black" />
                <CardContent className="p-6">
                  <div className="flex gap-3">
                    <a href={selectedPhoto.downloadUrl} download className="flex-1">
                      <Button className="w-full rounded-xl bg-gradient-to-r from-primary to-secondary">
                        <Download className="w-5 h-5 mr-2" />Download
                      </Button>
                    </a>
                    <Button className="flex-1 rounded-xl" variant="outline"
                      onClick={() => navigator.share?.({ url: selectedPhoto.url })}>
                      <Share2 className="w-5 h-5 mr-2" />Share
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
