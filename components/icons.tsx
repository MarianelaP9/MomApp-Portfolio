export function Icon({ name, size = 22 }: { name: "home" | "people" | "heart" | "calendar" | "spark" | "check" | "plus" | "leaf" | "clock" | "menu" | "close" | "panelOpen" | "panelClose" | "text" | "chevronDown" | "logout" | "pill" | "meal" | "droplet"; size?: number }) {
  const paths = {
    home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
    people: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
    calendar: "M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
    spark: "m12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7Z",
    check: "m5 12 4 4L19 6",
    plus: "M12 5v14M5 12h14",
    leaf: "M20 3C9 1 2 7 5 15s15 3 15-12ZM4 21l11-11",
    clock: "M12 8v5l3 2m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
    menu: "M4 6h16M4 12h16M4 18h16",
    close: "m6 6 12 12M6 18 18 6",
    panelOpen: "M8 3v18m5-13 4 4-4 4M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z",
    panelClose: "M8 3v18m9-13-4 4 4 4M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z",
    text: "m3 19 6-14 6 14M5 15h8m3-3a3 3 0 0 1 5 2v5m0-4h-2a2 2 0 1 0 2 2",
    chevronDown: "m6 9 6 6 6-6",
    logout: "M9 21H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5m7 5 5 4-5 4M8 12h13",
    pill: "m9 15 6-6m-9 9a5 5 0 0 1 0-7L11 6a5 5 0 0 1 7 7l-5 5a5 5 0 0 1-7 0Z",
    meal: "M4 3v6m3-6v6M2 9h7m-4 0v12M19 3c-4 3-4 8 0 9v9m0-18v9",
    droplet: "M12 3S4 11 4 15a8 8 0 0 0 16 0c0-4-8-12-8-12Zm-4 12a4 4 0 0 0 4 4",
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
