import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { extractTermAtOffset, SPM_GLOSSARY } from '../data/spmGlossary';

interface PopupState {
  term: string;
  zh: string | null;
  loading: boolean;
  offlineFallback: boolean;
  x: number;
  y: number;
}

const onlineTranslationCache = new Map<string, string>();

async function fetchOnlineTranslation(term: string): Promise<string | null> {
  const key = term.toLowerCase();
  const cached = onlineTranslationCache.get(key);
  if (cached) return cached;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3500);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(term)}&langpair=en|zh-CN`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (typeof translated === 'string' && translated.trim() && /[\u4e00-\u9fff]/.test(translated)) {
      const cleaned = translated.trim();
      onlineTranslationCache.set(key, cleaned);
      return cleaned;
    }
    return null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function resolveTermFromSvgText(
  svgTextEl: SVGTextContentElement,
  clientX: number,
  clientY: number
): { term: string; glossaryZh: string | null } | null {
  const raw = (svgTextEl.textContent || '').trim();
  if (!raw || !/[A-Za-z]{2,}/.test(raw)) return null;

  // 1. Direct exact match on cleaned label
  const normalizedWhole = raw.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');
  if (SPM_GLOSSARY[normalizedWhole]) {
    return { term: raw, glossaryZh: SPM_GLOSSARY[normalizedWhole] };
  }

  // 2. Try character offset via SVGTextContentElement.getCharNumAtPosition
  try {
    const svg = svgTextEl.ownerSVGElement;
    if (svg && typeof svgTextEl.getCharNumAtPosition === 'function') {
      const ctm = svgTextEl.getScreenCTM();
      if (ctm) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const localPt = pt.matrixTransform(ctm.inverse());
        const charIdx = svgTextEl.getCharNumAtPosition(localPt);
        if (charIdx >= 0 && charIdx < raw.length) {
          const hit = extractTermAtOffset(raw, charIdx);
          if (hit) return hit;
        }
      }
    }
  } catch {
    // Fallback below
  }

  // 3. Fallback: scan label for best matching SPM phrase or first English word
  const firstLetterIdx = raw.search(/[A-Za-z]{2,}/);
  if (firstLetterIdx >= 0) {
    return extractTermAtOffset(raw, firstLetterIdx);
  }
  return null;
}

function resolveTermAtPoint(
  clientX: number,
  clientY: number
): { term: string; glossaryZh: string | null } | null {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;
  if (
    el.closest('[data-translation-finger-popup="true"]') ||
    el.closest('[data-translation-finger-ignore="true"]')
  ) {
    return null;
  }

  // SVG <text> / <tspan> support (anatomical & cross-section diagrams)
  const svgText = el.closest('text');
  if (svgText && svgText instanceof SVGTextContentElement) {
    return resolveTermFromSvgText(svgText, clientX, clientY);
  }

  // Standard HTML text nodes via caretPositionFromPoint / caretRangeFromPoint
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };

  let node: Node | null = null;
  let offset = -1;

  if (typeof doc.caretPositionFromPoint === 'function') {
    const pos = doc.caretPositionFromPoint(clientX, clientY);
    if (pos) {
      node = pos.offsetNode;
      offset = pos.offset;
    }
  } else if (typeof doc.caretRangeFromPoint === 'function') {
    const range = doc.caretRangeFromPoint(clientX, clientY);
    if (range) {
      node = range.startContainer;
      offset = range.startOffset;
    }
  }

  if (node && node.nodeType === Node.TEXT_NODE && node.textContent) {
    // Verify the pointer is actually near the text bounding rect (prevents triggering in wide empty margins)
    const range = document.createRange();
    const safeStart = Math.max(0, Math.min(offset, node.textContent.length));
    const safeEnd = Math.min(node.textContent.length, safeStart + 1);
    range.setStart(node, safeStart);
    range.setEnd(node, safeEnd);
    const rect = range.getBoundingClientRect();
    if (
      rect.width === 0 &&
      rect.height === 0 &&
      safeStart > 0
    ) {
      range.setStart(node, safeStart - 1);
      range.setEnd(node, safeStart);
    }
    const checkRect = range.getBoundingClientRect();
    const pad = 18;
    if (
      checkRect.height > 0 &&
      (clientX < checkRect.left - pad ||
        clientX > checkRect.right + pad ||
        clientY < checkRect.top - pad ||
        clientY > checkRect.bottom + pad)
    ) {
      return null;
    }

    return extractTermAtOffset(node.textContent, offset);
  }

  return null;
}

export const TranslationFinger: React.FC = () => {
  const { lang, translationFinger } = useLanguage();
  const isActive = lang === 'en' && translationFinger;

  const [popup, setPopup] = useState<PopupState | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [speaking, setSpeaking] = useState(false);

  const dwellTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const isHoveringPopupRef = useRef<boolean>(false);
  const pendingTermRef = useRef<string | null>(null);
  const activeTermRef = useRef<string | null>(null);
  const requestIdRef = useRef<number>(0);

  const clearDwellTimer = useCallback(() => {
    if (dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const closePopup = useCallback(() => {
    clearDwellTimer();
    clearHideTimer();
    pendingTermRef.current = null;
    activeTermRef.current = null;
    setPopup(null);
  }, [clearDwellTimer, clearHideTimer]);

  // Listen to browser online / offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Reset popup when disabled or language switches
  useEffect(() => {
    if (!isActive) {
      closePopup();
    }
  }, [isActive, closePopup]);

  const showTranslationFor = useCallback(
    async (
      hit: { term: string; glossaryZh: string | null },
      clientX: number,
      clientY: number
    ) => {
      const reqId = ++requestIdRef.current;
      activeTermRef.current = hit.term;

      // Clamp popup coordinates inside viewport
      const clampedX = Math.max(16, Math.min(clientX, window.innerWidth - 260));
      const clampedY = Math.max(64, clientY - 14);

      if (hit.glossaryZh) {
        setPopup({
          term: hit.term,
          zh: hit.glossaryZh,
          loading: false,
          offlineFallback: false,
          x: clampedX,
          y: clampedY,
        });
        return;
      }

      if (!navigator.onLine) {
        setPopup({
          term: hit.term,
          zh: '离线仅支持内置词库',
          loading: false,
          offlineFallback: true,
          x: clampedX,
          y: clampedY,
        });
        return;
      }

      setPopup({
        term: hit.term,
        zh: null,
        loading: true,
        offlineFallback: false,
        x: clampedX,
        y: clampedY,
      });

      const onlineZh = await fetchOnlineTranslation(hit.term);
      if (reqId !== requestIdRef.current) return;

      setPopup({
        term: hit.term,
        zh: onlineZh ?? '暂无释义',
        loading: false,
        offlineFallback: !onlineZh,
        x: clampedX,
        y: clampedY,
      });
    },
    []
  );

  // Desktop hover (0.8s dwell) & Touch tap listeners
  useEffect(() => {
    if (!isActive) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isHoveringPopupRef.current) {
        clearHideTimer();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-translation-finger-popup="true"]')) {
        clearHideTimer();
        return;
      }

      const hit = resolveTermAtPoint(e.clientX, e.clientY);

      if (!hit) {
        clearDwellTimer();
        pendingTermRef.current = null;
        if (activeTermRef.current && hideTimerRef.current === null) {
          hideTimerRef.current = window.setTimeout(() => {
            if (!isHoveringPopupRef.current) {
              activeTermRef.current = null;
              setPopup(null);
            }
            hideTimerRef.current = null;
          }, 320);
        }
        return;
      }

      // Pointer is on the already-displayed term: keep it open
      if (activeTermRef.current && activeTermRef.current.toLowerCase() === hit.term.toLowerCase()) {
        clearHideTimer();
        return;
      }

      // Pointer is already dwelling on this same pending term: don't restart 0.8s timer
      if (pendingTermRef.current && pendingTermRef.current.toLowerCase() === hit.term.toLowerCase()) {
        return;
      }

      clearDwellTimer();
      pendingTermRef.current = hit.term;
      const snapX = e.clientX;
      const snapY = e.clientY;

      dwellTimerRef.current = window.setTimeout(() => {
        dwellTimerRef.current = null;
        pendingTermRef.current = null;
        clearHideTimer();
        void showTranslationFor(hit, snapX, snapY);
      }, 800);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('[data-translation-finger-popup="true"]') ||
        target?.closest('[data-translation-finger-ignore="true"]')
      ) {
        return;
      }
      const touch = e.changedTouches[0];
      if (!touch) return;
      const hit = resolveTermAtPoint(touch.clientX, touch.clientY);
      if (hit) {
        void showTranslationFor(hit, touch.clientX, touch.clientY);
      } else {
        closePopup();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePopup();
      }
    };

    const handleScroll = () => {
      if (!isHoveringPopupRef.current) {
        closePopup();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      clearDwellTimer();
      clearHideTimer();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isActive, clearDwellTimer, clearHideTimer, closePopup, showTranslationFor]);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!popup || !isOnline || !navigator.onLine) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(popup.term);
      utterance.lang = 'en-GB';
      utterance.rate = 0.92;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang === 'en-GB' && /Google|Natural|Online|Daniel|Libby|Sonia/i.test(v.name)) ||
        voices.find((v) => v.lang === 'en-GB') ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  };

  if (!isActive || !popup) return null;

  return (
    <div
      data-translation-finger-popup="true"
      onMouseEnter={() => {
        isHoveringPopupRef.current = true;
        clearHideTimer();
      }}
      onMouseLeave={() => {
        isHoveringPopupRef.current = false;
        clearHideTimer();
        hideTimerRef.current = window.setTimeout(() => {
          if (!isHoveringPopupRef.current) {
            closePopup();
          }
          hideTimerRef.current = null;
        }, 280);
      }}
      style={{
        left: `${popup.x}px`,
        top: `${popup.y}px`,
        transform: 'translate(-12%, -100%)',
      }}
      className="fixed z-[9999] flex items-center gap-2 rounded-xl border border-slate-200 bg-white/98 px-3 py-2 shadow-lg backdrop-blur-md animate-step-in"
    >
      {/* Speaker Icon BEFORE Chinese translation */}
      {isOnline ? (
        <button
          type="button"
          onClick={handleSpeak}
          title={`Pronounce "${popup.term}" (en-GB)`}
          aria-label={`Pronounce ${popup.term}`}
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition cursor-pointer ${
            speaking
              ? 'border-emerald-400 bg-emerald-100 text-emerald-700 animate-pulse'
              : 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100'
          }`}
        >
          <Volume2 className="h-4 w-4" />
        </button>
      ) : (
        <span
          title="无网络"
          aria-label="无网络"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-600 cursor-not-allowed select-none"
        >
          <VolumeX className="h-4 w-4" />
          <span>无网络</span>
        </span>
      )}

      {/* Minimal Chinese translation */}
      <span className="text-base font-bold text-slate-900 whitespace-nowrap">
        {popup.loading ? '...' : popup.zh}
      </span>
    </div>
  );
};
