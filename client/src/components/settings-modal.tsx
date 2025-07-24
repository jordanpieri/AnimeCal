import { useState } from "react";
import { X, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [autoAdd, setAutoAdd] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const [reminderTime, setReminderTime] = useState("15");
  const [preferredLanguage, setPreferredLanguage] = useState("sub");
  const [dailyAutoSync, setDailyAutoSync] = useState(true);
  const [syncTime, setSyncTime] = useState("08:00");

  const handleSave = () => {
    // TODO: Implement save settings API call
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Settings</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 mt-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-add" className="text-sm font-medium">Auto-add episodes</Label>
                <Switch
                  id="auto-add"
                  checked={autoAdd}
                  onCheckedChange={setAutoAdd}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="notifications" className="text-sm font-medium">Push notifications</Label>
                <Switch
                  id="notifications"
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Default reminder time</Label>
                <Select value={reminderTime} onValueChange={setReminderTime}>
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
                <RadioGroup value={preferredLanguage} onValueChange={setPreferredLanguage}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sub" id="sub" />
                    <Label htmlFor="sub" className="text-sm">Subtitled</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="dub" id="dub" />
                    <Label htmlFor="dub" className="text-sm">Dubbed</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="both" id="both" />
                    <Label htmlFor="both" className="text-sm">Both</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Series Management</h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-600">Select which anime series to track for calendar events.</p>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Series
              </Button>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Sync Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="daily-sync" className="text-sm font-medium">Daily auto-sync</Label>
                <Switch
                  id="daily-sync"
                  checked={dailyAutoSync}
                  onCheckedChange={setDailyAutoSync}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sync-time" className="text-sm font-medium">Sync time</Label>
                <Input
                  id="sync-time"
                  type="time"
                  value={syncTime}
                  onChange={(e) => setSyncTime(e.target.value)}
                  className="w-32"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 mt-8">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
