'use client';

export const dynamic = 'force-dynamic';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface EvaluateData {
  overall_suitability_score: number;
  estimated_remaining_lifespan_years: number;
  demanding_courses_ahead: string[];
  recommended_upgrades: string[];
  replacement_necessary: boolean;
  reasoning: string;
  curriculum_requirements: {
    cpu_intensity: string;
    gpu_intensity: string;
    required_ram_gb: number;
    required_storage_gb: number;
  };
  your_specs: {
    cpu: string;
    ram_gb: number;
    gpu: string;
    storage_gb: number;
  };
}

export default function UpgradeTimelineWidget() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const data = getToolOutput<EvaluateData>();

  if (!isReady || !data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading evaluation...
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

  const isDark = theme === 'dark';
  const bgColor = isDark ? '#1a1a1a' : '#ffffff';
  const textColor = isDark ? '#ffffff' : '#000000';
  const borderColor = isDark ? '#333333' : '#e5e7eb';

  const getSuitabilityColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getSuitabilityLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  return (
    <div style={{
      padding: '24px',
      background: bgColor,
      color: textColor,
    }}>
      <h2 style={{ margin: '0 0 24px 0', fontSize: '24px', fontWeight: 'bold' }}>
        Laptop Suitability Assessment
      </h2>

      {/* Overall Score Card */}
      <div style={{
        padding: '20px',
        background: isDark ? '#2d2d2d' : '#f3f4f6',
        borderRadius: '12px',
        marginBottom: '24px',
        border: `2px solid ${getSuitabilityColor(data.overall_suitability_score)}`,
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px',
          marginBottom: '16px',
        }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '8px' }}>
              Overall Suitability
            </div>
            <div style={{
              fontSize: '48px',
              fontWeight: 'bold',
              color: getSuitabilityColor(data.overall_suitability_score),
            }}>
              {data.overall_suitability_score}%
            </div>
            <div style={{
              fontSize: '14px',
              fontWeight: 'bold',
              marginTop: '4px',
              color: getSuitabilityColor(data.overall_suitability_score),
            }}>
              {getSuitabilityLabel(data.overall_suitability_score)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '8px' }}>
              Estimated Remaining Lifespan
            </div>
            <div style={{
              fontSize: '48px',
              fontWeight: 'bold',
              color: '#3b82f6',
            }}>
              {data.estimated_remaining_lifespan_years}
            </div>
            <div style={{
              fontSize: '14px',
              marginTop: '4px',
            }}>
              years
            </div>
          </div>
        </div>

        {/* Replacement Status */}
        <div style={{
          padding: '12px',
          background: data.replacement_necessary ? '#fee2e2' : '#dcfce7',
          color: data.replacement_necessary ? '#991b1b' : '#166534',
          borderRadius: '6px',
          fontSize: '13px',
          fontWeight: 'bold',
        }}>
          {data.replacement_necessary ? '⚠️ Replacement Recommended' : '✓ No Replacement Needed'}
        </div>
      </div>

      {/* Reasoning */}
      <div style={{
        padding: '16px',
        background: isDark ? '#2d2d2d' : '#f3f4f6',
        borderRadius: '8px',
        marginBottom: '24px',
        fontSize: '13px',
        lineHeight: '1.6',
      }}>
        <strong>Assessment:</strong> {data.reasoning}
      </div>

      {/* Your Specs vs Requirements */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 'bold' }}>
          Specifications Comparison
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '12px',
        }}>
          {/* CPU */}
          <div style={{
            padding: '12px',
            border: `1px solid ${borderColor}`,
            borderRadius: '8px',
          }}>
            <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '8px' }}>CPU</div>
            <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>
              Your: {data.your_specs.cpu}
            </div>
            <div style={{
              fontSize: '11px',
              opacity: 0.7,
              padding: '8px',
              background: isDark ? '#1a1a1a' : '#f9fafb',
              borderRadius: '4px',
            }}>
              Intensity: {data.curriculum_requirements.cpu_intensity}
            </div>
          </div>

          {/* GPU */}
          <div style={{
            padding: '12px',
            border: `1px solid ${borderColor}`,
            borderRadius: '8px',
          }}>
            <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '8px' }}>GPU</div>
            <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>
              Your: {data.your_specs.gpu}
            </div>
            <div style={{
              fontSize: '11px',
              opacity: 0.7,
              padding: '8px',
              background: isDark ? '#1a1a1a' : '#f9fafb',
              borderRadius: '4px',
            }}>
              Intensity: {data.curriculum_requirements.gpu_intensity}
            </div>
          </div>

          {/* RAM */}
          <div style={{
            padding: '12px',
            border: `1px solid ${borderColor}`,
            borderRadius: '8px',
          }}>
            <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '8px' }}>RAM</div>
            <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>
              Your: {data.your_specs.ram_gb}GB
            </div>
            <div style={{
              fontSize: '11px',
              opacity: 0.7,
              padding: '8px',
              background: isDark ? '#1a1a1a' : '#f9fafb',
              borderRadius: '4px',
            }}>
              Required: {data.curriculum_requirements.required_ram_gb}GB
            </div>
          </div>

          {/* Storage */}
          <div style={{
            padding: '12px',
            border: `1px solid ${borderColor}`,
            borderRadius: '8px',
          }}>
            <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '8px' }}>Storage</div>
            <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>
              Your: {data.your_specs.storage_gb}GB
            </div>
            <div style={{
              fontSize: '11px',
              opacity: 0.7,
              padding: '8px',
              background: isDark ? '#1a1a1a' : '#f9fafb',
              borderRadius: '4px',
            }}>
              Required: {data.curriculum_requirements.required_storage_gb}GB
            </div>
          </div>
        </div>
      </div>

      {/* Demanding Courses */}
      {data.demanding_courses_ahead && data.demanding_courses_ahead.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 'bold' }}>
            Demanding Courses Ahead
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
          }}>
            {data.demanding_courses_ahead.map((course, index) => (
              <div
                key={index}
                style={{
                  padding: '12px',
                  background: isDark ? '#2d2d2d' : '#fef3c7',
                  border: `1px solid ${isDark ? '#444' : '#fcd34d'}`,
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
              >
                ⚠️ {course}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Upgrades */}
      {data.recommended_upgrades && data.recommended_upgrades.length > 0 && (
        <div>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 'bold' }}>
            Recommended Upgrades
          </h3>
          <div style={{
            display: 'grid',
            gap: '8px',
          }}>
            {data.recommended_upgrades.map((upgrade, index) => (
              <div
                key={index}
                style={{
                  padding: '12px',
                  background: isDark ? '#2d2d2d' : '#dbeafe',
                  border: `1px solid ${isDark ? '#444' : '#93c5fd'}`,
                  borderRadius: '6px',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <span style={{ marginTop: '2px' }}>💡</span>
                <span>{upgrade}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
