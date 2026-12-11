/**
 * Subscription-ready plan and usage limit configuration.
 * All core tools remain usable on the Free tier without purchasing a subscription.
 */
const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    monthlyPriceUsd: 0,
    maxFileSizeMb: 20,
    dailyServerRequests: 100,
    maxBatchFiles: 10,
    adsEnabled: true,
    features: [
      'Full access to all 53 browser & server tools',
      'Up to 20 MB per uploaded file',
      'Up to 10 files per batch operation',
      'Client-side privacy-first processing',
      'Recent tools & favourites synced to account',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    monthlyPriceUsd: 9,
    maxFileSizeMb: 100,
    dailyServerRequests: 2000,
    maxBatchFiles: 50,
    adsEnabled: false,
    features: [
      'Everything in Free',
      'Up to 100 MB per uploaded file',
      'Up to 50 files per batch operation',
      'Ad-free workspace experience',
      'Extended usage history & priority server queue',
    ],
  },
};

function getPlanLimits(planId = 'free') {
  return PLANS[planId] || PLANS.free;
}

module.exports = { PLANS, getPlanLimits };
