const DEFAULT_STATE = {
  hunger: 100,
  mood: 100,
  clean: 100,
  energy: 100,
  stage: 'egg',
  careMistakes: 0,
  isSick: false,
  lastNotified: null,
  lastUpdated: Date.now(),
  createdTime: Date.now()
};

const PET_STAGES = {
  egg: '<img src="icons/stage_egg.png" style="width:40px; height:40px; object-fit:contain;" alt="알">',
  baby: '<img src="icons/stage_baby.png" style="width:50px; height:50px; object-fit:contain;" alt="유아기">',
  child: '<img src="icons/stage_child.png" style="width:60px; height:60px; object-fit:contain;" alt="유년기">',
  teen: '<img src="icons/stage_teen_good.png" style="width:70px; height:70px; object-fit:contain;" alt="청소년기(모범생)">',
  teen_careless: '<img src="icons/stage_teen_bad.png" style="width:70px; height:70px; object-fit:contain;" alt="청소년기(양아치)">',
  adult: '<img src="icons/stage_adult.png" style="width:80px; height:80px; object-fit:contain;" alt="성년기(기본)">',
  adult_influencer: '<img src="icons/stage_adult_influencer.png" style="width:80px; height:80px; object-fit:contain;" alt="성년기(인플루언서)">',
  adult_scholar: '<img src="icons/stage_adult_scholar.png" style="width:80px; height:80px; object-fit:contain;" alt="성년기(학자)">',
  adult_athlete: '<img src="icons/stage_adult_athlete.png" style="width:80px; height:80px; object-fit:contain;" alt="성년기(체육인)">',
  adult_artist: '<img src="icons/stage_adult_artist.png" style="width:80px; height:80px; object-fit:contain;" alt="성년기(예술가)">',
  adult_chef: '<img src="icons/stage_adult_chef.png" style="width:80px; height:80px; object-fit:contain;" alt="성년기(요리사)">',
  adult_careless: '<img src="icons/stage_adult.png" style="width:80px; height:80px; object-fit:contain; filter: sepia(100%);" alt="성년기(게으름)">',
  dead: '<div style="font-size: 60px;">🪦</div>'
};

function checkEvolution(state) {
  if (state.stage === 'dead') return;
  
  const ageMs = Date.now() - state.createdTime;
  const MINUTE = 1000 * 60;
  
  // Track care mistakes based on extremely low stats
  if (state.hunger === 0 || state.clean === 0 || state.mood === 0 || state.energy === 0) {
    state.careMistakes = (state.careMistakes || 0) + 1;
  }
  
  // Mortality check
  if (state.careMistakes > 20 || ageMs > MINUTE * 60 * 24 * 7) { 
    state.stage = 'dead';
    return;
  }
  
  // Sickness check
  if (state.clean < 20 || state.hunger < 20) {
    state.isSick = true;
  } else {
    state.isSick = false;
  }

  // Branching evolution
  if (state.stage === 'egg' && ageMs > MINUTE * 1) {
    state.stage = 'baby';
  } else if (state.stage === 'baby' && ageMs > MINUTE * 5) {
    state.stage = 'child';
  } else if (state.stage === 'child' && ageMs > MINUTE * 30) {
    if (state.careMistakes > 5) {
      state.stage = 'teen_careless'; // 양아치
    } else {
      state.stage = 'teen'; // 모범생
    }
  } else if ((state.stage === 'teen' || state.stage === 'teen_careless') && ageMs > MINUTE * 120) {
    
    if (state.stage === 'teen') {
      // From Good Teen (모범생)
      if (state.mood >= 80 && state.clean >= 80) {
        state.stage = 'adult_influencer'; 
      } else if (state.energy >= 80) {
        state.stage = 'adult_athlete';
      } else if (state.mood >= 80 && state.energy <= 50) {
        state.stage = 'adult_scholar';
      } else {
        state.stage = 'adult'; // Default healthy adult
      }
    } else if (state.stage === 'teen_careless') {
      // From Bad Teen (양아치)
      if (state.careMistakes >= 15) {
        state.stage = 'adult_careless'; // Bad ending
      } else if (state.mood >= 80) {
        state.stage = 'adult_artist'; // Found passion
      } else if (state.hunger >= 80) {
        state.stage = 'adult_chef'; // Loves food
      } else {
        state.stage = 'adult_careless'; // Default bad ending
      }
    }
  }
}

function getState(callback) {
  chrome.storage.local.get(['petState'], (result) => {
    let state = result.petState;
    if (!state) {
      state = { ...DEFAULT_STATE };
      saveState(state);
    }
    
    checkEvolution(state);
    
    callback(state);
  });
}

function saveState(state) {
  state.lastUpdated = Date.now();
  chrome.storage.local.set({ petState: state });
}

function updateUI(state) {
  document.getElementById('hunger-bar').style.width = `${state.hunger}%`;
  document.getElementById('mood-bar').style.width = `${state.mood}%`;
  document.getElementById('clean-bar').style.width = `${state.clean}%`;
  document.getElementById('energy-bar').style.width = `${state.energy}%`;
  
  const bars = ['hunger', 'mood', 'clean', 'energy'];
  bars.forEach(stat => {
    const el = document.getElementById(`${stat}-bar`);
    if (state[stat] < 30) {
      el.style.backgroundColor = '#f44336';
    } else {
      el.style.backgroundColor = '';
    }
  });

  const petEl = document.getElementById('pet');
  
  // Only change the icon if not currently playing an action face
  if (!petEl.dataset.actionFace) {
    if (state.stage === 'dead') {
      petEl.innerHTML = PET_STAGES['dead'];
    } else if (state.isSick) {
      petEl.innerHTML = '<div style="font-size: 60px;">🤒</div>';
    } else {
      petEl.innerHTML = PET_STAGES[state.stage] || '👾';
    }
  }
  
  petEl.className = 'pet avatar';
  if (state.stage === 'dead') {
    // No animation if dead
  } else if (state.isSick || state.energy < 20 || state.hunger < 20) {
    petEl.classList.add('shake');
  } else {
    petEl.classList.add('bounce');
  }
}

function performAction(actionStr) {
  getState((state) => {
    if (state.stage === 'dead') return; // Cannot act if dead

    const add = (val, amount) => Math.min(100, Math.max(0, val + amount));
    const petEl = document.getElementById('pet');
    
    let faceHTML = '';
    
    if (actionStr === 'feed') {
      state.hunger = add(state.hunger, 20);
      state.energy = add(state.energy, 5);
      state.clean = add(state.clean, -5);
      faceHTML = '<div style="font-size: 60px;">😋</div>';
    } else if (actionStr === 'play') {
      state.mood = add(state.mood, 20);
      state.energy = add(state.energy, -10);
      state.hunger = add(state.hunger, -10);
      faceHTML = '<div style="font-size: 60px;">😆</div>';
    } else if (actionStr === 'clean') {
      state.clean = add(state.clean, 40);
      state.mood = add(state.mood, 5);
      // Cleaning cures sickness
      if (state.clean > 50) state.isSick = false;
      faceHTML = '<div style="font-size: 60px;">✨</div>';
    } else if (actionStr === 'sleep') {
      state.energy = add(state.energy, 50);
      state.hunger = add(state.hunger, -15);
      faceHTML = '<div style="font-size: 60px;">😴</div>';
    }
    
    petEl.innerHTML = faceHTML;
    petEl.dataset.actionFace = 'true';
    
    checkEvolution(state);
    saveState(state);
    updateUI(state);
    
    setTimeout(() => {
      petEl.dataset.actionFace = '';
      getState(updateUI);
    }, 1500);
  });
}

document.getElementById('feed-btn').addEventListener('click', () => performAction('feed'));
document.getElementById('play-btn').addEventListener('click', () => performAction('play'));
document.getElementById('clean-btn').addEventListener('click', () => performAction('clean'));
document.getElementById('sleep-btn').addEventListener('click', () => performAction('sleep'));

document.addEventListener('DOMContentLoaded', () => {
  getState(updateUI);
  
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.petState) {
      updateUI(changes.petState.newValue);
    }
  });
});
