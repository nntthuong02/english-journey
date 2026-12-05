import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  type RecordButtonState,
  RewardModal,
  StationNode,
  SubtitleKaraoke,
  TopBarKid,
  VirtualKeyboard,
} from '../../components';
import styles from './DevComponentsPage.module.css';

const RECORD_STATES: RecordButtonState[] = ['idle', 'recording', 'has-recording', 'playing'];

export function DevComponentsPage() {
  const [normalPlaying, setNormalPlaying] = useState(false);
  const [slowPlaying, setSlowPlaying] = useState(false);
  const [recordIdx, setRecordIdx] = useState(0);
  const [selectedLetters, setSelectedLetters] = useState<string[]>(['A']);
  const [selectedProfile, setSelectedProfile] = useState<'Bin' | 'Na'>('Bin');
  const [modalOpen, setModalOpen] = useState(false);

  const toggleLetter = (letter: string) => {
    setSelectedLetters((prev) =>
      prev.includes(letter) ? prev.filter((item) => item !== letter) : [...prev, letter],
    );
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <div>
            <p className={styles.kicker}>FE05 · Design System Showcase</p>
            <h1 className={styles.heading}>Thư viện Component Lõi (DS02)</h1>
            <p className={styles.lead}>
              Biến CSS sinh từ <code>design/tokens.json</code> · Font tự host: Andika, Baloo 2,
              Nunito · Responsive desktop (≥1280), tablet (768–1279), mobile (&lt;768).
            </p>
          </div>
          <Link to="/" className={styles.backLink}>
            ← Về S00
          </Link>
        </header>

        <section className={styles.section} aria-labelledby="sec-topbar">
          <h2 id="sec-topbar" className={styles.sectionTitle}>
            1. TopBarKid &amp; ProfileCard
          </h2>
          <div className={styles.stack}>
            <TopBarKid variant="home" childName="Bin" stars={128} />
            <TopBarKid variant="subpage" title="Flashcards" stars={128} />
            <div className={styles.rowWrap}>
              <ProfileCard
                name="Bin"
                selected={selectedProfile === 'Bin'}
                onClick={() => setSelectedProfile('Bin')}
              />
              <ProfileCard
                name="Na"
                selected={selectedProfile === 'Na'}
                onClick={() => setSelectedProfile('Na')}
              />
              <ProfileCard name="Add profile" variant="add" />
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="sec-buttons">
          <h2 id="sec-buttons" className={styles.sectionTitle}>
            2. Button, AudioButton &amp; RecordButton
          </h2>
          <div className={styles.grid}>
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Button variants &amp; states</h3>
              <div className={styles.rowWrap}>
                <Button variant="primary">Continue</Button>
                <Button variant="primary" pressed>
                  Pressed
                </Button>
                <Button variant="primary" disabled>
                  Disabled
                </Button>
              </div>
              <div className={styles.rowWrap}>
                <Button variant="secondary">Continue</Button>
                <Button variant="secondary" pressed>
                  Pressed
                </Button>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
              </div>
              <div className={styles.rowWrap}>
                <Button variant="icon" iconSrc="/img/ui/speaker.png" aria-label="Phát âm thanh" />
                <Button variant="icon" iconSrc="/img/ui/play_today.png" aria-label="Bài hôm nay">
                  Bài hôm nay
                </Button>
                <Button variant="secondary" iconSrc="/img/ui/review_cards.png" aria-label="Ôn tập">
                  Ôn tập (3)
                </Button>
              </div>
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>AudioButton &amp; RecordButton</h3>
              <div className={styles.rowWrap}>
                <AudioButton
                  mode="normal"
                  state={normalPlaying ? 'playing' : 'idle'}
                  onClick={() => setNormalPlaying((v) => !v)}
                />
                <AudioButton mode="normal" state="playing" />
                <AudioButton
                  mode="slow"
                  state={slowPlaying ? 'playing' : 'idle'}
                  onClick={() => setSlowPlaying((v) => !v)}
                />
                <AudioButton mode="slow" state="playing" />
              </div>
              <div className={styles.rowWrap}>
                <RecordButton
                  state={RECORD_STATES[recordIdx]}
                  onClick={() => setRecordIdx((i) => (i + 1) % RECORD_STATES.length)}
                />
                <RecordButton state="recording" />
                <RecordButton state="has-recording" />
                <RecordButton state="playing" />
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="sec-flashcard">
          <h2 id="sec-flashcard" className={styles.sectionTitle}>
            3. Flashcard (front / back + placeholder khi chưa có ảnh)
          </h2>
          <div className={styles.flashcardGrid}>
            <Flashcard
              word="pencil"
              imageSrc="/img/words/pencil.webp"
              ipa="/ˈpen.səl/"
              meaningVi="cái bút chì"
              exampleEn="I have a yellow pencil."
              defaultSide="front"
              onPlayAudio={() => setNormalPlaying((v) => !v)}
              audioState={normalPlaying ? 'playing' : 'idle'}
            />
            <Flashcard
              word="school bag"
              imageSrc="/img/words/school_bag.webp"
              ipa="/ˈskuːl bæɡ/"
              meaningVi="cặp sách"
              exampleEn="My school bag is blue."
              defaultSide="back"
              onPlayAudio={() => setNormalPlaying((v) => !v)}
              audioState={normalPlaying ? 'playing' : 'idle'}
            />
            <Flashcard
              word="umbrella"
              imageSrc={null}
              ipa="/ʌmˈbrel.ə/"
              meaningVi="cái ô (chưa có ảnh)"
              exampleEn="Take your umbrella."
              defaultSide="front"
            />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="sec-practice">
          <h2 id="sec-practice" className={styles.sectionTitle}>
            4. LetterTile, PictureCard, MatchLine &amp; VirtualKeyboard
          </h2>
          <div className={styles.stack}>
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>LetterTile (6 states)</h3>
              <div className={styles.rowWrap}>
                <LetterTile letter="A" state="default" />
                <LetterTile letter="A" state="selected" />
                <LetterTile letter="A" state="correct" />
                <LetterTile letter="A" state="wrong" />
                <LetterTile state="hidden-slot" />
                <LetterTile letter="A" state="disabled" />
              </div>
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>PictureCard (4 states + placeholder)</h3>
              <div className={styles.rowWrap}>
                <PictureCard label="book" imageSrc="/img/words/book.webp" state="default" />
                <PictureCard label="pen" imageSrc="/img/words/pen.webp" state="selected" />
                <PictureCard label="ruler" imageSrc="/img/words/ruler.webp" state="correct" />
                <PictureCard label="eraser" imageSrc="/img/words/eraser.webp" state="wrong" />
                <PictureCard label="apple" imageSrc={null} state="default" showLabel />
              </div>
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>MatchLine (dragging / correct / wrong)</h3>
              <div className={styles.rowWrap}>
                <MatchLine state="dragging" />
                <MatchLine state="correct" />
                <MatchLine state="wrong" />
              </div>
            </div>

            <div className={styles.grid}>
              <div className={styles.panel}>
                <h3 className={styles.panelTitle}>VirtualKeyboard (subset)</h3>
                <VirtualKeyboard
                  variant="subset"
                  letters={['A', 'B', 'C', 'E', 'I', 'O', 'T']}
                  selectedLetters={selectedLetters}
                  onKeyPress={toggleLetter}
                />
              </div>
              <div className={styles.panel}>
                <h3 className={styles.panelTitle}>VirtualKeyboard (QWERTY)</h3>
                <VirtualKeyboard
                  variant="qwerty"
                  selectedLetters={selectedLetters}
                  onKeyPress={toggleLetter}
                />
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="sec-map">
          <h2 id="sec-map" className={styles.sectionTitle}>
            5. IslandNode, StationNode &amp; Mascot
          </h2>
          <div className={styles.stack}>
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>IslandNode (4 states + placeholder &gt; T08)</h3>
              <div className={styles.rowWrap}>
                <IslandNode
                  topicId="t01"
                  title="Hello & Me"
                  titleVi="Chào hỏi và em"
                  state="done"
                />
                <IslandNode
                  topicId="t02"
                  title="Numbers 1–20"
                  titleVi="Số từ 1 đến 20"
                  state="review-badge"
                  reviewCount={3}
                />
                <IslandNode topicId="t04" title="Shapes" titleVi="Hình dạng" state="current" />
                <IslandNode
                  topicId="t05"
                  title="School Things"
                  titleVi="Đồ dùng học tập"
                  state="locked"
                />
                <IslandNode topicId="t09" title="Weather" titleVi="Thời tiết" state="locked" />
              </div>
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>StationNode (4 states)</h3>
              <div className={styles.rowWrap}>
                <StationNode label="Flashcards" state="done" />
                <StationNode label="Listen & pick" state="today" />
                <StationNode label="Fill letters" state="open" />
                <StationNode label="Match pairs" state="locked" />
              </div>
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Mascot (5 poses)</h3>
              <div className={styles.rowWrap}>
                <Mascot pose="hello" size="sm" speech="Let's go!" />
                <Mascot pose="cheer" size="sm" />
                <Mascot pose="hint" size="sm" />
                <Mascot pose="sad-soft" size="sm" />
                <Mascot pose="sleep" size="sm" />
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="sec-feedback">
          <h2 id="sec-feedback" className={styles.sectionTitle}>
            6. Progress, FeedbackToast, RewardModal, ParentCard, Chart &amp; SubtitleKaraoke
          </h2>
          <div className={styles.stack}>
            <div className={styles.grid}>
              <div className={styles.panel}>
                <h3 className={styles.panelTitle}>ProgressBar &amp; ProgressDots</h3>
                <ProgressBar value={0} max={100} />
                <ProgressBar value={35} max={100} />
                <ProgressBar value={100} max={100} />
                <ProgressDots total={6} current={2} completedCount={2} />
              </div>
              <div className={styles.panel}>
                <h3 className={styles.panelTitle}>FeedbackToast (3 variants)</h3>
                <FeedbackToast variant="correct" />
                <FeedbackToast variant="try-again" />
                <FeedbackToast variant="hint" />
              </div>
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>
                RewardModal (star / sticker + interactive modal)
              </h3>
              <div className={styles.rowWrap}>
                <RewardModal variant="star" inline />
                <RewardModal variant="sticker" inline />
              </div>
              <div>
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  Mở thử RewardModal overlay
                </Button>
              </div>
              <RewardModal variant="star" open={modalOpen} onContinue={() => setModalOpen(false)} />
            </div>

            <div className={styles.grid}>
              <ParentCard
                title="Words learned"
                value={128}
                subtitle="Từ đã học"
                variant="default"
              />
              <ParentCard
                title="Weekly streak"
                value="5 ngày"
                subtitle="Chuỗi học đều tuần này"
                variant="highlight"
              />
              <Chart
                title="Thời gian học tuần (phút)"
                unit="p"
                data={[
                  { label: 'T2', value: 15, max: 30 },
                  { label: 'T3', value: 22, max: 30 },
                  { label: 'T4', value: 18, max: 30 },
                  { label: 'T5', value: 25, max: 30, color: 'var(--color-success)' },
                  { label: 'T6', value: 12, max: 30 },
                ]}
              />
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>SubtitleKaraoke (full / keywords / hidden)</h3>
              <div className={styles.stack}>
                <SubtitleKaraoke mode="full" text="I see a turtle." activeWordIndex={3} />
                <SubtitleKaraoke
                  mode="keywords"
                  text="I see a turtle."
                  keywords={['I', 'see', 'a']}
                />
                <SubtitleKaraoke mode="hidden" text="I see a turtle." />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
