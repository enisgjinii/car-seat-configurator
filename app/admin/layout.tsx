'use client';

import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { SessionProvider } from "next-auth/react";
import { cn } from "@/lib/utils";

function AdminSidebar() {
  const pathname = usePathname();
  
  const links = [
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/brands", label: "Brands" },
    { href: "/admin/models", label: "Models" },
    { href: "/admin/years", label: "Years" },
  ];

  return (
    <div className="w-64 border-r bg-muted/40 min-h-screen p-4 flex flex-col">
      <div className="font-bold text-xl mb-8 px-4">Admin Panel</div>
      <nav className="flex flex-col gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "px-4 py-2 rounded-md transition-colors hover:bg-muted font-medium text-sm",
              pathname.startsWith(link.href) ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-muted-foreground"
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto border-t pt-4">
        <Link href="/api/auth/signout" className="px-4 py-2 text-sm text-red-500 hover:text-red-600 block">
          Sign out
        </Link>
      </div>
    </div>
  );
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated" && pathname !== "/admin/login") {
      router.push("/admin/login");
    }
  }, [status, pathname, router]);

  if (status === "loading") {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  // Allow rendering if on login page, otherwise ensure authenticated
  if (status === "unauthenticated" && pathname !== "/admin/login") {
     return null; 
  }

  // If on login page, just show it centered
  if (pathname === "/admin/login") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        {children}
      </main>
    );
  }

  // Otherwise, show sidebar layout
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </SessionProvider>
  );
}
