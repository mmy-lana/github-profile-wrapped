import { useState, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';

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