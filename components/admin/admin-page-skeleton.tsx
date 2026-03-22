"use client"

import { Box, Card, CardContent, Skeleton, Stack } from "@mui/material"

type AdminSkeletonVariant = "table" | "dashboard" | "workspace"

function StatSkeletonGrid({ count }: { count: number }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0, 1fr))",
          lg: `repeat(${Math.min(count, 4)}, minmax(0, 1fr))`,
        },
        gap: 1.5,
      }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={`admin-skeleton-stat-${index}`}
          sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}
        >
          <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
            <Skeleton variant="text" width={88} height={18} />
            <Skeleton variant="text" width={54} height={44} sx={{ mt: 0.5 }} />
            <Skeleton variant="text" width="75%" height={18} />
          </CardContent>
        </Card>
      ))}
    </Box>
  )
}

function TableCardSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
      <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
        <Box sx={{ px: 2.25, py: 1.75 }}>
          <Skeleton variant="text" width={180} height={34} />
          <Skeleton variant="text" width="42%" height={20} />
        </Box>
        <Box sx={{ borderTop: "1px solid", borderColor: "divider" }}>
          {Array.from({ length: rows }).map((_, index) => (
            <Box
              key={`admin-skeleton-row-${index}`}
              sx={{
                px: 2.25,
                py: 1.5,
                borderBottom: index === rows - 1 ? "none" : "1px solid",
                borderColor: "divider",
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1.2fr 0.9fr 0.8fr 1.6fr 110px" },
                gap: 1.25,
                alignItems: "center",
              }}
            >
              <Skeleton variant="text" width="70%" height={24} />
              <Skeleton variant="text" width="80%" height={20} />
              <Skeleton variant="rounded" width={76} height={28} />
              <Skeleton variant="text" width="100%" height={20} />
              <Skeleton
                variant="rounded"
                width={92}
                height={36}
                sx={{ justifySelf: { md: "end" } }}
              />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 540 }}>
          <Skeleton variant="text" width={220} height={56} />
          <Skeleton variant="text" width="90%" height={22} />
        </Box>
        <Stack direction="row" spacing={1.25} useFlexGap flexWrap="wrap">
          <Skeleton variant="rounded" width={172} height={32} />
          <Skeleton variant="rounded" width={118} height={40} />
        </Stack>
      </Box>

      <StatSkeletonGrid count={5} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.35fr) minmax(300px, 0.65fr)" },
          gap: 2,
        }}
      >
        <Card
          sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none", minHeight: 330 }}
        >
          <CardContent sx={{ p: 2.25 }}>
            <Skeleton variant="text" width={220} height={34} />
            <Skeleton variant="text" width="45%" height={20} />
            <Skeleton variant="rounded" width="100%" height={240} sx={{ mt: 2 }} />
          </CardContent>
        </Card>

        <Stack spacing={2}>
          {Array.from({ length: 2 }).map((_, index) => (
            <Card
              key={`dashboard-side-${index}`}
              sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}
            >
              <CardContent sx={{ p: 2.25 }}>
                <Skeleton variant="text" width={200} height={32} />
                <Skeleton variant="text" width="60%" height={20} />
                <Skeleton variant="rounded" width="100%" height={160} sx={{ mt: 1.5 }} />
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.45fr) minmax(320px, 0.55fr)" },
          gap: 2,
        }}
      >
        <Card
          sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none", minHeight: 320 }}
        >
          <CardContent sx={{ p: 2.25 }}>
            <Skeleton variant="text" width={210} height={34} />
            <Skeleton variant="text" width="50%" height={20} />
            <Skeleton variant="rounded" width="100%" height={220} sx={{ mt: 2 }} />
          </CardContent>
        </Card>
        <Card
          sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none", minHeight: 320 }}
        >
          <CardContent sx={{ p: 2.25 }}>
            <Skeleton variant="text" width={170} height={32} />
            <Skeleton variant="text" width="55%" height={20} />
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton
                  key={`dashboard-quick-${index}`}
                  variant="rounded"
                  width="100%"
                  height={64}
                />
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <TableCardSkeleton rows={5} />
    </Stack>
  )
}

function WorkspaceSkeleton() {
  return (
    <Stack spacing={2.5}>
      <Box sx={{ maxWidth: 620 }}>
        <Skeleton variant="text" width={220} height={52} />
        <Skeleton variant="text" width="88%" height={22} />
        <Skeleton variant="rounded" width={132} height={28} sx={{ mt: 1.25 }} />
      </Box>

      <StatSkeletonGrid count={4} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.1fr) minmax(300px, 0.9fr)" },
          gap: 2,
        }}
      >
        <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
          <CardContent sx={{ p: 2.25 }}>
            <Skeleton variant="text" width={180} height={32} />
            <Skeleton variant="text" width="60%" height={20} />
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton
                  key={`workspace-field-${index}`}
                  variant="rounded"
                  width="100%"
                  height={54}
                />
              ))}
            </Stack>
          </CardContent>
        </Card>
        <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
          <CardContent sx={{ p: 2.25 }}>
            <Skeleton variant="text" width={150} height={32} />
            <Skeleton variant="text" width="55%" height={20} />
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={`workspace-note-${index}`}
                  variant="rounded"
                  width="100%"
                  height={76}
                />
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Stack>
  )
}

export function AdminPageSkeleton({ variant = "table" }: { variant?: AdminSkeletonVariant }) {
  if (variant === "dashboard") {
    return <DashboardSkeleton />
  }

  if (variant === "workspace") {
    return <WorkspaceSkeleton />
  }

  return (
    <Stack spacing={2.5}>
      <Box sx={{ maxWidth: 560 }}>
        <Skeleton variant="text" width={200} height={52} />
        <Skeleton variant="text" width="82%" height={22} />
      </Box>

      <StatSkeletonGrid count={4} />
      <Skeleton variant="rounded" width="100%" height={76} />
      <TableCardSkeleton rows={6} />
    </Stack>
  )
}
