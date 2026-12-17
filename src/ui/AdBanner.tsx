import { useEffect, useRef } from 'react';
import { AD_CLIENT, AD_SLOT } from '../data/ads';
import './AdBanner.css';

type AdsQueue = unknown[] & { requestNonPersonalizedAds?: number };

declare global {
  interface Window {
    adsbygoogle?: AdsQueue;
  }
}

const SCRIPT = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

/**
 * True inside the app from Google Play (a Trusted Web Activity) or an installed home-screen app.
 * The app is for children (Play "Families" policy), so there is never an ad in it, only on the website.
 * Decided once when the page loads: the referrer is only there on the first page.
 */
function insideApp(): boolean {
  try {
    if (sessionStorage.getItem('inApp') === '1') return true;
    const app =
      document.referrer.startsWith('android-app://') ||
      typeof window.getDigitalGoodsService === 'function' ||
      ['standalone', 'fullscreen', 'minimal-ui'].some((m) => window.matchMedia(`(display-mode: ${m})`).matches);
    if (app) sessionStorage.setItem('inApp', '1');
    return app;
  } catch {
    // when unsure, no ad
    return true;
  }
}
const IN_APP = insideApp();

/** A small fixed-size banner, only on the website. The game is played by children, so ads are never personalized. */
export function AdBanner() {
  const slot = useRef<HTMLModElement>(null);
  const on = Boolean(AD_CLIENT && AD_SLOT) && !IN_APP;

  useEffect(() => {
    // AdSense fills each <ins> once; asking again for a filled one throws
    if (!on || !slot.current || slot.current.dataset.asked) return;
    slot.current.dataset.asked = '1';
    const queue: AdsQueue = (window.adsbygoogle ??= []);
    queue.requestNonPersonalizedAds = 1;
    if (!document.querySelector(`script[src^="${SCRIPT}"]`)) {
      const s = document.createElement('script');
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = `${SCRIPT}?client=${AD_CLIENT}`;
      document.head.appendChild(s);
    }
    queue.push({});
  }, [on]);

  if (!on) return null;
  return (
    <div className="ad-banner">
      <ins
        ref={slot}
        className="adsbygoogle"
        data-ad-client={AD_CLIENT}
        data-ad-slot={AD_SLOT}
        data-tag-for-child-directed-treatment="1"
      />
    </div>
  );
}
