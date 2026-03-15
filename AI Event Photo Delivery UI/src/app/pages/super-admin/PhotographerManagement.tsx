import { useState } from "react";
import { Link } from "react-router";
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
import { Search, Plus, Eye, Edit, Trash2, Ban } from "lucide-react";

const photographers = [
  {
    id: 1,
    name: "John Smith Photography",
    email: "john@example.com",
    phone: "+1 234 567 8900",
    totalEvents: 24,
    totalPhotos: "12.5K",
    status: "active",
  },
  {
    id: 2,
    name: "Sarah's Studio",
    email: "sarah@example.com",
    phone: "+1 234 567 8901",
    totalEvents: 18,
    totalPhotos: "8.2K",
    status: "active",
  },
  {
    id: 3,
    name: "Mike Williams",
    email: "mike@example.com",
    phone: "+1 234 567 8902",
    totalEvents: 32,
    totalPhotos: "15.8K",
    status: "active",
  },
  {
    id: 4,
    name: "Emma Johnson",
    email: "emma@example.com",
    phone: "+1 234 567 8903",
    totalEvents: 12,
    totalPhotos: "5.4K",
    status: "disabled",
  },
];

export default function PhotographerManagement() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Photographers</h1>
          <p className="text-muted-foreground">Manage all photographers on the platform</p>
        </div>
        <Link to="/super-admin/photographers/create">
          <Button className="rounded-xl shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-secondary">
            <Plus className="w-5 h-5 mr-2" />
            Add Photographer
          </Button>
        </Link>
      </div>

      {/* Search and Filter */}
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search photographers by name, email, or phone..."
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
          <CardTitle>All Photographers</CardTitle>
          <CardDescription>{photographers.length} total photographers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Photographer Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Total Events</TableHead>
                  <TableHead>Total Photos</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {photographers.map((photographer) => (
                  <TableRow key={photographer.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{photographer.name}</TableCell>
                    <TableCell className="text-muted-foreground">{photographer.email}</TableCell>
                    <TableCell className="text-muted-foreground">{photographer.phone}</TableCell>
                    <TableCell>{photographer.totalEvents}</TableCell>
                    <TableCell>{photographer.totalPhotos}</TableCell>
                    <TableCell>
                      <Badge
                        variant={photographer.status === "active" ? "default" : "secondary"}
                        className={
                          photographer.status === "active"
                            ? "bg-green-100 text-green-700 hover:bg-green-100"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-100"
                        }
                      >
                        {photographer.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/super-admin/photographers/${photographer.id}`}>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg">
                          <Edit className="w-4 h-4" />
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
