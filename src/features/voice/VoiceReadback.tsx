import { useEffect, useRef, useState } from 'react';
import { audioUrl } from '../../lib/audioUrl';
import { logAttempt } from '../../lib/attempts';
import { readbackPool as allReadback } from '../../lib/content';
import { useLevelPool } from '../../lib/level';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreVoiceReadback } from './score';
import { MODELS, Recognizer, toPcm16k, type ModelKey } from './recognizer';

const MODEL_KEY = 'atc-talk.voiceModel';

export function VoiceReadback() {
  const { t } = useI18n();
  const readbackPool = useLevelPool(allReadback, (p) => p.clip.difficulty);
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * Math.max(1, readbackPool.length)),
  );
  const [model, setModel] = useState<ModelKey>(
    () => (localStorage.getItem(MODEL_KEY) as ModelKey | null) ?? 'base',
  );
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'recording' | 'busy'>('idle');
  const [progress, setProgress] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<ReturnType<typeof scoreVoiceReadback> | null>(null);
  const [error, setError] = useState('');
  const [prev, setPrev] = useState<number[]>([]);
  const rec = useRef<Recognizer | null>(null);
  const loadedModel = useRef<ModelKey | null>(null);
  const media = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => () => rec.current?.dispose(), []);

  if (readbackPool.length === 0) return <p>{t('practice.empty')}</p>;
  const { clip, line } = readbackPool[index % readbackPool.length]!;

  const ensureModel = async () => {
    if (rec.current && loadedModel.current === model) return;
    rec.current?.dispose();
    rec.current = new Recognizer();
    setStatus('loading');
    setProgress(0);
    await rec.current.load(MODELS[model], setProgress);
    loadedModel.current = model;
    localStorage.setItem(MODEL_KEY, model);
    setStatus('ready');
  };

  const start = async () => {
    setError('');
    try {
      await ensureModel();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => chunks.current.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setStatus('busy');
        try {
          const pcm = await toPcm16k(new Blob(chunks.current));
          const text = await rec.current!.transcribe(pcm);
          setTranscript(text.trim());
          setResult(null);
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        }
        setStatus('ready');
      };
      mr.start();
      media.current = mr;
      setStatus('recording');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus('ready');
    }
  };

  const stop = () => media.current?.stop();

  return (
    <section>
      <p>{t('voice.hint')}</p>
      <SegmentPlayer
        src={audioUrl(clip.audio)}
        t0={line.t0}
        t1={line.t1}
        label={t('practice.listen')}
      />
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <label>
          {t('voice.model')}{' '}
          <select
            value={model}
            disabled={status === 'loading' || status === 'recording'}
            onChange={(e) => setModel(e.target.value as ModelKey)}
          >
            <option value="base">whisper-base.en</option>
            <option value="tiny">whisper-tiny.en</option>
          </select>
        </label>
        {status !== 'recording' ? (
          <button
            type="button"
            onClick={start}
            disabled={status === 'loading' || status === 'busy'}
          >
            {t('voice.record')}
          </button>
        ) : (
          <button type="button" onClick={stop}>
            {t('voice.stop')}
          </button>
        )}
      </div>
      {status === 'loading' && (
        <p role="status">
          {t('voice.loading')} {Math.round(progress * 100)}%
        </p>
      )}
      {status === 'busy' && <p role="status">{t('voice.busy')}</p>}
      {error && <p role="alert">{error}</p>}
      {transcript !== '' || status === 'ready' ? (
        <div>
          <label style={{ display: 'block' }}>
            {t('voice.transcript')}
            <textarea
              aria-label={t('voice.transcript')}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={3}
              style={{ display: 'block', width: '100%' }}
            />
          </label>
          <button
            type="button"
            onClick={async () => {
              const r = scoreVoiceReadback(line.readbackItems ?? [], transcript);
              setResult(r);
              await logAttempt({
                module: 'readback',
                score: r.total === 0 ? 0 : r.correct / r.total,
                clipId: clip.id,
              });
            }}
          >
            {t('voice.score')}
          </button>
        </div>
      ) : null}
      {result && (
        <div>
          <p>
            {t('practice.score')}: {result.correct}/{result.total}{' '}
            {result.passed ? `· ${t('practice.pass')}` : ''}
          </p>
          <ul>
            {result.results.map((r) => (
              <li key={`${r.type}-${r.value}`}>
                {r.ok ? '✓' : '✗'} {r.type}: {r.value}
              </li>
            ))}
          </ul>
          <p>
            {t('practice.expected')}: {line.text}
          </p>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          setPrev([...prev, index]);
          setIndex(Math.floor(Math.random() * readbackPool.length));
          setTranscript('');
          setResult(null);
        }}
      >
        {t('practice.next')}
      </button>
      {prev.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setIndex(prev[prev.length - 1]!);
            setPrev(prev.slice(0, -1));
            setTranscript('');
            setResult(null);
          }}
        >
          {t('practice.prev')}
        </button>
      )}
    </section>
  );
}
