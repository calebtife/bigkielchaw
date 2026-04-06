/** Document ID for storeItemAvailability collection */
export function storeAvailabilityDocId(storeId: string, menuItemId: string): string {
  return `${storeId}__${menuItemId}`;
}
