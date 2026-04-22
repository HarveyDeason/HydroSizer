import React from 'react';
import { X, Calculator } from 'lucide-react';

const EquationsModal = ({ isOpen, onClose, data, includeOverflow }) => {
  if (!isOpen) return null;

  const { velocity, pumpedOutletDiameter, gravity, workingVolume, tankDiameter, overflowFlowrate, cd, overflowPipeSize } = data;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass-card p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-industrial-accent flex items-center gap-2">
            <Calculator size={24} /> Mathematical Workings
          </h2>
          <button onClick={onClose} className="text-industrial-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <div className="space-y-4 text-sm">
          <div>
            <h3 className="font-bold text-industrial-accent">1. Froude Number (FD)</h3>
            <code className="block bg-black/40 p-2 rounded text-pink-400">
              FD = V / √(g * D) = {velocity} / √({gravity} * {pumpedOutletDiameter}) = {(velocity / Math.sqrt(gravity * pumpedOutletDiameter)).toFixed(3)}
            </code>
          </div>
          <div>
            <h3 className="font-bold text-industrial-accent">2. Submergence (S)</h3>
            <code className="block bg-black/40 p-2 rounded text-pink-400">
              S = D * (1 + 2.3 * FD) = {pumpedOutletDiameter} * (1 + 2.3 * {(velocity / Math.sqrt(gravity * pumpedOutletDiameter)).toFixed(3)}) = {((1 + 2.3 * (velocity / Math.sqrt(gravity * pumpedOutletDiameter))) * pumpedOutletDiameter).toFixed(3)} m
            </code>
          </div>
          <div>
            <h3 className="font-bold text-industrial-accent">3. Tank Area (A)</h3>
            <code className="block bg-black/40 p-2 rounded text-pink-400">
              A = π * (TankDiameter / 2)² = π * ({tankDiameter} / 2)² = {(Math.PI * Math.pow(tankDiameter / 2, 2)).toFixed(3)} m²
            </code>
          </div>
          <div>
            <h3 className="font-bold text-industrial-accent">4. Working Volume Height (H_w)</h3>
            <code className="block bg-black/40 p-2 rounded text-pink-400">
              H_w = WorkingVolume / A = {workingVolume} / {(Math.PI * Math.pow(tankDiameter / 2, 2)).toFixed(3)} = {(workingVolume / (Math.PI * Math.pow(tankDiameter / 2, 2))).toFixed(3)} m
            </code>
          </div>
          {includeOverflow && (
            <div>
              <h3 className="font-bold text-industrial-accent">5. Overflow Head (H_o)</h3>
              <code className="block bg-black/40 p-2 rounded text-pink-400">
                H_o = (Q / (Cd * A_o))² / (2 * g)<br/>
                A_o = π * (OverflowDiameter / 2)² = π * ({overflowPipeSize} / 2)² = {(Math.PI * Math.pow(overflowPipeSize / 2, 2)).toFixed(6)} m²<br/>
                H_o = ({overflowFlowrate} / ({cd} * {(Math.PI * Math.pow(overflowPipeSize / 2, 2)).toFixed(6)}))² / (2 * {gravity}) = {Math.pow(overflowFlowrate / (cd * Math.PI * Math.pow(overflowPipeSize / 2, 2)), 2) / (2 * gravity).toFixed(3)} m
              </code>
            </div>
          )}
          <div>
            <h3 className="font-bold text-industrial-accent">6. Total Height (H_total)</h3>
            <code className="block bg-black/40 p-2 rounded text-pink-400">
              H_total = HeightToCL + S + H_w + {includeOverflow ? 'H_o + ' : ''}Freeboard = {data.heightToCL} + {( (1 + 2.3 * (velocity / Math.sqrt(gravity * pumpedOutletDiameter))) * pumpedOutletDiameter ).toFixed(3)} + {(workingVolume / (Math.PI * Math.pow(tankDiameter / 2, 2))).toFixed(3)} {includeOverflow ? `+ ${Math.pow(overflowFlowrate / (cd * Math.PI * Math.pow(overflowPipeSize / 2, 2)), 2) / (2 * gravity).toFixed(3)}` : ''} + {data.freeboard} = {data.totalHeight.toFixed(3)} m
            </code>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquationsModal;
