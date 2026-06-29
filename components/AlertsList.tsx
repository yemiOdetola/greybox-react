"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

import {
  getAlerts,
  updateAlertStatus,
  getAlertsByPatientName,
  getAlertsBySeverity,
  getAlertsByStatus,
} from "@/lib/actions/alert.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const getSeverityColor = (severity: AlertSeverity) => {
  switch (severity) {
    case "High":
      return "bg-red-100 text-red-800";
    case "Medium":
      return "bg-yellow-100 text-yellow-800";
    case "Low":
      return "bg-green-100 text-green-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getStatusColor = (status: AlertStatus) => {
  switch (status) {
    case "Open":
      return "bg-blue-100 text-blue-800";
    case "In Progress":
      return "bg-purple-100 text-purple-800";
    case "Resolved":
      return "bg-green-100 text-green-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export const AlertsList = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<AlertSeverity | "All">("All");
  const [statusFilter, setStatusFilter] = useState<AlertStatus | "All">("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAlerts();
      setAlerts(data);
    } catch (err) {
      setError("Failed to load alerts. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();

    // Poll for updates every 5 seconds to enable real-time feel
    const pollInterval = setInterval(() => {
      (async () => {
        try {
          const data = await getAlerts();
          setAlerts(data);
        } catch (err) {
          console.error("Error polling alerts:", err);
        }
      })();
    }, 5000);

    return () => {
      clearInterval(pollInterval);
    };
  }, [fetchAlerts]);

  useEffect(() => {
    let filtered = [...alerts];

    if (searchQuery) {
      filtered = filtered.filter((alert) =>
        alert.patientName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (severityFilter !== "All") {
      filtered = filtered.filter((alert) => alert.severity === severityFilter);
    }

    if (statusFilter !== "All") {
      filtered = filtered.filter((alert) => alert.status === statusFilter);
    }

    setFilteredAlerts(filtered);
  }, [alerts, searchQuery, severityFilter, statusFilter]);

  const handleStatusUpdate = async (
    alertId: string,
    newStatus: AlertStatus
  ) => {
    try {
      setUpdatingId(alertId);
      await updateAlertStatus({
        alertId,
        status: newStatus,
      });

      setAlerts((prevAlerts) =>
        prevAlerts.map((alert) =>
          alert.$id === alertId ? { ...alert, status: newStatus } : alert
        )
      );
    } catch (err) {
      setError("Failed to update alert status.");
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>
          <p className="text-gray-600">Loading alerts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4">
        <p className="text-sm font-medium text-red-800">{error}</p>
        <Button
          onClick={fetchAlerts}
          variant="outline"
          size="sm"
          className="mt-2"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Search & Filter</h3>
        <Button
          onClick={fetchAlerts}
          variant="outline"
          size="sm"
          className="ml-2"
        >
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Input
          placeholder="Search by patient name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
        />

        <Select value={severityFilter} onValueChange={(value: any) => setSeverityFilter(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Severities</SelectItem>
            <SelectItem value="Low">Low</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="High">High</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            <SelectItem value="Open">Open</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredAlerts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
          <p className="text-gray-600">
            {alerts.length === 0
              ? "No alerts found. Create your first alert."
              : "No alerts match your filters."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-semibold">Alert ID</TableHead>
                <TableHead className="font-semibold">Patient Name</TableHead>
                <TableHead className="font-semibold">Alert Type</TableHead>
                <TableHead className="font-semibold">Severity</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Created Date</TableHead>
                <TableHead className="font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlerts.map((alert) => (
                <TableRow key={alert.$id}>
                  <TableCell className="text-sm font-medium text-gray-900">
                    {alert.$id.substring(0, 8)}...
                  </TableCell>
                  <TableCell className="text-sm text-gray-700">
                    {alert.patientName}
                  </TableCell>
                  <TableCell className="text-sm text-gray-700">
                    {alert.alertType}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getSeverityColor(
                        alert.severity
                      )}`}
                    >
                      {alert.severity}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                        alert.status
                      )}`}
                    >
                      {alert.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(alert.createdDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Select
                      onValueChange={(value) =>
                        handleStatusUpdate(alert.$id, value as AlertStatus)
                      }
                      value={alert.status}
                      disabled={updatingId === alert.$id}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="text-sm text-gray-600">
        Showing {filteredAlerts.length} of {alerts.length} alerts
      </div>
    </div>
  );
};
