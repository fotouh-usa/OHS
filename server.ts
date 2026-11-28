// ============================================================================
// IOHSE Full-Stack Server (Express + Vite Middleware + Gemini Search Grounding)
// سرور جستجوی تخصصی برگه‌های SDS/MSDS شرکت تولیدکننده و ترجمه دقیق به فارسی
// ============================================================================

import 'dotenv/config';
import express from 'express';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildCountyMinistryPdfBuffer,
  buildEmployerDefectsPdfBuffer,
  buildHygienePdfBuffer,
  buildLegalOccupationalMedicinePdfBuffer
} from './server/pdfReportGenerator.ts';
import { extractDetailedDefectsFromVersion, extractSummaryRowsFromVersion } from './src/utils/hygieneCalculations.ts';

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '15mb' }));

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

const SDS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    categoryFa: {
      type: Type.STRING,
      description:
        'Must be one of: اسیدها و بازهای خورنده | حلال‌های آلی قابل اشتعال | گازهای سمی و تحت فشار | اکسیدکننده‌ها و گندزداها | روانکارها و سیالات صنعتی'
    },
    sourceVerificationType: {
      type: Type.STRING,
      description: 'Must be one of: manufacturer_official | manufacturer_partial | general_reference'
    },
    originalDocLanguage: {
      type: Type.STRING,
      description: 'Must be one of: en | fa | bilingual'
    },
    translatedFromEnglish: {
      type: Type.BOOLEAN,
      description: 'True if the located manufacturer SDS/MSDS was originally in English and translated into Persian.'
    },
    purityAndAdditiveNotes: {
      type: Type.STRING,
      description:
        'Detailed Persian explanation of this manufacturer specific raw materials, purity grade, base oil/solvent differences, and why generic NIOSH/WHO/CCOHS sheets are not an exact substitute.'
    },
    manufacturerVarianceHighlights: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 5 bullet points in Persian comparing this manufacturer product specs/hazards vs generic references or competing manufacturers.'
    },
    tradeName: { type: Type.STRING },
    chemicalName: { type: Type.STRING },
    casNumber: { type: Type.STRING },
    unNumber: { type: Type.STRING },
    supplier: { type: Type.STRING },
    manufacturerName: { type: Type.STRING },
    storageLocation: { type: Type.STRING },
    hazardClass: { type: Type.STRING },
    sdsRevisionDate: { type: Type.STRING, description: 'ISO YYYY-MM-DD' },
    productLabelSummary: { type: Type.STRING },
    nfpa: {
      type: Type.OBJECT,
      properties: {
        health: { type: Type.INTEGER },
        flammability: { type: Type.INTEGER },
        instability: { type: Type.INTEGER },
        special: { type: Type.STRING }
      },
      required: ['health', 'flammability', 'instability', 'special']
    },
    ghsPictograms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Subset of: corrosive, flammable, toxic, oxidizer, health_hazard, compressed_gas, environment, exclamation, explosive'
    },
    incompatibleWith: { type: Type.ARRAY, items: { type: Type.STRING } },
    firstAidMeasures: { type: Type.STRING },
    ppeRequired: { type: Type.ARRAY, items: { type: Type.STRING } },
    workerSimpleCard: {
      type: Type.OBJECT,
      properties: {
        chemicalName: { type: Type.STRING },
        generalHazards: { type: Type.STRING },
        firstAidSimple: { type: Type.STRING },
        storageAndHandlingSimple: { type: Type.STRING },
        emergencyActionSimple: { type: Type.STRING }
      },
      required: [
        'chemicalName',
        'generalHazards',
        'firstAidSimple',
        'storageAndHandlingSimple',
        'emergencyActionSimple'
      ]
    },
    msds9Sections: {
      type: Type.OBJECT,
      properties: {
        productInfo: { type: Type.STRING },
        hazardousIngredients: { type: Type.STRING },
        physicalProperties: { type: Type.STRING },
        fireAndExplosionHazards: { type: Type.STRING },
        reactivityData: { type: Type.STRING },
        toxicologicalProperties: { type: Type.STRING },
        preventiveMeasures: { type: Type.STRING },
        firstAidMeasures: { type: Type.STRING },
        preparationInfo: { type: Type.STRING }
      },
      required: [
        'productInfo',
        'hazardousIngredients',
        'physicalProperties',
        'fireAndExplosionHazards',
        'reactivityData',
        'toxicologicalProperties',
        'preventiveMeasures',
        'firstAidMeasures',
        'preparationInfo'
      ]
    },
    sds16Sections: {
      type: Type.OBJECT,
      properties: {
        sec01_identification: {
          type: Type.OBJECT,
          properties: {
            ghsIdentifier: { type: Type.STRING },
            otherIdentifiers: { type: Type.STRING },
            recommendedUseAndRestrictions: { type: Type.STRING },
            supplierDetails: { type: Type.STRING },
            emergencyPhone: { type: Type.STRING }
          },
          required: [
            'ghsIdentifier',
            'otherIdentifiers',
            'recommendedUseAndRestrictions',
            'supplierDetails',
            'emergencyPhone'
          ]
        },
        sec02_hazardIdentification: {
          type: Type.OBJECT,
          properties: {
            ghsClassification: { type: Type.STRING },
            ghsLabelElements: { type: Type.STRING },
            otherHazardsNotClassified: { type: Type.STRING }
          },
          required: ['ghsClassification', 'ghsLabelElements', 'otherHazardsNotClassified']
        },
        sec03_composition: {
          type: Type.OBJECT,
          properties: {
            chemicalIdentity: { type: Type.STRING },
            commonNamesSynonyms: { type: Type.STRING },
            casAndUniqueIds: { type: Type.STRING },
            stabilizingAdditivesAndImpurities: { type: Type.STRING },
            mixtureComponents: { type: Type.STRING }
          },
          required: [
            'chemicalIdentity',
            'commonNamesSynonyms',
            'casAndUniqueIds',
            'stabilizingAdditivesAndImpurities',
            'mixtureComponents'
          ]
        },
        sec04_firstAid: {
          type: Type.OBJECT,
          properties: {
            inhalation: { type: Type.STRING },
            eyeContact: { type: Type.STRING },
            skinContact: { type: Type.STRING },
            ingestion: { type: Type.STRING },
            acuteAndDelayedSymptoms: { type: Type.STRING },
            immediateMedicalAttention: { type: Type.STRING }
          },
          required: [
            'inhalation',
            'eyeContact',
            'skinContact',
            'ingestion',
            'acuteAndDelayedSymptoms',
            'immediateMedicalAttention'
          ]
        },
        sec05_fireFighting: {
          type: Type.OBJECT,
          properties: {
            suitableAndUnsuitableExtinguishers: { type: Type.STRING },
            specificChemicalHazards: { type: Type.STRING },
            firefighterProtectiveEquipment: { type: Type.STRING }
          },
          required: [
            'suitableAndUnsuitableExtinguishers',
            'specificChemicalHazards',
            'firefighterProtectiveEquipment'
          ]
        },
        sec06_accidentalRelease: {
          type: Type.OBJECT,
          properties: {
            personalPrecautionsAndEmergency: { type: Type.STRING },
            environmentalPrecautions: { type: Type.STRING },
            containmentAndCleanupMethods: { type: Type.STRING }
          },
          required: [
            'personalPrecautionsAndEmergency',
            'environmentalPrecautions',
            'containmentAndCleanupMethods'
          ]
        },
        sec07_handlingAndStorage: {
          type: Type.OBJECT,
          properties: {
            safeHandlingPrecautions: { type: Type.STRING },
            safeStorageAndIncompatibilities: { type: Type.STRING }
          },
          required: ['safeHandlingPrecautions', 'safeStorageAndIncompatibilities']
        },
        sec08_exposureControlsPpe: {
          type: Type.OBJECT,
          properties: {
            controlParametersOelTlv: { type: Type.STRING },
            engineeringControls: { type: Type.STRING },
            personalProtectiveEquipment: { type: Type.STRING }
          },
          required: [
            'controlParametersOelTlv',
            'engineeringControls',
            'personalProtectiveEquipment'
          ]
        },
        sec09_physicalChemical: {
          type: Type.OBJECT,
          properties: {
            appearance: { type: Type.STRING },
            odor: { type: Type.STRING },
            odorThresholdAndPh: { type: Type.STRING },
            meltingAndFreezingPoint: { type: Type.STRING },
            initialBoilingPointAndRange: { type: Type.STRING },
            flashPoint: { type: Type.STRING },
            evaporationRate: { type: Type.STRING },
            flammabilitySolidGas: { type: Type.STRING },
            explosiveLimitsUpperLower: { type: Type.STRING },
            vaporPressure: { type: Type.STRING },
            vaporDensity: { type: Type.STRING },
            relativeDensity: { type: Type.STRING },
            solubility: { type: Type.STRING },
            partitionCoefficientOctanolWater: { type: Type.STRING },
            autoIgnitionTemp: { type: Type.STRING },
            decompositionTemp: { type: Type.STRING },
            viscosity: { type: Type.STRING }
          },
          required: [
            'appearance',
            'odor',
            'odorThresholdAndPh',
            'meltingAndFreezingPoint',
            'initialBoilingPointAndRange',
            'flashPoint',
            'evaporationRate',
            'flammabilitySolidGas',
            'explosiveLimitsUpperLower',
            'vaporPressure',
            'vaporDensity',
            'relativeDensity',
            'solubility',
            'partitionCoefficientOctanolWater',
            'autoIgnitionTemp',
            'decompositionTemp',
            'viscosity'
          ]
        },
        sec10_stabilityReactivity: {
          type: Type.OBJECT,
          properties: {
            reactivity: { type: Type.STRING },
            chemicalStability: { type: Type.STRING },
            possibilityOfHazardousReactions: { type: Type.STRING },
            conditionsToAvoid: { type: Type.STRING },
            incompatibleMaterials: { type: Type.STRING },
            hazardousDecompositionProducts: { type: Type.STRING }
          },
          required: [
            'reactivity',
            'chemicalStability',
            'possibilityOfHazardousReactions',
            'conditionsToAvoid',
            'incompatibleMaterials',
            'hazardousDecompositionProducts'
          ]
        },
        sec11_toxicology: {
          type: Type.OBJECT,
          properties: {
            likelyRoutesOfExposure: { type: Type.STRING },
            symptomsRelatedToCharacteristics: { type: Type.STRING },
            acuteDelayedAndChronicEffects: { type: Type.STRING },
            numericToxicityMeasures: { type: Type.STRING }
          },
          required: [
            'likelyRoutesOfExposure',
            'symptomsRelatedToCharacteristics',
            'acuteDelayedAndChronicEffects',
            'numericToxicityMeasures'
          ]
        },
        sec12_ecology: {
          type: Type.OBJECT,
          properties: {
            ecotoxicityAquaticTerrestrial: { type: Type.STRING },
            persistenceAndDegradability: { type: Type.STRING },
            bioaccumulativePotential: { type: Type.STRING },
            mobilityInSoil: { type: Type.STRING },
            otherAdverseEffects: { type: Type.STRING }
          },
          required: [
            'ecotoxicityAquaticTerrestrial',
            'persistenceAndDegradability',
            'bioaccumulativePotential',
            'mobilityInSoil',
            'otherAdverseEffects'
          ]
        },
        sec13_disposal: {
          type: Type.OBJECT,
          properties: {
            wasteAndContaminatedPackagingDisposal: { type: Type.STRING }
          },
          required: ['wasteAndContaminatedPackagingDisposal']
        },
        sec14_transport: {
          type: Type.OBJECT,
          properties: {
            unNumber: { type: Type.STRING },
            properShippingName: { type: Type.STRING },
            transportHazardClass: { type: Type.STRING },
            packingGroup: { type: Type.STRING },
            environmentalHazardsMarine: { type: Type.STRING },
            bulkTransport: { type: Type.STRING },
            specialPrecautions: { type: Type.STRING }
          },
          required: [
            'unNumber',
            'properShippingName',
            'transportHazardClass',
            'packingGroup',
            'environmentalHazardsMarine',
            'bulkTransport',
            'specialPrecautions'
          ]
        },
        sec15_regulatory: {
          type: Type.OBJECT,
          properties: {
            safetyHealthEnvironmentalRegulations: { type: Type.STRING }
          },
          required: ['safetyHealthEnvironmentalRegulations']
        },
        sec16_otherInfo: {
          type: Type.OBJECT,
          properties: {
            preparationAndRevisionInfo: { type: Type.STRING },
            additionalNotes: { type: Type.STRING }
          },
          required: ['preparationAndRevisionInfo', 'additionalNotes']
        }
      },
      required: [
        'sec01_identification',
        'sec02_hazardIdentification',
        'sec03_composition',
        'sec04_firstAid',
        'sec05_fireFighting',
        'sec06_accidentalRelease',
        'sec07_handlingAndStorage',
        'sec08_exposureControlsPpe',
        'sec09_physicalChemical',
        'sec10_stabilityReactivity',
        'sec11_toxicology',
        'sec12_ecology',
        'sec13_disposal',
        'sec14_transport',
        'sec15_regulatory',
        'sec16_otherInfo'
      ]
    }
  },
  required: [
    'categoryFa',
    'sourceVerificationType',
    'originalDocLanguage',
    'translatedFromEnglish',
    'purityAndAdditiveNotes',
    'manufacturerVarianceHighlights',
    'tradeName',
    'chemicalName',
    'casNumber',
    'unNumber',
    'supplier',
    'manufacturerName',
    'storageLocation',
    'hazardClass',
    'sdsRevisionDate',
    'productLabelSummary',
    'nfpa',
    'ghsPictograms',
    'incompatibleWith',
    'firstAidMeasures',
    'ppeRequired',
    'workerSimpleCard',
    'msds9Sections',
    'sds16Sections'
  ]
};

app.post('/api/chemicals/manufacturer-sds-search', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(500).json({
        error: 'کلید اتصال به سرویس جستجوی هوشمند (GEMINI_API_KEY) در تنظیمات سرور تعریف نشده است.'
      });
    }

    const {
      productName = '',
      manufacturer = '',
      casOrGrade = '',
      docStandard = 'SDS_16_GHS',
      compareManufacturer = ''
    } = req.body || {};

    const cleanProduct = String(productName).trim();
    const cleanMfg = String(manufacturer).trim();
    const cleanCas = String(casOrGrade).trim();
    const cleanCompare = String(compareManufacturer).trim();

    if (!cleanProduct && !cleanCas) {
      return res.status(400).json({
        error: 'وارد کردن «نام ماده / محصول» یا «کد CAS» برای جستجوی برگه ایمنی الزامی است.'
      });
    }

    const hasManufacturer = cleanMfg.length > 0;
    const subjectLabel = cleanProduct || `CAS ${cleanCas}`;

    // Step 1: Google Search Grounding
    // Mode A (Manufacturer known): Target exact manufacturer SDS/MSDS
    // Mode B (Manufacturer unknown): Cross-search 3 major international chemical safety sites
    const searchPrompt = hasManufacturer
      ? [
          `Search specifically for the official Safety Data Sheet (SDS) or MSDS issued by the manufacturer "${cleanMfg}" for the product "${subjectLabel}"${cleanCas && cleanProduct ? ` (${cleanCas})` : ''}.`,
          `CRITICAL OCCUPATIONAL SAFETY PRINCIPLE: General reference sheets from NIOSH, WHO, or CCOHS are only general guides and must NOT override manufacturer-specific formulation, raw material purity, base oil/solvent grade, additives, flash point, toxicity, or GHS classification.`,
          cleanCompare
            ? `Also compare key differences in base materials, purity, additives, flash point, and hazards between "${cleanMfg}" and "${cleanCompare}" for similar industrial application.`
            : '',
          `Retrieve and summarize ALL details from the manufacturer's SDS/MSDS:`,
          `- Exact product identifier, manufacturer full name, emergency phone, revision date, original document language (English vs Persian)`,
          `- CAS number(s), UN number, exact hazardous ingredients & impurities/additives`,
          `- GHS hazard statements (H-codes), NFPA 704 ratings (Health, Flammability, Instability, Special)`,
          `- Physical & chemical properties (Appearance, Odor, pH, Melting/Boiling/Flash Point, Viscosity, Density, Vapor Pressure, Auto-ignition, Solubility, Explosive Limits)`,
          `- First aid (inhalation, eyes, skin, ingestion), Fire-fighting, Accidental release, Handling & Storage, Exposure Limits (TLV/PEL/OEL), PPE, Stability & Incompatibilities, Toxicology (LD50/LC50), Ecology, Disposal, Transport, Regulatory.`
        ]
          .filter(Boolean)
          .join('\n')
      : [
          `The user does NOT know the exact manufacturer of "${subjectLabel}"${cleanCas && cleanProduct ? ` (CAS/Grade: ${cleanCas})` : ''}.`,
          `Search and cross-verify safety and SDS/MSDS data across these THREE major authoritative international chemical safety websites:`,
          `1. PubChem (NIH / NCBI - site:pubchem.ncbi.nlm.nih.gov): LCSS, GHS classification, H-codes, NFPA 704 diamond, CAS & UN numbers, physical/chemical properties.`,
          `2. NIOSH Pocket Guide / CDC (site:cdc.gov/niosh) and/or ILO International Chemical Safety Cards / WHO (site:ilo.org): Exposure limits (REL, PEL, TLV, IDLH), target organs, PPE, first aid, fire-fighting, spill control.`,
          `3. Sigma-Aldrich / MilliporeSigma (site:sigmaaldrich.com) or ECHA (site:echa.europa.eu) or Fisher Scientific (site:fishersci.com): Complete 16-section GHS SDS baseline including stability/incompatibilities, LD50/LC50 toxicology, ecotoxicity, disposal, and UN transport class/packing group.`,
          cleanCompare
            ? `Also note how commercial formulations from producers like "${cleanCompare}" may vary in purity, stabilizers, or flash point compared to standard pure/reference specs.`
            : '',
          `Retrieve ALL factual details with exact numbers, units, CAS, UN, NFPA 704, H-codes, exposure limits, physical/chemical properties (all 17 SDS Sec 9 parameters), first aid, firefighting, PPE, toxicology, and transport rules from those 3 international sites.`
        ]
          .filter(Boolean)
          .join('\n');

    const groundedRes = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const groundedText = groundedRes.text || '';
    const rawChunks = groundedRes.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sourceReferences: { title: string; uri: string }[] = [];
    const seenUris = new Set<string>();
    for (const ch of rawChunks) {
      const uri = ch?.web?.uri;
      if (uri && !seenUris.has(uri)) {
        seenUris.add(uri);
        sourceReferences.push({
          title: ch?.web?.title || uri,
          uri
        });
      }
    }

    // Step 2: Translate all English SDS/MSDS findings into precise technical Persian and structure into 16-section SDS + 9-section MSDS + Worker Card
    const translatePrompt = hasManufacturer
      ? `
You are a senior Certified Industrial Hygienist (CIH) and Chemical Safety Translator.
Below is the grounded search result for the product "${subjectLabel}" manufactured by "${cleanMfg}"${cleanCas && cleanProduct ? ` (${cleanCas})` : ''}.

GROUNDED SEARCH DATA:
"""
${groundedText}
"""

SOURCE URLS FOUND:
${sourceReferences.map(s => `- ${s.title}: ${s.uri}`).join('\n') || 'None'}

TASK:
1. Extract the exact manufacturer-specific SDS/MSDS facts from the grounded data above.
2. If the original manufacturer document or specifications are in English, TRANSLATE EVERY SINGLE SECTION cleanly and accurately into professional technical Persian (فارسی) while preserving exact numbers, units, CAS numbers, UN codes, H-codes, and manufacturer product codes.
3. Explicitly populate "purityAndAdditiveNotes" and "manufacturerVarianceHighlights" explaining:
   - What raw material purity, base stock, stabilizers, or additives "${cleanMfg}" uses for "${subjectLabel}"
   - Why a generic NIOSH / WHO / CCOHS sheet (or another producer${cleanCompare ? ` like "${cleanCompare}"` : ''}) cannot be blindly assumed identical even when the manufacturing process or application appears the same.
4. Set "sourceVerificationType":
   - "manufacturer_official" if official manufacturer SDS data was found for "${cleanMfg}"
   - "manufacturer_partial" if partial manufacturer/brand specs were combined with chemical identity specs
   - "general_reference" ONLY if no manufacturer-specific SDS could be located and reference chemical data had to be used (state this transparently in purityAndAdditiveNotes!).
5. Keep nfpa scores strictly within 0..4 integers and nfpa.special as "", "W", "OX", or "SA".
6. Ensure sdsRevisionDate is YYYY-MM-DD (prefer exact revision date from manufacturer SDS, or current date ${new Date().toISOString().substring(0, 10)} if unspecified).
7. Keep workerSimpleCard in plain, non-jargon Persian suitable for shop-floor workers (e.g. "یک لیوان آب" instead of technical volume jargon).
8. Ensure ALL 16 SDS sections (including all 17 physical/chemical fields in sec09_physicalChemical) and ALL 9 MSDS sections are thoroughly filled in Persian.
`
      : `
You are a senior Certified Industrial Hygienist (CIH) and Chemical Safety Translator.
The user did NOT provide a manufacturer name, so a cross-site search was conducted across THREE major international chemical safety databases (PubChem/NIH, NIOSH/ILO ICSC, and Sigma-Aldrich/ECHA/Fisher) for "${subjectLabel}"${cleanCas && cleanProduct ? ` (${cleanCas})` : ''}.

GROUNDED SEARCH DATA FROM INTERNATIONAL SITES:
"""
${groundedText}
"""

SOURCE URLS FOUND:
${sourceReferences.map(s => `- ${s.title}: ${s.uri}`).join('\n') || 'None'}

TASK:
1. Synthesize the authoritative safety, hazard, physical-chemical, toxicological, and emergency data from the grounded international sources above.
2. TRANSLATE EVERY SINGLE SECTION cleanly and accurately from English into professional technical Persian (فارسی), preserving exact numbers, units, CAS numbers, UN codes, H-codes, NFPA 704 ratings, and TLV/PEL/IDLH limits. Set "translatedFromEnglish": true and "originalDocLanguage": "en".
3. Set "manufacturerName" and "supplier" to "مرجع ۳ پایگاه بین‌المللی (PubChem / NIOSH-ILO / Sigma-ECHA) — تولیدکننده نامشخص".
4. Set "sourceVerificationType": "general_reference".
5. Explicitly populate "purityAndAdditiveNotes" and "manufacturerVarianceHighlights" in Persian explaining:
   - Which 3 international portals were consulted and synthesized for "${subjectLabel}"
   - Important OHS note: Because the exact manufacturer was not specified, these values reflect international pure/standard reference data; commercial products with different purity, solvents, or additives (or from different manufacturers${cleanCompare ? ` such as "${cleanCompare}"` : ''}) may differ in flash point and hazards, so the producer's own SDS should still be obtained when supplier is identified.
6. Keep nfpa scores strictly within 0..4 integers and nfpa.special as "", "W", "OX", or "SA".
7. Ensure sdsRevisionDate is YYYY-MM-DD (prefer latest reference date or current date ${new Date().toISOString().substring(0, 10)}).
8. Keep workerSimpleCard in plain, non-jargon Persian suitable for shop-floor workers (e.g. "یک لیوان آب" instead of technical volume jargon).
9. Ensure ALL 16 SDS sections (including all 17 physical/chemical fields in sec09_physicalChemical) and ALL 9 MSDS sections are thoroughly filled in Persian.
`;

    const structuredRes = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: translatePrompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: SDS_RESPONSE_SCHEMA
      }
    });

    const parsed = JSON.parse((structuredRes.text || '{}').trim());

    const clampNfpa = (val: unknown): 0 | 1 | 2 | 3 | 4 => {
      const n = Math.round(Number(val));
      if (Number.isNaN(n) || n < 0) return 0;
      if (n > 4) return 4;
      return n as 0 | 1 | 2 | 3 | 4;
    };

    const allowedCategories = [
      'اسیدها و بازهای خورنده',
      'حلال‌های آلی قابل اشتعال',
      'گازهای سمی و تحت فشار',
      'اکسیدکننده‌ها و گندزداها',
      'روانکارها و سیالات صنعتی'
    ];
    const categoryFa = allowedCategories.includes(parsed.categoryFa)
      ? parsed.categoryFa
      : 'روانکارها و سیالات صنعتی';

    const revDate = /^\d{4}-\d{2}-\d{2}$/.test(String(parsed.sdsRevisionDate || ''))
      ? parsed.sdsRevisionDate
      : new Date().toISOString().substring(0, 10);
    const expYear = Number(revDate.slice(0, 4)) + 3;
    const expirationDate = `${Number.isNaN(expYear) ? 2029 : expYear}${revDate.slice(4)}`;

    const specialRaw = String(parsed.nfpa?.special || '').toUpperCase();
    const special: '' | 'W' | 'OX' | 'SA' =
      specialRaw === 'W' || specialRaw === 'OX' || specialRaw === 'SA' ? specialRaw : '';

    const defaultSourceLabel = 'مرجع ۳ پایگاه بین‌المللی (PubChem / NIOSH-ILO / Sigma-ECHA)';

    const template = {
      templateId: `tpl_ai_${Date.now()}`,
      categoryFa,
      recommendedStandard: docStandard === 'MSDS_9' ? 'MSDS_9' : 'SDS_16_GHS',
      item: {
        tradeName: parsed.tradeName || subjectLabel,
        chemicalName: parsed.chemicalName || subjectLabel,
        casNumber: parsed.casNumber || cleanCas || 'مطابق فرمولاسیون مرجع',
        unNumber: parsed.unNumber || 'UN Non-Regulated',
        supplier: hasManufacturer ? parsed.supplier || cleanMfg : defaultSourceLabel,
        manufacturerName: hasManufacturer ? parsed.manufacturerName || cleanMfg : defaultSourceLabel,
        storageLocation: parsed.storageLocation || 'انبار کنترل‌شده مواد شیمیایی',
        quantityKg: 500,
        hazardClass: parsed.hazardClass || 'مطابق طبقه‌بندی GHS',
        nfpa: {
          health: clampNfpa(parsed.nfpa?.health),
          flammability: clampNfpa(parsed.nfpa?.flammability),
          instability: clampNfpa(parsed.nfpa?.instability),
          special
        },
        ghsPictograms:
          Array.isArray(parsed.ghsPictograms) && parsed.ghsPictograms.length > 0
            ? parsed.ghsPictograms
            : ['exclamation'],
        documentStandard: docStandard === 'MSDS_9' ? 'MSDS_9' : 'SDS_16_GHS',
        preparedBy: hasManufacturer
          ? `استخراج و ترجمه تخصصی از SDS شرکت تولیدکننده (${cleanMfg})`
          : 'استخراج و ترجمه فارسی از ۳ پایگاه معتبر بین‌المللی (PubChem / NIOSH-ILO / Sigma-ECHA)',
        employerAccessVerified: true,
        productLabelSummary:
          parsed.productLabelSummary || `${subjectLabel} — ${hasManufacturer ? cleanMfg : defaultSourceLabel}`,
        sdsDocumentUrl: sourceReferences[0]?.uri || undefined,
        sdsRevisionDate: revDate,
        sourceVerificationType: hasManufacturer
          ? parsed.sourceVerificationType || 'manufacturer_partial'
          : 'general_reference',
        originalDocLanguage: parsed.originalDocLanguage || 'en',
        translatedFromEnglish: hasManufacturer ? Boolean(parsed.translatedFromEnglish) : true,
        purityAndAdditiveNotes: parsed.purityAndAdditiveNotes || '',
        manufacturerVarianceHighlights: Array.isArray(parsed.manufacturerVarianceHighlights)
          ? parsed.manufacturerVarianceHighlights
          : [],
        sourceReferences,
        incompatibleWith: Array.isArray(parsed.incompatibleWith) ? parsed.incompatibleWith : [],
        firstAidMeasures: parsed.firstAidMeasures || '',
        ppeRequired: Array.isArray(parsed.ppeRequired) ? parsed.ppeRequired : [],
        expirationDate,
        workerSimpleCard: parsed.workerSimpleCard,
        msds9Sections: parsed.msds9Sections,
        sds16Sections: parsed.sds16Sections
      }
    };

    return res.json({ template, sourceReferences });
  } catch (err: unknown) {
    console.error('[manufacturer-sds-search] Error:', err);
    const message =
      err instanceof Error ? err.message : 'خطا در برقراری ارتباط با سرویس جستجوی تخصصی برگه SDS';
    return res.status(500).json({ error: message });
  }
});

app.post('/api/oh/export-pdf', async (req, res) => {
  try {
    const { version } = req.body || {};
    if (!version || !Array.isArray(version.units)) {
      return res.status(400).json({ error: 'ساختار گزارش بهداشت حرفه‌ای معتبر نیست.' });
    }
    const summaryRows = extractSummaryRowsFromVersion(version);
    const pdfBuffer = await buildHygienePdfBuffer(version, summaryRows);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="OHS-Hygiene-Report-${encodeURIComponent(String(version.yearShamsi || '1402'))}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (err: unknown) {
    console.error('[oh/export-pdf] Error:', err);
    const message = err instanceof Error ? err.message : 'خطا در تولید فایل PDF گزارش';
    return res.status(500).json({ error: message });
  }
});

app.post('/api/oh/export-defects-pdf', async (req, res) => {
  try {
    const { version, capas = [], companyNameFa = 'شرکت کارفرما' } = req.body || {};
    if (!version || !Array.isArray(version.units)) {
      return res.status(400).json({ error: 'داده‌های پایش برای تولید گزارش نواقص معتبر نیست.' });
    }
    const defects = extractDetailedDefectsFromVersion(version);
    const pdfBuffer = await buildEmployerDefectsPdfBuffer(
      version,
      defects,
      Array.isArray(capas) ? capas : [],
      String(companyNameFa)
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="OHS-Employer-Defects-CAPA-${encodeURIComponent(String(version.yearShamsi || '1402'))}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (err: unknown) {
    console.error('[oh/export-defects-pdf] Error:', err);
    const message = err instanceof Error ? err.message : 'خطا در تولید فایل PDF گزارش نواقص کارفرما';
    return res.status(500).json({ error: message });
  }
});

// ============================================================================
// Helper: Parse Data URL into { mimeType, base64Data } for Gemini Vision
// ============================================================================
function parseImageDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

// ============================================================================
// OHM Endpoint 1: Parse Uploaded Electronic Lab / Audiometry / Spirometry Sheet
// ============================================================================
app.post('/api/ohm/parse-document', async (req, res) => {
  try {
    const { imageDataUrl, fileName } = req.body || {};
    const parsedImg = parseImageDataUrl(imageDataUrl);
    if (!parsedImg) {
      return res.status(400).json({ error: 'فایل تصویر یا برگه آزمایشگاهی معتبر ارسال نشده است.' });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'کلید سرور هوش مصنوعی (GEMINI_API_KEY) پیکربندی نشده است؛ لطفاً مقادیر را به‌صورت دستی وارد کنید.'
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          inlineData: {
            mimeType: parsedImg.mimeType,
            data: parsedImg.data
          }
        },
        {
          text: `شما متخصص طب کار و سیستم‌های اطلاعات سلامت (Health Informatics) هستید. این برگه الکترونیکی آزمایشگاهی، ادیومتری، اسپیرومتری یا اپتومتری (نام فایل: ${fileName || 'sheet'}) را با دقت بخوانید و فقط مقادیر واقعی موجود در تصویر را به صورت JSON ساختاریافته استخراج کنید. اگر عددی در تصویر وجود ندارد آن فیلد را خالی یا omitted بگذارید و هرگز عدد جعلی نسازید. تفسیر خلاصه را به زبان فارسی بنویسید.`
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cbc: {
              type: Type.OBJECT,
              properties: {
                wbc: { type: Type.STRING },
                rbc: { type: Type.STRING },
                hb: { type: Type.STRING },
                hct: { type: Type.STRING },
                plt: { type: Type.STRING }
              }
            },
            biochemistry: {
              type: Type.OBJECT,
              properties: {
                fbs: { type: Type.STRING },
                totalChol: { type: Type.STRING },
                ldl: { type: Type.STRING },
                hdl: { type: Type.STRING },
                tg: { type: Type.STRING },
                bun: { type: Type.STRING },
                cr: { type: Type.STRING },
                alt: { type: Type.STRING },
                ast: { type: Type.STRING }
              }
            },
            audiometry: {
              type: Type.OBJECT,
              properties: {
                rightAC: {
                  type: Type.OBJECT,
                  properties: {
                    '250': { type: Type.NUMBER },
                    '500': { type: Type.NUMBER },
                    '1000': { type: Type.NUMBER },
                    '2000': { type: Type.NUMBER },
                    '3000': { type: Type.NUMBER },
                    '4000': { type: Type.NUMBER },
                    '6000': { type: Type.NUMBER },
                    '8000': { type: Type.NUMBER }
                  }
                },
                leftAC: {
                  type: Type.OBJECT,
                  properties: {
                    '250': { type: Type.NUMBER },
                    '500': { type: Type.NUMBER },
                    '1000': { type: Type.NUMBER },
                    '2000': { type: Type.NUMBER },
                    '3000': { type: Type.NUMBER },
                    '4000': { type: Type.NUMBER },
                    '6000': { type: Type.NUMBER },
                    '8000': { type: Type.NUMBER }
                  }
                },
                interpretation: { type: Type.STRING }
              }
            },
            spirometry: {
              type: Type.OBJECT,
              properties: {
                fvcPct: { type: Type.NUMBER },
                fev1Pct: { type: Type.NUMBER },
                fev1FvcPct: { type: Type.NUMBER },
                interpretation: { type: Type.STRING }
              }
            },
            optometry: {
              type: Type.OBJECT,
              properties: {
                acuityRight: { type: Type.STRING },
                acuityLeft: { type: Type.STRING }
              }
            },
            summaryNote: { type: Type.STRING }
          }
        }
      }
    });

    const rawText = response.text || '{}';
    const extracted = JSON.parse(rawText);
    return res.json({ extracted });
  } catch (err: unknown) {
    console.error('[ohm/parse-document] Error:', err);
    const message = err instanceof Error ? err.message : 'خطا در تحلیل هوشمند برگه آزمایشگاهی';
    return res.status(500).json({ error: message });
  }
});

// ============================================================================
// OHM Endpoint 2: Export Official Legal Occupational Health PDF («طب قانون»)
// ============================================================================
app.post('/api/ohm/export-legal-pdf', async (req, res) => {
  try {
    const { exam, companyNameFa = 'شرکت کارفرما', includeClinicalPages = false } = req.body || {};
    if (!exam || !exam.employeeName) {
      return res.status(400).json({ error: 'اطلاعات پرونده پزشکی شاغل برای تولید PDF معتبر نیست.' });
    }
    const pdfBuffer = await buildLegalOccupationalMedicinePdfBuffer(
      exam,
      String(companyNameFa),
      Boolean(includeClinicalPages)
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="Legal-OHM-${encodeURIComponent(String(exam.legalTrackingCode || exam.id || 'dossier'))}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (err: unknown) {
    console.error('[ohm/export-legal-pdf] Error:', err);
    const message = err instanceof Error ? err.message : 'خطا در تولید فایل PDF رسمی طب قانون';
    return res.status(500).json({ error: message });
  }
});

// ============================================================================
// County Health Center Endpoint: Export Ministry-Ready Aggregated PDF
// ============================================================================
app.post('/api/county/export-ministry-pdf', async (req, res) => {
  try {
    const { snapshot } = req.body || {};
    if (!snapshot || !Array.isArray(snapshot.enterprises)) {
      return res.status(400).json({ error: 'داده‌های تجمیعی گزارش شهرستان معتبر نیست.' });
    }
    const pdfBuffer = await buildCountyMinistryPdfBuffer(snapshot);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="County-Ministry-Report-${encodeURIComponent(String(snapshot.periodType || 'quarterly'))}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (err: unknown) {
    console.error('[county/export-ministry-pdf] Error:', err);
    const message = err instanceof Error ? err.message : 'خطا در تولید گزارش PDF وزارتخانه';
    return res.status(500).json({ error: message });
  }
});

// ============================================================================
// ERG Endpoint: Analyze Uploaded Worker Posture Photo (REBA/RULA/ROSA/OWAS/QEC)
// ============================================================================
app.post('/api/ergo/analyze-photo', async (req, res) => {
  try {
    const { imageDataUrl, method = 'REBA', jobTitle = '', workshopName = '', loadKg = 0, taskContext = '' } = req.body || {};
    const parsedImg = parseImageDataUrl(imageDataUrl);
    if (!parsedImg) {
      return res.status(400).json({ error: 'تصویر پرسنل به‌درستی ارسال نشده است.' });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'سرویس تحلیل تصویر هوش مصنوعی (GEMINI_API_KEY) پیکربندی نشده است.'
      });
    }

    const allowedPhotoMethods = new Set(['REBA', 'RULA', 'ROSA', 'OWAS', 'QEC']);
    const chosenMethod = allowedPhotoMethods.has(String(method)) ? String(method) : 'REBA';

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          inlineData: {
            mimeType: parsedImg.mimeType,
            data: parsedImg.data
          }
        },
        {
          text: `شما متخصص ارشد ارگونومی صنعتی و بهداشت حرفه‌ای هستید. این تصویر شاغل در حین انجام کار را دقیقاً بر اساس استاندارد ${chosenMethod} ارزیابی کنید.
اطلاعات زمینه: عنوان شغل: ${jobTitle} | واحد: ${workshopName} | وزن بار/ابزار: ${loadKg} کیلوگرم | شرح وظیفه: ${taskContext || 'کار صنعتی/اداری'}.
زوایای تقریبی مفاصل (گردن، تنه، بازو، ساعد، مچ، پاها) را از تصویر برآورد کرده، نمره دقیق استاندارد ${chosenMethod}، سطح اقدام (۱ تا ۴)، سطح ریسک (low/medium/high/very_high)، امتیاز تفکیکی بخش‌های بدن، تحلیل بیومکانیکی و ۳ تا ۴ پیشنهاد اصلاحی مهندسی/اداری کاملاً کاربردی به زبان فارسی ارائه دهید.`
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rawScore: { type: Type.NUMBER },
            actionLevel: { type: Type.INTEGER },
            riskCategory: {
              type: Type.STRING,
              description: 'One of: low | medium | high | very_high'
            },
            jointAnglesSummary: { type: Type.STRING },
            postureDescription: { type: Type.STRING },
            segmentScores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  segmentFa: { type: Type.STRING },
                  score: { type: Type.NUMBER }
                },
                required: ['segmentFa', 'score']
              }
            },
            correctiveProposals: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: [
            'rawScore',
            'actionLevel',
            'riskCategory',
            'jointAnglesSummary',
            'postureDescription',
            'segmentScores',
            'correctiveProposals'
          ]
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const bodySegmentScores: Record<string, number> = {};
    if (Array.isArray(parsed.segmentScores)) {
      for (const item of parsed.segmentScores) {
        if (item?.segmentFa && typeof item.score === 'number') {
          bodySegmentScores[item.segmentFa] = item.score;
        }
      }
    }

    const validRisks = new Set(['low', 'medium', 'high', 'very_high']);
    return res.json({
      analysis: {
        method: chosenMethod,
        rawScore: Number(parsed.rawScore) || 1,
        actionLevel: Math.min(4, Math.max(1, Number(parsed.actionLevel) || 1)),
        riskCategory: validRisks.has(parsed.riskCategory) ? parsed.riskCategory : 'medium',
        jointAnglesSummary: parsed.jointAnglesSummary || '',
        postureDescription: parsed.postureDescription || '',
        bodySegmentScores,
        correctiveProposals:
          Array.isArray(parsed.correctiveProposals) && parsed.correctiveProposals.length > 0
            ? parsed.correctiveProposals
            : ['بهسازی ارگونومیک ایستگاه کار و آموزش پوسچر صحیح']
      }
    });
  } catch (err: unknown) {
    console.error('[ergo/analyze-photo] Error:', err);
    const message = err instanceof Error ? err.message : 'خطا در تحلیل ارگونومی تصویر پرسنل';
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IOHSE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
