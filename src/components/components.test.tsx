import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { DevComponentsPage } from '../features/DevComponents/DevComponentsPage';
import {
  AudioButton,
  Button,
  Chart,
  FeedbackToast,
  Flashcard,
  IslandNode,
  LetterTile,
  Mascot,
  MatchLine,
  ParentCard,
  PictureCard,
  ProfileCard,
  ProgressBar,
  ProgressDots,
  RecordButton,
  RewardModal,
  StationNode,
  SubtitleKaraoke,
  TopBarKid,
  VirtualKeyboard,
  segmentPhonics,
} from './index';

describe('segmentPhonics', () => {
  it('splits digraphs, vowels, and consonants', () => {
    expect(segmentPhonics('sheep')).toEqual([
      { text: 'sh', kind: 'digraph' },
      { text: 'ee', kind: 'digraph' },
      { text: 'p', kind: 'consonant' },
    ]);
  });
});

describe('Core DS02 components', () => {
  it('renders Button variants and handles disabled/pressed', () => {
    const onClick = vi.fn();
    render(
      <>
        <Button variant="primary" onClick={onClick}>
          Continue
        </Button>
        <Button variant="secondary" pressed>
          Pressed
        </Button>
        <Button variant="icon" iconSrc="/img/ui/speaker.png" disabled aria-label="Muted" />
      </>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Pressed' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Muted' })).toBeDisabled();
  });

  it('renders AudioButton and RecordButton states', () => {
    render(
      <>
        <AudioButton mode="normal" state="idle" />
        <AudioButton mode="slow" state="playing" />
        <RecordButton state="recording" />
        <RecordButton state="has-recording" />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Nghe phát âm' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Nghe chậm' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /Đang ghi âm/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /Đã có bản ghi/i })).toBeInTheDocument();
  });

  it('flips Flashcard and shows placeholder when image is missing', () => {
    const onPlay = vi.fn();
    render(
      <Flashcard
        word="umbrella"
        imageSrc={null}
        ipa="/ʌmˈbrel.ə/"
        meaningVi="cái ô"
        exampleEn="Take your umbrella."
        onPlayAudio={onPlay}
      />,
    );

    expect(screen.getByText('Tap to turn')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Lật xem nghĩa từ umbrella/i }));

    expect(screen.getByText('/ʌmˈbrel.ə/')).toBeInTheDocument();
    expect(screen.getByText('cái ô')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Nghe phát âm từ umbrella/i }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it('renders LetterTile, PictureCard, MatchLine, Progress, FeedbackToast', () => {
    render(
      <>
        <LetterTile letter="A" state="correct" />
        <LetterTile state="hidden-slot" />
        <PictureCard label="apple" imageSrc={null} state="selected" showLabel />
        <MatchLine state="correct" />
        <ProgressBar value={50} max={100} />
        <ProgressDots total={4} current={1} />
        <FeedbackToast variant="try-again" />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Ô chữ trống' })).toHaveTextContent('_');
    expect(screen.getByRole('button', { name: 'apple' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByText('Try again!')).toBeInTheDocument();
  });

  it('closes RewardModal on Escape key', () => {
    const onContinue = vi.fn();
    render(<RewardModal variant="star" open onContinue={onContinue} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('renders TopBarKid, IslandNode, StationNode, Mascot, ProfileCard', () => {
    render(
      <>
        <TopBarKid variant="home" childName="Bin" stars={42} />
        <IslandNode
          topicId="t02"
          title="Numbers"
          titleVi="Số đếm"
          state="review-badge"
          reviewCount={3}
        />
        <IslandNode topicId="t09" title="Weather" titleVi="Thời tiết" state="locked" />
        <StationNode label="Flashcards" state="today" />
        <Mascot pose="cheer" speech="Awesome!" />
        <ProfileCard name="Na" selected />
      </>,
    );

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Weather/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Flashcards/i })).toHaveTextContent('Flashcards');
    expect(screen.queryByText('Today')).not.toBeInTheDocument();
    expect(screen.queryByText('Done')).not.toBeInTheDocument();
    expect(screen.queryByText('Locked')).not.toBeInTheDocument();
    expect(screen.getByText('Awesome!')).toBeInTheDocument();
  });

  it('renders VirtualKeyboard QWERTY with all 26 letters and SubtitleKaraoke modes', () => {
    const onKey = vi.fn();
    render(
      <>
        <VirtualKeyboard variant="qwerty" onKeyPress={onKey} />
        <SubtitleKaraoke mode="keywords" text="I see a turtle." keywords={['turtle']} />
        <SubtitleKaraoke mode="hidden" text="I see a turtle." />
      </>,
    );

    const keyZ = screen.getByRole('button', { name: 'Chữ Z' });
    fireEvent.click(keyZ);
    expect(onKey).toHaveBeenCalledWith('Z');
    expect(screen.getByLabelText('I see a turtle.')).toHaveTextContent('… … … turtle.');
    expect(screen.getByLabelText('Phụ đề đang ẩn')).toBeInTheDocument();
  });

  it('renders ParentCard, Chart, and full DevComponentsPage showcase', () => {
    render(
      <MemoryRouter>
        <ParentCard title="Words" value={10} subtitle="Từ" />
        <Chart data={[{ label: 'T2', value: 15, max: 30 }]} />
        <DevComponentsPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Thư viện Component Lõi/i })).toBeInTheDocument();
  });
});
