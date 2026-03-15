import { useNavigate } from "react-router";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { ArrowLeft, Calendar, Image, Download, TrendingUp, Mail, Phone } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const analyticsData = [
  { name: "Jan", photos: 1200 },
  { name: "Feb", photos: 900 },
  { name: "Mar", photos: 1500 },
  { name: "Apr", photos: 1800 },
  { name: "May", photos: 2100 },
  { name: "Jun", photos: 2400 },
];

const downloadData = [
  { name: "Mon", downloads: 120 },
  { name: "Tue", downloads: 90 },
  { name: "Wed", downloads: 150 },
  { name: "Thu", downloads: 180 },
  { name: "Fri", downloads: 200 },
  { name: "Sat", downloads: 240 },
  { name: "Sun", downloads: 280 },
];

const recentEvents = [
  { name: "Summer Wedding 2024", date: "2024-06-15", photos: 450, status: "completed" },
  { name: "Corporate Gala", date: "2024-06-10", photos: 320, status: "completed" },
  { name: "Birthday Celebration", date: "2024-06-05", photos: 180, status: "completed" },
];

export default function PhotographerProfile() {
  const navigate = useNavigate();

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/super-admin/photographers")}
          className="rounded-xl"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Profile Card */}
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-xl shadow-primary/25">
              <span className="text-3xl font-bold text-white">JS</span>
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold mb-1">John Smith Photography</h2>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      john@example.com
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      +1 234 567 8900
                    </div>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Active</Badge>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Total Events</span>
                  </div>
                  <p className="text-2xl font-bold">24</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Image className="w-4 h-4 text-secondary" />
                    <span className="text-sm text-muted-foreground">Total Photos</span>
                  </div>
                  <p className="text-2xl font-bold">12.5K</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Download className="w-4 h-4 text-accent" />
                    <span className="text-sm text-muted-foreground">Downloads</span>
                  </div>
                  <p className="text-2xl font-bold">3.2K</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-muted-foreground">Growth</span>
                  </div>
                  <p className="text-2xl font-bold">+24%</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Photo Uploads</CardTitle>
            <CardDescription>Monthly upload statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analyticsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Line type="monotone" dataKey="photos" stroke="#5B5BD6" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Download Activity</CardTitle>
            <CardDescription>Weekly download statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={downloadData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Bar dataKey="downloads" fill="#6DA9FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Events */}
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardHeader>
          <CardTitle>Recent Events</CardTitle>
          <CardDescription>Latest events created by this photographer</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentEvents.map((event, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{event.name}</h4>
                    <p className="text-sm text-muted-foreground">{event.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Photos</p>
                    <p className="font-semibold">{event.photos}</p>
                  </div>
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                    {event.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
