'use client';

export const dynamic = 'force-dynamic';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface ComparisonData {
  laptop_1_name: string;
  laptop_2_name: string;
  laptop_1_image: string;
  laptop_2_image: string;
  specs: {
    cpu: { laptop_1: string; laptop_2: string; winner: string };
    gpu: { laptop_1: string; laptop_2: string; winner: string };
    ram: { laptop_1: string; laptop_2: string; winner: string };
    storage: { laptop_1: string; laptop_2: string; winner: string };
    display: { laptop_1: string; laptop_2: string; winner: string };
    battery: { laptop_1: string; laptop_2: string; winner: string };
    weight: { laptop_1: string; laptop_2: string; winner: string };
    price: { laptop_1: string; laptop_2: string; winner: string };
  };
  suitability: {
    cad_suitability: { laptop_1: number; laptop_2: number; winner: string };
    ai_ml_suitability: { laptop_1: number; laptop_2: number; winner: string };
    robotics_suitability: { laptop_1: number; laptop_2: number; winner: string };
    programming_suitability: { laptop_1: number; laptop_2: number; winner: string };
  };
  overall_winner: string;
  reasoning: string;
}

export default function LaptopComparisonWidget() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const data = getToolOutput<ComparisonData>();

  if (!isReady || !data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading comparison...
      </div>
    );
  }

  if (data.error) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        {data.error}
      </div>
    );
  }

  // Validate that specs object exists and has required properties
  if (!data.specs || typeof data.specs !== 'object') {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>Data Unavailable</div>
        <div style={{ fontSize: '14px', opacity: 0.7 }}>Unable to load comparison data. Please try again.</div>
      </div>
    );
  }

  const isDark = theme === 'dark';
  const bgColor = isDark ? '#1a1a1a' : '#ffffff';
  const textColor = isDark ? '#ffffff' : '#000000';
  const borderColor = isDark ? '#333333' : '#e5e7eb';
  const headerBg = isDark ? '#2d2d2d' : '#f3f4f6';

  const getWinnerColor = (winner: string, laptop: string) => {
    if (winner === 'Tie') return '#6b7280';
    if (winner === laptop) return '#10b981';
    return '#ef4444';
  };

  const renderSpecRow = (label: string, spec: any) => {
    // Defensive check: if spec is missing or malformed, show N/A
    if (!spec || typeof spec !== 'object' || !spec.laptop_1 || !spec.laptop_2) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '120px 1fr 1fr 100px',
          gap: '12px',
          padding: '12px',
          borderBottom: `1px solid ${borderColor}`,
          alignItems: 'center',
        }}>
          <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{label}</div>
          <div style={{ fontSize: '12px', opacity: 0.5 }}>N/A</div>
          <div style={{ fontSize: '12px', opacity: 0.5 }}>N/A</div>
          <div style={{
            fontSize: '11px',
            fontWeight: 'bold',
            color: '#6b7280',
            textAlign: 'center',
          }}>—</div>
        </div>
      );
    }
    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: '120px 1fr 1fr 100px',
        gap: '12px',
        padding: '12px',
        borderBottom: `1px solid ${borderColor}`,
        alignItems: 'center',
      }}>
        <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{label}</div>
        <div style={{ fontSize: '12px', opacity: 0.8 }}>{spec.laptop_1 ?? 'N/A'}</div>
        <div style={{ fontSize: '12px', opacity: 0.8 }}>{spec.laptop_2 ?? 'N/A'}</div>
        <div style={{
          fontSize: '11px',
          fontWeight: 'bold',
          color: getWinnerColor(spec.winner ?? 'Tie', data?.laptop_1_name || ''),
          textAlign: 'center',
        }}>
          {spec.winner === 'Tie' ? '🤝' : spec.winner === data?.laptop_1_name ? '✓' : '✗'}
        </div>
      </div>
    );
  };

  const renderSuitabilityRow = (label: string, suitability: any) => {
    // Defensive check: if suitability is missing or malformed, show N/A
    const laptop1Score = typeof suitability?.laptop_1 === 'number' ? suitability.laptop_1 : 0;
    const laptop2Score = typeof suitability?.laptop_2 === 'number' ? suitability.laptop_2 : 0;
    
    if (!suitability || typeof suitability !== 'object' || laptop1Score === 0 && laptop2Score === 0) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '120px 1fr 1fr 100px',
          gap: '12px',
          padding: '12px',
          borderBottom: `1px solid ${borderColor}`,
          alignItems: 'center',
        }}>
          <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{label}</div>
          <div style={{ fontSize: '12px', opacity: 0.5 }}>N/A</div>
          <div style={{ fontSize: '12px', opacity: 0.5 }}>N/A</div>
          <div style={{
            fontSize: '11px',
            fontWeight: 'bold',
            color: '#6b7280',
            textAlign: 'center',
          }}>—</div>
        </div>
      );
    }
    
    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: '120px 1fr 1fr 100px',
        gap: '12px',
        padding: '12px',
        borderBottom: `1px solid ${borderColor}`,
        alignItems: 'center',
      }}>
        <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{label}</div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <div style={{
            width: '100%',
            height: '6px',
            background: isDark ? '#2d2d2d' : '#e5e7eb',
            borderRadius: '3px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${laptop1Score}%`,
              height: '100%',
              background: '#3b82f6',
            }} />
          </div>
          <span style={{ fontSize: '12px', minWidth: '30px' }}>{laptop1Score}%</span>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <div style={{
            width: '100%',
            height: '6px',
            background: isDark ? '#2d2d2d' : '#e5e7eb',
            borderRadius: '3px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${laptop2Score}%`,
              height: '100%',
              background: '#3b82f6',
            }} />
          </div>
          <span style={{ fontSize: '12px', minWidth: '30px' }}>{laptop2Score}%</span>
        </div>
        <div style={{
          fontSize: '11px',
          fontWeight: 'bold',
          color: getWinnerColor(suitability.winner ?? 'Tie', data?.laptop_1_name || ''),
          textAlign: 'center',
        }}>
          {suitability.winner === 'Tie' ? '🤝' : suitability.winner === data?.laptop_1_name ? '✓' : '✗'}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      padding: '24px',
      background: bgColor,
      color: textColor,
    }}>
      <h2 style={{ margin: '0 0 24px 0', fontSize: '24px', fontWeight: 'bold' }}>
        Laptop Comparison
      </h2>

      {/* Laptop Headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '120px 1fr 1fr 100px',
        gap: '12px',
        marginBottom: '24px',
      }}>
        <div />
        <div style={{
          padding: '16px',
          background: headerBg,
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{
            width: '100%',
            height: '120px',
            background: isDark ? '#1a1a1a' : '#f9fafb',
            borderRadius: '6px',
            marginBottom: '12px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {data.laptop_1_image ? (
              <img
                src={data.laptop_1_image}
                alt={data.laptop_1_name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div style={{ fontSize: '32px', opacity: 0.3 }}>💻</div>
            )}
          </div>
          <h3 style={{ margin: '0', fontSize: '14px', fontWeight: 'bold' }}>
            {data.laptop_1_name}
          </h3>
        </div>
        <div style={{
          padding: '16px',
          background: headerBg,
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{
            width: '100%',
            height: '120px',
            background: isDark ? '#1a1a1a' : '#f9fafb',
            borderRadius: '6px',
            marginBottom: '12px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {data.laptop_2_image ? (
              <img
                src={data.laptop_2_image}
                alt={data.laptop_2_name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div style={{ fontSize: '32px', opacity: 0.3 }}>💻</div>
            )}
          </div>
          <h3 style={{ margin: '0', fontSize: '14px', fontWeight: 'bold' }}>
            {data.laptop_2_name}
          </h3>
        </div>
        <div style={{
          padding: '16px',
          background: headerBg,
          borderRadius: '8px',
          textAlign: 'center',
          fontSize: '12px',
          fontWeight: 'bold',
        }}>
          Winner
        </div>
      </div>

      {/* Specifications Section */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 'bold' }}>
          Specifications
        </h3>
        <div style={{
          border: `1px solid ${borderColor}`,
          borderRadius: '8px',
          overflow: 'hidden',
        }}>
          {data.specs?.cpu && renderSpecRow('CPU', data.specs.cpu)}
          {data.specs?.gpu && renderSpecRow('GPU', data.specs.gpu)}
          {data.specs?.ram && renderSpecRow('RAM', data.specs.ram)}
          {data.specs?.storage && renderSpecRow('Storage', data.specs.storage)}
          {data.specs?.display && renderSpecRow('Display', data.specs.display)}
          {data.specs?.battery && renderSpecRow('Battery', data.specs.battery)}
          {data.specs?.weight && renderSpecRow('Weight', data.specs.weight)}
          {data.specs?.price && renderSpecRow('Price', data.specs.price)}
          {(!data.specs?.cpu || !data.specs?.gpu || !data.specs?.ram || !data.specs?.storage) && (
            <div style={{
              padding: '12px',
              textAlign: 'center',
              color: '#ef4444',
              fontSize: '12px',
            }}>
              Some specification data is unavailable
            </div>
          )}
        </div>
      </div>

      {/* Suitability Section */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 'bold' }}>
          Engineering Task Suitability
        </h3>
        <div style={{
          border: `1px solid ${borderColor}`,
          borderRadius: '8px',
          overflow: 'hidden',
        }}>
          {data.suitability?.cad_suitability && renderSuitabilityRow('CAD Design', data.suitability.cad_suitability)}
          {data.suitability?.ai_ml_suitability && renderSuitabilityRow('AI/ML Tasks', data.suitability.ai_ml_suitability)}
          {data.suitability?.robotics_suitability && renderSuitabilityRow('Robotics', data.suitability.robotics_suitability)}
          {data.suitability?.programming_suitability && renderSuitabilityRow('Programming', data.suitability.programming_suitability)}
          {(!data.suitability?.cad_suitability || !data.suitability?.ai_ml_suitability || !data.suitability?.robotics_suitability || !data.suitability?.programming_suitability) && (
            <div style={{
              padding: '12px',
              textAlign: 'center',
              color: '#ef4444',
              fontSize: '12px',
            }}>
              Some suitability data is unavailable
            </div>
          )}
        </div>
      </div>

      {/* Overall Winner */}
      <div style={{
        padding: '16px',
        background: isDark ? '#2d2d2d' : '#f3f4f6',
        borderRadius: '8px',
        marginBottom: '16px',
      }}>
        <div style={{ marginBottom: '12px' }}>
          <strong style={{ fontSize: '14px' }}>Overall Winner:</strong>
          <div style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#10b981',
            marginTop: '4px',
          }}>
            {data.overall_winner}
          </div>
        </div>
        <div style={{
          fontSize: '13px',
          lineHeight: '1.6',
          opacity: 0.9,
        }}>
          {data.reasoning}
        </div>
      </div>
    </div>
  );
}
