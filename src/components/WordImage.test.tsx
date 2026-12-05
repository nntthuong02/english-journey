import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WordImage } from './WordImage';

describe('WordImage', () => {
  it('retries loading when switching away and returning to a previously failed src', () => {
    const { rerender } = render(<WordImage src="/img/words/apple.webp" alt="apple" />);

    const firstImg = screen.getByRole('img', { name: 'apple' });
    expect(firstImg.tagName).toBe('IMG');

    fireEvent.error(firstImg);
    expect(screen.getByRole('img', { name: 'apple' }).tagName).toBe('DIV');

    rerender(<WordImage src="/img/words/banana.webp" alt="banana" />);
    expect(screen.getByRole('img', { name: 'banana' }).tagName).toBe('IMG');

    rerender(<WordImage src="/img/words/apple.webp" alt="apple" />);
    const retriedImg = screen.getByRole('img', { name: 'apple' });
    expect(retriedImg.tagName).toBe('IMG');
    expect(retriedImg).toHaveAttribute('src', '/img/words/apple.webp');
  });

  it('retries loading the current image when the browser comes back online', () => {
    render(<WordImage src="/img/words/apple.webp" alt="apple" />);

    fireEvent.error(screen.getByRole('img', { name: 'apple' }));
    expect(screen.getByRole('img', { name: 'apple' }).tagName).toBe('DIV');

    fireEvent(window, new Event('online'));
    const retriedImg = screen.getByRole('img', { name: 'apple' });
    expect(retriedImg.tagName).toBe('IMG');
    expect(retriedImg).toHaveAttribute('src', '/img/words/apple.webp');
  });
});
