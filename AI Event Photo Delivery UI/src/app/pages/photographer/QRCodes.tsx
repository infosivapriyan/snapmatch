import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Download, Share2, Copy, Check } from "lucide-react";
import { useState } from "react";

const qrCodes = [
  {
    id: 1,
    eventName: "Summer Wedding 2024",
    eventDate: "2024-06-15",
    qrCode: "QR-2024-001",
    url: "https://photoevent.ai/event/abc123",
    scans: 85,
  },
  {
    id: 2,
    eventName: "Corporate Gala",
    eventDate: "2024-06-20",
    qrCode: "QR-2024-002",
    url: "https://photoevent.ai/event/def456",
    scans: 120,
  },
  {
    id: 3,
    eventName: "Birthday Celebration",
    eventDate: "2024-06-25",
    qrCode: "QR-2024-003",
    url: "https://photoevent.ai/event/ghi789",
    scans: 45,
  },
  {
    id: 4,
    eventName: "Graduation Party",
    eventDate: "2024-06-28",
    qrCode: "QR-2024-004",
    url: "https://photoevent.ai/event/jkl012",
    scans: 95,
  },
];

export default function QRCodes() {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopyLink = (id: number, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">QR Codes</h1>
        <p className="text-muted-foreground">All your event QR codes in one place</p>
      </div>

      {/* QR Codes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {qrCodes.map((item) => (
          <Card key={item.id} className="border-border/50 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10 transition-all">
            <CardContent className="p-6 space-y-4">
              {/* QR Code Display */}
              <div className="flex justify-center p-6 bg-muted/30 rounded-2xl">
                <div className="w-48 h-48 bg-white rounded-xl shadow-xl p-4 flex items-center justify-center border-4 border-primary/20">
                  <div className="w-full h-full bg-gradient-to-br from-primary via-secondary to-accent opacity-20 rounded-lg"></div>
                </div>
              </div>

              {/* Event Info */}
              <div className="text-center space-y-1">
                <h3 className="font-bold text-lg">{item.eventName}</h3>
                <p className="text-sm text-muted-foreground">{item.eventDate}</p>
                <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  {item.qrCode}
                </div>
              </div>

              {/* Stats */}
              <div className="p-3 rounded-xl bg-muted/50 text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Scans</p>
                <p className="text-2xl font-bold">{item.scans}</p>
              </div>

              {/* URL */}
              <div className="p-3 rounded-xl bg-input-background border border-border">
                <p className="text-xs text-muted-foreground mb-1">Event URL</p>
                <p className="text-sm font-mono truncate">{item.url}</p>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => handleCopyLink(item.id, item.url)}
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
                <Button variant="outline" size="sm" className="rounded-xl">
                  <Download className="w-4 h-4" />
                </Button>
                <Button className="rounded-xl bg-gradient-to-r from-primary to-secondary" size="sm">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
