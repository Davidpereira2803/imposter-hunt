export async function initAds() {}

export async function showRewarded() {
  return { earned: false, error: new Error("Rewarded ads are only available in the mobile app.") };
}
