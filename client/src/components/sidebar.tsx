import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export function Sidebar() {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: userStats } = useQuery({
    queryKey: ["/api/user/1/stats"], // Using hardcoded user ID for demo
  });

  return (
    <div className="space-y-6">
      {/* Quick Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Auto-add episodes</Label>
            <Switch defaultChecked />
          </div>
          
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Push notifications</Label>
            <Switch />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Default reminder time</Label>
            <Select defaultValue="15">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">At release time</SelectItem>
                <SelectItem value="15">15 minutes before</SelectItem>
                <SelectItem value="30">30 minutes before</SelectItem>
                <SelectItem value="60">1 hour before</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Preferred language</Label>
            <RadioGroup defaultValue="sub">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="sub" id="sidebar-sub" />
                <Label htmlFor="sidebar-sub" className="text-sm">Subtitled</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="dub" id="sidebar-dub" />
                <Label htmlFor="sidebar-dub" className="text-sm">Dubbed</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="both" id="sidebar-both" />
                <Label htmlFor="sidebar-both" className="text-sm">Both</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Integration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Calendar Integration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">G</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-green-800">Google Calendar</p>
              <p className="text-xs text-green-600">Connected as user@gmail.com</p>
            </div>
            <Button variant="ghost" size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gray-400 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">A</span>
                </div>
                <span className="text-sm font-medium text-gray-600">Apple Calendar</span>
              </div>
              <span className="text-xs text-gray-500">Coming Soon</span>
            </div>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gray-400 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">O</span>
                </div>
                <span className="text-sm font-medium text-gray-600">Outlook</span>
              </div>
              <span className="text-xs text-gray-500">Coming Soon</span>
            </div>
          </div>

          <Button className="w-full" size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Calendar
          </Button>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Statistics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Episodes this week</span>
            <span className="text-sm font-semibold text-gray-900">
              {stats?.weeklyEpisodes || 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Added to calendar</span>
            <span className="text-sm font-semibold text-gray-900">
              {stats?.addedEpisodes || 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Series tracked</span>
            <span className="text-sm font-semibold text-gray-900">
              {userStats?.seriesCount || 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Success rate</span>
            <span className="text-sm font-semibold text-success">
              {stats?.successRate || "0.0"}%
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
