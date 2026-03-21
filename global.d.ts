// Global type declarations
import type { DefaultSession } from "next-auth"
import type { JWT as DefaultJWT } from "next-auth/jwt"

import type { AdminRole } from "@/lib/admin-rbac"

declare module "@google/model-viewer" {
  export {}
}

type ModelViewerElementProps = {
  ref?: React.Ref<HTMLElement>
  src?: string
  alt?: string
  ar?: boolean | ""
  "ar-modes"?: string
  "camera-controls"?: boolean | ""
  "touch-action"?: string
  "auto-rotate"?: boolean | ""
  "shadow-intensity"?: string
  "environment-image"?: string
  loading?: "auto" | "lazy" | "eager"
  reveal?: "auto" | "interaction" | "manual"
  "auto-play"?: boolean | ""
  poster?: string
  seamless?: boolean | ""
  style?: React.CSSProperties
  children?: React.ReactNode
  onLoad?: () => void
  onError?: (event: ErrorEvent) => void
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerElementProps
    }
  }
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerElementProps
    }
  }
}

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string
      role: AdminRole
    }
  }

  interface User {
    id: string
    role: AdminRole
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id?: string
    role?: AdminRole
  }
}

export {}
