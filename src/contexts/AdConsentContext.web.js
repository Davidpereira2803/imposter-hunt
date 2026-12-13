import React, { createContext, useContext } from "react";

// Web never requests ads or grants rewards; native consent remains SDK-managed.
const info = { canRequestAds: false, canShowPersonalizedAds: false };
const unavailable = async () => info;
const value = {
  consentInfo: info,
  canShowAds: false,
  canShowPersonalizedAds: false,
  isLoading: false,
  isReady: true,
  showConsentForm: unavailable,
  resetConsent: unavailable,
  checkConsent: unavailable,
};
const AdConsentContext = createContext(null);
export const AdConsentProvider = ({ children }) => (
  <AdConsentContext.Provider value={value}>{children}</AdConsentContext.Provider>
);
export const useAdConsentContext = () => {
  const context = useContext(AdConsentContext);
  if (!context) throw new Error("useAdConsentContext must be used within AdConsentProvider");
  return context;
};
