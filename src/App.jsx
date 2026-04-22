import React, { useState, useEffect } from 'react';
import PipeVisualiser from './components/PipeVisualiser';
import TankVisualiser from './components/TankVisualiser';
import EquationsModal from './components/EquationsModal';
import { motion, AnimatePresence } from 'framer-motion';
import { Pipette, Container, FileText, Download, Calculator, Info, ToggleLeft, ToggleRight, AlertTriangle } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const App = () => {
  const [activeTab, setActiveTab] = useState('pipe');
  const [calcError, setCalcError] = useState(null);
  
  // --- Pipe Sizing State ---
  const [pipeData, setPipeData] = useState({
    flowrate: 10,
    diameter: 100,
    velocity: 1.273,
    locked: 'velocity'
  });

  useEffect(() => {
    try {
      calculatePipe();
      setCalcError(null);
    } catch (error) {
      console.error('Pipe calculation error:', error);
      setCalcError('Error in pipe calculations. Please check inputs.');
    }
  }, [pipeData.flowrate, pipeData.diameter, pipeData.velocity, pipeData.locked]);

  const calculatePipe = () => {
    let { flowrate, diameter, velocity, locked } = pipeData;
    const Q = Math.max(0, parseFloat(flowrate) || 0);
    const D = Math.max(0, parseFloat(diameter) || 0);
    const V = Math.max(0, parseFloat(velocity) || 0);

    if (locked === 'velocity') {
      const area = Math.PI * Math.pow((D / 1000) / 2, 2);
      const calculatedV = area > 0 ? Math.min(100, (Q / 1000) / area) : 0;
      setPipeData(prev => ({ ...prev, velocity: calculatedV }));
    } else if (locked === 'flowrate') {
      const area = Math.PI * Math.pow((D / 1000) / 2, 2);
      const calculatedQ = Math.min(10000, (V * area) * 1000);
      setPipeData(prev => ({ ...prev, flowrate: calculatedQ }));
    } else if (locked === 'diameter') {
      const calculatedD = V > 0 ? Math.min(2000, Math.sqrt(((Q / 1000) / V) / Math.PI) * 2 * 1000) : 0;
      setPipeData(prev => ({ ...prev, diameter: calculatedD }));
    }
  };

  // --- Tank Sizing State ---
  const [tankInputs, setTankInputs] = useState({
    velocity: 1.5,
    pumpedOutletDiameter: 0.2,
    tankDiameter: 5.0,
    workingVolume: 100,
    overflowPipeSize: 0.3,
    freeboard: 0.5,
    heightToCL: 0.6,
    gravity: 9.81,
    overflowFlowrate: 0.05,
    cd: 0.61
  });

  const [includeOverflow, setIncludeOverflow] = useState(false);
  const [showEquations, setShowEquations] = useState(false);

  const [tankResults, setTankResults] = useState({
    froudeNumber: 0,
    submergence: 0,
    tankArea: 0,
    workingVolumeHeight: 0,
    overflowHead: 0,
    totalHeight: 0
  });

  useEffect(() => {
    try {
      const { velocity, pumpedOutletDiameter, tankDiameter, workingVolume, overflowPipeSize, freeboard, heightToCL, gravity, overflowFlowrate, cd } = tankInputs;
      
      const vel = Math.max(0, parseFloat(velocity) || 0);
      const pod = Math.max(0.01, parseFloat(pumpedOutletDiameter) || 0.01);
      const td = Math.max(0.1, parseFloat(tankDiameter) || 0.1);
      const wv = Math.max(0, parseFloat(workingVolume) || 0);
      const ops = Math.max(0.01, parseFloat(overflowPipeSize) || 0.01);
      const fb = Math.max(0, parseFloat(freeboard) || 0);
      const hcl = Math.max(0, parseFloat(heightToCL) || 0);
      const g = Math.max(1, parseFloat(gravity) || 9.81);
      const ofr = Math.max(0, parseFloat(overflowFlowrate) || 0);
      const coeff = Math.max(0.1, parseFloat(cd) || 0.61);
      
      const FD = g > 0 && pod > 0 ? vel / Math.sqrt(g * pod) : 0;
      const sDRatio = 1 + (2.3 * FD);
      const submergence = Math.min(10, sDRatio * pod);
      const tankArea = Math.PI * Math.pow(td / 2, 2);
      const workingVolumeHeight = tankArea > 0 ? Math.min(50, wv / tankArea) : 0;
      
      const orificeArea = Math.PI * Math.pow(ops / 2, 2);
      const overflowHead = includeOverflow && coeff > 0 && orificeArea > 0 && g > 0 ? Math.min(10, Math.pow(ofr / (coeff * orificeArea), 2) / (2 * g)) : 0;
      
      const totalHeight = Math.min(100, hcl + submergence + workingVolumeHeight + (includeOverflow ? overflowHead : 0) + fb);

      setTankResults({
        froudeNumber: FD,
        submergence,
        tankArea,
        workingVolumeHeight,
        overflowHead,
        totalHeight
      });
      setCalcError(null);
    } catch (error) {
      console.error('Tank calculation error:', error);
      setCalcError('Error in tank calculations. Please check inputs.');
    }
  }, [tankInputs, includeOverflow]);

  const handleExport = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    // Page 1: Dashboard
    const dashboardElement = document.getElementById(activeTab === 'pipe' ? 'panel-pipe' : 'panel-tank');
    const canvas1 = await html2canvas(dashboardElement, { 
      scale: 2,
      backgroundColor: '#0f172a', // Match app background
      logging: false,
      useCORS: true
    });
    const imgData1 = canvas1.toDataURL('image/png');
    const imgProps1 = pdf.getImageProperties(imgData1);
    const renderHeight1 = (imgProps1.height * pdfWidth) / imgProps1.width;
    pdf.addImage(imgData1, 'PNG', 0, 0, pdfWidth, renderHeight1);

    // Page 2: Workings and Analysis (only for Tank Sizing as requested "Review workings")
    if (activeTab === 'tank') {
      pdf.addPage();
      const workingsElement = document.getElementById('export-workings');
      
      // Temporarily show the hidden element for capture
      workingsElement.style.display = 'block';
      
      // Give it a moment to render if needed
      await new Promise(r => setTimeout(r, 100));

      const canvas2 = await html2canvas(workingsElement, { 
        scale: 2,
        backgroundColor: '#0f172a',
        logging: false,
        useCORS: true,
        allowTaint: true,
        // Remove height constraints to let it capture full element
        scrollY: -window.scrollY,
        windowWidth: 1000,
        windowHeight: workingsElement.offsetHeight + 200
      });
      
      workingsElement.style.display = 'none';
      
      const imgData2 = canvas2.toDataURL('image/png');
      const imgProps2 = pdf.getImageProperties(imgData2);
      const renderHeight2 = (imgProps2.height * pdfWidth) / imgProps2.width;
      
      // If content is significantly taller than a page, we scale it or it might bleed.
      // JS PDF will handle the height provided.
      pdf.addImage(imgData2, 'PNG', 0, 0, pdfWidth, renderHeight2);
    }

    pdf.save(`Engineering_Report_${activeTab}_${new Date().getTime()}.pdf`);
  };

  // Reusable Input Field Component for Cleaner Code
  const InputRow = ({ label, value, onChange, disabled = false }) => (
    <div className="flex flex-col">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</label>
      <input 
        type="number" 
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100' : 'hover:border-slate-300'}`}
      />
    </div>
  );

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><path d="M8 12h8M12 8v8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div className="logo-text">Hydro<span>Sizer</span></div>
            <div className="logo-sub">Engineering suite</div>
          </div>
        </div>
        <button className="export-btn" onClick={handleExport}>
          <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Export report
        </button>
      </header>

      <div className="tabs">
        <button className={`tab ${activeTab === 'pipe' ? 'active' : ''}`} onClick={() => setActiveTab('pipe')}>
          <svg viewBox="0 0 24 24"><path d="M3 12h18M3 6h18M3 18h18" stroke-linecap="round"/></svg>
          Pipe sizing
        </button>
        <button className={`tab ${activeTab === 'tank' ? 'active' : ''}`} onClick={() => setActiveTab('tank')}>
          <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18" stroke-linecap="round"/></svg>
          Tank sizing
        </button>
      </div>

      <div id="panel-pipe" style={{display: activeTab === 'pipe' ? 'block' : 'none'}}>
        <div className="grid-3">
          <div className="card">
            <div className="card-header">
              <div className="card-header-dot"></div>
              <span className="card-title">Hydraulic parameters</span>
            </div>

            <div className="input-group">
              <div className="input-label">Flowrate (Q) — l/s</div>
              <div className="input-row">
                <div className="input-wrap">
                  <input type="number" id="p-q" value={parseFloat(pipeData.flowrate).toFixed(3)} onChange={(e) => setPipeData({...pipeData, flowrate: parseFloat(e.target.value) || 0})} disabled={pipeData.locked === 'flowrate'} />
                </div>
                <button className={`lock-btn ${pipeData.locked === 'flowrate' ? 'locked' : ''}`} onClick={() => setPipeData({...pipeData, locked: 'flowrate'})} title="Calculate flowrate">
                  <svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke-linecap="round"/></svg>
                </button>
              </div>
            </div>

            <div className="input-group">
              <div className="input-label">Pipe diameter (D) — mm</div>
              <div className="input-row">
                <div className="input-wrap">
                  <input type="number" id="p-d" value={parseFloat(pipeData.diameter).toFixed(0)} onChange={(e) => setPipeData({...pipeData, diameter: parseFloat(e.target.value) || 0})} disabled={pipeData.locked === 'diameter'} />
                </div>
                <button className={`lock-btn ${pipeData.locked === 'diameter' ? 'locked' : ''}`} onClick={() => setPipeData({...pipeData, locked: 'diameter'})} title="Calculate diameter">
                  <svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke-linecap="round"/></svg>
                </button>
              </div>
            </div>

            <div className="input-group" style={{marginBottom:0}}>
              <div className="input-label">Velocity (v) — m/s</div>
              <div className="input-row">
                <div className="input-wrap">
                  <input type="number" id="p-v" value={parseFloat(pipeData.velocity).toFixed(3)} onChange={(e) => setPipeData({...pipeData, velocity: parseFloat(e.target.value) || 0})} disabled={pipeData.locked === 'velocity'} />
                </div>
                <button className={`lock-btn ${pipeData.locked === 'velocity' ? 'locked' : ''}`} onClick={() => setPipeData({...pipeData, locked: 'velocity'})} title="Calculate velocity">
                  <svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke-linecap="round"/></svg>
                </button>
              </div>
            </div>
          </div>

          <div className="viz-card" id="pipe-viz">
            <PipeVisualiser 
              flowrate={parseFloat(pipeData.flowrate)} 
              diameter={parseFloat(pipeData.diameter)} 
              velocity={parseFloat(pipeData.velocity)} 
            />
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-header-dot"></div>
              <span className="card-title">Calculation engine</span>
            </div>
            <div className="section-label">Active formula</div>
            <div className="formula-block" id="formula-display">
              {pipeData.locked === 'velocity' ? 'v = Q / A\nA = π × (D / 2000)²' : pipeData.locked === 'flowrate' ? 'Q = v × A\nA = π × (D / 2000)²' : 'D = √((4×Q) / (π×v)) × 1000'}
            </div>
            <div className="section-label" style={{marginTop:'1rem'}}>Live variables</div>
            <div className="var-grid">
              <div className="var-chip">
                <div className="var-chip-label">Area A</div>
                <div className="var-chip-val" id="out-area">{(Math.PI * Math.pow((pipeData.diameter / 1000) / 2, 2)).toFixed(6)} m²</div>
              </div>
              <div className="var-chip">
                <div className="var-chip-label">Flowrate Q</div>
                <div className="var-chip-val" id="out-q">{(pipeData.flowrate / 1000).toFixed(6)} m³/s</div>
              </div>
              <div className="var-chip">
                <div className="var-chip-label">Velocity v</div>
                <div className="var-chip-val" id="out-v">{pipeData.velocity} m/s</div>
              </div>
              <div className="var-chip">
                <div className="var-chip-label">Diameter D</div>
                <div className="var-chip-val" id="out-d">{(pipeData.diameter / 1000).toFixed(3)} m</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="panel-tank" style={{display: activeTab === 'tank' ? 'block' : 'none'}} className={activeTab === 'tank' ? '' : 'panel-hidden'}>
        <div className="grid-3">
          <div style={{display:'flex',flexDirection:'column',gap:'1rem'}}>
            <div className="card">
              <div className="card-header">
                <div className="card-header-dot"></div>
                <span className="card-title">Tank geometry</span>
              </div>
              <div className="input-group">
                <div className="input-label">Tank diameter — m</div>
                <input type="number" id="t-td" value={parseFloat(tankInputs.tankDiameter).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, tankDiameter: parseFloat(e.target.value) || 0})} />
              </div>
              <div className="input-group">
                <div className="input-label">Working volume — m³</div>
                <input type="number" id="t-wv" value={parseFloat(tankInputs.workingVolume).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, workingVolume: parseFloat(e.target.value) || 0})} />
              </div>
              <div className="input-group">
                <div className="input-label">Freeboard — m</div>
                <input type="number" id="t-fb" value={parseFloat(tankInputs.freeboard).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, freeboard: parseFloat(e.target.value) || 0})} />
              </div>
              <div className="input-group" style={{marginBottom:0}}>
                <div className="input-label">Height to C/L — m</div>
                <input type="number" id="t-hcl" value={parseFloat(tankInputs.heightToCL).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, heightToCL: parseFloat(e.target.value) || 0})} />
              </div>
            </div>
            <div className="card">
              <div className="card-header">
                <div className="card-header-dot"></div>
                <span className="card-title">Pump & flow</span>
              </div>
              <div className="input-group">
                <div className="input-label">Outlet velocity — m/s</div>
                <input type="number" id="t-vel" value={parseFloat(tankInputs.velocity).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, velocity: parseFloat(e.target.value) || 0})} />
              </div>
              <div className="input-group" style={{marginBottom:0}}>
                <div className="input-label">Outlet diameter — m</div>
                <input type="number" id="t-pod" value={parseFloat(tankInputs.pumpedOutletDiameter).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, pumpedOutletDiameter: parseFloat(e.target.value) || 0})} />
              </div>
            </div>
          </div>

          <div className="viz-card" id="tank-viz">
            <TankVisualiser data={{ ...tankInputs, ...tankResults }} />
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:'1rem'}}>
            <div className="card">
              <div className="card-header">
                <div className="card-header-dot"></div>
                <span className="card-title">Results</span>
              </div>
              <div className="hero-metric">
                <div className="hero-num"><span id="t-total">{tankResults.totalHeight.toFixed(3)}</span><span className="hero-unit">m</span></div>
                <div className="hero-label">Min. overall height</div>
              </div>
              <div className="metrics-2">
                <div className="metric-sm">
                  <div className="metric-sm-val" id="t-wvh">{tankResults.workingVolumeHeight.toFixed(3)}m</div>
                  <div className="metric-sm-label">Working height</div>
                </div>
                <div className="metric-sm">
                  <div className="metric-sm-val" id="t-sub">{tankResults.submergence.toFixed(3)}m</div>
                  <div className="metric-sm-label">Submergence</div>
                </div>
              </div>
              <button className="action-btn" onClick={() => setShowEquations(true)}>
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3" stroke-linecap="round"/></svg>
                Review workings
              </button>
            </div>
            <div className="card">
              <div className="toggle-row">
                <span className="card-title" style={{fontSize:'12px',fontWeight:'500',textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--color-text-secondary)'}}>Overflow system</span>
                <button className={`toggle-pill ${includeOverflow ? 'on' : 'off'}`} id="overflow-toggle" onClick={() => setIncludeOverflow(!includeOverflow)}>{includeOverflow ? 'Enabled' : 'Disabled'}</button>
              </div>
              {includeOverflow ? (
                <div id="overflow-inputs">
                  <div className="input-group">
                    <div className="input-label">Overflow diameter — m</div>
                    <input type="number" id="t-ops" value={parseFloat(tankInputs.overflowPipeSize).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, overflowPipeSize: parseFloat(e.target.value) || 0})} />
                  </div>
                  <div className="input-group" style={{marginBottom:0}}>
                    <div className="input-label">Design flowrate — l/s</div>
                    <input type="number" id="t-ofr" value={parseFloat(tankInputs.overflowFlowrate).toFixed(2)} onChange={(e) => setTankInputs({...tankInputs, overflowFlowrate: parseFloat(e.target.value) || 0})} />
                  </div>
                </div>
              ) : (
                <div id="overflow-empty" className="empty-state">High level overflow bypassed</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <EquationsModal 
        isOpen={showEquations} 
        onClose={() => setShowEquations(false)} 
        data={{ ...tankInputs, ...tankResults }} 
        includeOverflow={includeOverflow} 
      />

      {/* Hidden container for PDF Export Page 2 */}
      <div id="export-workings" style={{ 
        position: 'absolute', 
        left: '-9999px', 
        top: 0, 
        width: '1000px', // Fixed width for consistent scaling
        padding: '60px', // Increased padding
        background: '#0f172a',
        color: 'white',
        display: 'none',
        height: 'auto',
        minHeight: '1414px' // A4 Aspect Ratio roughly
      }}>
        <div style={{ borderBottom: '2px solid #3b82f6', paddingBottom: '20px', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>HydroSizer Engineering Report</h1>
          <p style={{ color: '#94a3b8' }}>Detailed Workings & Analysis Summary</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
          <div>
            <h2 style={{ fontSize: '18px', color: '#3b82f6', marginBottom: '15px', borderLeft: '4px solid #3b82f6', paddingLeft: '10px' }}>Analysis Summary</h2>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px' }}>
              <p style={{ marginBottom: '8px' }}><strong>Status:</strong> <span style={{ color: '#10b981' }}>Calculation Complete</span></p>
              <p style={{ marginBottom: '8px' }}><strong>Total Tank Height:</strong> {tankResults.totalHeight.toFixed(3)} m</p>
              <p style={{ marginBottom: '8px' }}><strong>Operating Capacity:</strong> {tankInputs.workingVolume} m³</p>
              <p style={{ marginBottom: '8px' }}><strong>Safety Margin:</strong> {tankInputs.freeboard} m (Freeboard)</p>
              <p><strong>Vortex Protection:</strong> {tankResults.submergence.toFixed(3)} m (Min. Submergence)</p>
            </div>
          </div>
          <div>
            <h2 style={{ fontSize: '18px', color: '#3b82f6', marginBottom: '15px', borderLeft: '4px solid #3b82f6', paddingLeft: '10px' }}>Design Parameters</h2>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px' }}>
              <p style={{ marginBottom: '8px' }}>Tank Diameter: {tankInputs.tankDiameter} m</p>
              <p style={{ marginBottom: '8px' }}>Outlet Velocity: {tankInputs.velocity} m/s</p>
              <p>Outlet Diameter: {tankInputs.pumpedOutletDiameter} m</p>
            </div>
          </div>
        </div>

        <h2 style={{ fontSize: '18px', color: '#3b82f6', marginBottom: '15px', borderLeft: '4px solid #3b82f6', paddingLeft: '10px' }}>Mathematical Workings</h2>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '8px', fontFamily: 'monospace', marginBottom: '40px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: '14px' }}>1. Froude Number (FD)</h3>
            <p style={{ color: '#e2e8f0' }}>FD = V / √(g * D) = {tankInputs.velocity} / √({tankInputs.gravity} * {tankInputs.pumpedOutletDiameter}) = {tankResults.froudeNumber.toFixed(3)}</p>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: '14px' }}>2. Submergence (S)</h3>
            <p style={{ color: '#e2e8f0' }}>S = D * (1 + 2.3 * FD) = {tankInputs.pumpedOutletDiameter} * (1 + 2.3 * {tankResults.froudeNumber.toFixed(3)}) = {tankResults.submergence.toFixed(3)} m</p>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: '14px' }}>3. Tank Area (A)</h3>
            <p style={{ color: '#e2e8f0' }}>A = π * (D/2)² = π * ({tankInputs.tankDiameter}/2)² = {tankResults.tankArea.toFixed(3)} m²</p>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: '14px' }}>4. Working Height (Hw)</h3>
            <p style={{ color: '#e2e8f0' }}>Hw = Volume / Area = {tankInputs.workingVolume} / {tankResults.tankArea.toFixed(3)} = {tankResults.workingVolumeHeight.toFixed(3)} m</p>
          </div>
          {includeOverflow && (
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: '14px' }}>5. Overflow Head (Ho)</h3>
              <p style={{ color: '#e2e8f0' }}>Ho = (Q / (Cd * Ao))² / (2g)<br/>
              Ao = π * ({tankInputs.overflowPipeSize}/2)² = {(Math.PI * Math.pow(tankInputs.overflowPipeSize / 2, 2)).toFixed(6)} m²<br/>
              Ho = ({tankInputs.overflowFlowrate} / ({tankInputs.cd} * {(Math.PI * Math.pow(tankInputs.overflowPipeSize / 2, 2)).toFixed(6)}))² / (2 * {tankInputs.gravity}) = {tankResults.overflowHead.toFixed(3)} m</p>
            </div>
          )}
          <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ fontWeight: 'bold', color: '#3b82f6', fontSize: '16px' }}>6. Final Calculation: Total Minimum Height</h3>
            <p style={{ fontSize: '18px', color: '#ffffff' }}>Htotal = Hcl + S + Hw + {includeOverflow ? 'Ho + ' : ''}Fb</p>
            <p style={{ fontSize: '18px', color: '#3b82f6', fontWeight: 'bold' }}>Htotal = {tankInputs.heightToCL} + {tankResults.submergence.toFixed(3)} + {tankResults.workingVolumeHeight.toFixed(3)} {includeOverflow ? `+ ${tankResults.overflowHead.toFixed(3)}` : ''} + {tankInputs.freeboard} = {tankResults.totalHeight.toFixed(3)} m</p>
          </div>
        </div>

        <h2 style={{ fontSize: '18px', color: '#3b82f6', marginBottom: '15px', borderLeft: '4px solid #3b82f6', paddingLeft: '10px' }}>Variable Definitions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '8px', fontSize: '12px' }}>
          <div style={{ color: '#94a3b8' }}>
            <p><strong style={{ color: '#e2e8f0' }}>V:</strong> Outlet Velocity (m/s)</p>
            <p><strong style={{ color: '#e2e8f0' }}>g:</strong> Acceleration due to gravity (9.81 m/s²)</p>
            <p><strong style={{ color: '#e2e8f0' }}>D:</strong> Pumped Outlet Diameter (m)</p>
            <p><strong style={{ color: '#e2e8f0' }}>FD:</strong> Froude Number (Dimensionless)</p>
          </div>
          <div style={{ color: '#94a3b8' }}>
            <p><strong style={{ color: '#e2e8f0' }}>S:</strong> Required Submergence (m)</p>
            <p><strong style={{ color: '#e2e8f0' }}>Hw:</strong> Height for Working Volume (m)</p>
            <p><strong style={{ color: '#e2e8f0' }}>Ho:</strong> Head above Overflow Pipe (m)</p>
            <p><strong style={{ color: '#e2e8f0' }}>Hcl:</strong> Height to Pipe Centreline (m)</p>
          </div>
        </div>

        <div style={{ marginTop: '60px', paddingTop: '20px', borderTop: '1px solid #334155', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
          Generated by HydroSizer Engineering Suite - {new Date().toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

export default App;