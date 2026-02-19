
export type GearType = 'Cylindrical' | 'Bevel';

export interface GearParameters {
  type: GearType;
  mn: number;       // Normal module (mm) / Outer Transverse Module for Bevel
  z1: number;       // Teeth count pinion
  z2: number;       // Teeth count wheel
  alpha: number;    // Pressure angle (deg)
  beta: number;     // Helix angle (deg)
  b: number;        // Face width (mm)
  x1: number;       // Profile shift pinion
  x2: number;       // Profile shift wheel
  sigma?: number;   // Shaft angle (deg) - usually 90 for Bevel
}

export interface MaterialParameters {
  E: number;        // Elastic modulus (N/mm2)
  nu: number;       // Poisson ratio
  sigmaHlim: number; // Allowable contact stress (MPa)
  sigmaFlim: number; // Allowable bending stress (MPa)
}

export type ApplicationType = 'Uniform' | 'LightShock' | 'ModerateShock' | 'HeavyShock';

export interface LoadParameters {
  torque: number;   // Pinion torque (Nm)
  speed: number;    // Pinion speed (RPM)
  application: ApplicationType; // ISO 6336/10300 Ka Factor mapping
  quality: number;  // Accuracy Grade
}

export interface CalculationResults {
  factors: {
    ka: number;
    kv: number;
    khb: number;
    kha: number;
  };
  geometry: {
    d1: number;
    d2: number;
    da1: number;
    da2: number;
    df1: number;
    df2: number;
    u: number;
    a: number;
    v: number; 
    delta1?: number; // Pitch cone angle pinion
    delta2?: number; // Pitch cone angle wheel
    Re?: number;     // Outer cone distance
  };
  stresses: {
    sigmaH: number;
    sigmaF1: number;
    sigmaF2: number;
    sh: number;
    sf1: number;
    sf2: number;
  };
}
