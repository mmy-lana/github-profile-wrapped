import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export interface SlideViewerProps {
  currentSlide: number;
  totalSlides: number;
  onNext: () => void;
  onPrev: () => void;
  children: React.ReactNode;
}

export const SlideViewer: React.FC<SlideViewerProps> = ({
  currentSlide,
  totalSlides,
  onNext,
  onPrev,
  children,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // UI-001: ignore arrow keys originating in form fields (or already handled)
      // so editing text never changes slides.
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onPrev]);

  return (
    <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center">
      {/* Progress Bars */}
      <div className="w-full flex gap-2 mb-6 px-2">
        {Array.from({ length: totalSlides }).map((_, idx) => (
          <div
            key={idx}
            className="h-1.5 flex-1 bg-gray-800 rounded-full overflow-hidden"
          >
            <div
              className={`h-full transition-all duration-300 ${
                idx <= currentSlide ? 'bg-purple-500 shadow-neon' : 'w-0'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Slide Content Frame */}
      <div className="w-full min-h-[420px] bg-[#161b22] border border-purple-500/30 rounded-2xl p-8 flex flex-col justify-center items-center shadow-neon-lg relative overflow-hidden">
        {children}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between w-full mt-6 px-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onPrev}
          disabled={currentSlide === 0}
          leftIcon={<ChevronLeft className="w-4 h-4" />}
        >
          Previous
        </Button>
        <span className="text-xs text-gray-400 font-mono">
          {currentSlide + 1} / {totalSlides}
        </span>
        <Button
          variant="primary"
          size="sm"
          glow
          onClick={onNext}
          disabled={currentSlide === totalSlides - 1}
          rightIcon={<ChevronRight className="w-4 h-4" />}
        >
          Next
        </Button>
      </div>
    </div>
  );
};