const root = document.querySelector('#cardiac-electrophysiology');

if (root) {
  const models = {
    fast: {
      title: 'Fast-response action potential',
      subtitle: 'Working atrial and ventricular myocytes, and Purkinje fibres',
      phaseOrder: ['0','1','2','3','4'],
      note: 'This is the action potential of working myocardial cells. Phase 0 is driven by fast Na⁺ channels; the long Ca²⁺-supported plateau creates a long refractory period.',
      axis: ['+20', '0', '−40', '−90'],
      curve: 'M55 200 L145 200 C176 200 190 145 222 42 C238 25 252 54 275 69 C310 88 355 82 405 82 C450 82 477 137 514 195 L590 195',
      markers: {4:[95,200],0:[222,42],1:[275,69],2:[390,82],3:[514,195]},
      phases: {
        0: {
          name:'Rapid depolarization',
          range:'Approximately −90 to +20 mV',
          trigger:'Fast voltage-gated Na⁺ channels open rapidly. Na⁺ enters the cell down its electrochemical gradient, producing the steep upstroke.',
          channels:'Fast Na⁺ current (INa) dominates. Na⁺ channels then inactivate near the peak.',
          meaning:'The cell becomes electrically activated. In ventricular tissue, the rapid upstroke supports fast impulse propagation from cell to cell through the myocardium.',
          ecg:'The summed ventricular depolarization is recorded on the surface ECG as the QRS complex. A single-cell action potential is not the QRS waveform.'
        },
        1: {
          name:'Initial repolarization',
          range:'Brief fall from the action-potential peak',
          trigger:'Fast Na⁺ channels inactivate and a brief outward K⁺ current (transient outward current, Ito) produces the small early downward notch.',
          channels:'Na⁺ current falls; transient outward K⁺ current becomes prominent. The exact contribution of other currents varies by cell type.',
          meaning:'This is a short transition between the rapid upstroke and the plateau. It is much easier to identify on a cellular action-potential recording than on a surface ECG.',
          ecg:'It does not create a separate named ECG wave. It occurs during the overall period of ventricular depolarization and early plateau development.'
        },
        2: {
          name:'Plateau phase',
          range:'A prolonged phase near 0 mV',
          trigger:'Ca²⁺ enters through L-type calcium channels while K⁺ continues to leave through outward potassium currents. The balance between inward and outward currents keeps the membrane potential relatively stable.',
          channels:'L-type Ca²⁺ current (ICa,L) is balanced by delayed-rectifier K⁺ currents. Ca²⁺ entry also initiates excitation–contraction coupling.',
          meaning:'The plateau prolongs the cardiac action potential and keeps the cell refractory while contraction develops. This helps prevent rapid repeated contractions and tetany.',
          ecg:'The ST segment corresponds broadly to the ventricular plateau period. It is usually near the baseline because most ventricular cells are at a similar phase of depolarization.'
        },
        3: {
          name:'Final repolarization',
          range:'Return toward approximately −90 mV',
          trigger:'L-type Ca²⁺ channels inactivate or close while outward K⁺ currents dominate. K⁺ leaves the cell and the membrane returns toward its resting potential.',
          channels:'Outward K⁺ currents (including delayed rectifier currents) dominate as inward Ca²⁺ current declines.',
          meaning:'The ventricular cell electrically recovers. Ion gradients are maintained and restored by transporters and pumps; the Na⁺/K⁺-ATPase maintains the long-term Na⁺ and K⁺ gradients.',
          ecg:'The summed ventricular repolarization produces the T wave. The end of the T wave marks the end of the QT interval.'
        },
        4: {
          name:'Resting phase',
          range:'Approximately −90 mV in ventricular myocytes',
          trigger:'The membrane remains near its stable resting potential. High K⁺ permeability through inward-rectifier channels (IK1) is a major contributor.',
          channels:'IK1 stabilizes the resting membrane potential. The Na⁺/K⁺-ATPase and other transporters maintain the ionic gradients needed for future action potentials.',
          meaning:'The cell is electrically ready for the next conducted impulse. Unlike SA-node cells, working ventricular myocytes do not normally depolarize spontaneously during phase 4.',
          ecg:'After ventricular repolarization, the tracing returns toward the TP baseline until the next atrial depolarization.'
        }
      }
    },
    slow: {
      title: 'Slow-response (pacemaker) action potential',
      subtitle: 'SA-node and AV-node pacemaker cells',
      phaseOrder: ['4','0','3'],
      note: 'Nodal action potentials have three main phases: 4, 0 and 3. They do not have distinct phases 1 and 2. Do not apply the ventricular fast-response ion sequence to the SA or AV node.',
      axis: ['+10', '0', '−40', '−60'],
      curve: 'M55 190 C95 190 135 174 188 145 C210 134 224 113 244 43 C255 20 276 44 290 78 C307 122 328 166 365 190 C430 190 500 169 590 132',
      markers: {4:[165,155],0:[250,42],3:[365,190]},
      phases: {
        4: {
          name:'Pacemaker depolarization',
          range:'Approximately −60 mV toward the threshold near −40 mV',
          trigger:'After repolarization, the hyperpolarization-activated funny current (If) through HCN channels contributes a slow inward net current, mainly carried by Na⁺. Reduced outward K⁺ current and T-type Ca²⁺ entry near threshold also contribute.',
          channels:'HCN / If mixed-cation current; declining K⁺ efflux; T-type Ca²⁺ channels near threshold. If is not a pure Na⁺ channel current.',
          meaning:'The membrane slowly drifts toward threshold without a new external impulse. The slope of phase 4 is a major determinant of pacemaker firing rate.',
          ecg:'The gradual phase-4 drift is not a separate ECG wave. The SA-node impulse initiates atrial depolarization, which is then recorded as the P wave.'
        },
        0: {
          name:'Nodal depolarization',
          range:'From threshold near −40 mV to a positive peak',
          trigger:'At threshold, L-type voltage-gated Ca²⁺ channels open. Ca²⁺ enters the cell and produces the nodal action-potential upstroke.',
          channels:'L-type Ca²⁺ current (ICa,L) drives phase 0. Fast Na⁺ channels do not produce the nodal phase-0 upstroke in typical SA- and AV-node cells.',
          meaning:'The upstroke is slower than in ventricular myocytes, contributing to slow conduction through nodal tissue, especially the AV node.',
          ecg:'The SA-node impulse spreads through the atria and initiates the P wave. AV-node activation contributes to conduction delay within the PR interval; the AV-node action potential is not displayed as its own ECG wave.'
        },
        3: {
          name:'Nodal repolarization',
          range:'Return toward approximately −60 mV',
          trigger:'L-type Ca²⁺ channels close or inactivate and outward K⁺ currents increase. K⁺ leaves the cell, returning the membrane toward its maximum diastolic potential.',
          channels:'Outward voltage-gated K⁺ current dominates as inward Ca²⁺ current declines.',
          meaning:'The cell resets toward the voltage at which phase 4 pacemaker depolarization can begin again.',
          ecg:'Nodal repolarization does not create a separately visible surface ECG wave. The surface tracing records the combined electrical activity of the whole heart.'
        }
      }
    }
  };

  const channels = {
    sodium: {
      title:'Sodium channels (Na⁺)',
      fast:'Fast voltage-gated Na⁺ channels open at the start of phase 0 in atrial and ventricular working myocytes and Purkinje fibres. Rapid Na⁺ entry produces the steep upstroke and supports fast conduction.',
      slow:'Typical SA- and AV-node phase 0 is not driven by fast Na⁺ channels. The HCN funny current during phase 4 carries a mixed inward cation current, mainly Na⁺, but it is not the same as the fast sodium-channel current.',
      takeaway:'Fast Na⁺ channels drive phase 0 in working myocardium; nodal phase 0 is calcium-dependent.'
    },
    calcium: {
      title:'Calcium channels (Ca²⁺)',
      fast:'L-type Ca²⁺ channels open during phase 2 of working myocytes. The inward Ca²⁺ current helps maintain the plateau and triggers calcium release from the sarcoplasmic reticulum through RyR2.',
      slow:'L-type Ca²⁺ channels produce the phase-0 upstroke in SA- and AV-node cells. T-type Ca²⁺ channels also contribute to late phase-4 pacemaker depolarization in nodal cells.',
      takeaway:'L-type Ca²⁺ is central to the ventricular plateau and nodal upstroke; T-type Ca²⁺ helps nodal cells approach threshold.'
    },
    hcn: {
      title:'HCN channels / funny current (If)',
      fast:'HCN channels are not the fast sodium channels responsible for phase 0 in working ventricular cells. Their characteristic role is in pacemaker tissue, where hyperpolarization activates the hyperpolarization-activated cyclic nucleotide-gated (HCN) channels. Their mixed inward current is called the funny current (If) and is carried mainly by Na+ under physiological conditions.',
      slow:'In SA-node cells, HCN channels open during the more negative part of the cycle and contribute to phase-4 diastolic depolarization. Their activity is modulated by cyclic AMP, helping the autonomic nervous system adjust pacemaker rate.',
      takeaway:'If helps pacemaker cells drift toward threshold during phase 4; it is not the same current as fast INa.'
    },
    potassium: {
      title:'Potassium channels (K⁺)',
      fast:'Outward K⁺ currents contribute to phase 1, balance inward Ca²⁺ during phase 2, and dominate phase 3 to repolarize the cell. IK1 helps stabilize the phase-4 resting potential.',
      slow:'Outward K⁺ current produces nodal phase 3 repolarization. A fall in outward K⁺ current after repolarization helps the membrane drift upward during phase 4.',
      takeaway:'K⁺ movement is mainly outward during repolarization and is essential for restoring the membrane potential.'
    }
  };

  const refractory = {
    absolute: {
      title:'Absolute refractory period',
      phase:'From phase 0 through phase 1, phase 2 and into early phase 3',
      text:'A second propagated action potential cannot be triggered, regardless of stimulus strength. In fast-response tissue, most fast Na⁺ channels are inactivated and have not yet recovered enough to reopen.',
      why:'This prevents immediate re-excitation while the ventricle is depolarized and beginning to recover.'
    },
    effective: {
      title:'Effective refractory period',
      phase:'Overlaps the absolute refractory period and extends into early phase 3',
      text:'A stimulus may produce a local response, but it cannot generate a propagated response through the tissue. The effective refractory period is therefore not always identical to the absolute refractory period.',
      why:'It describes when an impulse cannot successfully travel through the tissue, which is important when considering conduction and re-entry.'
    },
    relative: {
      title:'Relative refractory period',
      phase:'Mainly during later phase 3, before full phase-4 recovery',
      text:'Some channels have recovered, so a stronger-than-usual stimulus may trigger another action potential. The response may have a slower upstroke and slower conduction because recovery is incomplete.',
      why:'A premature impulse during this period may propagate abnormally and can contribute to vulnerability to ventricular arrhythmias.'
    }
  };

  const coupling = [
    {
      title:'1. The action potential reaches the cell membrane',
      site:'Sarcolemma and T-tubules',
      text:'The propagated action potential travels along the cardiomyocyte sarcolemma and down the transverse (T-) tubules. The membrane depolarization brings the electrical signal close to the contractile machinery inside the cell.',
      key:'Electrical activation arrives at the contractile cell.'
    },
    {
      title:'2. L-type calcium channels open',
      site:'T-tubule membrane',
      text:'Depolarization opens voltage-gated L-type Ca²⁺ channels (CaV1.2). A small amount of extracellular Ca²⁺ enters the cytoplasm during the plateau phase of the action potential.',
      key:'A trigger amount of Ca²⁺ enters the cell.'
    },
    {
      title:'3. The sarcoplasmic reticulum releases calcium',
      site:'Sarcoplasmic reticulum (SR)',
      text:'The entering Ca²⁺ activates ryanodine receptor type 2 (RyR2) channels on the SR. The SR releases a much larger amount of stored Ca²⁺ into the cytoplasm. This is calcium-induced calcium release (CICR).',
      key:'Ca²⁺ entry triggers a larger Ca²⁺ release from the SR.'
    },
    {
      title:'4. Calcium enables cross-bridge cycling',
      site:'Thin filaments and sarcomeres',
      text:'Ca²⁺ binds to troponin C. This changes the troponin–tropomyosin position and exposes myosin-binding sites on actin. Myosin binds to actin and performs repeated cross-bridge cycles. ATP binding allows myosin to detach from actin; ATP hydrolysis re-cocks the myosin head, and phosphate release supports the power stroke. Repeated cycles generate force and sarcomere shortening.',
      key:'Calcium allows actin and myosin to generate contraction.'
    },
    {
      title:'5. Calcium is removed and the cell relaxes',
      site:'SR and cell membrane',
      text:'SERCA2a uses ATP to pump most cytosolic Ca²⁺ back into the sarcoplasmic reticulum. The Na⁺/Ca²⁺ exchanger (NCX) moves additional Ca²⁺ out across the cell membrane; the Na⁺ gradient that powers NCX is maintained by the Na⁺/K⁺-ATPase. As cytoplasmic Ca²⁺ falls, Ca²⁺ leaves troponin C and the myofilaments relax.',
      key:'Removing cytoplasmic Ca²⁺ allows relaxation and prepares the next beat.'
    }
  ];

  const autonomic = {
    baseline: {
      title:'Baseline pacemaker activity',
      text:'The SA node generates impulses through spontaneous phase-4 depolarization. The slope of this gradual depolarization, the threshold level and the time needed for repolarization help determine the interval between beats.',
      pathway:'No dominant sympathetic or parasympathetic change is being highlighted.',
      effect:'The SA node remains the usual dominant pacemaker; AV-node conduction proceeds at its baseline rate for the current physiological state.'
    },
    sympathetic: {
      title:'Sympathetic stimulation: beta-1 receptors',
      text:'Noradrenaline from sympathetic nerves and circulating adrenaline activate beta-1 receptors. Gs signalling stimulates adenylyl cyclase, raises cAMP and increases pacemaker-related inward currents, including If and calcium current.',
      pathway:'Beta-1 receptor -> Gs -> adenylyl cyclase -> increased cAMP / PKA signalling.',
      effect:'Phase 4 becomes steeper, threshold is reached sooner, and SA-node firing increases. AV-node conduction also becomes faster. These are positive chronotropic and positive dromotropic effects.'
    },
    parasympathetic: {
      title:'Parasympathetic stimulation: M2 receptors',
      text:'Acetylcholine activates M2 receptors. Gi signalling reduces cAMP; G-protein subunits also increase acetylcholine-sensitive K+ current in nodal tissue. The membrane becomes more negative and phase-4 depolarization becomes slower.',
      pathway:'M2 receptor -> Gi -> reduced cAMP, with increased ACh-sensitive K+ current.',
      effect:'The SA node fires more slowly and AV-node conduction slows. These are negative chronotropic and negative dromotropic effects.'
    }
  };

  const phaseTabs = root.querySelector('#cell-ap-phase-tabs');
  const phaseDetail = root.querySelector('#cell-ap-phase-detail');
  const channelTabs = root.querySelector('#cell-ap-channel-tabs');
  const channelDetail = root.querySelector('#cell-ap-channel-detail');
  const refractoryTabs = root.querySelector('#cell-ap-refractory-tabs');
  const refractoryDetail = root.querySelector('#cell-ap-refractory-detail');
  const autonomicTabs = root.querySelector('#cell-ap-autonomic-tabs');
  const autonomicDetail = root.querySelector('#cell-ap-autonomic-detail');
  const couplingCounter = root.querySelector('#cell-ap-coupling-counter');
  const couplingDetail = root.querySelector('#cell-ap-coupling-detail');
  let mode = 'fast';
  let selectedPhase = '0';
  let selectedChannel = 'sodium';
  let selectedRefractory = 'absolute';
  let selectedAutonomic = 'baseline';
  let couplingIndex = 0;

  function setText(selector, value) {
    const node = root.querySelector(selector);
    if (node) node.textContent = value;
  }

  function renderGraph() {
    const model = models[mode];
    const svg = root.querySelector('#cell-ap-graph');
    const coordinates = model.markers[selectedPhase];
    const thresholdY = mode === 'fast' ? 173 : 132;
    const thresholdText = mode === 'fast' ? 'Na⁺ activation threshold (schematic)' : 'Nodal threshold (schematic)';
    svg.innerHTML = `
      <defs>
        <pattern id="cell-ap-grid" width="27" height="27" patternUnits="userSpaceOnUse">
          <path d="M 27 0 L 0 0 0 27" fill="none" stroke="#e8e1d8" stroke-width="1"/>
        </pattern>
      </defs>
      <rect x="54" y="18" width="540" height="202" fill="url(#cell-ap-grid)"/>
      <line x1="54" y1="18" x2="54" y2="220" stroke="#8c8379" stroke-width="1.2"/>
      <line x1="54" y1="220" x2="596" y2="220" stroke="#8c8379" stroke-width="1.2"/>
      <line x1="54" y1="${thresholdY}" x2="596" y2="${thresholdY}" stroke="#ad8763" stroke-dasharray="5 5" stroke-width="1"/>
      <text x="8" y="26" class="cell-ap-axis-label">mV</text>
      <text x="12" y="53" class="cell-ap-axis-label">${model.axis[0]}</text>
      <text x="20" y="92" class="cell-ap-axis-label">${model.axis[1]}</text>
      <text x="8" y="138" class="cell-ap-axis-label">${model.axis[2]}</text>
      <text x="8" y="207" class="cell-ap-axis-label">${model.axis[3]}</text>
      <text x="54" y="242" class="cell-ap-axis-title">Time →</text>
      <text x="590" y="242" text-anchor="end" class="cell-ap-axis-title">Schematic · not to scale</text>
      <text x="589" y="${thresholdY-7}" text-anchor="end" class="cell-ap-threshold-label">${thresholdText}</text>
      <path d="${model.curve}" fill="none" stroke="#681c2c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="${coordinates[0]}" y1="18" x2="${coordinates[0]}" y2="220" stroke="#a06b55" stroke-dasharray="3 4" stroke-width="1.5"/>
      <circle cx="${coordinates[0]}" cy="${coordinates[1]}" r="7" fill="#fffaf3" stroke="#681c2c" stroke-width="3"/>
    `;
    setText('#cell-ap-model-title', model.title);
    setText('#cell-ap-model-subtitle', model.subtitle);
    setText('#cell-ap-model-note', model.note);
    setText('#cell-ap-phase-name', model.phases[selectedPhase].name);
    setText('#cell-ap-phase-range', model.phases[selectedPhase].range);
    setText('#cell-ap-phase-trigger', model.phases[selectedPhase].trigger);
    setText('#cell-ap-phase-channels', model.phases[selectedPhase].channels);
    setText('#cell-ap-phase-meaning', model.phases[selectedPhase].meaning);
    setText('#cell-ap-phase-ecg', model.phases[selectedPhase].ecg);

    phaseTabs.innerHTML = model.phaseOrder.map(key =>
      `<button type="button" data-cell-ap-phase="${key}" aria-pressed="${key===selectedPhase}">Phase ${key}</button>`
    ).join('');
    if (mode === 'slow') {
      phaseTabs.insertAdjacentHTML('beforeend',
        '<span class="cell-ap-absent-phases">No distinct Phase 1 or Phase 2 in nodal cells</span>');
    }
  }

  function renderChannels() {
    channelTabs.innerHTML = Object.entries(channels).map(([key,item]) =>
      `<button type="button" data-cell-ap-channel="${key}" aria-pressed="${key===selectedChannel}">${item.title}</button>`
    ).join('');
    const item = channels[selectedChannel];
    channelDetail.innerHTML = '';
    const p1 = document.createElement('p');
    p1.textContent = item[mode];
    const p2 = document.createElement('p');
    p2.className = 'cell-ap-key-takeaway';
    p2.textContent = item.takeaway;
    channelDetail.append(p1,p2);
  }

  function renderRefractory() {
    refractoryTabs.innerHTML = Object.entries(refractory).map(([key,item]) =>
      `<button type="button" data-cell-ap-refractory="${key}" aria-pressed="${key===selectedRefractory}">${item.title}</button>`
    ).join('');
    const item = refractory[selectedRefractory];
    refractoryDetail.innerHTML = '';
    const phase = document.createElement('span');
    phase.className = 'cell-ap-small-label';
    phase.textContent = item.phase;
    const p = document.createElement('p');
    p.textContent = item.text;
    const why = document.createElement('p');
    why.className = 'cell-ap-key-takeaway';
    why.textContent = item.why;
    refractoryDetail.append(phase,p,why);
    root.querySelectorAll('[data-period]').forEach(node => {
      node.classList.toggle('active', node.dataset.period === selectedRefractory);
    });
  }

  function renderAutonomic() {
    if (!autonomicTabs || !autonomicDetail) return;
    autonomicTabs.querySelectorAll('[data-cell-ap-autonomic]').forEach(node => {
      node.setAttribute('aria-pressed', node.dataset.cellApAutonomic === selectedAutonomic ? 'true' : 'false');
    });
    const item = autonomic[selectedAutonomic];
    autonomicDetail.innerHTML = '';
    const title = document.createElement('strong');
    title.textContent = item.title;
    const pathway = document.createElement('p');
    pathway.className = 'cell-ap-pathway';
    pathway.textContent = item.pathway;
    const text = document.createElement('p');
    text.textContent = item.text;
    const effect = document.createElement('p');
    effect.className = 'cell-ap-key-takeaway';
    effect.textContent = item.effect;
    autonomicDetail.append(title, pathway, text, effect);
  }

  function renderCoupling() {
    const item = coupling[couplingIndex];
    setText('#cell-ap-coupling-counter', `Step ${couplingIndex+1} of ${coupling.length}`);
    setText('#cell-ap-coupling-title', item.title);
    setText('#cell-ap-coupling-site', item.site);
    setText('#cell-ap-coupling-text', item.text);
    setText('#cell-ap-coupling-key', item.key);
    root.querySelector('#cell-ap-coupling-prev').disabled = couplingIndex === 0;
    root.querySelector('#cell-ap-coupling-next').disabled = couplingIndex === coupling.length-1;
    root.querySelectorAll('[data-cell-ap-coupling-step]').forEach(node => {
      node.setAttribute('aria-current', Number(node.dataset.cellApCouplingStep) === couplingIndex ? 'step' : 'false');
    });
  }

  function renderMode() {
    root.querySelectorAll('[data-cell-ap-mode]').forEach(node =>
      node.setAttribute('aria-pressed', node.dataset.cellApMode === mode ? 'true' : 'false')
    );
    selectedPhase = mode === 'fast' ? '0' : '4';
    renderGraph();
    renderChannels();
  }

  root.addEventListener('click', event => {
    const modeButton = event.target.closest('[data-cell-ap-mode]');
    if (modeButton) {
      mode = modeButton.dataset.cellApMode;
      renderMode();
      return;
    }
    const phaseButton = event.target.closest('[data-cell-ap-phase]');
    if (phaseButton) {
      selectedPhase = phaseButton.dataset.cellApPhase;
      renderGraph();
      return;
    }
    const channelButton = event.target.closest('[data-cell-ap-channel]');
    if (channelButton) {
      selectedChannel = channelButton.dataset.cellApChannel;
      renderChannels();
      return;
    }
    const autonomicButton = event.target.closest('[data-cell-ap-autonomic]');
    if (autonomicButton) {
      selectedAutonomic = autonomicButton.dataset.cellApAutonomic;
      renderAutonomic();
      return;
    }
    const refractoryButton = event.target.closest('[data-cell-ap-refractory]');
    if (refractoryButton) {
      selectedRefractory = refractoryButton.dataset.cellApRefractory;
      renderRefractory();
      return;
    }
    const stepButton = event.target.closest('[data-cell-ap-coupling-step]');
    if (stepButton) {
      couplingIndex = Number(stepButton.dataset.cellApCouplingStep);
      renderCoupling();
      return;
    }
    if (event.target.closest('#cell-ap-coupling-prev') && couplingIndex > 0) {
      couplingIndex--;
      renderCoupling();
      return;
    }
    if (event.target.closest('#cell-ap-coupling-next') && couplingIndex < coupling.length-1) {
      couplingIndex++;
      renderCoupling();
    }
  });

  renderGraph();
  renderChannels();
  renderRefractory();
  renderAutonomic();
  renderCoupling();
}

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]