import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { TrendingUp, Eye, Download, Search } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const qrScanData = [
  { name: "Event 1", scans: 450 },
  { name: "Event 2", scans: 320 },
  { name: "Event 3", scans: 580 },
  { name: "Event 4", scans: 220 },
  { name: "Event 5", scans: 390 },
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

const searchData = [
  { name: "Face Match", value: 650 },
  { name: "Manual Search", value: 280 },
  { name: "Browse All", value: 170 },
];

const COLORS = ["#5B5BD6", "#6DA9FF", "#F5C46B"];

const weeklyTrend = [
  { name: "Week 1", scans: 120, downloads: 45, searches: 85 },
  { name: "Week 2", scans: 180, downloads: 68, searches: 102 },
  { name: "Week 3", scans: 240, downloads: 92, searches: 135 },
  { name: "Week 4", scans: 310, downloads: 118, searches: 165 },
];

export default function Analytics() {
  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Analytics</h1>
        <p className="text-muted-foreground">Track your event performance and user engagement</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border/50 shadow-lg shadow-black/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary opacity-5"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Total Views</CardDescription>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                <Eye className="w-5 h-5 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">12,450</div>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span>+24% this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-lg shadow-black/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary to-accent opacity-5"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Total Downloads</CardDescription>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center shadow-lg">
                <Download className="w-5 h-5 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">1,842</div>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span>+18% this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-lg shadow-black/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent to-primary opacity-5"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Total Searches</CardDescription>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center shadow-lg">
                <Search className="w-5 h-5 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">3,248</div>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span>+32% this month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Scans Per Event */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>QR Scans Per Event</CardTitle>
            <CardDescription>Top performing events</CardDescription>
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

        {/* Photo Downloads */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Photo Downloads</CardTitle>
            <CardDescription>Weekly download activity</CardDescription>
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
                  stroke="#6DA9FF"
                  strokeWidth={3}
                  dot={{ fill: "#6DA9FF", r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Search Methods */}
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Search Methods</CardTitle>
            <CardDescription>How users find photos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={searchData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {searchData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Weekly Trends */}
        <Card className="lg:col-span-2 border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Weekly Trends</CardTitle>
            <CardDescription>All metrics over the past 4 weeks</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="scans" stroke="#5B5BD6" strokeWidth={2} />
                <Line type="monotone" dataKey="downloads" stroke="#6DA9FF" strokeWidth={2} />
                <Line type="monotone" dataKey="searches" stroke="#F5C46B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
