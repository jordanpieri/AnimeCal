import { useQuery } from "@tanstack/react-query";

export function StatusBar() {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  return (
    <div className="mb-6">
      <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">Google Calendar Connected</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700">Crunchyroll Sync Active</span>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Last updated: <span>2 minutes ago</span>
          </div>
        </div>
      </div>
    </div>
  );
}
