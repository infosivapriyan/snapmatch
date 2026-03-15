import { useState } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Search, Eye, Trash2, Ban, QrCode } from "lucide-react";

const events = [
  {
    id: 1,
    name: "Summer Wedding 2024",
    photographer: "John Smith Photography",
    date: "2024-06-15",
    qrCode: "QR-2024-001",
    totalPhotos: 450,
    totalUsers: 85,
    status: "active",
  },
  {
    id: 2,
    name: "Corporate Gala",
    photographer: "Sarah's Studio",
    date: "2024-06-20",
    qrCode: "QR-2024-002",
    totalPhotos: 320,
    totalUsers: 120,
    status: "active",
  },
  {
    id: 3,
    name: "Birthday Celebration",
    photographer: "Mike Williams",
    date: "2024-06-25",
    qrCode: "QR-2024-003",
    totalPhotos: 180,
    totalUsers: 45,
    status: "active",
  },
  {
    id: 4,
    name: "Anniversary Party",
    photographer: "Emma Johnson",
    date: "2024-06-30",
    qrCode: "QR-2024-004",
    totalPhotos: 220,
    totalUsers: 62,
    status: "disabled",
  },
];

export default function EventManagement() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Events</h1>
        <p className="text-muted-foreground">Manage all events on the platform</p>
      </div>

      {/* Search */}
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search events by name, photographer, or QR code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 rounded-xl bg-input-background border-border"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardHeader>
          <CardTitle>All Events</CardTitle>
          <CardDescription>{events.length} total events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Event Name</TableHead>
                  <TableHead>Photographer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>QR Code</TableHead>
                  <TableHead>Photos</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow key={event.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{event.name}</TableCell>
                    <TableCell className="text-muted-foreground">{event.photographer}</TableCell>
                    <TableCell>{event.date}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-primary" />
                        <span className="font-mono text-sm">{event.qrCode}</span>
                      </div>
                    </TableCell>
                    <TableCell>{event.totalPhotos}</TableCell>
                    <TableCell>{event.totalUsers}</TableCell>
                    <TableCell>
                      <Badge
                        variant={event.status === "active" ? "default" : "secondary"}
                        className={
                          event.status === "active"
                            ? "bg-green-100 text-green-700 hover:bg-green-100"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-100"
                        }
                      >
                        {event.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg text-muted-foreground hover:text-foreground">
                          <Ban className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg text-destructive hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
