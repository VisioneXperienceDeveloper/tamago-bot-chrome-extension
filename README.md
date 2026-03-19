# 🥚 Tamagotchi Extension (Tamago-bot)

Raise your very own virtual pixel-art pet right inside your browser! **Tamago-bot** is a Chrome extension that lives in your toolbar. Take care of it, watch it grow, and discover all the different professional forms it can take based on how you raise it!

## ✨ Features

- **Real-Time Growth & Evolution**:
  - Starts as a tiny egg and grows through **Baby ➔ Child ➔ Teen ➔ Adult** stages.
  - Every Tamagotchi has a lifespan. Take good care of them so they live a long, happy life!
- **Interactive Care System**:
  - **🍖 Feed**: Increases hunger and energy.
  - **🎾 Play**: Boosts mood but drains energy and makes them hungry.
  - **🧼 Clean**: Improves hygiene and cures sickness.
  - **💤 Sleep**: Restores full energy.
- **Dynamic Branching Evolution**:
  - The choices you make and the stats you maintain determine what kind of teenager and adult your pet becomes.
  - Evolve into a **Diligent Student (모범생)** or a **Rebel (양아치)** in their teen years.
  - Discover 5+ unique adult professions including **Scholar, Athlete, Influencer, Artist, and Chef**!
- **Background Notifications**:
  - Your pet's stats naturally decay over time.
  - The extension will send you browser notifications if your pet is feeling hungry, sad, dirty, or tired, so you never miss a beat.
- **Sickness & Mortality**:
  - Neglecting your pet's hygiene or hunger will make them sick (🤒).
  - If they accumulate too many "care mistakes" (stats dropping to 0) or simply reach old age, they may pass away (🪦). Keep them healthy!

## 🧬 Evolution Guide (How to get specific jobs)

Your pet evolves automatically based on time passed:

1. **Egg (알)** ➔ 1 minute ➔ **Baby (유아기)**
2. **Baby** ➔ 5 minutes ➔ **Child (유년기)**
3. **Child** ➔ 30 minutes ➔ **Teen (청소년기)**
   - **Good Student (모범생)**: Care mistakes ≤ 5
   - **Delinquent (양아치)**: Care mistakes ≥ 6
4. **Teen** ➔ 2 hours ➔ **Adult (성년기)**
   - *From Good Student*:
     - **Influencer**: Mood 80+ & Clean 80+
     - **Athlete**: Energy 80+
     - **Scholar**: Mood 80+ & Energy < 50
     - **Basic Adult**: Default
   - *From Delinquent*:
     - **Careless/Lazy**: Care mistakes ≥ 15 (Bad ending)
     - **Artist**: Mood 80+ (Redeemed passion)
     - **Chef**: Hunger 80+ (Loves food)
     - **Careless/Lazy**: Default

## 🚀 Installation (Developer Mode)

1. Clone or download this repository to your local machine.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **"Developer mode"** in the top right corner.
4. Click on **"Load unpacked"** in the top left corner.
5. Select the downloaded `tamagotchi-extension` folder.
6. Pin the extension to your toolbar and click the egg icon to start your journey!

## 🎨 Assets
All pixel-art assets (egg, characters, variations) are custom-generated and located in the `/icons` folder.

---
*Created with ❤️ for web extension enthusiasts and virtual pet lovers!*
