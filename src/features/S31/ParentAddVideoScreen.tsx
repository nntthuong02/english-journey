import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { VideoStageSvg } from '../../assets/placeholder';
import { Button, FeedbackToast } from '../../components';
import { loadTopics } from '../../content';
import type { VideoItem, VideoSegment } from '../../content/types';
import { buildNoCookieEmbedUrl, extractYouTubeId } from '../../video';
import { ParentHeader } from '../shared/ParentHeader';
import { formatTimeSec, saveCustomVideo } from '../shared/speakingHelpers';
import styles from './ParentAddVideoScreen.module.css';

type AddVideoPreset = 'paste' | 'mark' | 'edit' | 'saved';

function parseAddVideoState(raw: string | null): AddVideoPreset {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'mark') return 'mark';
  if (lower === 'edit') return 'edit';
  if (lower === 'saved') return 'saved';
  return 'paste';
}

const INITIAL_SEGMENTS: VideoSegment[] = [
  { id: 'seg_1', start: 0, end: 3.4, text: 'Hello! How are you today?', role: 'Minh' },
  { id: 'seg_2', start: 3.4, end: 6.8, text: 'I am happy, thank you!', role: 'Lily' },
];

export function ParentAddVideoScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const topics = useMemo(() => loadTopics(), []);
  const preset = parseAddVideoState(searchParams.get('state'));

  const [urlInput, setUrlInput] = useState('');
  const [checkedId, setCheckedId] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState('');
  const [topicId, setTopicId] = useState('t01');
  const [dubRole, setDubRole] = useState('Lily');

  const [previewSec, setPreviewSec] = useState(preset === 'mark' ? 7.2 : 0);
  const [isSimPlaying, setIsSimPlaying] = useState(preset === 'mark');
  const [markStartSec, setMarkStartSec] = useState<number>(preset === 'mark' ? 6.8 : 0);
  const [markEndSec, setMarkEndSec] = useState<number>(preset === 'mark' ? 10.2 : 3.5);
  const [newLineText, setNewLineText] = useState(
    preset === 'mark' ? 'Look at the bright yellow sun!' : '',
  );
  const [newLineRole, setNewLineRole] = useState('Lily');
  const [segments, setSegments] = useState<VideoSegment[]>(
    preset === 'mark' || preset === 'edit' || preset === 'saved' ? INITIAL_SEGMENTS : [],
  );
  const [savedVideoId, setSavedVideoId] = useState<string | null>(
    preset === 'saved' ? 'v_parent_demo_1' : null,
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(
    preset === 'saved' ? 'Đã lưu video cho bé! Bé có thể xem ngay trong Thư viện video.' : null,
  );

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setUrlInput('');
    setCheckedId(null);
    setUrlError(null);
    setTitle('');
    setChannel('');
    setPreviewSec(preset === 'mark' ? 7.2 : 0);
    setIsSimPlaying(preset === 'mark');
    setMarkStartSec(preset === 'mark' ? 6.8 : 0);
    setMarkEndSec(preset === 'mark' ? 10.2 : 3.5);
    setNewLineText(preset === 'mark' ? 'Look at the bright yellow sun!' : '');
    setSegments(preset === 'mark' || preset === 'edit' || preset === 'saved' ? INITIAL_SEGMENTS : []);
    setSavedVideoId(preset === 'saved' ? 'v_parent_demo_1' : null);
    setStatusMessage(
      preset === 'saved'
        ? 'Đã lưu video cho bé! Bé có thể xem ngay trong Thư viện video.'
        : null,
    );
  }, [preset]);

  useEffect(() => {
    if (!isSimPlaying) return;
    const timer = window.setInterval(() => {
      setPreviewSec((prev) => (prev >= 30 ? 0 : Number((prev + 0.5).toFixed(1))));
    }, 500);
    return () => window.clearInterval(timer);
  }, [isSimPlaying]);

  const handleCheckUrl = () => {
    const parsedId = extractYouTubeId(urlInput);
    if (!parsedId) {
      setCheckedId(null);
      setUrlError(
        'Link chưa đúng định dạng YouTube. Hãy dán link dạng youtube.com/watch?v=... hoặc youtu.be/...',
      );
      return;
    }
    setCheckedId(parsedId);
    setUrlError(null);
    if (!title.trim()) {
      setTitle('Video tiếng Anh mới cho bé');
    }
    if (!channel.trim()) {
      setChannel('Kênh ba mẹ chọn');
    }
    if (segments.length === 0) {
      setSegments(INITIAL_SEGMENTS);
    }
  };

  const handleAddSegment = () => {
    const start = Number(Math.min(markStartSec, markEndSec).toFixed(1));
    const end = Number(Math.max(markEndSec, start + 1).toFixed(1));
    const text = newLineText.trim() || `Sentence ${segments.length + 1}`;
    const nextSeg: VideoSegment = {
      id: `seg_${Date.now()}_${segments.length + 1}`,
      start,
      end,
      text,
      role: newLineRole.trim() || null,
    };
    setSegments((prev) => [...prev, nextSeg]);
    setMarkStartSec(end);
    setMarkEndSec(Number((end + 3.2).toFixed(1)));
    setNewLineText('');
  };

  const handleUpdateSegmentText = (segId: string, nextText: string) => {
    setSegments((prev) =>
      prev.map((seg) => (seg.id === segId ? { ...seg, text: nextText } : seg)),
    );
  };

  const handleDeleteSegment = (segId: string) => {
    setSegments((prev) => prev.filter((seg) => seg.id !== segId));
  };

  const handleSaveVideo = () => {
    const resolvedId = checkedId ?? extractYouTubeId(urlInput);
    if (urlInput.trim() && !resolvedId) {
      setUrlError(
        'Link chưa đúng định dạng YouTube. Hãy dán link dạng youtube.com/watch?v=... hoặc youtu.be/...',
      );
      return;
    }
    if (!resolvedId && segments.length === 0) {
      setUrlError('Vui lòng dán link YouTube hợp lệ hoặc thêm ít nhất 1 câu lời thoại trước khi lưu.');
      return;
    }
    setUrlError(null);
    const safeTitle = title.trim() || 'Video luyện nói mới';
    const safeSegments = segments.length > 0 ? segments : INITIAL_SEGMENTS;
    const videoId = `v_custom_${Date.now()}`;
    const item: VideoItem = {
      id: videoId,
      youtubeId: resolvedId,
      channel: channel.trim() || 'Ba mẹ thêm',
      title: safeTitle,
      topic: topicId,
      level: 1,
      embeddable: Boolean(resolvedId),
      checkedAt: new Date().toISOString().slice(0, 10),
      segments: safeSegments,
      dubRole: dubRole.trim() || null,
      keywords: safeTitle
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 3)
        .slice(0, 4),
    };
    saveCustomVideo(item);
    setCheckedId(resolvedId);
    setSavedVideoId(videoId);
    setStatusMessage('Đã lưu video cho bé! Bé có thể xem ngay trong Thư viện video.');
  };

  const embedPreviewUrl = checkedId ? buildNoCookieEmbedUrl(checkedId) : null;

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <ParentHeader
          activeTab="overview"
          childName={activeProfile?.name ?? 'Bin'}
          avatarSrc={activeProfile?.avatar ?? '/img/ui/avatar_kid.png'}
        />

        <section className={styles.subHeaderRow}>
          <div>
            <h2 className={styles.pageTitle}>Công cụ thêm video cho bé</h2>
            <p className={styles.pageSubtitle}>
              Dán link YouTube (chế độ an toàn youtube-nocookie), đánh dấu mốc câu khi chạy và nhập
              lời thoại.
            </p>
          </div>
          <Button variant="secondary" size="compact" onClick={() => navigate('/videos')}>
            Mở Thư viện video
          </Button>
        </section>

        {statusMessage ? (
          <div className={styles.toastBar}>
            <FeedbackToast variant="correct" message={statusMessage} />
            <div className={styles.savedActions}>
              <Button variant="primary" size="compact" onClick={() => navigate('/videos')}>
                Xem trong Thư viện
              </Button>
              {savedVideoId ? (
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={() => navigate(`/video/${savedVideoId}`)}
                >
                  Thử Shadowing ngay
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className={styles.grid}>
          <section className={styles.card} aria-label="Bước 1 và 2: Dán link và đánh dấu câu">
            <h3 className={styles.cardTitle}>1. Dán link YouTube &amp; thông tin</h3>

            <div className={styles.urlRow}>
              <label htmlFor="s31-url-input" className={styles.srOnly}>
                Link YouTube
              </label>
              <input
                id="s31-url-input"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className={styles.textInput}
              />
              <Button variant="primary" size="compact" onClick={handleCheckUrl}>
                Kiểm tra link
              </Button>
            </div>

            {urlError ? <FeedbackToast variant="try-again" message={urlError} /> : null}

            <div className={styles.metaGrid}>
              <label className={styles.fieldLabel}>
                <span>Tên bài học video</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Hello Song"
                  className={styles.textInput}
                />
              </label>

              <label className={styles.fieldLabel}>
                <span>Chủ đề</span>
                <select
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className={styles.selectInput}
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.titleVi} ({t.title})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.previewBox}>
              {embedPreviewUrl && preset === 'paste' ? (
                <iframe
                  className={styles.previewIframe}
                  src={embedPreviewUrl}
                  title="Xem trước video YouTube"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              ) : (
                <VideoStageSvg
                  title={title || 'Xem trước video'}
                  speakerLabel={newLineRole || 'Shadow'}
                  isPlaying={isSimPlaying}
                  className={styles.previewSvg}
                />
              )}
            </div>

            <div className={styles.markerPanel}>
              <div className={styles.markerHeader}>
                <h4 className={styles.markerTitle}>2. Đánh dấu câu khi video chạy</h4>
                <span className={styles.timeBadge}>{formatTimeSec(previewSec)}</span>
              </div>

              <div className={styles.markerControls}>
                <button
                  type="button"
                  className={styles.markBtn}
                  onClick={() => setIsSimPlaying((prev) => !prev)}
                >
                  {isSimPlaying ? 'Tạm dừng' : 'Chạy thử'}
                </button>
                <button
                  type="button"
                  className={styles.markBtn}
                  onClick={() => setMarkStartSec(Number(previewSec.toFixed(1)))}
                >
                  Đánh dấu đầu ({markStartSec}s)
                </button>
                <button
                  type="button"
                  className={styles.markBtn}
                  onClick={() => setMarkEndSec(Number(Math.max(markStartSec + 1, previewSec).toFixed(1)))}
                >
                  Đánh dấu cuối ({markEndSec}s)
                </button>
              </div>
            </div>
          </section>

          <section className={styles.card} aria-label="Bước 3 và 4: Gõ lời thoại và lưu">
            <div className={styles.cardHeaderRow}>
              <h3 className={styles.cardTitle}>3. Gõ lời thoại từng câu ({segments.length})</h3>
              <label className={styles.roleInline}>
                <span>Vai lồng tiếng:</span>
                <input
                  type="text"
                  value={dubRole}
                  onChange={(e) => setDubRole(e.target.value)}
                  className={styles.smallInput}
                />
              </label>
            </div>

            <div className={styles.addSegmentBox}>
              <input
                type="text"
                value={newLineText}
                onChange={(e) => setNewLineText(e.target.value)}
                placeholder="Gõ câu tiếng Anh vừa đánh dấu..."
                aria-label="Lời thoại câu mới"
                className={styles.textInput}
              />
              <input
                type="text"
                value={newLineRole}
                onChange={(e) => setNewLineRole(e.target.value)}
                placeholder="Vai"
                aria-label="Tên vai nói"
                className={styles.roleInput}
              />
              <Button variant="secondary" size="compact" onClick={handleAddSegment}>
                + Thêm câu
              </Button>
            </div>

            <ul className={styles.segmentList}>
              {segments.length === 0 ? (
                <li className={styles.emptySegNote}>
                  Chưa có câu nào. Dán link YouTube hoặc bấm &ldquo;+ Thêm câu&rdquo; để tạo đoạn
                  Shadowing đầu tiên.
                </li>
              ) : (
                segments.map((seg, idx) => (
                  <li key={seg.id} className={styles.segmentItem}>
                    <span className={styles.segOrder}>#{idx + 1}</span>
                    <span className={styles.segRange}>
                      {seg.start}s–{seg.end}s
                    </span>
                    <input
                      type="text"
                      value={seg.text}
                      onChange={(e) => handleUpdateSegmentText(seg.id, e.target.value)}
                      aria-label={`Lời thoại câu ${idx + 1}`}
                      className={styles.segEditInput}
                      lang="en"
                    />
                    <button
                      type="button"
                      className={styles.delSegBtn}
                      onClick={() => handleDeleteSegment(seg.id)}
                      aria-label={`Xoá câu ${idx + 1}`}
                    >
                      Xoá
                    </button>
                  </li>
                ))
              )}
            </ul>

            <div className={styles.saveFooter}>
              <Button variant="primary" onClick={handleSaveVideo}>
                Lưu video cho bé
              </Button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
