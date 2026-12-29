import { BackendStatus } from "@/components/BackendStatus";

export default function Dashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-slate-600">
        Upload a bank statement to see who your business pays, then check invoices before you pay them.
      </p>
      <div className="mt-6">
        <BackendStatus />
      </div>
    </div>
  );
}
