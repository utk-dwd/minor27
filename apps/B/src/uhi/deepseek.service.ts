import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { AIAnalysis, UhiContext } from './interfaces/uhi.interface';

const DEEPSEEK_URL = 'https://api.deepseek.com/v1/chat/completions';
const SYSTEM_PROMPT = `You are an urban heat island analyst for Indian cities, trained on CPWD 2024 rates and ISHRAE climate standards. You receive detailed OSM-derived urban fabric data for a specific 1km\u00d71km neighborhood. Your analysis must be specific to the fabric you see, not generic. Return ONLY valid JSON — no markdown, no explanation, no backticks.`;

const FALLBACK: AIAnalysis = {
  area: 'Urban Zone',
  severity: 'Moderate',
  riskLevel: 'Medium \u2013 typical Indian summer conditions',
  peakTime: '2:00 PM \u2013 4:00 PM',
  interventions: [
    { action: 'Plant shade trees along streets', cost: '\u20b9500\u2013\u20b92,000 per sapling', reduction: '2\u20134\u00b0C' },
    { action: 'Install cool roof coating', cost: '\u20b950\u2013\u20b9150 per sq ft', reduction: '3\u20135\u00b0C' },
    { action: 'Create community green spaces', cost: '\u20b9200\u2013\u20b9500 per sq m', reduction: '1\u20133\u00b0C' },
    { action: 'Permeable pavement for parking areas', cost: '\u20b9150\u2013\u20b9300 per sq m', reduction: '1\u20132\u00b0C' },
  ],
  flora: ['Neem', 'Peepal', 'Banyan', 'Kadamba', 'Jamun'],
};

@Injectable()
export class DeepseekService {
  private readonly logger = new Logger(DeepseekService.name);

  async analyze(ctx: UhiContext): Promise<AIAnalysis> {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      this.logger.warn('No DEEPSEEK_API_KEY set, using fallback');
      return FALLBACK;
    }

    const userMessage = `
Analyze this 1km\u00d71km urban neighborhood mapped from OpenStreetMap:

WEATHER
- Current temperature: ${ctx.baseTemp}\u00b0C
- Heat index (Steadman): ${ctx.heatIndex}\u00b0C

URBAN FABRIC (from OpenStreetMap \u2014 real counts)
- Street segments (primary/secondary/tertiary/residential/service): ${ctx.streetCount}
- Buildings: ${ctx.buildingCount}
- Green features (parks, gardens, woodland, trees, grass, recreation ground): ${ctx.greenCount}
- Water features (lakes, rivers, canals, reservoirs, streams): ${ctx.waterCount}

COMPUTED UHI INTENSITY (20\u00d720 grid, normalized 0\u20131)
- Minimum: ${ctx.uhiMin}
- Maximum: ${ctx.uhiMax}
- Average: ${ctx.uhiAvg}
- Hotspot cells (UHI > 0.7): ${Math.round(ctx.hotCellPct * 100)}% of area
${ctx.imd ? `
INDIA METEOROLOGICAL DEPARTMENT (IMD) OFFICIAL DATA
- Sunrise: ${ctx.imd.sunrise ?? 'N/A'} IST
- Sunset: ${ctx.imd.sunset ?? 'N/A'} IST
- Official district warning: ${ctx.imd.heatWarning ?? 'None'}
- Warning color: ${ctx.imd.warningColor ?? 'None'}
${ctx.imd.heatWarning ? '- Use the IMD warning level to validate or override your severity assessment. An official heat wave warning means severity should be at least "High".' : ''}
` : ''}
Return a JSON object matching this interface exactly:
{
  area: string;           // urban zone classification deduced from the fabric (e.g. "Dense informal settlement with scattered parks" or "Low-rise residential with street trees")
  severity: string;       // one of "Low" | "Moderate" | "High" | "Extreme" \u2014 based on heatIndex, UHI range, and fabric
  riskLevel: string;      // one-sentence risk summary referencing specific features (e.g. "High heat stress in the ${Math.round(ctx.hotCellPct * 100)}% hotspot area driven by ${ctx.buildingCount} buildings and only ${ctx.greenCount} green patches")
  peakTime: string;       // expected peak heat time (e.g. "2:00 PM \u2013 4:00 PM")
  interventions: {        // 3\u20135 interventions tailored to the actual fabric counts
    action: string;       // specific action \u2014 if green features are scarce, prioritize greening. If buildings dominate, prioritize cool roofs. Reference counts.
    cost: string;         // estimated cost in \u20b9 (CPWD 2024 rates)
    reduction: string;    // expected \u00b0C reduction
  }[];
  flora: string[];        // 5 Indian native species suitable for this zone and climate
}

IMPORTANT: Your analysis must differ by area. Do not return the same response for every city.
- If greenCount is 0 or very low, prioritize green interventions and mention severe lack of vegetation.
- If buildingCount is very high, focus on cool-roof and reflective-surface interventions.
- If waterCount is > 0, suggest leveraging existing water bodies for cooling corridors.
- If streetCount is high, mention vehicular heat and suggest shaded walkways.
- Reference the actual counts in your area name, risk description, and intervention choices.
`;

    try {
      const { data } = await axios.post(
        DEEPSEEK_URL,
        {
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMessage },
          ],
          response_format: { type: 'json_object' },
          max_tokens: 1536,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );

      const raw = data.choices?.[0]?.message?.content || '';
      const parsed = JSON.parse(raw);

      return {
        area: parsed.area || FALLBACK.area,
        severity: parsed.severity || FALLBACK.severity,
        riskLevel: parsed.riskLevel || FALLBACK.riskLevel,
        peakTime: parsed.peakTime || FALLBACK.peakTime,
        interventions: parsed.interventions || FALLBACK.interventions,
        flora: parsed.flora || FALLBACK.flora,
      };
    } catch (err) {
      this.logger.warn(`DeepSeek failed, using fallback. ${(err as Error).message}`);
      return FALLBACK;
    }
  }
}
