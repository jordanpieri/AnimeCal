import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CalendarPlus, Bell, RotateCcw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Episode {
  id: number;
  crunchyrollId: string;
  series: string;
  title: string;
  thumbnail?: string;
  language: string;
  releaseDate: string;
  duration?: number;
  addedToCalendar: boolean;
  calendarEventId?: string;
}

interface EpisodeListProps {
  languageFilter: string;
  onLanguageChange: (language: string) => void;
}

export function EpisodeList({ languageFilter, onLanguageChange }: EpisodeListProps) {
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: episodes = [], isLoading } = useQuery<Episode[]>({
    queryKey: ["/api/episodes", languageFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (languageFilter !== "all") {
        params.append("language", languageFilter);
      }
      const response = await fetch(`/api/episodes?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch episodes');
      }
      return response.json();
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/episodes/sync"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/episodes"] });
      toast({
        title: "Episodes refreshed",
        description: "Successfully synced with Crunchyroll",
      });
    },
    onError: () => {
      toast({
        title: "Sync failed",
        description: "Failed to sync episodes from Crunchyroll",
        variant: "destructive",
      });
    },
  });

  const addToCalendarMutation = useMutation({
    mutationFn: ({ episodeId, userId }: { episodeId: number; userId: number }) =>
      apiRequest("POST", `/api/episodes/${episodeId}/add-to-calendar`, { userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/episodes"] });
      toast({
        title: "Added to calendar",
        description: "Episode added to your Google Calendar",
      });
    },
    onError: () => {
      toast({
        title: "Failed to add",
        description: "Could not add episode to calendar",
        variant: "destructive",
      });
    },
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await syncMutation.mutateAsync();
    setIsRefreshing(false);
  };

  const handleAddToCalendar = (episodeId: number) => {
    // For demo purposes, using userId 1
    addToCalendarMutation.mutate({ episodeId, userId: 1 });
  };

  const formatReleaseTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-100 rounded-lg"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Today's Episodes</h2>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Language:</label>
              <Select value={languageFilter} onValueChange={onLanguageChange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="sub">Subtitled</SelectItem>
                  <SelectItem value="dub">Dubbed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={handleRefresh}
              disabled={isRefreshing || syncMutation.isPending}
              className="p-2"
            >
              <RotateCcw className={`h-4 w-4 ${isRefreshing || syncMutation.isPending ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {episodes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No episodes found for today</p>
              <p className="text-sm text-gray-400 mt-1">Try refreshing or check back later</p>
            </div>
          ) : (
            episodes.map((episode) => (
              <div key={episode.id} className="flex items-center p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mr-4 overflow-hidden">
                  {episode.thumbnail ? (
                    <img 
                      src={episode.thumbnail} 
                      alt={`${episode.series} poster`} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <CalendarPlus className="text-white" size={24} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 truncate">{episode.series}</h3>
                      <p className="text-sm text-gray-600 mt-1">{episode.title}</p>
                      <div className="flex items-center space-x-3 mt-2">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          {episode.language.toUpperCase()}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {formatReleaseTime(episode.releaseDate)}
                        </span>
                        {episode.duration && (
                          <span className="text-xs text-gray-500">{episode.duration} min</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      {episode.addedToCalendar ? (
                        <Button variant="ghost" size="sm" className="p-2 text-success bg-green-50">
                          <Check className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="p-2 text-gray-400 hover:text-success hover:bg-green-50"
                          onClick={() => handleAddToCalendar(episode.id)}
                          disabled={addToCalendarMutation.isPending}
                        >
                          <CalendarPlus className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="p-2 text-gray-400 hover:text-accent hover:bg-orange-50">
                        <Bell className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {episodes.length > 0 && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500 mb-3">Showing {episodes.length} episodes for today</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
