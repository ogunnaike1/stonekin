import { cx } from "@/lib/css";

const PATHS = {
  search: (
    <>
      <circle cx="8.5" cy="8.5" r="6" />
      <path d="M13 13l5 5" />
    </>
  ),
  bag: (
    <>
      <path d="M3.5 6.5h13l1 11h-15z" />
      <path d="M6.8 8.5V5.4a3.2 3.2 0 0 1 6.4 0v3.1" />
    </>
  ),
  x: (
    <>
      <path d="M4 4l12 12M16 4L4 16" />
    </>
  ),
  plus: (
    <>
      <path d="M10 3v14M3 10h14" />
    </>
  ),
  heart: (
    <>
      <path d="M10 17S2.5 12.6 2.5 7.4A4 4 0 0 1 10 5.4a4 4 0 0 1 7.5 2C17.5 12.6 10 17 10 17z" />
    </>
  ),
  check: (
    <>
      <path d="M3.5 10.5l4.5 4.5 9-10" />
    </>
  ),
  truck: (
    <>
      <path d="M1.5 5h10v9h-10zM11.5 8.5h4l3 3V14h-7z" />
      <circle cx="5" cy="15.5" r="1.6" />
      <circle cx="15" cy="15.5" r="1.6" />
    </>
  ),
  card: (
    <>
      <path d="M2 4.5h16v11H2zM2 8.5h16" />
    </>
  ),
  turn: (
    <>
      <path d="M16.5 8c-.8-1.700-3.400-3-6.500-3-4 0-7 2-7 4.500S6 14 10 14" />
      <path d="M8 11.500L10.500 14 8 16.500" />
    </>
  ),
  prev: (
    <>
      <path d="M12.5 4l-6 6 6 6" />
    </>
  ),
  next: (
    <>
      <path d="M7.5 4l6 6-6 6" />
    </>
  ),
  pause: (
    <>
      <path d="M7 4v12M13 4v12" />
    </>
  ),
  menu: (
    <>
      <path d="M2.5 6h15M2.5 14h15" />
    </>
  ),
  cal: (
    <>
      <path d="M3 5h14v12H3zM3 9h14M7 3v4M13 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="10" cy="10" r="7.2" />
      <path d="M10 6v4.4l3 1.8" />
    </>
  ),
  pin: (
    <>
      <path d="M10 18s6-5.6 6-10a6 6 0 1 0-12 0c0 4.400 6 10 6 10z" />
      <circle cx="10" cy="8" r="2" />
    </>
  ),
  phone: (
    <>
      <path d="M5 2.500h3l1.400 4-2 1.600a10 10 0 0 0 4.500 4.500l1.600-2 4 1.400v3A2.500 2.500 0 0 1 15 17.500 12.500 12.500 0 0 1 2.500 5 2.500 2.500 0 0 1 5 2.500z" />
    </>
  ),
  chat: (
    <>
      <path d="M3 17.500l1.200-3.600a7.300 7.300 0 1 1 2.700 2.600z" />
    </>
  ),
  mail: (
    <>
      <path d="M2.500 4.500h15v11h-15zM2.500 5l7.500 6 7.500-6" />
    </>
  ),
  list: (
    <>
      <path d="M7 5h10.500M7 10h10.500M7 15h10.500M2.500 5h1.500M2.500 10h1.500M2.500 15h1.500" />
    </>
  ),
  sliders: (
    <>
      <path d="M2.500 6h8M14.500 6h3M2.500 14h3M9.500 14h8" />
      <circle cx="12.500" cy="6" r="2" />
      <circle cx="7.500" cy="14" r="2" />
    </>
  ),
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={cx("ico", className)} viewBox="0 0 20 20" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
