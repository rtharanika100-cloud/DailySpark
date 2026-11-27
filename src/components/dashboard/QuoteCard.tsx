import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Card } from '../ui/Card';
import { Quote } from '../../types';

interface QuoteCardProps {
  quote: Quote;
  onNextQuote: () => void;
}

export const QuoteCard: React.FC<QuoteCardProps> = ({ quote, onNextQuote }) => {
  return (
    <Card padding="md">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          Daily Perspective
        </span>
        <button
          type="button"
          onClick={onNextQuote}
          aria-label="Show another quote"
          title="Next quote"
          className="p-1 rounded text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <blockquote className="pl-3.5 border-l-2 border-primary-soft">
        <p className="text-sm text-ink leading-relaxed font-normal">
          “{quote.text}”
        </p>
        <footer className="mt-2 text-xs font-medium text-ink-muted">
          — {quote.author}
        </footer>
      </blockquote>
    </Card>
  );
};
