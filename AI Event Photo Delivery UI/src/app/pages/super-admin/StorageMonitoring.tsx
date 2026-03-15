import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";
import { HardDrive, TrendingUp, Database } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const uploadTrendsData = [
  { name: "Jan", uploads: 45 },
  { name: "Feb", uploads: 52 },
  { name: "Mar", uploads: 61 },
  { name: "Apr", uploads: 75 },
  { name: "May", uploads: 88 },
  { name: "Jun", uploads: 102 },
];

const photographerStorage = [
  { name: "John Smith", used: 85, limit: 100 },
  { name: "Sarah's Studio", used: 62, limit: 100 },
  { name: "Mike Williams", used: 95, limit: 100 },
  { name: "Emma Johnson", used: 42, limit: 100 },
  { name: "David Brown", used: 78, limit: 100 },
];

export default function StorageMonitoring() {
  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Storage Monitoring</h1>
        <p className="text-muted-foreground">Monitor platform storage usage and trends</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border/50 shadow-lg shadow-black/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary opacity-5"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Total Storage Used</CardDescription>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                <Database className="w-5 h-5 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">1.2 TB</div>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span>+15% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-lg shadow-black/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary to-accent opacity-5"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Available Storage</CardDescription>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center shadow-lg">
                <HardDrive className="w-5 h-5 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">3.8 TB</div>
            <div className="text-sm text-muted-foreground">
              Out of 5 TB total
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-lg shadow-black/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent to-primary opacity-5"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Storage Usage</CardDescription>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center shadow-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-3">24%</div>
            <Progress value={24} className="h-2" />
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Upload Trends</CardTitle>
            <CardDescription>Monthly storage growth (GB)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={uploadTrendsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="uploads"
                  stroke="#5B5BD6"
                  strokeWidth={3}
                  dot={{ fill: "#5B5BD6", r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Storage by Photographer</CardTitle>
            <CardDescription>Individual storage usage (GB)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={photographerStorage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip />
                <Bar dataKey="used" fill="#6DA9FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Photographer Storage Details */}
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardHeader>
          <CardTitle>Photographer Storage Details</CardTitle>
          <CardDescription>Individual storage allocation and usage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {photographerStorage.map((photographer, index) => (
              <div key={index} className="p-4 rounded-xl border border-border">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{photographer.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {photographer.used} GB / {photographer.limit} GB
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{photographer.used}%</p>
                  </div>
                </div>
                <Progress value={photographer.used} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
