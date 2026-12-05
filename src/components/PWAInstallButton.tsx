import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onFallbackAction?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ onFallbackAction }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (!onFallbackAction) return null;
    return (
      <button
        type="button"
        onClick={onFallbackAction}
        className="min-h-[44px] px-4 py-2 rounded-lg bg-[#156E3E] text-white text-sm font-semibold hover:bg-[#115932] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        New Check
      </button>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#156E3E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#115932] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        Install Offline App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#CBD5CD] bg-white px-4 py-2 text-sm font-semibold text-[#111C16] hover:bg-[#F1F4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="w-4 h-4 text-[#156E3E]" />
          Save to Phone
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 border border-[#E2E7E1]">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#111C16]">Save FasalMitra on iPhone</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#4B5E52] hover:bg-[#F1F4F0]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-2 text-sm text-[#3F4E44] leading-relaxed">
                Keep the Field Atlas and Katha Calculator working offline without mobile data:
              </p>
              <ol className="mt-3 space-y-2 text-sm text-[#111C16]">
                <li>1. Tap the <strong>Share</strong> icon in Safari.</li>
                <li>2. Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-lg bg-[#156E3E] py-2.5 text-sm font-semibold text-white hover:bg-[#115932]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (onFallbackAction) {
    return (
      <button
        type="button"
        onClick={onFallbackAction}
        className="min-h-[44px] px-4 py-2 rounded-lg bg-[#156E3E] text-white text-sm font-semibold hover:bg-[#115932] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        New Check
      </button>
    );
  }

  return null;
};
