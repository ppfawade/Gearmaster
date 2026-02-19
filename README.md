# GearMaster: High-Precision Gear Transmission Analytical Engine

## Abstract
GearMaster is a specialized engineering application designed for the analytical verification of gear load capacity according to **ISO 6336:2006** (Cylindrical Gears) and **ISO 10300** (Bevel Gears). By integrating a deterministic mathematical solver with a real-time WebGL-based 3D visualization suite, the tool provides mechanical engineers with immediate feedback on the safety factors ($S_H, S_F$) of power transmission systems.

---

## 1. Engineering Standards & Mathematical Framework

### 1.1 Cylindrical Gear Analysis (ISO 6336)
The engine evaluates the load capacity based on two primary failure modes:

#### A. Surface Durability (Pitting)
The contact stress $\sigma_H$ is calculated using the Hertzian pressure formula modified by influence factors:
$$\sigma_H = Z_H Z_E Z_\epsilon Z_\beta \sqrt{\frac{F_t}{d_1 b} \frac{u+1}{u} K_A K_V K_{H\beta} K_{H\alpha}}$$
Where:
- **$Z_H$**: Zone factor (accounts for tooth flank curvature).
- **$Z_E$**: Elasticity factor (material properties $E, \nu$).
- **$u$**: Gear ratio ($z_2/z_1$).
- **$K_A, K_V$**: Application and Dynamic factors.

#### B. Tooth Root Strength (Bending)
Root stress $\sigma_F$ evaluates the risk of fatigue breakage at the tooth fillet:
$$\sigma_F = \frac{F_t}{b m_n} Y_F Y_S Y_\beta K_A K_V K_{F\beta} K_{F\alpha}$$
- **$Y_F$**: Form factor (Tooth shape influence).
- **$Y_S$**: Stress correction factor (Fillet sensitivity).

### 1.2 Bevel Gear Analysis (ISO 10300)
For bevel transmissions, the engine utilizes the **Virtual Gear Method** (Tredgold’s Approximation).
- **Pitch Cone Angle ($\delta$):** $\tan \delta_1 = \frac{\sin \Sigma}{u + \cos \Sigma}$
- **Virtual Tooth Count ($z_v$):** $z_v = \frac{z}{\cos \delta}$
This allows the mapping of bevel geometry onto an equivalent cylindrical gear at the mean cone distance for strength calculation.

---

## 2. Technical Architecture

### 2.1 Geometry Engine (TypeScript)
The analytical core implements a deterministic procedural approach:
- **Involute Generation:** Uses the parametric equation $x = r_b(\cos\phi + \phi\sin\phi)$ to generate accurate tooth profiles.
- **Taper Logic:** For bevel gears, the engine calculates the convergence toward the common apex using a 3D Frustum projection.

### 2.2 Visualization (Three.js / React Fiber)
The UI provides a "Lite-CAD" aesthetic:
- **Materials:** High-contrast matte shaders with sharp edge detection using the `Edges` helper.
- **Lighting:** Multi-point procedural lighting (Hemisphere + Directional) to simulate a technical studio environment without external HDRI dependencies.

---

## 3. Deployment & Scalability
The application is architected as a pure ESM (ECMAScript Module) solution.
- **Import Maps:** Leverages browser-native module resolution for high performance.
- **Static Assets:** Optimized for edge delivery via Vercel.

### Deployment Instructions
1. Clone the repository.
2. Ensure `index.html` and `index.tsx` are in the root.
3. Deploy directly to Vercel (Configuration handled via `vercel.json`).

---

## 4. Disclaimer
This tool is intended for engineering reference and educational purposes. While it follows ISO standards, final production designs should be verified using full-suite FEA (Finite Element Analysis) and dedicated software like KISSsoft or AGMA-standard tools.

---
**Author:** Senior Mechanical Engineer & Full-Stack Architect  
**Version:** 2.4.0 (ISO 10300 Expanded)
