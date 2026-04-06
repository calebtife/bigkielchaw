const STORE_MANUAL_KEY = 'bkc_store_manual';

export function getStoreManualOverride(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(STORE_MANUAL_KEY) === '1';
  } catch {
    return false;
  }
}

export function setStoreManualOverride(manual: boolean): void {
  try {
    if (manual) localStorage.setItem(STORE_MANUAL_KEY, '1');
    else localStorage.removeItem(STORE_MANUAL_KEY);
  } catch {
    /* ignore */
  }
}
