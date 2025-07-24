import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { StatusBar } from "@/components/status-bar";
import { EpisodeList } from "@/components/episode-list";
import { Sidebar } from "@/components/sidebar";
import { SettingsModal } from "@/components/settings-modal";

export default function Dashboard() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [languageFilter, setLanguageFilter] = useState("sub");

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader onOpenSettings={() => setIsSettingsOpen(true)} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <StatusBar />
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <EpisodeList 
              languageFilter={languageFilter}
              onLanguageChange={setLanguageFilter}
            />
          </div>
          
          <div className="lg:col-span-1">
            <Sidebar />
          </div>
        </div>
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
