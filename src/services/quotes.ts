import { Quote } from '../types';

export const FOCUS_QUOTES: Quote[] = [
  {
    text: 'Starve your distractions and feed your focus.',
    author: 'Daniel Goleman',
  },
  {
    text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
    author: 'John Maeda',
  },
  {
    text: 'What you do every day matters more than what you do once in a while.',
    author: 'Gretchen Rubin',
  },
  {
    text: 'Clarity about what matters provides clarity about what does not.',
    author: 'Cal Newport',
  },
  {
    text: 'Do fewer things. Do them better. Know why you are doing them.',
    author: 'Greg McKeown',
  },
  {
    text: 'How we spend our days is, of course, how we spend our lives.',
    author: 'Annie Dillard',
  },
  {
    text: 'Attention is the rarest and purest form of generosity.',
    author: 'Simone Weil',
  },
  {
    text: 'Quiet the mind, and the work becomes effortless.',
    author: 'Daily Spark Studio',
  },
];

export function getDailyQuote(seedOffset = 0, referenceDate: Date = new Date()): Quote {
  const dayIndex =
    referenceDate.getFullYear() * 366 +
    referenceDate.getMonth() * 31 +
    referenceDate.getDate() +
    seedOffset;
  return FOCUS_QUOTES[Math.abs(dayIndex) % FOCUS_QUOTES.length];
}
