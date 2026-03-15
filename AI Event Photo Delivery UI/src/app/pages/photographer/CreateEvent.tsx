import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { ArrowLeft, Upload, QrCode, Download, Share2, Copy, Check, Loader2, AlertCircle } from "lucide-react";
import api from "../../../lib/api";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function CreateEvent() {
  const navigate = useNavigate();
  const [showQRCode, setShowQRCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [eventData, setEventData] = useState<{ eventId: string; eventPageUrl: string; qrCodeUrl: string; name: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", date: "", location: "", watermarkText: "" });
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("name", formData.name);
      if (formData.date) fd.append("date", formData.date);
      if (formData.location) fd.append("location", formData.location);
      if (formData.watermarkText) fd.append("watermarkText", formData.watermarkText);
      if (logoFile) fd.append("logo", logoFile);

      const { data } = await api.post("/events", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (data.success) {
        setEventData(data.data);
        setShowQRCode(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (eventData) {
      navigator.clipboard.writeText(eventData.eventPageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/photographer/events")} className="rounded-xl">
          <ArrowLeft className="w-4 h-4 mr-2" />Back
        </Button>
        <div>
          <h1 className="text-4xl font-bold mb-2">Create Event</h1>
          <p className="text-muted-foreground">Set up a new event and generate QR code</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
            <CardDescription>Fill in the information below</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Event Name *</Label>
                <Input id="name" placeholder="Summer Wedding 2024" value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-12 rounded-xl bg-input-background border-border" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Event Date</Label>
                <Input id="date" type="date" value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="h-12 rounded-xl bg-input-background border-border" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Event Location</Label>
                <Input id="location" placeholder="Grand Ballroom, New York" value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="h-12 rounded-xl bg-input-background border-border" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="logo">Upload Event Logo (Optional)</Label>
                <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => document.getElementById("logo-input")?.click()}>
                  <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-1">
                    {logoFile ? logoFile.name : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB</p>
                  <input type="file" id="logo-input" className="hidden" accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="watermark">Watermark Text</Label>
                <Input id="watermark" placeholder="© Your Studio Name" value={formData.watermarkText}
                  onChange={(e) => setFormData({ ...formData, watermarkText: e.target.value })}
                  className="h-12 rounded-xl bg-input-background border-border" />
              </div>
              <Button type="submit" disabled={loading}
                className="w-full rounded-xl shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-secondary h-12">
                {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" />Creating Event...</> : <><QrCode className="w-5 h-5 mr-2" />Generate QR Code</>}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div>
          {showQRCode && eventData ? (
            <Card className="border-border/50 shadow-lg shadow-black/5 sticky top-8">
              <CardHeader>
                <CardTitle>QR Code Generated ✅</CardTitle>
                <CardDescription>Share this with your event guests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex justify-center p-8 bg-muted/30 rounded-2xl">
                  <img
                    src={`${BASE_URL}${eventData.qrCodeUrl}`}
                    alt="Event QR Code"
                    className="w-64 h-64 rounded-xl shadow-xl border-4 border-primary/20"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Event URL</Label>
                  <div className="flex gap-2">
                    <Input value={eventData.eventPageUrl} readOnly className="rounded-xl bg-input-background border-border" />
                    <Button onClick={handleCopyLink} size="icon" className="rounded-xl shrink-0" variant="outline">
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <a href={`${BASE_URL}${eventData.qrCodeUrl}`} download={`qr-${eventData.name}.png`}>
                    <Button className="w-full rounded-xl" variant="outline">
                      <Download className="w-4 h-4 mr-2" />Download QR
                    </Button>
                  </a>
                  <Button className="rounded-xl bg-gradient-to-r from-primary to-secondary"
                    onClick={() => navigator.clipboard.writeText(eventData.eventPageUrl)}>
                    <Share2 className="w-4 h-4 mr-2" />Share
                  </Button>
                </div>
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">Next step:</span> Upload photos for this event and guests can scan the QR code to find their photos using facial recognition.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/50 shadow-lg shadow-black/5 sticky top-8">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-4">
                    <QrCode className="w-12 h-12 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">QR Code Preview</h3>
                  <p className="text-sm text-muted-foreground">Fill in the event details and click "Generate QR Code" to create your event QR code</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
