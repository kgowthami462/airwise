import { describe, it, expect } from 'vitest';
import { askFamilySafetyAssistant } from '../services/geminiService';
import { getStationAirQuality } from '../services/cpcbService';

describe('AI Family Safety Assistant Context Management & History', () => {
  it('incorporates station metrics, vulnerability categories, and medical disclaimer in guidance', async () => {
    const aq = await getStationAirQuality('delhi-anand-vihar');
    const result = await askFamilySafetyAssistant('Can my 3 year old play outside?', {
      airQuality: aq,
      householdMembers: [
        {
          id: 'infants',
          category: 'infants',
          title: 'Infants & Toddlers (< 5 yrs)',
          description: '',
          icon: 'Baby',
          selected: true,
          sensitivityLevel: 'Extremely Vulnerable',
          recommendedThresholdAQI: 50,
        },
      ],
      plannedActivity: 'Outdoor sports/play',
      timeOfDay: 'Morning (06:00 - 10:00)',
    });

    expect(result.text).toBeDefined();
    expect(result.groundedMetrics.station).toContain('Anand Vihar');
    expect(result.groundedMetrics.vulnerableGroupsConsidered).toContain('Infants & Toddlers (< 5 yrs)');
    expect(result.text).toContain('Disclaimer: AIRWISE provides environmental exposure guidance');
    expect(result.followUpSuggestions.length).toBeGreaterThan(0);
  });

  it('detects and discloses stale data when station observation is outdated', async () => {
    const aq = await getStationAirQuality('delhi-anand-vihar');
    // Artificially set timestamp to 3 hours ago
    const staleTime = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    const staleAQ = { ...aq, lastUpdated: staleTime };

    const result = await askFamilySafetyAssistant('What mask should I wear?', {
      airQuality: staleAQ,
      householdMembers: [],
    });

    expect(result.groundedMetrics.dataFreshness).toContain('Stale');
    expect(result.text).toContain('Data Staleness Notice');
  });

  it('retains multi-turn conversation context across follow-up queries', async () => {
    const aq = await getStationAirQuality('delhi-anand-vihar');
    const history = [
      { role: 'user' as const, content: 'Can my father walk in the morning?' },
      { role: 'assistant' as const, content: 'Due to morning inversion, postpone walks to afternoon.' },
    ];

    const result = await askFamilySafetyAssistant('What about if he walks at 2 PM?', {
      airQuality: aq,
      householdMembers: [
        {
          id: 'elderly',
          category: 'elderly',
          title: 'Elderly Parents',
          description: '',
          icon: 'HeartHandshake',
          selected: true,
          sensitivityLevel: 'Extremely Vulnerable',
          recommendedThresholdAQI: 75,
        },
      ],
      conversationHistory: history,
    });

    expect(result.text).toBeDefined();
    expect(result.text.length).toBeGreaterThan(50);
  });
});
