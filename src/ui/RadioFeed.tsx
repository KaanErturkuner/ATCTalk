import type { ReactNode } from 'react';

export interface FeedLine {
  id: string;
  speaker: 'ATC' | 'PILOT' | 'OTHER';
  text: string;
}

/** Telsiz çağrı akışı: ATC solda, pilot sağda, sohbet balonu gibi sırayla. */
export function RadioFeed<T extends FeedLine>({
  lines,
  action,
  atcLabel,
  pilotLabel,
}: {
  lines: readonly T[];
  action?: (line: T) => ReactNode;
  atcLabel: string;
  pilotLabel: string;
}) {
  return (
    <ol style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0' }}>
      {lines.map((line) => {
        const pilot = line.speaker === 'PILOT';
        return (
          <li
            key={line.id}
            style={{
              display: 'flex',
              justifyContent: pilot ? 'flex-end' : 'flex-start',
              marginBottom: '0.5rem',
            }}
          >
            <div
              className={pilot ? 'bubble bubble-pilot' : 'bubble bubble-atc'}
              style={{
                maxWidth: '85%',
                padding: '0.5rem 0.75rem',
                borderRadius: '12px',
                // renk CSS sınıflarında (koyu tema için)
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#374151', marginBottom: '0.2rem' }}>
                {pilot ? pilotLabel : atcLabel}
              </div>
              <div>{line.text}</div>
              {action && <div style={{ marginTop: '0.3rem' }}>{action(line)}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
