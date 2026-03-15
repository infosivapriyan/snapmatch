import { Users, Calendar, Image, QrCode, TrendingUp, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const stats = [
  {
    title: "Total Photographers",
    value: "248",
    change: "+12%",
    icon: Users,
    gradient: "from-primary to-secondary",
  },
  {
    title: "Total Events",
    value: "1,842",
    change: "+18%",
    icon: Calendar,
    gradient: "from-secondary to-accent",
  },
  {
    title: "Photos Uploaded",
    value: "145.2K",
    change: "+24%",
    icon: Image,
    gradient: "from-accent to-primary",
  },
  {
    title: "QR Scans",
    value: "28.5K",
    change: "+32%",
    icon: QrCode,
    gradient: "from-primary to-accent",
  },
];

const qrScanData = [
  { name: "Mon", scans: 400 },
  { name: "Tue", scans: 300 },
  { name: "Wed", scans: 600 },
  { name: "Thu", scans: 800 },
  { name: "Fri", scans: 700 },
  { name: "Sat", scans: 900 },
  { name: "Sun", scans: 1100 },
];

const uploadData = [
  { name: "Jan", photos: 4000 },
  { name: "Feb", photos: 3000 },
  { name: "Mar", photos: 5000 },
  { name: "Apr", photos: 7000 },
  { name: "May", photos: 6000 },
  { name: "Jun", photos: 8000 },
];

const faceMatchData = [
  { name: "Successful", value: 85 },
  { name: "Failed", value: 15 },
];

const COLORS = ["#5B5BD6", "#6DA9FF", "#F5C46B"];

const recentActivity = [
  { event: "New photographer registered", photographer: "John Smith Photography", time: "5 min ago" },
  { event: "Event created", photographer: "Sarah's Studio", time: "12 min ago" },
  { event: "Photo upload completed", photographer: "Mike Williams", time: "28 min ago" },
  { event: "Guest scanned QR code", photographer: "Emma Johnson", time: "1 hour ago" },
  { event: "New photographer registered", photographer: "David Brown", time: "2 hours ago" },
];

export default function SuperAdminDashboard() {
  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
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
                <span>{stat.change} from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Scan Analytics */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>QR Scan Analytics</CardTitle>
            <CardDescription>Weekly scan activity</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={qrScanData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Bar dataKey="scans" fill="#5B5BD6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Photo Upload Analytics */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Photo Upload Trends</CardTitle>
            <CardDescription>Monthly upload statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={uploadData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Line type="monotone" dataKey="photos" stroke="#6DA9FF" strokeWidth={3} dot={{ fill: "#6DA9FF", r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Face Match Success Rate */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Face Match Success</CardTitle>
            <CardDescription>AI recognition accuracy</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={faceMatchData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {faceMatchData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2 border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest platform events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{activity.event}</p>
                    <p className="text-sm text-muted-foreground">{activity.photographer}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
