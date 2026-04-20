document.addEventListener('DOMContentLoaded', function() {
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  const calculateBtn = document.getElementById('calculateBtn');
  
  // Toggle button selection
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      toggleBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // Calculate eGFR using CKD-EPI 2021 equation
  calculateBtn.addEventListener('click', function() {
    const creatinine = parseFloat(document.getElementById('creatinine').value);
    const age = parseInt(document.getElementById('age').value);
    const isFemale = document.querySelector('.toggle-btn.active').dataset.value === 'female';
    
    const egfr = calculateEGFR(creatinine, age, isFemale);
    updateResult(egfr);
  });

  function calculateEGFR(creatinine, age, isFemale) {
    // CKD-EPI 2021 race-free equation
    const kappa = isFemale ? 0.7 : 0.9;
    const alpha = isFemale ? -0.241 : -0.302;
    const sexMultiplier = isFemale ? 1.012 : 1;
    
    const creatRatio = creatinine / kappa;
    const minRatio = Math.min(creatRatio, 1);
    const maxRatio = Math.max(creatRatio, 1);
    
    const egfr = 142 * Math.pow(minRatio, alpha) * Math.pow(maxRatio, -1.200) 
               * Math.pow(0.9938, age) * sexMultiplier;
    
    return Math.round(egfr);
  }

  function updateResult(egfr) {
    document.getElementById('egfrValue').textContent = egfr;
    
    const stage = getStage(egfr);
    document.getElementById('stageText').textContent = stage.title;
    document.getElementById('stageDesc').textContent = stage.description;
    
    // Update status badge
    const statusBadge = document.querySelector('.status-badge');
    statusBadge.className = `status-badge status-${stage.status}`;
    statusBadge.innerHTML = `<span class="status-dot"></span>${stage.label}`;
    
    // Update current stage highlight
    document.querySelectorAll('.stage-row').forEach((row, index) => {
      row.classList.remove('current');
      const badge = row.querySelector('.current-badge');
      if (badge) badge.remove();
    });
    
    const stageIndex = stage.index;
    const currentRow = document.querySelectorAll('.stage-row')[stageIndex];
    if (currentRow) {
      currentRow.classList.add('current');
      const badge = document.createElement('span');
      badge.className = 'current-badge';
      badge.textContent = 'CURRENT';
      currentRow.appendChild(badge);
    }
  }
function getStage(egfr) {
    if (egfr >= 90) return { index: 0, title: 'Stage G1 - Normal or High', description: 'Kidney function is normal. Continue healthy lifestyle habits.', status: 'normal', label: 'Normal' };
    if (egfr >= 60) return { index: 1, title: 'Stage G2 - Mildly decreased', description: 'Kidney function is mildly reduced. Monitor regularly and manage risk factors.', status: 'normal', label: 'Normal' };
    if (egfr >= 45) return { index: 2, title: 'Stage G3a - Mild to Moderate', description: 'Moderately reduced kidney function. Consult a nephrologist.', status: 'warning', label: 'Caution' };
    if (egfr >= 30) return { index: 3, title: 'Stage G3b - Moderate to Severe', description: 'Kidney function significantly reduced. Medical management recommended.', status: 'warning', label: 'Caution' };
    if (egfr >= 15) return { index: 4, title: 'Stage G4 - Severely Decreased', description: 'Severe kidney disease. Prepare for possible dialysis or transplant.', status: 'danger', label: 'Severe' };
    return { index: 5, title: 'Stage G5 - Kidney Failure', description: 'Kidney failure. Dialysis or transplant needed.', status: 'critical', label: 'Critical' };
  }
});