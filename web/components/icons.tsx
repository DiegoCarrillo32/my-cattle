import React from "react";
import type { EventType } from "@/lib/types";

export function Icon({ children, size = 20 }: { children: React.ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

type P = { size?: number };
export const IconGrid = (p: P) => <Icon {...p}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></Icon>;
export const IconTag = (p: P) => <Icon {...p}><path d="M11 3.5H6a2.5 2.5 0 0 0-2.5 2.5v5c0 .5.2 1 .6 1.4l8.5 8.5a2 2 0 0 0 2.8 0l4.5-4.5a2 2 0 0 0 0-2.8l-8.5-8.5a2 2 0 0 0-1.4-.6Z" /><circle cx="7.75" cy="7.75" r="1.25" /></Icon>;
export const IconSwap = (p: P) => <Icon {...p}><path d="M4 8h13l-3-3" /><path d="M20 16H7l3 3" /></Icon>;
export const IconHealth = (p: P) => <Icon {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 8.5v7M8.5 12h7" /></Icon>;
export const IconHeart = (p: P) => <Icon {...p}><path d="M12 20s-7-4.35-9.5-8.8C.8 7.9 2.2 4.5 5.6 4a4.6 4.6 0 0 1 6.4 1.7A4.6 4.6 0 0 1 18.4 4c3.4.5 4.8 3.9 3.1 7.2C19 15.65 12 20 12 20Z" /></Icon>;
export const IconMapPin = (p: P) => <Icon {...p}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.4" /></Icon>;
export const IconReceipt = (p: P) => <Icon {...p}><path d="M6 3.5h12v17l-2.5-1.5L13 20.5l-1.5-1.5L10 20.5 7.5 19 6 20.5Z" /><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5" /></Icon>;
export const IconClock = (p: P) => <Icon {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Icon>;
export const IconPlus = (p: P) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const IconSearch = (p: P) => <Icon {...p}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.3-4.3" /></Icon>;
export const IconChevronDown = (p: P) => <Icon {...p}><path d="m6 9 6 6 6-6" /></Icon>;
export const IconLogOut = (p: P) => <Icon {...p}><path d="M9 21H5.5A1.5 1.5 0 0 1 4 19.5v-15A1.5 1.5 0 0 1 5.5 3H9" /><path d="M16 17l5-5-5-5M21 12H9" /></Icon>;
export const IconGenealogy = (p: P) => <Icon {...p}><circle cx="12" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M12 7v4M12 11 6 17M12 11l6 6" /></Icon>;
export const IconChart = (p: P) => <Icon {...p}><path d="M4 20V10M11 20V4M18 20v-7" /></Icon>;
export const IconArrowUpRight = (p: P) => <Icon {...p}><path d="M7 17 17 7M9 7h8v8" /></Icon>;
export const IconArrowDownRight = (p: P) => <Icon {...p}><path d="m7 7 10 10M17 7v10H7" /></Icon>;
export const IconTruck = (p: P) => <Icon {...p}><rect x="2.5" y="7" width="11" height="9" rx="1" /><path d="M13.5 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.6" /><circle cx="16.5" cy="18" r="1.6" /></Icon>;
export const IconMore = (p: P) => <Icon {...p}><circle cx="5" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="19" cy="12" r="1.3" /></Icon>;

export const EVENT_ICON: Record<EventType, (p: P) => React.ReactElement> = {
  transaction: IconSwap,
  health: IconHealth,
  movement: IconTruck,
  mating: IconHeart,
  birth: IconGenealogy,
  expense: IconReceipt,
};
