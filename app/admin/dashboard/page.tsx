import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CarFront, Calendar, Tags } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const stats = [
    { label: "Manage Brands", icon: Tags, href: "/admin/brands", color: "text-blue-500" },
    { label: "Manage Models", icon: CarFront, href: "/admin/models", color: "text-green-500" },
    { label: "Manage Years", icon: Calendar, href: "/admin/years", color: "text-orange-500" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="text-muted-foreground">Welcome to the Admin Dashboard. Select a section to manage.</p>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Link href={stat.href} key={stat.label}>
            <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.label}
                </CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">View List</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
