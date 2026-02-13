# Ghost Numenera Character Sheet

A digital character sheet for **Numenera** enhanced with **Stress Mechanics** from *The Magnus Archives RPG*. This web application provides an immersive, vintage CRT-terminal aesthetic while tracking all essential character stats, abilities, skills, and progression.

## Features

### Core Character Management
- **Identity**: Track your character's name, descriptor, type, and focus
- **Stat Pools**: Manage Might, Speed, and Intellect pools with current values, maximums, and Edge
- **Effort & Tier**: Track your character's Effort level and current Tier
- **XP Management**: Record experience points for advancement

### Stress System (Magnus Archives)
- **Stress Tracking**: Three-pip stress tracker with automatic level advancement
- **Stress Levels**: Visual display of cumulative stress levels
- **Stress Effects**: Automatic calculation of step penalties based on stress level
- **Burn Stress**: Ability to burn stress levels as GM Intrusions
- **Trauma Notes**: Text area for recording stress manifestations and trauma

### Combat & Rolls
- **Dice Rolling**: Click-to-roll d20 for each stat pool
- **Special Results**: Automatic detection of:
  - **1**: GM Intrusion
  - **17**: +1 Damage
  - **18**: +2 Damage
  - **19**: Minor Effect
  - **20**: Major Effect
- **Roll History**: Comprehensive log of all rolls with timestamps, actions, and results
- **Action Labels**: Tag rolls with custom action descriptions

### Recovery System
- **Recovery Tracks**: Track four recovery types (Action, 10 Min, 1 Hour, 10 Hours)
- **Recovery Rolls**: Built-in 1d6 + Tier recovery roll calculator
- **Pool Application**: Apply recovery points directly to any stat pool
- **Reset Function**: Clear all recovery checkboxes with one click

### Advancement System
- **Four Advancement Types**: Track Stats, Edge, Effort, and Skill advancements
- **XP Purchase**: Buy advancements for 4 XP each
- **Tier Advancement**: Automatically advance to next Tier when all four advancements are purchased
- **Progress Tracking**: Visual indicators for purchased advancements

### Inventory Management
- **Dynamic List**: Add, edit, and remove inventory items
- **Item Details**: Expandable description field for each item (mechanics, levels, notes)
- **Armor Tracking**: Dedicated armor value display

### Abilities & Skills
- **Tier Abilities**: Track special abilities with name, cost, and detailed descriptions
- **Skills**: Manage trained and specialized skills with proficiency levels
- **Expandable Details**: Toggle visibility of detailed information for each ability/skill

### Data Persistence
- **Save Character**: Export character data as JSON file ("Statement" format)
- **Load Character**: Import previously saved character data
- **Auto-migration**: Automatically updates old data formats to current structure

### Visual Design
- **CRT Aesthetic**: Vintage terminal appearance with scanline effects
- **Green Phosphor**: Classic monochrome green text on black background
- **Typography**: "Special Elite" for headers, "Courier Prime" for body text
- **Animated Effects**: Smooth transitions and visual feedback

## Getting Started

### Installation
1. Download all project files
2. Keep the directory structure intact:
   - `index.html`, `script.js`, `style.css` in root
   - Font files in `fonts/` directory
3. Open `index.html` in a modern web browser
4. **No internet connection required** - all dependencies are local

### First Use
1. Fill in your character's identity (name, descriptor, type, focus)
2. Set your initial stat pools (Might, Speed, Intellect)
3. Add your starting abilities and skills
4. Record your equipment and armor
5. Click **SAVE STATEMENT** to export your character

### Loading a Character
1. Click **LOAD STATEMENT**
2. Select your previously saved JSON file
3. Your character data will be restored

## File Structure

```
GhostNumenera/
├── index.html          # Main HTML structure
├── script.js           # Character data, UI logic, and game mechanics
├── style.css           # Visual styling and CRT effects
├── fonts/              # Local font files (no external dependencies)
│   ├── SpecialElite-Regular.ttf
│   ├── CourierPrime-Regular.ttf
│   ├── CourierPrime-Bold.ttf
│   └── CourierPrime-Italic.ttf
└── README.md           # This file
```

## Technical Details

### Technologies Used
- **HTML5**: Semantic structure
- **CSS3**: Modern styling with CSS variables, flexbox, and animations
- **Vanilla JavaScript**: No framework dependencies
- **Local Fonts**: All fonts served locally (no external CDN)

### Browser Compatibility
- Chrome/Edge (recommended)
- Firefox
- Safari
- Any modern browser with ES6+ support

### Data Structure
Character data is stored as a JavaScript object with the following structure:

```javascript
{
    name: string,
    descriptor: string,
    type: string,
    focus: string,
    notes: string,
    stats: {
        might: { current, max, edge },
        speed: { current, max, edge },
        intellect: { current, max, edge }
    },
    effort: number,
    xp: number,
    stress: { current, level },
    tier: number,
    armor: number,
    inventory: [{id, text, description, isOpen}],
    abilities: [{id, name, cost, description, isOpen}],
    skills: [{id, name, level, description, isOpen}],
    traumaNotes: string,
    recovery: { action, tenMin, oneHour, tenHour },
    rollHistory: [{timestamp, stat, roll, action, effect}],
    advancement: { stats, edge, effort, skill }
}
```

## Usage Tips

### Stress Mechanics
- Add stress pips using **ADD STRESS** button
- When all 3 pips are filled, stress level increases and pips reset
- Each stress level applies a -1 step penalty to all actions
- Use **BURN STRESS** to reduce stress level as a GM Intrusion

### Rolling Dice
1. Enter an action label (optional) to tag your roll
2. Click the roll button next to the stat you're using
3. View the result in the overlay
4. Close the overlay or apply recovery (if rolling recovery)

### Recovery
1. Check the appropriate recovery checkbox before rolling
2. Click **ROLL RECOVERY**
3. Click pool button to apply recovered points
4. Use **RESET RECOVERY** between rest periods

### Advancement
1. Earn XP through play
2. Purchase advancements when you have 4 XP
3. Once all four types are purchased, click **ADVANCE TIER**
4. Your tier increases and advancement checkboxes reset

## Credits

### Game Systems
- **Numenera**: Created by Monte Cook Games
- **The Magnus Archives RPG**: Published by Monte Cook Games

### Fonts
- **Special Elite**: Apache License 2.0
- **Courier Prime**: SIL Open Font License

### Development
Character sheet created as a digital companion for tabletop play.

## License

This is a fan-made tool for personal use. Numenera and The Magnus Archives RPG are trademarks of Monte Cook Games. This project is not affiliated with or endorsed by Monte Cook Games.

## Version History

- **v1.0**: Initial release with core features
  - Character stats and pools
  - Stress mechanics
  - Dice rolling and history
  - Recovery system
  - Advancement tracking
  - Inventory, abilities, and skills
  - Save/load functionality

---

*May your discoveries be plentiful and your stress levels manageable.*
