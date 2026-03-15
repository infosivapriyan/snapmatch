import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Calendar, QrCode, Upload, Image, Users, Download, Loader2 } from "lucide-react";
import api from "../../../lib/api";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

interface EventType {
  _id: string;
  name: string;
  date?: string;
  location?: string;
  totalPhotos: number;
  totalScans: number;
  qrCodeUrl?: string;
}

export default function MyEvents() {
  const [events, setEvents] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/photographer/events")
      .then(({ data }) => setEvents(data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">My Events</h1>
          <p className="text-muted-foreground">Manage your events and photo collections</p>
        </div>
        <Link to="/photographer/events/create">
          <Button className="rounded-xl shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-secondary">
            <Calendar className="w-5 h-5 mr-2" />Create Event
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : events.length === 0 ? (
        <Card className="border-border/50 shadow-lg">
          <CardContent className="pt-12 pb-12 text-center">
            <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No events yet</h3>
            <p className="text-muted-foreground mb-4">Create your first event to get started</p>
            <Link to="/photographer/events/create">
              <Button className="rounded-xl bg-gradient-to-r from-primary to-secondary">Create Event</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => (
            <Card key={event._id} className="border-border/50 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10 transition-all overflow-hidden group">
              <div className="h-48 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  {event.qrCodeUrl ? (
                    <img src={`${BASE_URL}${event.qrCodeUrl}`} alt="QR" className="w-32 h-32 rounded-2xl shadow-2xl bg-white p-2 border-4 border-white/50 group-hover:scale-110 transition-transform" />
                  ) : (
                    <div className="w-32 h-32 bg-white rounded-2xl shadow-2xl p-6 flex items-center justify-center border-4 border-white/50">
                      <QrCode className="w-16 h-16 text-primary/30" />
                    </div>
                  )}
                </div>
              </div>
              <CardContent className="p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-bold mb-2">{event.name}</h3>
                  {event.date && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Calendar className="w-4 h-4" />{new Date(event.date).toLocaleDateString()}
                    </div>
                  )}
                  {event.location && <p className="text-sm text-muted-foreground">{event.location}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4 py-4 border-t border-border">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Image className="w-4 h-4 text-primary" /><span className="text-xs text-muted-foreground">Photos</span>
                    </div>
                    <p className="text-xl font-bold">{event.totalPhotos}</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Users className="w-4 h-4 text-secondary" /><span className="text-xs text-muted-foreground">Scans</span>
                    </div>
                    <p className="text-xl font-bold">{event.totalScans}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Link to={`/photographer/events/${event._id}/upload`} className="col-span-3">
                    <Button className="w-full rounded-xl bg-gradient-to-r from-primary to-secondary">
                      <Upload className="w-4 h-4 mr-2" />Upload Photos
                    </Button>
                  </Link>
                  {event.qrCodeUrl && (
                    <a href={`${BASE_URL}${event.qrCodeUrl}`} download={`qr-${event.name}.png`}>
                      <Button variant="outline" className="rounded-xl w-full" size="sm">
                        <QrCode className="w-4 h-4 mr-1" />QR
                      </Button>
                    </a>
                  )}
                  <Button variant="outline" className="rounded-xl" size="sm">View</Button>
                  <Button variant="outline" className="rounded-xl" size="sm"><Download className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
