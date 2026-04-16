import SeatConfigurator from "@/components/seat-configurator"

export default function Home() {
  return (
    <main className="bg-background relative min-h-screen">
      <div className="pointer-events-none opacity-40 blur-[1px] select-none">
        <SeatConfigurator />
      </div>

      <div className="bg-background/70 absolute inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
        <div className="bg-card text-card-foreground border-border max-w-xl rounded-xl border p-6 text-center shadow-xl">
          <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Project status
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Development Paused</h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            This project is currently paused due to geopolitical considerations. Development will
            resume once these constraints are resolved.
          </p>
        </div>
      </div>
    </main>
  )
}
