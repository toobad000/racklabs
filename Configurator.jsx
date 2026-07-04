import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import { create } from 'zustand';

// 1. CONSTANTS & SPECIFICATIONS
const U_HEIGHT = 44.45; // 1U in mm
const RACK_WIDTH = 254;  // 10 inches in mm
const SLOT_PADDING = 2;

const DEVICE_LIBRARY = [
  { id: 'lenovo-sff', name: 'Lenovo SFF PC Mount', uSize: 2, depthReq: 225, color: '#4a5568' },
  { id: 'tp-link-switch', name: 'TP-Link 8-Port Switch', uSize: 1, depthReq: 225, color: '#319795' },
  { id: 'raspberry-pi-tray', name: 'Raspberry Pi Quad Tray', uSize: 1, depthReq: 225, color: '#2b6cb0' },
  { id: 'generic-firewall', name: 'Custom 1U Firewall', uSize: 1, depthReq: 350, color: '#b7791f' },
];

// 2. STATE MANAGEMENT
const useRackStore = create((set, get) => ({
  uCount: 4,
  depth: 225,
  slots: {},
  
  setUCount: (u) => set({ uCount: Math.max(1, Math.min(8, u)) }),
  setDepth: (d) => {
    const currentSlots = { ...get().slots };
    Object.keys(currentSlots).forEach((key) => {
      if (currentSlots[key].depthReq > d) delete currentSlots[key];
    });
    set({ depth: d, slots: currentSlots });
  },
  
  assignDevice: (slotIndex, device) => set((state) => {
    const newSlots = { ...state.slots };
    for (let i = 0; i < device.uSize; i++) {
      const targetSlot = slotIndex + i;
      if (targetSlot > state.uCount) return state; 
      delete newSlots[targetSlot];
    }
    newSlots[slotIndex] = device;
    return { slots: newSlots };
  }),
}));

// 3. 3D VISUALIZER COMPONENTS
function RackFrame({ uCount, depth }) {
  const height = uCount * U_HEIGHT;
  const thickness = 12;

  return (
    <group>
      <mesh position={[-RACK_WIDTH / 2 - thickness / 2, height / 2, 0]}>
        <boxGeometry args={[thickness, height, depth]} />
        <meshStandardMaterial color="#e53e3e" roughness={0.4} metalness={0.1} />
      </mesh>
      <mesh position={[RACK_WIDTH / 2 + thickness / 2, height / 2, 0]}>
        <boxGeometry args={[thickness, height, depth]} />
        <meshStandardMaterial color="#e53e3e" roughness={0.4} metalness={0.1} />
      </mesh>
      <mesh position={[0, height + thickness / 4, 0]}>
        <boxGeometry args={[RACK_WIDTH, thickness / 2, depth]} />
        <meshStandardMaterial color="#2b6cb0" roughness={0.5} />
      </mesh>
      <mesh position={[0, -thickness / 4, 0]}>
        <boxGeometry args={[RACK_WIDTH, thickness / 2, depth]} />
        <meshStandardMaterial color="#2b6cb0" roughness={0.5} />
      </mesh>
    </group>
  );
}

function PlacedDevice({ slotIndex, device, rackDepth }) {
  const { uSize, color } = device;
  const deviceHeight = (uSize * U_HEIGHT) - SLOT_PADDING;
  const deviceDepth = rackDepth - 10;
  const yPos = ((slotIndex - 1) * U_HEIGHT) + (deviceHeight / 2) + (SLOT_PADDING / 2);

  return (
    <mesh position={[0, yPos, 0]}>
      <boxGeometry args={[RACK_WIDTH - 4, deviceHeight, deviceDepth]} />
      <meshStandardMaterial color={color} roughness={0.2} metalness={0.5} />
    </mesh>
  );
}

function Scene() {
  const { uCount, depth, slots } = useRackStore();

  return (
    <Canvas camera={{ position: [0, 200, 500], fov: 45 }}>
      <ambientLight intensity={0.7} />
      <pointLight position={[200, 400, 300]} intensity={1.2} />
      <directionalLight position={[-100, 200, -100]} intensity={0.4} />
      <Center>
        <group position={[0, -(uCount * U_HEIGHT) / 2, 0]}>
          <RackFrame uCount={uCount} depth={depth} />
          {Object.entries(slots).map(([slotIndex, device]) => (
            <PlacedDevice key={slotIndex} slotIndex={parseInt(slotIndex)} device={device} rackDepth={depth} />
          ))}
        </group>
      </Center>
      <OrbitControls makeDefault enableDamping dampingFactor={0.05} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  );
}

// 4. MAIN INTERACTIVE DASHBOARD
export default function ConfiguratorApp() {
  const { uCount, depth, setDepth, setUCount, assignDevice, slots } = useRackStore();

  // Check URL for saved configuration on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const buildData = params.get('build');
    if (buildData) {
      try {
        const parsedConfig = JSON.parse(decodeURIComponent(buildData));
        useRackStore.setState({
          uCount: parsedConfig.uCount || 4,
          depth: parsedConfig.depth || 225,
          slots: parsedConfig.slots || {}
        });
      } catch (e) {
        console.error('Could not parse build data from URL', e);
      }
    }
  }, []);

  // Generate URL and copy to clipboard
  const handleCopyLink = () => {
    const configData = JSON.stringify({ uCount, depth, slots });
    const encodedData = encodeURIComponent(configData);
    const shareableLink = `${window.location.origin}${window.location.pathname}?build=${encodedData}`;
    
    navigator.clipboard.writeText(shareableLink).then(() => {
      alert('Build link copied to clipboard! Paste it anywhere to load this exact setup.');
    }).catch(err => {
      console.error('Clipboard copy failed:', err);
      // Fallback for older browsers
      prompt('Copy your build link below:', shareableLink);
    });
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', fontFamily: 'sans-serif', background: '#f7fafc', margin: 0, padding: 0 }}>
      {/* Left Control Panel */}
      <div style={{ width: '400px', padding: '24px', background: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
        <h2>10" Rack Architect</h2>
        
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Chassis Depth Profile</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setDepth(225)} style={{ flex: 1, padding: '10px', background: depth === 225 ? '#2b6cb0' : '#edf2f7', color: depth === 225 ? '#fff' : '#2d3748', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              RL-Edge (225mm)
            </button>
            <button onClick={() => setDepth(350)} style={{ flex: 1, padding: '10px', background: depth === 350 ? '#2b6cb0' : '#edf2f7', color: depth === 350 ? '#fff' : '#2d3748', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              RL-Core (350mm)
            </button>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Rack Height: {uCount}U</label>
          <input type="range" min="1" max="8" value={uCount} onChange={(e) => setUCount(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>

        <hr style={{ border: '0', borderTop: '1px solid #e2e8f0' }} />

        <div>
          <h3 style={{ marginBottom: '12px' }}>Hardware Repository</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {DEVICE_LIBRARY.map((device) => {
              const isCompatible = depth >= device.depthReq;
              return (
                <div key={device.id} style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '6px', opacity: isCompatible ? 1 : 0.5, background: '#f8fafc' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{device.name}</div>
                  <div style={{ fontSize: '12px', color: '#718096', marginTop: '2px' }}>Size: {device.uSize}U | Min Depth: {device.depthReq}mm</div>
                  {isCompatible ? (
                    <div style={{ marginTop: '8px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {Array.from({ length: uCount }).map((_, i) => (
                        <button key={i} onClick={() => assignDevice(i + 1, device)} style={{ padding: '4px 8px', fontSize: '11px', background: '#e2e8f0', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
                          Slot {i + 1}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: '11px', color: '#e53e3e', marginTop: '6px' }}>Requires full-depth RL-Core frame</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        <button onClick={handleCopyLink} style={{ marginTop: 'auto', padding: '14px', background: '#48bb78', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          Copy Build Link
        </button>
      </div>

      {/* Right 3D Context Frame */}
      <div style={{ flex: 1, position: 'relative', background: '#edf2f7' }}>
        <Scene />
      </div>
    </div>
  );
}