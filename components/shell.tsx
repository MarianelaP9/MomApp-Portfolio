import { AppChrome } from "@/components/app-chrome";

export function Shell(props: { group: { id: string; name: string }; name: string; children: React.ReactNode; page?: string }) {
  return <AppChrome {...props} />;
}
