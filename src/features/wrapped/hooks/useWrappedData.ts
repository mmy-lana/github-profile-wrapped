import { useState, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { GitHubUser } from '../../profile/types/profile';

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'unavailable';

/**
 * CONTENT-002: the "Celebrate & Share" button must actually share. Opens the
 * native share sheet when available, otherwise copies the page URL to the
 * clipboard, so the control's label and its behaviour match.
 */
export async function shareWrapped(user: GitHubUser): Promise<ShareOutcome> {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const payload: ShareData = {
    title: `${user.name || user.login}'s GitHub Wrapped`,
    text: `Check out ${user.login}'s GitHub Wrapped`,
    url,
  };

  const nav: Navigator | undefined = typeof navigator !== 'undefined' ? navigator : undefined;

  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share(payload);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
      // otherwise fall through to clipboard copy
    }
  }

  if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
    try {
      await nav.clipboard.writeText(url);
      return 'copied';
    } catch {
      return 'unavailable';
    }
  }

  return 'unavailable';
}

export interface UseWrappedDataReturn {
  currentSlide: number;
  totalSlides: number;
  nextSlide: () => void;
  prevSlide: () => void;
  goToSlide: (index: number) => void;
  triggerConfetti: () => void;
}

export function useWrappedData(totalSlides: number = 6): UseWrappedDataReturn {
  const [currentSlide, setCurrentSlide] = useState<number>(0);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => Math.min(prev + 1, totalSlides - 1));
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => Math.max(prev - 1, 0));
  }, []);

  const goToSlide = useCallback((index: number) => {
    if (index >= 0 && index < totalSlides) {
      setCurrentSlide(index);
    }
  }, [totalSlides]);

  const triggerConfetti = useCallback(() => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#a855f7', '#c084fc', '#38bdf8', '#ffffff'],
    });
  }, []);

  useEffect(() => {
    if (currentSlide === totalSlides - 1) {
      triggerConfetti();
    }
  }, [currentSlide, totalSlides, triggerConfetti]);

  return {
    currentSlide,
    totalSlides,
    nextSlide,
    prevSlide,
    goToSlide,
    triggerConfetti,
  };
}