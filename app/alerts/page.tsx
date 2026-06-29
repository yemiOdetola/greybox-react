import { AlertsList } from "@/components/AlertsList";
import { AlertForm } from "@/components/forms/AlertForm";

export default function AlertsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6">
      <div>
        <h1 className="text-4xl font-bold text-gray-900">Patient Alerts</h1>
        <p className="mt-2 text-gray-600">
          Manage and monitor patient alerts in real-time
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Create New Alert
          </h2>
          <AlertForm />
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              All Alerts
            </h2>
            <AlertsList />
          </div>
        </div>
      </div>
    </div>
  );
}
