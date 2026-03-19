chrome.runtime.onInstalled.addListener(() => {
  // Create an alarm that fires every 1 minute
  chrome.alarms.create("petDecay", { periodInMinutes: 1 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "petDecay") {
    tickDecay();
  }
});

function checkEvolution(state) {
  if (state.stage === 'dead') return;
  
  const ageMs = Date.now() - state.createdTime;
  const MINUTE = 1000 * 60;
  
  if (state.hunger === 0 || state.clean === 0 || state.mood === 0 || state.energy === 0) {
    state.careMistakes = (state.careMistakes || 0) + 1;
  }
  
  if (state.careMistakes > 20 || ageMs > MINUTE * 60 * 24 * 7) { 
    state.stage = 'dead';
    return;
  }
  
  if (state.clean < 20 || state.hunger < 20) {
    state.isSick = true;
  } else {
    state.isSick = false;
  }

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

function tickDecay() {
  chrome.storage.local.get(['petState'], (result) => {
    let state = result.petState;
    if (!state) return;
    
    if (state.stage === 'dead') return;

    let notifyMsg = [];
    
    // Decay values
    state.hunger = Math.max(0, state.hunger - 5);
    state.mood = Math.max(0, state.mood - 2);
    state.clean = Math.max(0, state.clean - 2);
    state.energy = Math.max(0, state.energy - 3);
    
    if (state.hunger < 30) notifyMsg.push("hungry");
    if (state.mood < 30) notifyMsg.push("sad");
    if (state.clean < 30) notifyMsg.push("dirty");
    if (state.energy < 30) notifyMsg.push("tired");
    
    if (notifyMsg.length > 0) {
      // Check if we already notified recently to prevent spam (e.g., once an hour)
      if (!state.lastNotified || Date.now() - state.lastNotified > 1000 * 60 * 60) {
        chrome.notifications.create('pet-alert', {
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'Tab-magotchi needs you!',
          message: `Your pet is feeling ${notifyMsg.join(', ')}!`
        });
        state.lastNotified = Date.now();
      }
    } else {
      // Reset notification timer if all good
      state.lastNotified = null;
    }
    
    checkEvolution(state);
    
    state.lastUpdated = Date.now();
    chrome.storage.local.set({ petState: state });
  });
}
