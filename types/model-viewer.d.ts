// Type definitions for Google Model Viewer
declare module "@google/model-viewer" {}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": {
        src?: string
        alt?: string
        ar?: boolean | string
        "ar-modes"?: string
        "camera-controls"?: boolean | string
        "touch-action"?: string
        "auto-rotate"?: boolean | string
        "shadow-intensity"?: string
        "environment-image"?: string
        loading?: "auto" | "lazy" | "eager"
        reveal?: "auto" | "interaction" | "manual"
        "auto-play"?: boolean | string
        poster?: string
        seamless?: boolean | string
        style?: React.CSSProperties
        ref?: React.Ref<HTMLElement>
        children?: React.ReactNode
        onLoad?: () => void
        onError?: (event: ErrorEvent) => void
      }
    }
  }
}
