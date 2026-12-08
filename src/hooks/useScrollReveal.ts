'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook for scroll-triggered reveal animations using Intersection Observer.
 * Provides smooth cinematic fade-in / slide-up effects as sections enter the viewport.
 */
export function useScrollReveal(options?: {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect reduced-motion preference or missing IntersectionObserver
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        typeof IntersectionObserver === 'undefined');
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const revealIfInViewport = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 120 && rect.bottom >= -120) {
        setIsVisible(true);
        return true;
      }
      return false;
    };

    if (revealIfInViewport()) {
      return;
    }

    // Never require a tall stacked section (common on mobile) to fit 10% inside a small screen
    const isTallElement = el.offsetHeight > window.innerHeight * 0.65;
    const effectiveThreshold = isTallElement ? 0 : Math.min(options?.threshold ?? 0.02, 0.02);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (options?.once !== false) {
            observer.unobserve(el);
          }
        } else if (options?.once === false) {
          setIsVisible(false);
        }
      },
      {
        threshold: effectiveThreshold,
        rootMargin: options?.rootMargin ?? '120px 0px 120px 0px',
      }
    );

    observer.observe(el);

    const handleScroll = () => {
      if (revealIfInViewport() && options?.once !== false) {
        window.removeEventListener('scroll', handleScroll);
        observer.unobserve(el);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [options?.threshold, options?.rootMargin, options?.once]);

  return { ref, isVisible };
}

/**
 * Helper to get staggered animation delay classes for child elements.
 */
export function staggerDelay(index: number, baseMs = 100): string {
  const delayMs = index * baseMs;
  return `${delayMs}ms`;
}
