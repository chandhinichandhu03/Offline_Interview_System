import { useState, useEffect, useRef, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────────
// SORTING VISUALIZER
// ─────────────────────────────────────────────────────────────────
const generateBars = (n = 16) =>
  Array.from({ length: n }, (_, i) => ({ val: Math.floor(Math.random() * 90) + 10, id: i }));

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const SortingVisualizer = ({ algorithmId }) => {
  const [bars, setBars]           = useState(generateBars);
  const [comparing, setComparing] = useState([]);
  const [swapping, setSwapping]   = useState([]);
  const [sorted, setSorted]       = useState([]);
  const [running, setRunning]     = useState(false);
  const [speed, setSpeed]         = useState(80);
  const stopRef = useRef(false);

  const reset = () => {
    stopRef.current = true;
    setTimeout(() => {
      setBars(generateBars());
      setComparing([]); setSwapping([]); setSorted([]);
      setRunning(false); stopRef.current = false;
    }, 100);
  };

  const bubbleSort = async (arr) => {
    const a = arr.map(b => ({ ...b }));
    const n = a.length;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        if (stopRef.current) return;
        setComparing([j, j + 1]);
        await sleep(speed);
        if (a[j].val > a[j + 1].val) {
          setSwapping([j, j + 1]);
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          setBars([...a]);
          await sleep(speed);
        }
      }
      setSorted(prev => [...prev, n - 1 - i]);
    }
    setSorted(Array.from({ length: n }, (_, i) => i));
  };

  const selectionSort = async (arr) => {
    const a = arr.map(b => ({ ...b }));
    const n = a.length;
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        if (stopRef.current) return;
        setComparing([minIdx, j]);
        await sleep(speed);
        if (a[j].val < a[minIdx].val) minIdx = j;
      }
      setSwapping([i, minIdx]);
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      setBars([...a]);
      await sleep(speed);
      setSorted(prev => [...prev, i]);
    }
    setSorted(Array.from({ length: n }, (_, i) => i));
  };

  const insertionSort = async (arr) => {
    const a = arr.map(b => ({ ...b }));
    const n = a.length;
    setSorted([0]);
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      while (j >= 0 && a[j].val > key.val) {
        if (stopRef.current) return;
        setComparing([j, j + 1]);
        setSwapping([j + 1]);
        a[j + 1] = a[j];
        setBars([...a]);
        await sleep(speed);
        j--;
      }
      a[j + 1] = key;
      setBars([...a]);
      setSorted(prev => [...prev, i]);
    }
    setSorted(Array.from({ length: n }, (_, i) => i));
  };

  const run = async () => {
    if (running) return;
    setRunning(true);
    setComparing([]); setSwapping([]); setSorted([]);
    stopRef.current = false;
    const current = [...bars];
    if      (algorithmId === 'bubble')    await bubbleSort(current);
    else if (algorithmId === 'selection') await selectionSort(current);
    else if (algorithmId === 'insertion') await insertionSort(current);
    setComparing([]); setSwapping([]);
    setRunning(false);
  };

  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid #30363d' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>Speed:</span>
          <input type="range" min={20} max={300} value={300 - speed + 20}
            onChange={e => setSpeed(300 - Number(e.target.value) + 20)}
            style={{ width: 80, accentColor: '#6366f1' }} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={reset} className="ide-action-btn">↺ Reset</button>
          <button onClick={run} disabled={running} className="ide-run-btn" style={{ padding: '5px 16px', fontSize: '0.82rem' }}>
            {running ? '⟳ Running' : '▶ Sort'}
          </button>
        </div>
      </div>

      {/* Bars */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 160, padding: '0 8px' }}>
        {bars.map((bar, i) => {
          const isComparing = comparing.includes(i);
          const isSwapping  = swapping.includes(i);
          const isSorted    = sorted.includes(i);
          const color = isSorted ? '#10b981' : isSwapping ? '#f59e0b' : isComparing ? '#6366f1' : '#334155';
          return (
            <div key={bar.id} style={{
              flex: 1, height: `${bar.val}%`, background: color,
              borderRadius: '3px 3px 0 0',
              transition: 'height 0.15s ease, background 0.15s ease',
              boxShadow: isComparing || isSwapping ? `0 0 8px ${color}99` : 'none',
            }} />
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
        {[['#6366f1', 'Comparing'], ['#f59e0b', 'Swapping'], ['#10b981', 'Sorted'], ['#334155', 'Unsorted']].map(([c, l]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#8b949e' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// LINKED LIST VISUALIZER
// ─────────────────────────────────────────────────────────────────
const LinkedListViz = () => {
  const [nodes, setNodes] = useState([12, 37, 45, 8, 92, 21]);
  const [highlighted, setHighlighted] = useState(null);
  const [inputVal, setInputVal] = useState('');

  const addNode = () => {
    const v = parseInt(inputVal);
    if (!isNaN(v)) { setNodes(n => [...n, v]); setInputVal(''); }
  };

  const removeNode = (i) => setNodes(n => n.filter((_, idx) => idx !== i));

  const traverse = async () => {
    for (let i = 0; i < nodes.length; i++) {
      setHighlighted(i);
      await sleep(500);
    }
    setHighlighted(null);
  };

  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid #30363d' }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: '1rem', flexWrap: 'wrap' }}>
        <input value={inputVal} onChange={e => setInputVal(e.target.value)} placeholder="Value"
          style={{ width: 80, padding: '4px 10px', background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3', fontSize: '0.82rem', fontFamily: 'inherit', outline: 'none' }}
          onKeyDown={e => e.key === 'Enter' && addNode()} />
        <button onClick={addNode} className="ide-action-btn">+ Add</button>
        <button onClick={traverse} className="ide-run-btn" style={{ padding: '5px 14px', fontSize: '0.8rem' }}>▶ Traverse</button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', overflowX: 'auto', padding: '0.5rem 0', gap: 0 }}>
        <div style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(99,102,241,0.15)', color: '#818cf8', fontSize: '0.72rem', fontWeight: 700, border: '1px solid rgba(99,102,241,0.3)', marginRight: 6 }}>HEAD</div>
        {nodes.map((val, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <div onClick={() => removeNode(i)} style={{
              background: highlighted === i ? 'rgba(16,185,129,0.2)' : '#161b22',
              border: `2px solid ${highlighted === i ? '#10b981' : '#30363d'}`,
              borderRadius: 10, padding: '8px 14px', cursor: 'pointer',
              transition: 'all 0.3s', textAlign: 'center', minWidth: 56,
              boxShadow: highlighted === i ? '0 0 12px rgba(16,185,129,0.4)' : 'none',
            }}>
              <div style={{ fontWeight: 700, color: highlighted === i ? '#10b981' : '#e6edf3', fontSize: '0.9rem' }}>{val}</div>
              <div style={{ fontSize: '0.6rem', color: '#484f58', marginTop: 2 }}>next→</div>
            </div>
            {i < nodes.length - 1 && (
              <div style={{ fontSize: '1.1rem', color: '#30363d', margin: '0 4px' }}>→</div>
            )}
          </div>
        ))}
        <div style={{ margin: '0 8px', fontSize: '1.1rem', color: '#30363d' }}>→</div>
        <div style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', color: '#f87171', fontSize: '0.72rem', fontWeight: 700, border: '1px solid rgba(239,68,68,0.2)' }}>NULL</div>
      </div>
      <div style={{ fontSize: '0.72rem', color: '#484f58', marginTop: '0.5rem' }}>Click a node to remove it</div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// BST VISUALIZER (simple display)
// ─────────────────────────────────────────────────────────────────
const BSTViz = () => {
  const [vals, setVals] = useState([50, 30, 70, 20, 40, 60, 80]);
  const [inputVal, setInputVal] = useState('');
  const [highlighted, setHighlighted] = useState(null);

  // Build tree structure for display
  const buildTree = (values) => {
    const tree = {};
    values.forEach(v => {
      let cur = 'root';
      while (true) {
        if (!tree[cur]) { tree[cur] = { val: v, left: null, right: null }; break; }
        if (v < tree[cur].val) {
          if (!tree[cur].left) { tree[cur].left = `${cur}L`; tree[`${cur}L`] = { val: v, left: null, right: null }; break; }
          cur = tree[cur].left;
        } else {
          if (!tree[cur].right) { tree[cur].right = `${cur}R`; tree[`${cur}R`] = { val: v, left: null, right: null }; break; }
          cur = tree[cur].right;
        }
      }
    });
    return tree;
  };

  const insert = () => {
    const v = parseInt(inputVal);
    if (!isNaN(v) && !vals.includes(v)) { setVals(p => [...p, v]); setInputVal(''); }
  };

  const tree = buildTree(vals);

  // Render tree as levels (simple 3-level display)
  const level0 = ['root'];
  const level1 = level0.flatMap(k => [tree[k]?.left, tree[k]?.right]).filter(Boolean);
  const level2 = level1.flatMap(k => [tree[k]?.left, tree[k]?.right]).filter(Boolean);

  const NodeEl = ({ nodeKey }) => {
    const node = tree[nodeKey];
    if (!node) return <div style={{ width: 44 }} />;
    return (
      <div onMouseEnter={() => setHighlighted(nodeKey)} onMouseLeave={() => setHighlighted(null)}
        style={{
          width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: '0.8rem', cursor: 'default',
          background: highlighted === nodeKey ? 'rgba(99,102,241,0.3)' : '#161b22',
          border: `2px solid ${highlighted === nodeKey ? '#6366f1' : '#30363d'}`,
          color: highlighted === nodeKey ? '#a5b4fc' : '#e6edf3',
          transition: 'all 0.2s', flexShrink: 0,
          boxShadow: highlighted === nodeKey ? '0 0 12px rgba(99,102,241,0.4)' : 'none',
        }}>
        {node.val}
      </div>
    );
  };

  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid #30363d' }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: '1rem' }}>
        <input value={inputVal} onChange={e => setInputVal(e.target.value)} placeholder="Insert value"
          style={{ width: 100, padding: '4px 10px', background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3', fontSize: '0.82rem', fontFamily: 'inherit', outline: 'none' }}
          onKeyDown={e => e.key === 'Enter' && insert()} />
        <button onClick={insert} className="ide-action-btn">+ Insert</button>
        <button onClick={() => setVals([50, 30, 70, 20, 40, 60, 80])} className="ide-action-btn">↺ Reset</button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        {[level0, level1, level2].map((level, li) => (
          <div key={li} style={{ display: 'flex', justifyContent: 'center', gap: li === 0 ? 0 : li === 1 ? 48 : 20, marginBottom: '0.75rem' }}>
            {level.map((k, ki) => <NodeEl key={ki} nodeKey={k} />)}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.72rem', color: '#484f58' }}>
        <span>Inorder (L→Root→R) gives sorted output</span>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// STACK / QUEUE VISUALIZER
// ─────────────────────────────────────────────────────────────────
const StackQueueViz = ({ type }) => {
  const [items, setItems] = useState(['A', 'B', 'C', 'D']);
  const [inputVal, setInputVal] = useState('');
  const [flash, setFlash]       = useState(null);
  const isStack = type === 'stack';

  const push = () => {
    if (!inputVal.trim()) return;
    setFlash('push');
    setItems(p => isStack ? [inputVal.trim(), ...p] : [...p, inputVal.trim()]);
    setInputVal('');
    setTimeout(() => setFlash(null), 600);
  };

  const pop = () => {
    if (!items.length) return;
    setFlash('pop');
    setItems(p => isStack ? p.slice(1) : p.slice(1));
    setTimeout(() => setFlash(null), 600);
  };

  const frontIdx = isStack ? 0 : 0;
  const label    = isStack ? 'TOP' : 'FRONT';

  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid #30363d' }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: '1rem' }}>
        <input value={inputVal} onChange={e => setInputVal(e.target.value)} placeholder="Value"
          style={{ width: 80, padding: '4px 10px', background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3', fontSize: '0.82rem', fontFamily: 'inherit', outline: 'none' }}
          onKeyDown={e => e.key === 'Enter' && push()} />
        <button onClick={push} className="ide-action-btn">+ {isStack ? 'Push' : 'Enqueue'}</button>
        <button onClick={pop} className="ide-action-btn" style={{ color: '#f87171' }}>{isStack ? 'Pop' : 'Dequeue'}</button>
      </div>

      <div style={{ display: 'flex', flexDirection: isStack ? 'column' : 'row', gap: 6, alignItems: isStack ? 'stretch' : 'center', overflowX: 'auto' }}>
        {items.map((item, i) => (
          <div key={i} style={{
            padding: isStack ? '0.6rem 1rem' : '0.75rem 1.25rem',
            background: i === frontIdx ? 'rgba(99,102,241,0.2)' : '#161b22',
            border: `1px solid ${i === frontIdx ? 'rgba(99,102,241,0.5)' : '#30363d'}`,
            borderRadius: 10, fontWeight: 700, color: i === frontIdx ? '#a5b4fc' : '#e6edf3',
            fontSize: '0.9rem', textAlign: 'center',
            animation: flash && i === frontIdx ? 'correctFlash 0.5s ease' : 'none',
            transition: 'all 0.3s', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem',
          }}>
            {i === frontIdx && <span style={{ fontSize: '0.62rem', color: '#818cf8', fontWeight: 600 }}>{label}→</span>}
            <span>{item}</span>
          </div>
        ))}
        {items.length === 0 && (
          <div style={{ color: '#484f58', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>Empty</div>
        )}
      </div>

      <div style={{ marginTop: '0.75rem', fontSize: '0.72rem', color: '#484f58' }}>
        {isStack ? 'LIFO — Last In, First Out' : 'FIFO — First In, First Out'}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// SINE WAVE VISUALIZER (Math)
// ─────────────────────────────────────────────────────────────────
const SineWaveViz = () => {
  const canvasRef = useRef(null);
  const frameRef  = useRef(null);
  const [amplitude, setAmplitude] = useState(50);
  const [frequency, setFrequency] = useState(2);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const midY = H / 2;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      // Grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // Axes
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(W, midY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, H); ctx.stroke();
      // Wave
      ctx.beginPath();
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#6366f1';
      ctx.shadowBlur = 8;
      for (let x = 0; x < W; x++) {
        const y = midY - amplitude * Math.sin((x / W) * frequency * 2 * Math.PI + phaseRef.current);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      phaseRef.current += 0.05;
      frameRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frameRef.current);
  }, [amplitude, frequency]);

  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid #30363d' }}>
      <canvas ref={canvasRef} width={520} height={120} style={{ width: '100%', borderRadius: 10, display: 'block' }} />
      <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
        {[
          { label: `Amplitude: ${amplitude}`, val: amplitude, setter: setAmplitude, min: 10, max: 55 },
          { label: `Frequency: ${frequency}`, val: frequency, setter: setFrequency, min: 1, max: 6 },
        ].map(c => (
          <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.75rem', color: '#8b949e', minWidth: 110 }}>{c.label}</span>
            <input type="range" min={c.min} max={c.max} value={c.val} onChange={e => c.setter(Number(e.target.value))}
              style={{ width: 80, accentColor: '#6366f1' }} />
          </div>
        ))}
      </div>
      <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#484f58' }}>y = A·sin(ωx + φ)</div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// DNA ANIMATION
// ─────────────────────────────────────────────────────────────────
const DNAViz = () => {
  const pairs = [['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G'], ['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G']];
  const pairColors = { A: '#10b981', T: '#06b6d4', G: '#f59e0b', C: '#a855f7' };
  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        {pairs.map(([l, r], i) => (
          <div key={i} className={`anim-fade-in-up delay-${(i % 5) + 1}`}
            style={{ display: 'flex', alignItems: 'center', gap: 8, animation: `fadeInUp 0.4s ease ${i * 0.08}s both` }}>
            <div style={{
              width: 36, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: `${pairColors[l]}22`, border: `1px solid ${pairColors[l]}55`, color: pairColors[l], fontWeight: 800, fontSize: '0.85rem',
              transform: `translateX(${Math.sin(i * 0.8) * 18}px)`, transition: 'transform 0.3s',
            }}>{l}</div>
            <div style={{ display: 'flex', gap: 3 }}>
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} style={{ width: 6, height: 6, borderRadius: '50%', background: '#334155', opacity: 0.7 }} />
              ))}
            </div>
            <div style={{
              width: 36, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: `${pairColors[r]}22`, border: `1px solid ${pairColors[r]}55`, color: pairColors[r], fontWeight: 800, fontSize: '0.85rem',
              transform: `translateX(${-Math.sin(i * 0.8) * 18}px)`, transition: 'transform 0.3s',
            }}>{r}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {Object.entries(pairColors).map(([base, color]) => (
          <span key={base} style={{ fontSize: '0.72rem', color, fontWeight: 700 }}>{base}</span>
        ))}
        <span style={{ fontSize: '0.72rem', color: '#484f58' }}>A-T · G-C base pairs</span>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// BINARY SEARCH VISUALIZER
// ─────────────────────────────────────────────────────────────────
const BinarySearchViz = () => {
  const arr = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72];
  const [target] = useState(23);
  const [step, setStep] = useState(0);
  const steps = [];
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    steps.push({ lo, hi, mid, found: arr[mid] === target });
    if (arr[mid] === target) break;
    else if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  const cur = steps[Math.min(step, steps.length - 1)];
  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid rgba(6,182,212,0.2)' }}>
      <div style={{ fontSize: '0.72rem', color: '#67e8f9', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
        Searching for <span style={{ color: '#f59e0b' }}>{target}</span> · Step {step + 1}/{steps.length}
      </div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {arr.map((v, idx) => {
          const isLo = idx === cur.lo, isHi = idx === cur.hi, isMid = idx === cur.mid;
          const inRange = idx >= cur.lo && idx <= cur.hi;
          return (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{ fontSize: '0.65rem', color: isMid ? '#f59e0b' : isLo ? '#6366f1' : isHi ? '#ef4444' : '#334155', fontWeight: 700 }}>
                {isMid ? 'mid' : isLo ? 'lo' : isHi ? 'hi' : ''}
              </div>
              <div style={{
                width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.78rem', fontWeight: 700, transition: 'all 0.3s',
                background: isMid && cur.found ? 'rgba(16,185,129,0.3)' : isMid ? 'rgba(245,158,11,0.3)' : inRange ? 'rgba(6,182,212,0.12)' : 'rgba(255,255,255,0.03)',
                border: isMid && cur.found ? '2px solid #10b981' : isMid ? '2px solid #f59e0b' : inRange ? '1px solid rgba(6,182,212,0.35)' : '1px solid #1e293b',
                color: inRange ? '#e2e8f0' : '#334155',
                transform: isMid ? 'scale(1.15)' : 'scale(1)',
              }}>{v}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid #30363d', background: '#161b22', color: '#8b949e', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem' }}>← Prev</button>
        <button onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))} disabled={step >= steps.length - 1}
          style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid rgba(6,182,212,0.4)', background: 'rgba(6,182,212,0.1)', color: '#67e8f9', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem' }}>Next →</button>
        <button onClick={() => setStep(0)}
          style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid #30363d', background: 'transparent', color: '#8b949e', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem' }}>Reset</button>
      </div>
      {cur.found && <div style={{ textAlign: 'center', marginTop: '0.75rem', color: '#34d399', fontWeight: 700, fontSize: '0.82rem' }}>✓ Found {target} at index {cur.mid}!</div>}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// GRAPH BFS VISUALIZER
// ─────────────────────────────────────────────────────────────────
const GraphBFSViz = () => {
  const graph = { A: ['B','C'], B: ['A','D','E'], C: ['A','F'], D: ['B'], E: ['B','F'], F: ['C','E'] };
  const nodePos = { A:[50,50], B:[20,75], C:[80,75], D:[5,95], E:[35,95], F:[65,95] };
  const [visited, setVisited] = useState([]);
  const [queue, setQueue] = useState([]);
  const [running, setRunning] = useState(false);

  const runBFS = async () => {
    setRunning(true); setVisited([]); setQueue([]);
    const vis = new Set(['A']); const q = ['A']; const order = [];
    while (q.length > 0) {
      setQueue([...q]); await new Promise(r => setTimeout(r, 700));
      const node = q.shift(); order.push(node);
      setVisited([...order]);
      for (const nb of graph[node]) { if (!vis.has(nb)) { vis.add(nb); q.push(nb); } }
    }
    setRunning(false);
  };

  const colors = { A: '#6366f1', B: '#a855f7', C: '#06b6d4', D: '#10b981', E: '#f59e0b', F: '#ef4444' };
  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid rgba(16,185,129,0.2)' }}>
      <div style={{ position: 'relative', height: 160, marginBottom: '0.75rem' }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {Object.entries(graph).flatMap(([n, nbs]) => nbs.map(nb => {
            if (n < nb) {
              const [x1,y1] = nodePos[n], [x2,y2] = nodePos[nb];
              return <line key={`${n}-${nb}`} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}
                stroke={visited.includes(n) && visited.includes(nb) ? '#10b981' : '#334155'} strokeWidth="2" strokeOpacity="0.6" />;
            } return null;
          }))}
        </svg>
        {Object.entries(nodePos).map(([node, [x, y]]) => (
          <div key={node} style={{
            position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)',
            width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: '0.85rem', transition: 'all 0.4s',
            background: visited.includes(node) ? `${colors[node]}33` : queue.includes(node) ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.04)',
            border: `2px solid ${visited.includes(node) ? colors[node] : queue.includes(node) ? '#f59e0b' : '#334155'}`,
            color: visited.includes(node) ? colors[node] : queue.includes(node) ? '#f59e0b' : '#8b949e',
            boxShadow: visited.includes(node) ? `0 0 12px ${colors[node]}66` : 'none',
          }}>{node}</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 4, marginBottom: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.7rem', color: '#484f58', fontWeight: 700 }}>BFS order:</span>
        {visited.map((n, i) => <span key={i} style={{ padding: '2px 8px', borderRadius: 20, background: `${colors[n]}22`, color: colors[n], fontSize: '0.72rem', fontWeight: 700 }}>{n}</span>)}
      </div>
      <button onClick={runBFS} disabled={running}
        style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.1)', color: '#34d399', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.8rem' }}>
        {running ? '⟳ Running BFS...' : '▶ Run BFS from A'}
      </button>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// HASH TABLE VISUALIZER
// ─────────────────────────────────────────────────────────────────
const HashTableViz = () => {
  const SIZE = 7;
  const defaultData = [['name','Alice'],['age','25'],['city','Paris'],['score','99'],['lang','Python']];
  const [input, setInput] = useState('');
  const [buckets, setBuckets] = useState(() => {
    const b = Array.from({ length: SIZE }, () => []);
    defaultData.forEach(([k, v]) => {
      let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % SIZE;
      b[h].push([k, v]);
    });
    return b;
  });
  const [highlight, setHighlight] = useState(null);

  const hashKey = (k) => { let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % SIZE; return h; };

  const lookup = () => {
    const k = input.trim();
    if (!k) return;
    const h = hashKey(k);
    setHighlight(h);
    setTimeout(() => setHighlight(null), 1500);
  };

  const colors = ['#6366f1','#a855f7','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899'];
  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid rgba(245,158,11,0.2)' }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: '0.75rem' }}>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Look up key..."
          style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: '1px solid #30363d', background: '#161b22', color: '#e6edf3', fontFamily: 'monospace', fontSize: '0.78rem' }} />
        <button onClick={lookup}
          style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem', fontWeight: 700 }}>
          Hash →
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {buckets.map((bucket, idx) => (
          <div key={idx} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: highlight === idx ? `${colors[idx]}18` : 'transparent',
            borderRadius: 8, padding: '4px 6px',
            border: `1px solid ${highlight === idx ? colors[idx] : 'transparent'}`,
            transition: 'all 0.3s',
          }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: `${colors[idx]}22`, border: `1px solid ${colors[idx]}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, color: colors[idx], flexShrink: 0 }}>{idx}</div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {bucket.map(([k, v], i) => (
                <span key={i} style={{ padding: '2px 8px', borderRadius: 6, background: `${colors[idx]}12`, color: colors[idx], fontSize: '0.72rem', fontWeight: 700, border: `1px solid ${colors[idx]}35` }}>
                  {k}: {v}
                </span>
              ))}
              {bucket.length === 0 && <span style={{ color: '#334155', fontSize: '0.72rem' }}>empty</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// FIBONACCI DP VISUALIZER
// ─────────────────────────────────────────────────────────────────
const FibDPViz = () => {
  const [n, setN] = useState(8);
  const fibs = [0, 1];
  for (let i = 2; i <= n; i++) fibs.push(fibs[i-1] + fibs[i-2]);

  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid rgba(168,85,247,0.2)' }}>
      <div style={{ fontSize: '0.72rem', color: '#c084fc', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
        Fibonacci(n) — memoized · n = {n}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: '1rem' }}>
        {fibs.slice(0, n+1).map((v, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <div style={{ fontSize: '0.6rem', color: '#6b7280' }}>F({i})</div>
            <div style={{
              width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: i === n ? '0.85rem' : '0.78rem', fontWeight: 700,
              background: i === n ? 'rgba(168,85,247,0.3)' : i <= 1 ? 'rgba(99,102,241,0.15)' : 'rgba(168,85,247,0.08)',
              border: `1px solid ${i === n ? 'rgba(168,85,247,0.7)' : i <= 1 ? 'rgba(99,102,241,0.4)' : 'rgba(168,85,247,0.2)'}`,
              color: i === n ? '#e879f9' : '#c084fc',
              boxShadow: i === n ? '0 0 16px rgba(168,85,247,0.4)' : 'none',
            }}>{v}</div>
            {i > 1 && <div style={{ fontSize: '0.55rem', color: '#374151', textAlign: 'center' }}>↑+↑</div>}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: '0.72rem', color: '#6b7280' }}>n:</span>
        {[5, 8, 10, 12].map(v => (
          <button key={v} onClick={() => setN(v)}
            style={{ padding: '4px 10px', borderRadius: 20, border: '1px solid', fontFamily: 'inherit', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
              background: n === v ? 'rgba(168,85,247,0.2)' : 'transparent',
              borderColor: n === v ? 'rgba(168,85,247,0.5)' : '#30363d',
              color: n === v ? '#c084fc' : '#6b7280' }}>
            {v}
          </button>
        ))}
      </div>
      <div style={{ marginTop: '0.75rem', textAlign: 'center', fontSize: '0.82rem', color: '#6b7280' }}>
        F({n}) = F({n-1}) + F({n-2}) = <span style={{ color: '#c084fc', fontWeight: 700 }}>{fibs[n]}</span>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// TWO POINTER VISUALIZER
// ─────────────────────────────────────────────────────────────────
const TwoPointerViz = () => {
  const arr = [-3, 1, 2, 4, 6, 8, 11, 15];
  const [target] = useState(10);
  const [step, setStep] = useState(0);
  const steps = [];
  let lo = 0, hi = arr.length - 1;
  while (lo < hi) {
    const s = arr[lo] + arr[hi];
    steps.push({ lo, hi, sum: s, found: s === target });
    if (s === target) break;
    else if (s < target) lo++;
    else hi--;
  }
  const cur = steps[Math.min(step, steps.length - 1)] || { lo: 0, hi: arr.length - 1, sum: 0, found: false };

  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid rgba(236,72,153,0.2)' }}>
      <div style={{ fontSize: '0.72rem', color: '#f9a8d4', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
        Find pair summing to <span style={{ color: '#f43f5e' }}>{target}</span> · Step {step + 1}/{steps.length}
      </div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: '0.75rem' }}>
        {arr.map((v, idx) => {
          const isLo = idx === cur.lo, isHi = idx === cur.hi;
          return (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
              <div style={{ fontSize: '0.6rem', fontWeight: 700, color: isLo ? '#6366f1' : isHi ? '#ec4899' : 'transparent' }}>
                {isLo ? 'L' : isHi ? 'R' : '_'}
              </div>
              <div style={{
                width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.78rem', fontWeight: 700, transition: 'all 0.3s',
                background: cur.found && (isLo||isHi) ? 'rgba(16,185,129,0.3)' : isLo ? 'rgba(99,102,241,0.25)' : isHi ? 'rgba(236,72,153,0.25)' : 'rgba(255,255,255,0.03)',
                border: `2px solid ${cur.found && (isLo||isHi) ? '#10b981' : isLo ? '#6366f1' : isHi ? '#ec4899' : '#1e293b'}`,
                color: isLo ? '#818cf8' : isHi ? '#f9a8d4' : '#4b5563',
                transform: (isLo || isHi) ? 'scale(1.1)' : 'scale(1)',
              }}>{v}</div>
            </div>
          );
        })}
      </div>
      <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#8b949e', marginBottom: '0.75rem' }}>
        arr[L]={arr[cur.lo]} + arr[R]={arr[cur.hi]} = <span style={{ color: cur.sum === target ? '#34d399' : cur.sum < target ? '#818cf8' : '#f87171', fontWeight: 700 }}>{cur.sum}</span>
        {cur.sum < target && <span style={{ color: '#818cf8' }}> → move L right</span>}
        {cur.sum > target && <span style={{ color: '#f87171' }}> → move R left</span>}
        {cur.found && <span style={{ color: '#34d399' }}> ✓ Found!</span>}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={() => setStep(s => Math.max(0, s-1))} disabled={step===0}
          style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid #30363d', background: '#161b22', color: '#8b949e', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem' }}>← Prev</button>
        <button onClick={() => setStep(s => Math.min(steps.length-1, s+1))} disabled={step >= steps.length-1}
          style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid rgba(236,72,153,0.4)', background: 'rgba(236,72,153,0.1)', color: '#f9a8d4', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem' }}>Next →</button>
        <button onClick={() => setStep(0)}
          style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid #30363d', background: 'transparent', color: '#8b949e', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem' }}>Reset</button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// CELL CYCLE VISUALIZER
// ─────────────────────────────────────────────────────────────────
const CellCycleViz = () => {
  const [active, setActive] = useState(0);
  const phases = [
    { name: 'G1', label: 'Gap 1', desc: 'Cell grows in size, produces proteins & organelles, prepares for DNA replication.', duration: '11h', color: '#6366f1', icon: '🌱' },
    { name: 'S', label: 'Synthesis', desc: 'DNA replication — the entire genome is duplicated from 23 pairs to 46 pairs.', duration: '8h', color: '#a855f7', icon: '🧬' },
    { name: 'G2', label: 'Gap 2', desc: 'Cell continues to grow, checks for DNA errors, prepares mitotic machinery.', duration: '4h', color: '#06b6d4', icon: '⚙️' },
    { name: 'M', label: 'Mitosis', desc: 'Cell divides: Prophase → Metaphase → Anaphase → Telophase → Cytokinesis.', duration: '1h', color: '#10b981', icon: '✂️' },
  ];
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % phases.length), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ background: '#0d1117', borderRadius: 16, padding: '1.25rem', border: '1px solid rgba(16,185,129,0.2)' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
        {phases.map((p, i) => (
          <button key={p.name} onClick={() => setActive(i)}
            style={{
              padding: '8px 14px', borderRadius: 10, border: '2px solid', cursor: 'pointer', fontFamily: 'inherit',
              background: active === i ? `${p.color}22` : 'transparent',
              borderColor: active === i ? p.color : '#1e293b',
              color: active === i ? p.color : '#4b5563',
              fontWeight: 700, fontSize: '0.82rem', transition: 'all 0.3s',
              boxShadow: active === i ? `0 0 12px ${p.color}44` : 'none',
              transform: active === i ? 'scale(1.05)' : 'scale(1)',
            }}>
            {p.icon} {p.name}
          </button>
        ))}
      </div>
      {phases.map((p, i) => active === i && (
        <div key={p.name} className="anim-fade-in" style={{ background: `${p.color}08`, border: `1px solid ${p.color}30`, borderRadius: 12, padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: p.color }}>{p.icon} {p.label}</div>
            <span style={{ padding: '2px 10px', borderRadius: 20, background: `${p.color}15`, color: p.color, fontSize: '0.72rem', fontWeight: 700, border: `1px solid ${p.color}40` }}>⏱ {p.duration}</span>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.7 }}>{p.desc}</div>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 3, marginTop: '1rem', justifyContent: 'center' }}>
        {phases.map((p, i) => (
          <div key={i} style={{ height: 4, borderRadius: 2, background: active === i ? p.color : `${p.color}30`, flex: 1, transition: 'background 0.3s' }} />
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// CONCEPT CATALOG
// ─────────────────────────────────────────────────────────────────
const CONCEPTS = [
  {
    id: 'bubble',    category: 'Algorithms', stream: 'cs',
    title: 'Bubble Sort', icon: '🫧',
    desc: 'Compare adjacent elements and swap them if out of order. Repeat until sorted.',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    code: `def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n-1):\n        for j in range(n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]\n    return arr`,
    component: () => <SortingVisualizer algorithmId="bubble" />,
    previewColor: '#6366f1',
  },
  {
    id: 'selection', category: 'Algorithms', stream: 'cs',
    title: 'Selection Sort', icon: '🔍',
    desc: 'Find the minimum element and place it at the beginning, repeat for remaining.',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    code: `def selection_sort(arr):\n    for i in range(len(arr)):\n        min_idx = i\n        for j in range(i+1, len(arr)):\n            if arr[j] < arr[min_idx]:\n                min_idx = j\n        arr[i], arr[min_idx] = arr[min_idx], arr[i]\n    return arr`,
    component: () => <SortingVisualizer algorithmId="selection" />,
    previewColor: '#f59e0b',
  },
  {
    id: 'insertion', category: 'Algorithms', stream: 'cs',
    title: 'Insertion Sort', icon: '📌',
    desc: 'Build sorted array one element at a time by inserting each into its correct position.',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    code: `def insertion_sort(arr):\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j+1] = arr[j]\n            j -= 1\n        arr[j+1] = key\n    return arr`,
    component: () => <SortingVisualizer algorithmId="insertion" />,
    previewColor: '#10b981',
  },
  {
    id: 'linkedlist', category: 'Data Structures', stream: 'cs',
    title: 'Linked List', icon: '🔗',
    desc: 'A linear data structure where each node points to the next, enabling dynamic memory allocation.',
    complexity: { time: 'O(n) search', space: 'O(n)' },
    code: `class Node:\n    def __init__(self, val):\n        self.val = val\n        self.next = None\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def append(self, val):\n        new_node = Node(val)\n        if not self.head:\n            self.head = new_node\n            return\n        cur = self.head\n        while cur.next:\n            cur = cur.next\n        cur.next = new_node`,
    component: () => <LinkedListViz />,
    previewColor: '#a855f7',
  },
  {
    id: 'bst',       category: 'Data Structures', stream: 'cs',
    title: 'Binary Search Tree', icon: '🌳',
    desc: 'A tree where each node has at most two children and left < node < right at every level.',
    complexity: { time: 'O(log n) avg', space: 'O(n)' },
    code: `class BST:\n    def __init__(self):\n        self.root = None\n\n    def insert(self, val):\n        def _ins(node, val):\n            if not node: return Node(val)\n            if val < node.val: node.left = _ins(node.left, val)\n            else: node.right = _ins(node.right, val)\n            return node\n        self.root = _ins(self.root, val)\n\n    def inorder(self, node, result=[]):\n        if node:\n            self.inorder(node.left, result)\n            result.append(node.val)\n            self.inorder(node.right, result)`,
    component: () => <BSTViz />,
    previewColor: '#06b6d4',
  },
  {
    id: 'stack',     category: 'Data Structures', stream: 'cs',
    title: 'Stack (LIFO)', icon: '📚',
    desc: 'Last In, First Out structure. Used in function calls, undo operations, expression parsing.',
    complexity: { time: 'O(1) push/pop', space: 'O(n)' },
    code: `class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, item):\n        self.items.append(item)\n\n    def pop(self):\n        return self.items.pop() if self.items else None\n\n    def peek(self):\n        return self.items[-1] if self.items else None\n\n    def is_empty(self):\n        return len(self.items) == 0`,
    component: () => <StackQueueViz type="stack" />,
    previewColor: '#ef4444',
  },
  {
    id: 'queue',     category: 'Data Structures', stream: 'cs',
    title: 'Queue (FIFO)', icon: '🎫',
    desc: 'First In, First Out structure. Used in BFS, task scheduling, and buffering.',
    complexity: { time: 'O(1) enqueue/dequeue', space: 'O(n)' },
    code: `from collections import deque\n\nclass Queue:\n    def __init__(self):\n        self.items = deque()\n\n    def enqueue(self, item):\n        self.items.append(item)\n\n    def dequeue(self):\n        return self.items.popleft() if self.items else None\n\n    def peek(self):\n        return self.items[0] if self.items else None`,
    component: () => <StackQueueViz type="queue" />,
    previewColor: '#f59e0b',
  },
  {
    id: 'sinewave',  category: 'Mathematics', stream: 'math',
    title: 'Sine Wave', icon: '〰️',
    desc: 'A smooth periodic oscillation described by y = A·sin(ωx + φ). Fundamental in physics and signals.',
    complexity: { time: 'Period = 2π/ω', space: 'Amplitude = A' },
    code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.linspace(0, 4*np.pi, 300)\nA = 1.0   # Amplitude\nomega = 2  # Angular frequency\nphi = 0    # Phase shift\n\ny = A * np.sin(omega * x + phi)\n\nplt.plot(x, y)\nplt.title('Sine Wave: y = A·sin(ωx + φ)')\nplt.grid(True)\nplt.show()`,
    component: () => <SineWaveViz />,
    previewColor: '#f59e0b',
  },
  {
    id: 'dna',       category: 'Biology', stream: 'bio',
    title: 'DNA Double Helix', icon: '🧬',
    desc: 'DNA consists of two antiparallel strands. A pairs with T, G pairs with C via hydrogen bonds.',
    complexity: { time: 'Replication: O(n)', space: 'Storage: 3 billion base pairs' },
    code: `# DNA Base Pair Complementarity\ncomplement = {'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G'}\n\ndef get_complement(strand):\n    return ''.join(complement[base] for base in strand)\n\ndef transcribe(dna):\n    \"\"\"DNA → mRNA (T becomes U)\"\"\"\n    rna_map = {'A': 'U', 'T': 'A', 'G': 'C', 'C': 'G'}\n    return ''.join(rna_map[base] for base in dna)\n\nstrand = "ATGCGATCG"\nprint("DNA:", strand)\nprint("Complement:", get_complement(strand))\nprint("mRNA:", transcribe(strand))`,
    component: () => <DNAViz />,
    previewColor: '#10b981',
  },
  {
    id: 'quicksort',  category: 'Algorithms', stream: 'cs',
    title: 'Quick Sort', icon: '⚡',
    desc: 'Divide-and-conquer: pick a pivot, partition into smaller/larger, sort recursively.',
    complexity: { time: 'O(n log n) avg', space: 'O(log n)' },
    code: `def quick_sort(arr, lo=0, hi=None):\n    if hi is None: hi = len(arr)-1\n    if lo < hi:\n        pivot_idx = partition(arr, lo, hi)\n        quick_sort(arr, lo, pivot_idx-1)\n        quick_sort(arr, pivot_idx+1, hi)\n    return arr\n\ndef partition(arr, lo, hi):\n    pivot = arr[hi]\n    i = lo - 1\n    for j in range(lo, hi):\n        if arr[j] <= pivot:\n            i += 1\n            arr[i], arr[j] = arr[j], arr[i]\n    arr[i+1], arr[hi] = arr[hi], arr[i+1]\n    return i + 1`,
    component: () => <SortingVisualizer algorithmId="quick" />,
    previewColor: '#ef4444',
  },
  {
    id: 'mergesort',  category: 'Algorithms', stream: 'cs',
    title: 'Merge Sort', icon: '🔀',
    desc: 'Divide array in half, sort each half, merge them back together in sorted order.',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    code: `def merge_sort(arr):\n    if len(arr) <= 1: return arr\n    mid = len(arr) // 2\n    left  = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    return merge(left, right)\n\ndef merge(l, r):\n    res = []\n    i = j = 0\n    while i < len(l) and j < len(r):\n        if l[i] < r[j]: res.append(l[i]); i+=1\n        else:           res.append(r[j]); j+=1\n    return res + l[i:] + r[j:]`,
    component: () => <SortingVisualizer algorithmId="merge" />,
    previewColor: '#8b5cf6',
  },
  {
    id: 'binarysearch', category: 'Algorithms', stream: 'cs',
    title: 'Binary Search', icon: '🎯',
    desc: 'Efficiently find an element in a sorted array by halving the search space each step.',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    code: `def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target:\n            return mid          # Found!\n        elif arr[mid] < target:\n            lo = mid + 1        # Search right\n        else:\n            hi = mid - 1        # Search left\n    return -1                   # Not found`,
    component: () => <BinarySearchViz />,
    previewColor: '#06b6d4',
  },
  {
    id: 'graph_bfs',  category: 'Algorithms', stream: 'cs',
    title: 'Graph BFS', icon: '🌐',
    desc: 'Breadth-First Search explores all neighbors at the present depth before moving deeper.',
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    code: `from collections import deque\n\ndef bfs(graph, start):\n    visited = set([start])\n    queue   = deque([start])\n    order   = []\n    while queue:\n        node = queue.popleft()\n        order.append(node)\n        for neighbor in graph[node]:\n            if neighbor not in visited:\n                visited.add(neighbor)\n                queue.append(neighbor)\n    return order`,
    component: () => <GraphBFSViz />,
    previewColor: '#10b981',
  },
  {
    id: 'hashtable',  category: 'Data Structures', stream: 'cs',
    title: 'Hash Table', icon: '#️⃣',
    desc: 'Maps keys to values via a hash function. O(1) average insert/lookup. Collisions handled by chaining.',
    complexity: { time: 'O(1) avg', space: 'O(n)' },
    code: `class HashTable:\n    def __init__(self, size=8):\n        self.size = size\n        self.buckets = [[] for _ in range(size)]\n\n    def _hash(self, key):\n        return hash(key) % self.size\n\n    def put(self, key, value):\n        idx = self._hash(key)\n        bucket = self.buckets[idx]\n        for i, (k, v) in enumerate(bucket):\n            if k == key:\n                bucket[i] = (key, value)\n                return\n        bucket.append((key, value))\n\n    def get(self, key):\n        bucket = self.buckets[self._hash(key)]\n        for k, v in bucket:\n            if k == key: return v\n        return None`,
    component: () => <HashTableViz />,
    previewColor: '#f59e0b',
  },
  {
    id: 'fibonacci_dp', category: 'Algorithms', stream: 'cs',
    title: 'Fibonacci DP', icon: '🌀',
    desc: 'Dynamic programming memoization turns O(2ⁿ) Fibonacci into O(n) by caching subproblems.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    code: `# Naive: O(2^n)\ndef fib_naive(n):\n    if n <= 1: return n\n    return fib_naive(n-1) + fib_naive(n-2)\n\n# Memoized DP: O(n)\ndef fib_dp(n, memo={}):\n    if n in memo: return memo[n]\n    if n <= 1: return n\n    memo[n] = fib_dp(n-1, memo) + fib_dp(n-2, memo)\n    return memo[n]\n\n# Bottom-up: O(n) time, O(1) space\ndef fib_bu(n):\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a`,
    component: () => <FibDPViz />,
    previewColor: '#a855f7',
  },
  {
    id: 'two_pointer', category: 'Algorithms', stream: 'cs',
    title: 'Two Pointers', icon: '👆',
    desc: 'Two indices moving toward each other to solve array problems in O(n) instead of O(n²).',
    complexity: { time: 'O(n)', space: 'O(1)' },
    code: `def two_sum_sorted(arr, target):\n    """Find pair summing to target in sorted array."""\n    lo, hi = 0, len(arr) - 1\n    while lo < hi:\n        s = arr[lo] + arr[hi]\n        if s == target:\n            return (lo, hi)  # Found!\n        elif s < target:\n            lo += 1           # Need larger sum\n        else:\n            hi -= 1           # Need smaller sum\n    return None`,
    component: () => <TwoPointerViz />,
    previewColor: '#ec4899',
  },
  {
    id: 'cell_cycle',  category: 'Biology', stream: 'bio',
    title: 'Cell Cycle', icon: '🔬',
    desc: 'Ordered sequence of events: G1 (growth), S (DNA synthesis), G2 (prep), M (mitosis).',
    complexity: { time: 'Duration: ~24 hours', space: 'Checkpoints: 3' },
    code: `# Cell Cycle Phases\nphases = [\n    ("G1", "Cell grows, makes proteins"),\n    ("S",  "DNA replication occurs"),\n    ("G2", "Cell prepares for division"),\n    ("M",  "Mitosis: cell divides")\n]\n\nfor phase, desc in phases:\n    print(f"{phase}: {desc}")`,
    component: () => <CellCycleViz />,
    previewColor: '#10b981',
  },
];


// ─────────────────────────────────────────────────────────────────
// MODAL
// ─────────────────────────────────────────────────────────────────
const ConceptModal = ({ concept, onClose }) => {
  const [tab, setTab] = useState('visual');
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="anim-scale-in" style={{ background: '#0f172a', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 24, width: '100%', maxWidth: 720, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
        {/* Header */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ fontSize: '1.75rem' }}>{concept.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#e2e8f0' }}>{concept.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: 2 }}>{concept.category}</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div style={{ padding: '3px 10px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 20, fontSize: '0.72rem', color: '#34d399', fontWeight: 700 }}>⏱ {concept.complexity.time}</div>
            <div style={{ padding: '3px 10px', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 20, fontSize: '0.72rem', color: '#a78bfa', fontWeight: 700 }}>💾 {concept.complexity.space}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#8b949e', cursor: 'pointer', padding: '4px 10px', fontSize: '1rem' }}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, padding: '0.75rem 1.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          {[['visual', '🎨 Visual'], ['code', '💻 Code'], ['explain', '📖 Explain']].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              style={{ padding: '6px 18px', borderRadius: '8px 8px 0 0', border: '1px solid transparent', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.15s',
                background: tab === id ? '#0d1117' : 'transparent',
                borderColor: tab === id ? 'rgba(99,102,241,0.3)' : 'transparent',
                borderBottomColor: tab === id ? '#0d1117' : 'transparent',
                color: tab === id ? '#818cf8' : '#8b949e' }}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem' }}>
          {tab === 'visual' && <concept.component />}
          {tab === 'code' && (
            <div>
              <div style={{ fontSize: '0.72rem', color: '#8b949e', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '0.06em' }}>IMPLEMENTATION</div>
              <pre style={{ background: '#0d1117', border: '1px solid #21262d', borderRadius: 12, padding: '1.25rem', color: '#93c5fd', fontSize: '0.82rem', whiteSpace: 'pre-wrap', fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.7, overflowX: 'auto' }}>
                {concept.code}
              </pre>
            </div>
          )}
          {tab === 'explain' && (
            <div>
              <div style={{ fontSize: '1rem', color: '#e2e8f0', fontWeight: 600, marginBottom: '0.75rem' }}>{concept.icon} {concept.title}</div>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: '0.9rem', marginBottom: '1.25rem' }}>{concept.desc}</p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 160, padding: '1rem', background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 12 }}>
                  <div style={{ fontSize: '0.7rem', color: '#34d399', fontWeight: 700, marginBottom: '0.25rem' }}>⏱ TIME COMPLEXITY</div>
                  <div style={{ fontWeight: 800, color: '#e2e8f0', fontFamily: "'JetBrains Mono', monospace" }}>{concept.complexity.time}</div>
                </div>
                <div style={{ flex: 1, minWidth: 160, padding: '1rem', background: 'rgba(139,92,246,0.07)', border: '1px solid rgba(139,92,246,0.15)', borderRadius: 12 }}>
                  <div style={{ fontSize: '0.7rem', color: '#a78bfa', fontWeight: 700, marginBottom: '0.25rem' }}>💾 SPACE COMPLEXITY</div>
                  <div style={{ fontWeight: 800, color: '#e2e8f0', fontFamily: "'JetBrains Mono', monospace" }}>{concept.complexity.space}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────
const CATEGORIES = ['All', 'Algorithms', 'Data Structures', 'Mathematics', 'Biology'];
const STREAMS    = ['All', 'cs', 'math', 'bio'];
const STREAM_LABELS = { All: '🌐 All Streams', cs: '💻 CS', math: '📐 Math', bio: '🧬 Biology' };

const ConceptVisualizationPage = () => {
  const [activeCat, setActiveCat]       = useState('All');
  const [activeStream, setActiveStream] = useState('All');
  const [selected, setSelected]         = useState(null);

  const filtered = CONCEPTS.filter(c =>
    (activeCat === 'All' || c.category === activeCat) &&
    (activeStream === 'All' || c.stream === activeStream)
  );

  const streamColors = { cs: '#6366f1', math: '#f59e0b', bio: '#10b981', All: '#6366f1' };

  return (
    <div>
      {selected && <ConceptModal concept={selected} onClose={() => setSelected(null)} />}

      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,#f59e0b,#ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', boxShadow: '0 0 20px rgba(245,158,11,0.4)' }}>🎨</div>
          <div>
            <div className="page-title">Concept Visualizer</div>
            <div className="page-subtitle">Interactive animations for algorithms, data structures, math & biology</div>
          </div>
        </div>
      </div>

      <div className="page-body">
        {/* Filters */}
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 700, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Category</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setActiveCat(cat)}
                  style={{
                    padding: '5px 14px', borderRadius: 20, border: '1px solid', fontFamily: 'inherit', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                    background: activeCat === cat ? 'rgba(99,102,241,0.2)' : 'transparent',
                    borderColor: activeCat === cat ? 'rgba(99,102,241,0.5)' : 'var(--border)',
                    color: activeCat === cat ? '#818cf8' : 'var(--text-muted)',
                  }}>{cat}</button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 700, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Stream</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {STREAMS.map(s => (
                <button key={s} onClick={() => setActiveStream(s)}
                  style={{
                    padding: '5px 14px', borderRadius: 20, border: '1px solid', fontFamily: 'inherit', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                    background: activeStream === s ? `${streamColors[s]}22` : 'transparent',
                    borderColor: activeStream === s ? `${streamColors[s]}66` : 'var(--border)',
                    color: activeStream === s ? streamColors[s] : 'var(--text-muted)',
                  }}>{STREAM_LABELS[s]}</button>
              ))}
            </div>
          </div>

          <div style={{ marginLeft: 'auto', fontSize: '0.82rem', color: 'var(--text-dim)' }}>
            {filtered.length} concept{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Grid */}
        <div className="visualizer-grid">
          {filtered.map((concept, i) => (
            <div key={concept.id} className={`concept-card anim-fade-in-up delay-${(i % 5) + 1}`}
              onClick={() => setSelected(concept)}>
              {/* Preview */}
              <div className="concept-preview" style={{ background: `linear-gradient(135deg, ${concept.previewColor}18, ${concept.previewColor}08)`, borderBottom: `1px solid ${concept.previewColor}22` }}>
                <div style={{ fontSize: '3.5rem', filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.2))' }}>{concept.icon}</div>

                {/* Mini preview bars for sort algorithms */}
                {concept.category === 'Algorithms' && (
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, display: 'flex', alignItems: 'flex-end', gap: 2, padding: '0 12px', height: 50 }}>
                    {[45, 85, 30, 70, 55, 95, 20, 65, 40, 80].map((h, idx) => (
                      <div key={idx} style={{
                        flex: 1, background: `${concept.previewColor}55`,
                        borderRadius: '2px 2px 0 0', height: `${h * 0.5}%`,
                        transition: 'height 0.3s',
                      }} />
                    ))}
                  </div>
                )}

                <div style={{ position: 'absolute', top: 10, right: 10, padding: '2px 8px', borderRadius: 20, background: `${concept.previewColor}33`, color: concept.previewColor, fontSize: '0.65rem', fontWeight: 700, border: `1px solid ${concept.previewColor}44` }}>
                  {concept.category}
                </div>
              </div>

              {/* Info */}
              <div className="concept-info">
                <div className="concept-title">{concept.icon} {concept.title}</div>
                <div className="concept-desc">{concept.desc}</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.7rem', color: '#34d399', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 20, padding: '2px 8px', fontFamily: 'monospace' }}>⏱ {concept.complexity.time}</span>
                  <span style={{ fontSize: '0.7rem', color: '#818cf8', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: '2px 8px' }}>▶ Click to visualize</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No concepts match the filter</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConceptVisualizationPage;
