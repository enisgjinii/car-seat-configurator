import type { AdminRole } from "@/lib/admin-rbac"

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export interface ApiMethodDefinition {
  method: ApiMethod
  summary: string
  auth:
    | { type: "public"; label: string }
    | { type: "session"; label: string }
    | { type: "role"; label: string; minimumRole: AdminRole }
  requestBody?: Record<string, unknown>
  responseExample?: Record<string, unknown> | Array<Record<string, unknown>>
  queryParams?: Array<{ name: string; required?: boolean; description: string }>
  notes?: string[]
}

export interface ApiEndpointDefinition {
  id: string
  category: "Auth" | "Catalog" | "Admin" | "Assets" | "Setup"
  title: string
  path: string
  examplePath?: string
  description: string
  tags: string[]
  methods: ApiMethodDefinition[]
}

const EXAMPLE_SECRET_PLACEHOLDER = "<set-this-value>"

export const ADMIN_API_ENDPOINTS: ApiEndpointDefinition[] = [
  {
    id: "catalog",
    category: "Catalog",
    title: "Combined Vehicle Catalog",
    path: "/api/catalog",
    description: "Returns brands, models, and years together for the configurator vehicle picker.",
    tags: ["configurator", "catalog", "vehicle"],
    methods: [
      {
        method: "GET",
        summary: "Load the full public catalog",
        auth: { type: "public", label: "Public" },
        responseExample: {
          brands: [{ id: "brand_1", name: "Audi", slug: "audi" }],
          models: [{ id: "model_1", name: "A4", brand_id: "brand_1", seat_capacity: 5 }],
          years: [{ id: "year_1", year: 2024 }],
        },
      },
    ],
  },
  {
    id: "brands",
    category: "Catalog",
    title: "Brands",
    path: "/api/brands",
    description: "Lists or creates and updates vehicle brands used in the admin and storefront.",
    tags: ["catalog", "brands", "admin"],
    methods: [
      {
        method: "GET",
        summary: "List visible brands",
        auth: { type: "role", label: "Viewer+", minimumRole: "viewer" },
        responseExample: [{ id: "brand_1", name: "Audi", slug: "audi", image_url: "/logo.jpg" }],
      },
      {
        method: "POST",
        summary: "Create or update a brand",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: { name: "Audi", slug: "audi", image_url: "/audi-car-logo-rings.jpg" },
        responseExample: {
          id: "brand_1",
          name: "Audi",
          slug: "audi",
          image_url: "/audi-car-logo-rings.jpg",
        },
      },
    ],
  },
  {
    id: "brand-by-id",
    category: "Catalog",
    title: "Brand by ID",
    path: "/api/brands/[id]",
    examplePath: "/api/brands/brand_1",
    description: "Updates or moves a single brand record to trash.",
    tags: ["catalog", "brands", "trash"],
    methods: [
      {
        method: "PUT",
        summary: "Edit an existing brand",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: { name: "Audi", slug: "audi", image_url: "/audi-car-logo-rings.jpg" },
      },
      {
        method: "DELETE",
        summary: "Move a brand to trash",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        notes: ["This is a soft delete and can be restored from Trash."],
      },
    ],
  },
  {
    id: "models",
    category: "Catalog",
    title: "Models",
    path: "/api/models",
    description:
      "Lists or creates and updates vehicle models, including seat capacity and brand relationship.",
    tags: ["catalog", "models", "vehicle"],
    methods: [
      {
        method: "GET",
        summary: "List visible models",
        auth: { type: "role", label: "Viewer+", minimumRole: "viewer" },
        responseExample: [
          {
            id: "model_1",
            name: "A4",
            slug: "a4",
            brand_id: "brand_1",
            brand_name: "Audi",
            seat_capacity: 5,
          },
        ],
      },
      {
        method: "POST",
        summary: "Create or update a model",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: {
          name: "A4",
          slug: "a4",
          brand_id: "brand_1",
          seat_capacity: 5,
        },
      },
    ],
  },
  {
    id: "model-by-id",
    category: "Catalog",
    title: "Model by ID",
    path: "/api/models/[id]",
    examplePath: "/api/models/model_1",
    description: "Updates or moves a single model record to trash.",
    tags: ["catalog", "models", "trash"],
    methods: [
      {
        method: "PUT",
        summary: "Edit an existing model",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: {
          name: "A4",
          slug: "a4",
          brand_id: "brand_1",
          seat_capacity: 5,
        },
      },
      {
        method: "DELETE",
        summary: "Move a model to trash",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
      },
    ],
  },
  {
    id: "years",
    category: "Catalog",
    title: "Years",
    path: "/api/years",
    description: "Lists and creates available model years.",
    tags: ["catalog", "years"],
    methods: [
      {
        method: "GET",
        summary: "List visible years",
        auth: { type: "role", label: "Viewer+", minimumRole: "viewer" },
        responseExample: [{ id: "year_1", year: 2024 }],
      },
      {
        method: "POST",
        summary: "Add a year",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: { year: 2024 },
      },
    ],
  },
  {
    id: "year-by-id",
    category: "Catalog",
    title: "Year by ID",
    path: "/api/years/[id]",
    examplePath: "/api/years/year_1",
    description: "Moves a year to trash.",
    tags: ["catalog", "years", "trash"],
    methods: [
      {
        method: "DELETE",
        summary: "Move a year to trash",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
      },
    ],
  },
  {
    id: "materials",
    category: "Catalog",
    title: "Materials",
    path: "/api/materials",
    description:
      "Returns active material options for the configurator or the full catalog for admin.",
    tags: ["catalog", "materials", "configurator"],
    methods: [
      {
        method: "GET",
        summary: "Load material catalog",
        auth: { type: "public", label: "Public by default" },
        queryParams: [
          {
            name: "includeAll",
            description: "Set to `1` to include hidden/admin-only records. Requires Viewer+.",
          },
        ],
        responseExample: {
          items: [
            {
              id: "mat_1",
              material_key: "london-black",
              category: "seat",
              design_name: "London",
              option_name: "Black",
              texture_value: "#111111",
              is_active: true,
            },
          ],
        },
      },
      {
        method: "POST",
        summary: "Create or update a material",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: {
          material_key: "london-black",
          legacy_id: "london-black",
          category: "seat",
          design_id: "london",
          design_name: "London",
          option_name: "Black",
          option_code: "BLK",
          texture_value: "#111111",
          price: 0,
          sort_order: 0,
          is_active: true,
          allowed_parts: ["center", "side", "head"],
        },
      },
    ],
  },
  {
    id: "material-by-id",
    category: "Catalog",
    title: "Material by ID",
    path: "/api/materials/[id]",
    examplePath: "/api/materials/mat_1",
    description: "Updates a material record or moves it to trash.",
    tags: ["catalog", "materials", "trash"],
    methods: [
      {
        method: "PUT",
        summary: "Edit an existing material",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: {
          category: "seat",
          design_id: "london",
          design_name: "London",
          option_name: "Black",
          option_code: "BLK",
          texture_value: "#111111",
          price: 0,
          sort_order: 0,
          is_active: true,
          allowed_parts: ["center", "side", "head"],
        },
      },
      {
        method: "DELETE",
        summary: "Move a material to trash",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
      },
    ],
  },
  {
    id: "settings",
    category: "Admin",
    title: "Settings",
    path: "/api/settings",
    description: "Loads environment health and database-backed app settings, or saves a setting.",
    tags: ["admin", "settings", "env"],
    methods: [
      {
        method: "GET",
        summary: "Load settings and env status",
        auth: { type: "role", label: "Admin+", minimumRole: "admin" },
        responseExample: {
          envStatus: {
            POSTGRES_URL: true,
            GEMINI_API_KEY: true,
            NEXTAUTH_SECRET: true,
            NEXTAUTH_URL: true,
          },
          dbSettings: [{ key: "contact_email", value: "support@example.com" }],
        },
      },
      {
        method: "POST",
        summary: "Save a setting",
        auth: { type: "role", label: "Admin+", minimumRole: "admin" },
        requestBody: { key: "contact_email", value: "support@example.com" },
      },
    ],
  },
  {
    id: "admin-dashboard",
    category: "Admin",
    title: "Dashboard Data",
    path: "/api/admin/dashboard",
    description: "Returns compact analytics for the admin dashboard.",
    tags: ["admin", "dashboard", "analytics"],
    methods: [
      {
        method: "GET",
        summary: "Load dashboard metrics",
        auth: { type: "role", label: "Viewer+", minimumRole: "viewer" },
        responseExample: {
          counts: { brands: 3, models: 12, years: 6, settings: 4, materials: 84 },
          materialCategories: [{ label: "Seat", value: 32 }],
          monthlyGrowth: [{ label: "Mar 26", brands: 1, models: 0, years: 0, materials: 8 }],
        },
      },
    ],
  },
  {
    id: "admin-users",
    category: "Admin",
    title: "Admin Users",
    path: "/api/admin/users",
    description: "Lists admin accounts or creates a new admin user.",
    tags: ["admin", "users", "rbac"],
    methods: [
      {
        method: "GET",
        summary: "List admin users",
        auth: { type: "role", label: "Owner only", minimumRole: "owner" },
        responseExample: {
          items: [{ id: "user_1", name: "Owner", email: "owner@example.com", role: "owner" }],
        },
      },
      {
        method: "POST",
        summary: "Create a user",
        auth: { type: "role", label: "Owner only", minimumRole: "owner" },
        requestBody: {
          name: "Editor User",
          email: "editor@example.com",
          password: EXAMPLE_SECRET_PLACEHOLDER,
          role: "editor",
        },
      },
    ],
  },
  {
    id: "admin-user-by-id",
    category: "Admin",
    title: "Admin User by ID",
    path: "/api/admin/users/[id]",
    examplePath: "/api/admin/users/user_1",
    description: "Updates a single user's role.",
    tags: ["admin", "users", "rbac"],
    methods: [
      {
        method: "PATCH",
        summary: "Update a user role",
        auth: { type: "role", label: "Owner only", minimumRole: "owner" },
        requestBody: { role: "admin" },
      },
    ],
  },
  {
    id: "admin-trash",
    category: "Admin",
    title: "Trash",
    path: "/api/admin/trash",
    description: "Lists trashed catalog records or restores one of them.",
    tags: ["admin", "trash", "restore"],
    methods: [
      {
        method: "GET",
        summary: "Load trashed records",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        responseExample: {
          sections: [
            { entity: "brands", label: "Brands", items: [{ id: "brand_1", title: "Audi" }] },
          ],
        },
      },
      {
        method: "POST",
        summary: "Restore a trashed record",
        auth: { type: "role", label: "Editor+", minimumRole: "editor" },
        requestBody: { entity: "brands", id: "brand_1" },
      },
    ],
  },
  {
    id: "auth-nextauth",
    category: "Auth",
    title: "NextAuth Catch-All",
    path: "/api/auth/[...nextauth]",
    examplePath: "/api/auth/session",
    description: "Handles NextAuth session, sign-in, sign-out, provider, and CSRF endpoints.",
    tags: ["auth", "nextauth", "session"],
    methods: [
      {
        method: "GET",
        summary: "Session/providers/CSRF helpers",
        auth: { type: "session", label: "Managed by NextAuth" },
        notes: [
          "Common subpaths include `/api/auth/session`, `/api/auth/providers`, and `/api/auth/csrf`.",
        ],
      },
      {
        method: "POST",
        summary: "Credentials sign-in and sign-out flows",
        auth: { type: "session", label: "Managed by NextAuth" },
      },
    ],
  },
  {
    id: "auth-signup",
    category: "Auth",
    title: "Bootstrap Signup",
    path: "/api/auth/signup",
    description: "Creates the initial admin account during first-time setup only.",
    tags: ["auth", "signup", "bootstrap"],
    methods: [
      {
        method: "POST",
        summary: "Create bootstrap account",
        auth: { type: "public", label: "Public during initial setup" },
        requestBody: {
          name: "Admin User",
          email: "admin@example.com",
          password: EXAMPLE_SECRET_PLACEHOLDER,
        },
      },
    ],
  },
  {
    id: "auth-forgot-password",
    category: "Auth",
    title: "Forgot Password",
    path: "/api/auth/forgot-password",
    description: "Starts a password reset flow and returns a support/reset response.",
    tags: ["auth", "password-reset"],
    methods: [
      {
        method: "POST",
        summary: "Request a password reset",
        auth: { type: "public", label: "Public" },
        requestBody: { email: "user@example.com" },
      },
    ],
  },
  {
    id: "auth-reset-password",
    category: "Auth",
    title: "Reset Password",
    path: "/api/auth/reset-password",
    description: "Completes the password reset with a valid token and new password.",
    tags: ["auth", "password-reset"],
    methods: [
      {
        method: "POST",
        summary: "Save a new password",
        auth: { type: "public", label: "Public with token" },
        requestBody: { token: "reset-token", password: EXAMPLE_SECRET_PLACEHOLDER },
      },
    ],
  },
  {
    id: "generate-texture",
    category: "Assets",
    title: "AI Texture Generator",
    path: "/api/generate-texture",
    description: "Generates a texture or SVG fallback for the AI customization flow.",
    tags: ["ai", "textures", "configurator"],
    methods: [
      {
        method: "POST",
        summary: "Generate a texture from a prompt",
        auth: { type: "public", label: "Public" },
        requestBody: { prompt: "black luxury leather texture with silver thread" },
        responseExample: { image: "data:image/svg+xml;base64,...", provider: "gemini-svg" },
      },
    ],
  },
  {
    id: "secure-model-url",
    category: "Assets",
    title: "Secure Model URL",
    path: "/api/secure-model/url",
    description: "Returns a short-lived signed model URL for the current client.",
    tags: ["assets", "3d", "security"],
    methods: [
      {
        method: "GET",
        summary: "Create a signed model URL",
        auth: { type: "public", label: "Public" },
        queryParams: [{ name: "model", description: "Currently supports `chair`." }],
        responseExample: {
          url: "/api/secure-model/chair?token=...",
          expiresInSeconds: 120,
        },
      },
    ],
  },
  {
    id: "secure-model-file",
    category: "Assets",
    title: "Secure Model File",
    path: "/api/secure-model/[model]",
    examplePath: "/api/secure-model/chair?token=...",
    description: "Streams a protected 3D model file after validating the token.",
    tags: ["assets", "3d", "security"],
    methods: [
      {
        method: "GET",
        summary: "Download a protected model asset",
        auth: { type: "public", label: "Public with token" },
        notes: ["Use the signed URL endpoint first instead of hardcoding this route."],
      },
    ],
  },
  {
    id: "setup-db",
    category: "Setup",
    title: "Database Setup",
    path: "/api/setup-db",
    description: "Initializes required database schema and bootstrap data.",
    tags: ["setup", "database"],
    methods: [
      {
        method: "GET",
        summary: "Run setup/migrations",
        auth: { type: "public", label: "Public setup utility" },
        notes: ["Use this only during provisioning or troubleshooting."],
      },
    ],
  },
]

export const ADMIN_API_CATEGORIES = ["Admin", "Catalog", "Auth", "Assets", "Setup"] as const
