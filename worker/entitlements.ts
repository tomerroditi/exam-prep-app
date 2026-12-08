// The single place that answers "may this user use this feature?".
// Returns true for everyone while the product is free. When billing arrives, this reads the
// `entitlements` table (user or school, feature, valid-until) written by the provider webhook.
// Never scatter `if (user.isPaid)` checks elsewhere.
export async function hasAccess(_userId: string, _feature: string): Promise<boolean> {
  return true;
}
