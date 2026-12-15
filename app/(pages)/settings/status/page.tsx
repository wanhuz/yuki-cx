import StatusCheckComponent from "@/components/StatusCheckComponent";

export default function StatusPage() {
  return (
    <div className="w-full">
      <p className="px-8 pt-6 text-lg">API Status</p>

      <div className=" px-8 py-6">
        <StatusCheckComponent />
      </div>
    </div>
  );
}