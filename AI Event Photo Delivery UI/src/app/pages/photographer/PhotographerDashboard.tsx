import { Link } from "react-router";
import { Calendar, Image, QrCode, Download, TrendingUp, Plus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const stats = [
  {
    title: "Total Events",
    value: "24",
    change: "+3 this month",
    icon: Calendar,
    gradient: "from-primary to-secondary",
  },
  {
    title: "Total Photos",
    value: "12.5K",
    change: "+1.2K this month",
    icon: Image,
    gradient: "from-secondary to-accent",
  },
  {
    title: "QR Scans",
    value: "3,248",
    change: "+425 this week",
    icon: QrCode,
    gradient: "from-accent to-primary",
  },
  {
    title: "Downloads",
    value: "1,842",
    change: "+18% this month",
    icon: Download,
    gradient: "from-primary to-accent",
  },
];

const downloadData = [
  { name: "Mon", downloads: 45 },
  { name: "Tue", downloads: 52 },
  { name: "Wed", downloads: 61 },
  { name: "Thu", downloads: 75 },
  { name: "Fri", downloads: 88 },
  { name: "Sat", downloads: 102 },
  { name: "Sun", downloads: 95 },
];

const scanData = [
  { name: "Event 1", scans: 450 },
  { name: "Event 2", scans: 320 },
  { name: "Event 3", scans: 580 },
  { name: "Event 4", scans: 220 },
  { name: "Event 5", scans: 390 },
];

const recentEvents = [
  { name: "Summer Wedding 2024", date: "2024-06-15", photos: 450, scans: 85 },
  { name: "Corporate Gala", date: "2024-06-10", photos: 320, scans: 120 },
  { name: "Birthday Celebration", date: "2024-06-05", photos: 180, scans: 45 },
];

export default function PhotographerDashboard() {
  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your event overview.</p>
        </div>
        <Link to="/photographer/events/create">
          <Button className="rounded-xl shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-secondary">
            <Plus className="w-5 h-5 mr-2" />
            Create Event
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="relative overflow-hidden border-border/50 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10 transition-all">
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-5`}></div>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>{stat.title}</CardDescription>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>{stat.change}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Download Activity */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Download Activity</CardTitle>
            <CardDescription>Weekly download trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={downloadData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="downloads"
                  stroke="#5B5BD6"
                  strokeWidth={3}
                  dot={{ fill: "#5B5BD6", r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* QR Scans by Event */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>QR Scans by Event</CardTitle>
            <CardDescription>Top performing events</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={scanData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Bar dataKey="scans" fill="#6DA9FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Events */}
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Events</CardTitle>
              <CardDescription>Your latest events</CardDescription>
            </div>
            <Link to="/photographer/events">
              <Button variant="outline" className="rounded-xl">View All</Button>
            </Link>
          </div>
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
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Photos</p>
                    <p className="font-semibold">{event.photos}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Scans</p>
                    <p className="font-semibold">{event.scans}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
