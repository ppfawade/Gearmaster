
import React, { useState, useEffect } from 'react';
import { Settings, Layers, Activity, FileText, RotateCcw, Zap } from 'lucide-react';
import { GearParameters, MaterialParameters, LoadParameters, CalculationResults, GearType } from './types';
import { GearEngine } from './services/gearEngine';
import { GearScene } from './components/ThreeGear';

const App: React.FC = () => {
  const [gear, setGear] = useState<GearParameters>({
    type: 'Cylindrical',
    mn: 2.5,
    z1: 17,
    z2: 45,
    alpha: 20,
    beta: 0,
    b: 25,
    x1: 0.25,
    x2: 0,
    sigma: 90
  });

  const [mat, setMat] = useState<MaterialParameters>({
    E: 210000,
    nu: 0.3,
    sigmaHlim: 1100,
    sigmaFlim: 450,
  });

  const [load, setLoad] = useState<LoadParameters>({
    torque: 150,
    speed: 1500,
    application: 'LightShock',
    quality: 6,
  });

  const [results, setResults] = useState<CalculationResults | null>(null);
  const [activeTab, setActiveTab] = useState<'geo' | 'mat' | 'load'>('geo');

  useEffect(() => {
    const res = GearEngine.calculate(gear, mat, load);
    setResults(res);
  }, [gear, mat, load]);

  const handleInputChange = (category: string, field: string, value: any) => {
    if (category === 'gear') setGear(prev => ({ ...prev, [field]: value }));
    if (category === 'mat') setMat(prev => ({ ...prev, [field]: value }));
    if (category === 'load') setLoad(prev => ({ ...prev, [field]: value }));
  };

  const resetParams = () => {
    setGear({ type: 'Cylindrical', mn: 2.5, z1: 17, z2: 45, alpha: 20, beta: 0, b: 25, x1: 0.25, x2: 0, sigma: 90 });
    setMat({ E: 210000, nu: 0.3, sigmaHlim: 1100, sigmaFlim: 450 });
    setLoad({ torque: 150, speed: 1500, application: 'LightShock', quality: 6 });
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-white text-slate-800">
      <header className="flex items-center justify-between px-8 py-5 bg-white border-b border-slate-100 z-10">
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 p-2.5 rounded-lg text-white shadow-lg shadow-slate-200">
            <Settings size={22} />
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-slate-900 uppercase italic">GearMaster <span className="text-blue-600 not-italic">6336/10300</span></h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Multi-Standard Analysis Engine</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex bg-slate-100 p-1 rounded-full">
            {(['Cylindrical', 'Bevel'] as GearType[]).map(t => (
              <button 
                key={t}
                onClick={() => handleInputChange('gear', 'type', t)}
                className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full transition-all ${gear.type === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button onClick={resetParams} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest"><RotateCcw size={14}/> Clear</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-full text-xs font-bold hover:bg-blue-600 transition-all uppercase tracking-widest shadow-xl active:scale-95"><FileText size={14}/> Report</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 bg-slate-50 border-r border-slate-100 flex flex-col">
          <div className="flex p-2 gap-1">
            {['geo', 'mat', 'load'].map((t: any) => (
              <button key={t} onClick={() => setActiveTab(t)} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-md transition-all ${activeTab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {activeTab === 'geo' && (
              <div className="space-y-5">
                <InputGroup label={gear.type === 'Bevel' ? 'Outer Module (met)' : 'Normal Module (mn)'} value={gear.mn} onChange={(v) => handleInputChange('gear', 'mn', parseFloat(v))} unit="mm" step={0.1} />
                <div className="grid grid-cols-2 gap-4">
                  <InputGroup label="z1" value={gear.z1} onChange={(v) => handleInputChange('gear', 'z1', parseInt(v))} unit="" />
                  <InputGroup label="z2" value={gear.z2} onChange={(v) => handleInputChange('gear', 'z2', parseInt(v))} unit="" />
                </div>
                <InputGroup label="Face Width (b)" value={gear.b} onChange={(v) => handleInputChange('gear', 'b', parseFloat(v))} unit="mm" />
                {gear.type === 'Bevel' && <InputGroup label="Shaft Angle (Σ)" value={gear.sigma || 90} onChange={(v) => handleInputChange('gear', 'sigma', parseFloat(v))} unit="°" />}
                <div className="grid grid-cols-2 gap-4">
                  <InputGroup label="Pressure (α)" value={gear.alpha} onChange={(v) => handleInputChange('gear', 'alpha', parseFloat(v))} unit="°" />
                  <InputGroup label="Helix (β)" value={gear.beta} onChange={(v) => handleInputChange('gear', 'beta', parseFloat(v))} unit="°" />
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-4 shadow-sm">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2"><Layers size={14} className="text-blue-500" /> Shift</h4>
                   <InputGroup label="x1" value={gear.x1} onChange={(v) => handleInputChange('gear', 'x1', parseFloat(v))} unit="" step={0.01} />
                   <InputGroup label="x2" value={gear.x2} onChange={(v) => handleInputChange('gear', 'x2', parseFloat(v))} unit="" step={0.01} />
                </div>
              </div>
            )}
            {activeTab === 'mat' && (
              <div className="space-y-5">
                <InputGroup label="Modulus (E)" value={mat.E} onChange={(v) => handleInputChange('mat', 'E', parseFloat(v))} unit="MPa" />
                <InputGroup label="Allowable Contact" value={mat.sigmaHlim} onChange={(v) => handleInputChange('mat', 'sigmaHlim', parseFloat(v))} unit="MPa" />
                <InputGroup label="Allowable Bending" value={mat.sigmaFlim} onChange={(v) => handleInputChange('mat', 'sigmaFlim', parseFloat(v))} unit="MPa" />
              </div>
            )}
            {activeTab === 'load' && (
              <div className="space-y-5">
                <InputGroup label="Torque (T1)" value={load.torque} onChange={(v) => handleInputChange('load', 'torque', parseFloat(v))} unit="Nm" />
                <InputGroup label="Speed (n1)" value={load.speed} onChange={(v) => handleInputChange('load', 'speed', parseFloat(v))} unit="RPM" />
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Application</label>
                  <select value={load.application} onChange={(e) => handleInputChange('load', 'application', e.target.value)} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900 outline-none">
                    <option value="Uniform">Uniform</option>
                    <option value="LightShock">Light Shock</option>
                    <option value="ModerateShock">Moderate Shock</option>
                    <option value="HeavyShock">Heavy Shock</option>
                  </select>
                </div>
              </div>
            )}
          </div>
          <div className="p-6 bg-slate-900 text-white flex flex-col gap-3 rounded-t-3xl shadow-2xl">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Analysis Summary</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 uppercase font-bold">Min SF</span>
                <span className={`text-xl font-black ${results && Math.min(results.stresses.sh, results.stresses.sf1) < 1.0 ? 'text-rose-500' : 'text-emerald-400'}`}>
                  {results ? Math.min(results.stresses.sh, results.stresses.sf1).toFixed(2) : '---'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 uppercase font-bold">Status</span>
                <span className="text-[10px] font-black uppercase tracking-tighter leading-none mt-2">
                  {results && Math.min(results.stresses.sh, results.stresses.sf1) < 1.0 ? 'REDESIGN' : 'OPTIMAL'}
                </span>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-10 overflow-y-auto flex flex-col gap-10">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-10 min-h-[600px]">
            <div className="xl:col-span-3">
              {results && <GearScene gear={gear} results={results} />}
            </div>
            <div className="flex flex-col gap-8">
               <div className="space-y-4">
                 <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 border-b border-slate-100 pb-2">Mesh Data</h3>
                 <div className="space-y-2">
                   {gear.type === 'Bevel' ? (
                     <>
                       <ResultRow label="Cone Dist (Re)" value={results?.geometry.Re} unit="mm" />
                       <ResultRow label="Cone Pinion (δ1)" value={results?.geometry.delta1} unit="°" />
                       <ResultRow label="Cone Wheel (δ2)" value={results?.geometry.delta2} unit="°" />
                     </>
                   ) : (
                     <ResultRow label="Center Dist (A)" value={results?.geometry.a} unit="mm" weight="bold" />
                   )}
                   <ResultRow label="v (Velocity)" value={results?.geometry.v} unit="m/s" />
                   <ResultRow label="Ratio" value={results?.geometry.u} unit="" />
                 </div>
               </div>
               <div className="space-y-4">
                 <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 border-b border-slate-100 pb-2">ISO Factors</h3>
                 <div className="space-y-2">
                   <ResultRow label="Ka (Application)" value={results?.factors.ka} unit="" />
                   <ResultRow label="Kv (Dynamic)" value={results?.factors.kv} unit="" />
                   <ResultRow label="KHb (Face Load)" value={results?.factors.khb} unit="" />
                 </div>
               </div>
               <div className="mt-auto p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                 <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic italic font-bold">
                   {gear.type === 'Bevel' ? 'Calculated according to ISO 10300 Standards' : 'Calculated according to ISO 6336 Standards'}
                 </p>
               </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10">
            <ModernSafetyCard label="Contact Stress" value={results?.stresses.sh || 0} stress={results?.stresses.sigmaH || 0} limit={mat.sigmaHlim} />
            <ModernSafetyCard label="Root Stress (P)" value={results?.stresses.sf1 || 0} stress={results?.stresses.sigmaF1 || 0} limit={mat.sigmaFlim} />
            <ModernSafetyCard label="Root Stress (W)" value={results?.stresses.sf2 || 0} stress={results?.stresses.sigmaF2 || 0} limit={mat.sigmaFlim} />
          </div>
        </main>
      </div>
    </div>
  );
};

const InputGroup: React.FC<{ label: string; value: number; onChange: (v: string) => void; unit: string; min?: number; max?: number; step?: number }> = ({ label, value, onChange, unit, step }) => (
  <div className="flex flex-col gap-2">
    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</label>
    <div className="relative group">
      <input type="number" value={value} onChange={(e) => onChange(e.target.value)} step={step || 1} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all mono shadow-sm" />
      {unit && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-300 pointer-events-none">{unit}</span>}
    </div>
  </div>
);

const ResultRow: React.FC<{ label: string; value?: number; unit: string; weight?: string }> = ({ label, value, unit, weight }) => (
  <div className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
    <div className="flex items-center gap-1.5">
      <span className={`text-[11px] ${weight === 'bold' ? 'font-black text-slate-900' : 'font-bold text-slate-600'} mono`}>{value !== undefined ? value.toFixed(3) : '---'}</span>
      {unit && <span className="text-[8px] text-slate-300 font-black uppercase">{unit}</span>}
    </div>
  </div>
);

const ModernSafetyCard: React.FC<{ label: string; value: number; stress: number; limit: number }> = ({ label, value, stress, limit }) => {
  const isSafe = value >= 1.0;
  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all group">
      <div className="flex justify-between items-center mb-6">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 group-hover:text-blue-500 transition-colors">{label}</h4>
        <div className={`px-2 py-1 rounded-md text-[9px] font-black ${isSafe ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{isSafe ? 'PASS' : 'FAIL'}</div>
      </div>
      <div className="flex items-baseline gap-2 mb-8">
        <span className={`text-5xl font-black tracking-tighter ${isSafe ? 'text-slate-900' : 'text-rose-500'}`}>{value.toFixed(2)}</span>
        <span className="text-[10px] font-black text-slate-300 uppercase">S.F.</span>
      </div>
      <div className="space-y-4">
        <div className="flex justify-between text-[10px] font-bold"><span className="text-slate-400">Stress</span><span className="text-slate-900">{stress.toFixed(1)} MPa</span></div>
        <div className="relative h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
          <div className={`absolute h-full transition-all duration-500 ${isSafe ? 'bg-slate-900' : 'bg-rose-500'}`} style={{ width: `${Math.min(100, (stress / limit) * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}

export default App;
