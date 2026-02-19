
import { GearParameters, MaterialParameters, LoadParameters, CalculationResults, ApplicationType } from '../types';

export class GearEngine {
  private static getKa(type: ApplicationType): number {
    const table: Record<ApplicationType, number> = {
      'Uniform': 1.0,
      'LightShock': 1.25,
      'ModerateShock': 1.5,
      'HeavyShock': 1.85
    };
    return table[type];
  }

  static calculate(
    gear: GearParameters,
    mat: MaterialParameters,
    load: LoadParameters
  ): CalculationResults {
    if (gear.type === 'Bevel') {
      return this.calculateBevel(gear, mat, load);
    }
    return this.calculateCylindrical(gear, mat, load);
  }

  private static calculateCylindrical(gear: GearParameters, mat: MaterialParameters, load: LoadParameters): CalculationResults {
    const { mn, z1, z2, alpha, beta, b, x1, x2 } = gear;
    const alphaRad = (alpha * Math.PI) / 180;
    const betaRad = (beta * Math.PI) / 180;

    const mt = mn / Math.cos(betaRad);
    const alphaT = Math.atan(Math.tan(alphaRad) / Math.cos(betaRad));

    const d1 = mt * z1;
    const d2 = mt * z2;
    const u = z2 / z1;
    const a = (d1 + d2) / 2;
    const v = (Math.PI * d1 * load.speed) / 60000;

    const da1 = d1 + 2 * mn * (1 + x1);
    const da2 = d2 + 2 * mn * (1 + x2);
    const df1 = d1 - 2.5 * mn + 2 * mn * x1;
    const df2 = d2 - 2.5 * mn + 2 * mn * x2;

    const Ft = (2000 * load.torque) / d1;

    const Ka = this.getKa(load.application);
    const Kv = 1.0 + (0.015 * v * Math.sqrt(z1 / 50)) * (load.quality / 6);
    const KHb = 1.0 + 0.1 * (b / d1);
    const KHa = 1.1;

    const ZE = Math.sqrt(1 / (Math.PI * ((1 - mat.nu ** 2) / mat.E + (1 - mat.nu ** 2) / mat.E)));
    const ZH = Math.sqrt((2 * Math.cos(betaRad) * Math.cos(alphaT)) / (Math.pow(Math.sin(alphaT), 2) * Math.cos(alphaT)));

    const sigmaH = ZH * ZE * Math.sqrt((Ft / (d1 * b)) * ((u + 1) / u)) * Math.sqrt(Ka * Kv * KHb * KHa);
    const sh = mat.sigmaHlim / sigmaH;

    const zv1 = z1 / Math.pow(Math.cos(betaRad), 3);
    const YF1 = 2.0 + (10.0 / zv1); 
    const YS1 = 1.2 + (3.5 / zv1);
    const YBeta = 1 - (beta / 120);

    const sigmaF1 = (Ft / (b * mn)) * YF1 * YS1 * YBeta * Ka * Kv * KHb * KHa;
    const sf1 = mat.sigmaFlim / sigmaF1;

    const zv2 = z2 / Math.pow(Math.cos(betaRad), 3);
    const YF2 = 2.0 + (10.0 / zv2);
    const YS2 = 1.2 + (3.5 / zv2);
    const sigmaF2 = (Ft / (b * mn)) * YF2 * YS2 * YBeta * Ka * Kv * KHb * KHa;
    const sf2 = mat.sigmaFlim / sigmaF2;

    return {
      factors: { ka: Ka, kv: Kv, khb: KHb, kha: KHa },
      geometry: { d1, d2, da1, da2, df1, df2, u, a, v },
      stresses: { sigmaH, sigmaF1, sigmaF2, sh, sf1, sf2 }
    };
  }

  private static calculateBevel(gear: GearParameters, mat: MaterialParameters, load: LoadParameters): CalculationResults {
    const { mn, z1, z2, alpha, beta, b, x1, x2, sigma = 90 } = gear;
    const alphaRad = (alpha * Math.PI) / 180;
    const betaRad = (beta * Math.PI) / 180;
    const sigmaRad = (sigma * Math.PI) / 180;

    // Pitch Cone Angles (ISO 10300)
    const delta1 = Math.atan(Math.sin(sigmaRad) / ((z2 / z1) + Math.cos(sigmaRad)));
    const delta2 = sigmaRad - delta1;

    // Outer Reference Diameters
    const de1 = mn * z1;
    const de2 = mn * z2;
    const Re = de1 / (2 * Math.sin(delta1)); // Outer cone distance

    // Mean Reference Diameters (Strength based on dm)
    const dm1 = de1 * (1 - 0.5 * b / Re);
    const dm2 = de2 * (1 - 0.5 * b / Re);
    const u = z2 / z1;
    const v = (Math.PI * dm1 * load.speed) / 60000;

    // Virtual Teeth Count (zv)
    const zv1 = z1 / Math.cos(delta1);
    const zv2 = z2 / Math.cos(delta2);

    // Geometry results
    const geometry = {
      d1: de1, d2: de2, 
      da1: de1 + 2 * mn * Math.cos(delta1), 
      da2: de2 + 2 * mn * Math.cos(delta2),
      df1: de1 - 2.5 * mn * Math.cos(delta1),
      df2: de2 - 2.5 * mn * Math.cos(delta2),
      u, a: 0, v,
      delta1: delta1 * 180 / Math.PI,
      delta2: delta2 * 180 / Math.PI,
      Re
    };

    // Strength (Simplified ISO 10300-2/3)
    const Ft = (2000 * load.torque) / dm1;
    const Ka = this.getKa(load.application);
    const Kv = 1.0 + (0.012 * v * Math.sqrt(zv1 / 50)) * (load.quality / 6);
    const KHb = 1.25; // Typical for bevel
    const KHa = 1.1;

    const ZE = Math.sqrt(1 / (Math.PI * ((1 - mat.nu ** 2) / mat.E + (1 - mat.nu ** 2) / mat.E)));
    const ZH = 2.0; // Simplified Bevel Zone Factor

    const sigmaH = ZH * ZE * Math.sqrt((Ft / (dm1 * b)) * ((u + 1) / u)) * Math.sqrt(Ka * Kv * KHb * KHa);
    const sh = mat.sigmaHlim / sigmaH;

    const YF1 = 2.0 + (10.0 / zv1);
    const YS1 = 1.2 + (3.5 / zv1);
    const sigmaF1 = (Ft / (b * mn)) * YF1 * YS1 * Ka * Kv * KHb * KHa;
    const sf1 = mat.sigmaFlim / sigmaF1;

    const YF2 = 2.0 + (10.0 / zv2);
    const YS2 = 1.2 + (3.5 / zv2);
    const sigmaF2 = (Ft / (b * mn)) * YF2 * YS2 * Ka * Kv * KHb * KHa;
    const sf2 = mat.sigmaFlim / sigmaF2;

    return {
      factors: { ka: Ka, kv: Kv, khb: KHb, kha: KHa },
      geometry,
      stresses: { sigmaH, sigmaF1, sigmaF2, sh, sf1, sf2 }
    };
  }
}
