// The single client-side place that answers "may this user use this feature?".
// True for everyone while the product is free. When billing arrives this reads the `entitlements`
// table. Never write `if (user.isPaid)` anywhere else.
export type Feature = "unit:he-nouns-grade4" | "teacher-dashboard";

export function hasAccess(_userId: string, _feature: Feature): boolean {
  return true;
}
