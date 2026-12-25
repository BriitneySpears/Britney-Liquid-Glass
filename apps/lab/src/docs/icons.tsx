import type { SVGProps } from "react";

function IconBase({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function DocItemIcon({ id }: { readonly id: string }) {
  switch (id) {
    case "overview":
      return (
        <IconBase>
          <rect x="3" y="3" width="7" height="7" rx="2" />
          <rect x="14" y="3" width="7" height="7" rx="2" />
          <rect x="3" y="14" width="7" height="7" rx="2" />
          <rect x="14" y="14" width="7" height="7" rx="2" />
        </IconBase>
      );
    case "quickstart-web":
      return (
        <IconBase>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a14 14 0 0 1 0 18" />
          <path d="M12 3a14 14 0 0 0 0 18" />
        </IconBase>
      );
    case "quickstart-android":
      return (
        <IconBase>
          <rect x="6" y="2.5" width="12" height="19" rx="3" />
          <path d="M10 18.5h4" />
        </IconBase>
      );
    case "surface":
      return (
        <IconBase>
          <rect x="4" y="4" width="16" height="16" rx="5" />
          <path d="M8 9.5c1.2-1 2.6-1.5 4-1.5" />
        </IconBase>
      );
    case "button":
      return (
        <IconBase>
          <rect x="2.5" y="6.5" width="19" height="11" rx="5.5" />
        </IconBase>
      );
    case "group":
      return (
        <IconBase>
          <rect x="2.5" y="7" width="10" height="10" rx="5" />
          <rect x="11.5" y="7" width="10" height="10" rx="5" />
        </IconBase>
      );
    case "edge-blur":
      return (
        <IconBase>
          <path d="M4 6h16" />
          <path d="M4 10.5h16" strokeOpacity="0.72" />
          <path d="M4 15h16" strokeOpacity="0.45" />
          <path d="M4 19h16" strokeOpacity="0.25" />
        </IconBase>
      );
    case "toolbar":
      return (
        <IconBase>
          <rect x="2.5" y="7" width="19" height="10" rx="5" />
          <circle cx="8" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="16" cy="12" r="1" fill="currentColor" stroke="none" />
        </IconBase>
      );
    case "tabbar":
      return (
        <IconBase>
          <rect x="3" y="4" width="18" height="16" rx="3.5" />
          <path d="M3 14h18" />
          <circle cx="8" cy="17" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="16" cy="17" r="0.9" fill="currentColor" stroke="none" />
        </IconBase>
      );
    case "segmented":
      return (
        <IconBase>
          <rect x="2.5" y="6.5" width="19" height="11" rx="3" />
          <path d="M9 6.5v11" />
          <path d="M15 6.5v11" />
        </IconBase>
      );
    case "switch":
      return (
        <IconBase>
          <rect x="2.5" y="7" width="19" height="10" rx="5" />
          <circle cx="16.5" cy="12" r="2.7" fill="currentColor" stroke="none" />
        </IconBase>
      );
    case "slider":
      return (
        <IconBase>
          <path d="M3 7h10" />
          <path d="M17 7h4" />
          <circle cx="15" cy="7" r="2" />
          <path d="M3 12h4" />
          <path d="M11 12h10" />
          <circle cx="9" cy="12" r="2" />
          <path d="M3 17h12" />
          <path d="M19 17h2" />
          <circle cx="17" cy="17" r="2" />
        </IconBase>
      );
    case "pad":
      return (
        <IconBase>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </IconBase>
      );
    case "color-picker":
      return (
        <IconBase>
          <path d="M12 3a9 9 0 0 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.2A3.8 3.8 0 0 0 21 10.6C21 6.4 17 3 12 3Z" />
          <circle cx="7.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="10.2" cy="7.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
        </IconBase>
      );
    case "date-picker":
      return (
        <IconBase>
          <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
          <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
          <circle cx="8.5" cy="14" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="14" r="1" fill="currentColor" stroke="none" />
        </IconBase>
      );
    case "time-picker":
      return (
        <IconBase>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
        </IconBase>
      );
    case "wheel-picker":
      return (
        <IconBase>
          <path d="M6 6h12" strokeOpacity="0.4" />
          <rect x="3" y="9" width="18" height="6" rx="3" />
          <path d="M6 18h12" strokeOpacity="0.4" />
        </IconBase>
      );
    case "menu":
      return (
        <IconBase>
          <rect x="4" y="3.5" width="16" height="17" rx="3.5" />
          <path d="M8 9h8M8 12.5h8M8 16h5" />
        </IconBase>
      );
    case "context-menu":
      return (
        <IconBase>
          <rect x="3.5" y="4" width="14" height="13" rx="3" />
          <path d="M7.5 8.5h6M7.5 12h4" />
          <path d="M19.5 10.5V18a3 3 0 0 1-3 3H9" />
        </IconBase>
      );
    case "form-sheet":
      return (
        <IconBase>
          <rect x="3.5" y="3" width="17" height="18" rx="3.5" />
          <path d="M3.5 11.5h17" />
          <path d="M9.5 14.5h5" />
        </IconBase>
      );
    case "overlay":
      return (
        <IconBase>
          <rect x="4" y="5" width="16" height="14" rx="3.5" />
          <path d="M8 10h8M9.5 14h5" />
        </IconBase>
      );
    case "alert":
      return (
        <IconBase>
          <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9.2v4.2" />
          <circle cx="12" cy="16.5" r="0.9" fill="currentColor" stroke="none" />
        </IconBase>
      );
    case "activity-indicator":
      return (
        <IconBase>
          <path d="M12 3v4" />
          <path d="M12 17v4" strokeOpacity="0.45" />
          <path d="m5.6 5.6 2.9 2.9" strokeOpacity="0.85" />
          <path d="m15.5 15.5 2.9 2.9" strokeOpacity="0.4" />
          <path d="M3 12h4" strokeOpacity="0.7" />
          <path d="M17 12h4" strokeOpacity="0.35" />
          <path d="m5.6 18.4 2.9-2.9" strokeOpacity="0.6" />
          <path d="m15.5 8.5 2.9-2.9" strokeOpacity="0.25" />
        </IconBase>
      );
    case "sf-symbols":
      return (
        <IconBase>
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
          <path d="M17 4.2 18.2 7.2 21.2 8.4 18.2 9.6 17 12.6 15.8 9.6 12.8 8.4 15.8 7.2Z" />
          <circle cx="7" cy="17" r="3.4" />
          <path d="M14.2 14.5h6.1M14.2 19.5h6.1" />
        </IconBase>
      );
    default:
      return (
        <IconBase>
          <circle cx="12" cy="12" r="8" />
        </IconBase>
      );
  }
}

export function SunIcon({ max }: { readonly max?: boolean }) {
  if (!max) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 4.5v1.5M12 18v1.5M4.5 12H6M18 12h1.5M6.7 6.7l1 1M16.3 16.3l1 1M6.7 17.3l1-1M16.3 7.7l1-1" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7" />
    </svg>
  );
}
