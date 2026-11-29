import type { Location } from "react-router";
import { paths } from "../routes/paths";

export function redirectTarget(location: Location): string {
  const from = (location.state as { from?: Location } | null)?.from;
  if (
    !from ||
    from.pathname === paths.login ||
    from.pathname === paths.register
  ) {
    return paths.home;
  }
  return from.pathname + from.search + from.hash;
}
