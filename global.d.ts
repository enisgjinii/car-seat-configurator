// Global type declarations

// Google Model Viewer
declare module "@google/model-viewer" {
  export {}
}

declare namespace JSX {
  interface IntrinsicElements {
    "model-viewer": {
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
  }
}
