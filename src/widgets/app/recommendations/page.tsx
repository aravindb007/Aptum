'use client';

export const dynamic = 'force-dynamic';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface Laptop {
  laptop_name: string;
  price_inr: number;
  performance_score: number;
  value_for_money_score: number;
  expected_usability_years: number;
  why_recommended: string;
  supports_subjects: string[];
  advantages: string[];
  limitations: string[];
  imageUrl: string;
  specs: {
    cpu: string;
    gpu: string;
    ram_gb: number;
    storage_gb: number;
    display: string;
    battery_hours: number;
    weight_kg: number;
  };
}

interface RecommendationsData {
  university: string;
  branch: string;
  year: number;
  budget: number;
  recommendations: Laptop[];
  curriculum_summary: {
    subjects: string[];
    software_tools: string[];
    workload: string;
  } | null;
}

export default function RecommendationsWidget() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const data = getToolOutput<RecommendationsData>();

  if (!isReady || !data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading recommendations...
      </div>
    );
  }

  if (!data.recommendations || data.recommendations.length === 0) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        No laptops found within your budget. Please increase budget or check available options.
      </div>
    );
  }

  const isDark = theme === 'dark';
  const bgColor = isDark ? '#1a1a1a' : '#ffffff';
  const textColor = isDark ? '#ffffff' : '#000000';
  const borderColor = isDark ? '#333333' : '#e5e7eb';

  return (
    <div style={{
      padding: '24px',
      background: bgColor,
      color: textColor,
    }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 'bold' }}>
          Laptop Recommendations
        </h2>
        <p style={{ margin: 0, fontSize: '14px', opacity: 0.7 }}>
          {data.university} • {data.branch} • Year {data.year} • Budget: ₹{data.budget.toLocaleString()}
        </p>
      </div>

      {data.curriculum_summary && (
        <div style={{
          marginBottom: '24px',
          padding: '16px',
          background: isDark ? '#2d2d2d' : '#f3f4f6',
          borderRadius: '8px',
          fontSize: '13px',
        }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>Curriculum Workload:</p>
          <p style={{ margin: 0, opacity: 0.8 }}>{data.curriculum_summary.workload}</p>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
      }}>
        {data.recommendations.map((laptop, index) => (
          <div
            key={index}
            style={{
              border: `1px solid ${borderColor}`,
              borderRadius: '12px',
              overflow: 'hidden',
              background: bgColor,
              transition: 'all 0.3s ease',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              cursor: 'pointer',
            }}
          >
            {/* Image */}
            <div style={{
              width: '100%',
              height: '200px',
              background: isDark ? '#2d2d2d' : '#f3f4f6',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {laptop.imageUrl ? (
                <img
                  src={laptop.imageUrl}
                  alt={laptop.laptop_name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <div style={{ fontSize: '48px', opacity: 0.3 }}>💻</div>
              )}
            </div>

            {/* Content */}
            <div style={{ padding: '16px' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 'bold' }}>
                {laptop.laptop_name}
              </h3>

              {/* Price and Scores */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '12px',
                fontSize: '13px',
              }}>
                <div style={{
                  padding: '8px',
                  background: isDark ? '#2d2d2d' : '#f3f4f6',
                  borderRadius: '6px',
                }}>
                  <div style={{ opacity: 0.7, marginBottom: '4px' }}>Price</div>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#3b82f6' }}>
                    ₹{laptop.price_inr.toLocaleString()}
                  </div>
                </div>
                <div style={{
                  padding: '8px',
                  background: isDark ? '#2d2d2d' : '#f3f4f6',
                  borderRadius: '6px',
                }}>
                  <div style={{ opacity: 0.7, marginBottom: '4px' }}>Usability</div>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#10b981' }}>
                    {laptop.expected_usability_years}y
                  </div>
                </div>
              </div>

              {/* Score Bars */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '12px' }}>
                    <span>Performance</span>
                    <span style={{ fontWeight: 'bold' }}>{laptop.performance_score}%</span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '6px',
                    background: isDark ? '#2d2d2d' : '#e5e7eb',
                    borderRadius: '3px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${laptop.performance_score}%`,
                      height: '100%',
                      background: '#3b82f6',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '12px' }}>
                    <span>Value for Money</span>
                    <span style={{ fontWeight: 'bold' }}>{laptop.value_for_money_score}%</span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '6px',
                    background: isDark ? '#2d2d2d' : '#e5e7eb',
                    borderRadius: '3px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${laptop.value_for_money_score}%`,
                      height: '100%',
                      background: '#10b981',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                </div>
              </div>

              {/* Reasoning */}
              <div style={{
                padding: '12px',
                background: isDark ? '#2d2d2d' : '#f3f4f6',
                borderRadius: '6px',
                fontSize: '12px',
                marginBottom: '12px',
                lineHeight: '1.5',
              }}>
                <strong>Why recommended:</strong> {laptop.why_recommended}
              </div>

              {/* Specs */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                fontSize: '11px',
                marginBottom: '12px',
              }}>
                <div>
                  <div style={{ opacity: 0.7 }}>CPU</div>
                  <div style={{ fontWeight: 'bold' }}>{laptop.specs.cpu}</div>
                </div>
                <div>
                  <div style={{ opacity: 0.7 }}>GPU</div>
                  <div style={{ fontWeight: 'bold' }}>{laptop.specs.gpu}</div>
                </div>
                <div>
                  <div style={{ opacity: 0.7 }}>RAM</div>
                  <div style={{ fontWeight: 'bold' }}>{laptop.specs.ram_gb}GB</div>
                </div>
                <div>
                  <div style={{ opacity: 0.7 }}>Storage</div>
                  <div style={{ fontWeight: 'bold' }}>{laptop.specs.storage_gb}GB</div>
                </div>
              </div>

              {/* Advantages and Limitations */}
              <div style={{ fontSize: '12px' }}>
                <div style={{ marginBottom: '8px' }}>
                  <strong style={{ color: '#10b981' }}>✓ Advantages:</strong>
                  <ul style={{ margin: '4px 0 0 0', paddingLeft: '16px' }}>
                    {(laptop.advantages ?? []).map((adv, i) => (
                      <li key={i} style={{ margin: '2px 0' }}>{adv}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong style={{ color: '#f59e0b' }}>⚠ Limitations:</strong>
                  <ul style={{ margin: '4px 0 0 0', paddingLeft: '16px' }}>
                    {(laptop.limitations ?? []).map((lim, i) => (
                      <li key={i} style={{ margin: '2px 0' }}>{lim}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
