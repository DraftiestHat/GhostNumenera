/**
 * Ghost Numenera Character Sheet - Main Script
 * 
 * This script manages all character data, UI interactions, and game mechanics
 * for a Numenera character sheet enhanced with Magnus Archives stress mechanics.
 * 
 * Key Features:
 * - Character stat management (Might, Speed, Intellect)
 * - Stress tracking and penalties
 * - Dice rolling with special effect detection
 * - Recovery system with multiple time tracks
 * - XP and tier advancement
 * - Dynamic inventory, abilities, and skills lists
 * - Save/load character data as JSON
 */

// ================================================================================
// CORE DATA STRUCTURE
// ================================================================================

/**
 * Main character object containing all player data.
 * This structure is serialized to JSON for save/load functionality.
 */
let character = {
    // Basic Identity
    name: "",
    descriptor: "",      // e.g., "Clever", "Strong-Willed"
    type: "",            // e.g., "Jack", "Nano", "Glaive"
    focus: "",           // e.g., "Murders", "Bears a Halo of Fire"
    notes: "",           // General character notes

    // Stat Pools (Might, Speed, Intellect)
    stats: {
        might: { current: 10, max: 10, edge: 0 },
        speed: { current: 10, max: 10, edge: 0 },
        intellect: { current: 10, max: 10, edge: 0 },
    },

    // Character Progression
    effort: 1,           // Current effort level (increases with advancement)
    xp: 0,               // Experience points
    tier: 1,             // Character tier (1-6)

    // Stress Mechanics (Magnus Archives)
    stress: {
        current: 0,      // Current stress pips (0-2)
        level: 0         // Cumulative stress levels (each level = -1 step penalty)
    },

    // Combat & Equipment
    level: 0,            // Legacy field (may be unused)
    armor: 0,            // Armor rating

    // Dynamic Lists
    inventory: [],       // Array of {id, text, description, isOpen}
    abilities: [],       // Array of {id, name, cost, description, isOpen}
    skills: [],          // Array of {id, name, level, description, isOpen}

    // Narrative Content
    traumaNotes: "",     // Stress effects and trauma manifestations

    // Recovery Tracking
    recovery: {
        action: false,   // 1 Action recovery used
        tenMin: false,   // 10 Minute recovery used
        oneHour: false,  // 1 Hour recovery used
        tenHour: false   // 10 Hour recovery used
    },

    // Roll History Log
    rollHistory: [],     // Array of {timestamp, stat, roll, action, effect}

    // Advancement Progress
    advancement: {
        stats: false,    // +4 to stat pools purchased
        edge: false,     // +1 to Edge purchased
        effort: false,   // +1 to Effort purchased
        skill: false     // New skill training purchased
    }
};

// ================================================================================
// DOM ELEMENT REFERENCES
// ================================================================================

/**
 * Cached references to all DOM elements used in the application.
 * Organized by functional area for easy navigation.
 */
const els = {
    // Character Identity Fields
    name: document.getElementById('char-name'),
    descriptor: document.getElementById('char-descriptor'),
    type: document.getElementById('char-type'),
    focus: document.getElementById('char-focus'),
    notes: document.getElementById('char-notes'),
    effort: document.getElementById('char-effort'),
    xp: document.getElementById('char-xp'),
    tier: document.getElementById('char-tier'),

    // Stat Pool Inputs (Current, Max, Edge for each)
    might: {
        current: document.getElementById('might-current'),
        max: document.getElementById('might-max'),
        edge: document.getElementById('might-edge')
    },
    speed: {
        current: document.getElementById('speed-current'),
        max: document.getElementById('speed-max'),
        edge: document.getElementById('speed-edge')
    },
    intellect: {
        current: document.getElementById('intellect-current'),
        max: document.getElementById('intellect-max'),
        edge: document.getElementById('intellect-edge')
    },

    // Stress Tracking Elements
    pips: [
        document.getElementById('stress-pip-0'),
        document.getElementById('stress-pip-1'),
        document.getElementById('stress-pip-2')
    ],
    stressLevel: document.getElementById('stress-level-display'),
    stressPenalty: document.getElementById('stress-penalty'),
    trauma: document.getElementById('cat-trauma'),

    // Equipment & Inventory
    armor: document.getElementById('char-armor'),
    inventoryList: document.getElementById('inventory-list'),
    addItemBtn: document.getElementById('add-item-btn'),

    // Abilities
    abilitiesList: document.getElementById('abilities-list'),
    addAbilityBtn: document.getElementById('add-ability-btn'),

    // Skills
    skillsList: document.getElementById('skills-list'),
    addSkillBtn: document.getElementById('add-skill-btn'),

    // Dice
    diceOverlay: document.getElementById('dice-result-overlay'),
    diceStatName: document.getElementById('dice-stat-name'),
    diceValue: document.getElementById('dice-value'),
    diceMessage: document.getElementById('dice-message'),
    closeDiceBtn: document.getElementById('close-dice-btn'),

    // Log
    actionLabel: document.getElementById('action-label'),
    logOutput: document.getElementById('roll-history-log'),

    // Recovery
    recoveryCheckboxes: {
        action: document.getElementById('rec-action'),
        tenMin: document.getElementById('rec-ten-min'),
        oneHour: document.getElementById('rec-one-hour'),
        tenHour: document.getElementById('rec-ten-hour')
    },
    recoveryBtn: document.getElementById('roll-recovery-btn'),
    resetRecoveryBtn: document.getElementById('reset-recovery-btn'),
    recoveryOptions: document.getElementById('recovery-options'),
    recoveryPoolBtns: document.querySelectorAll('.pool-btn'),

    // Advancement
    advancement: {
        stats: { check: document.getElementById('adv-stats'), btn: document.querySelector('button[data-type="stats"]') },
        edge: { check: document.getElementById('adv-edge'), btn: document.querySelector('button[data-type="edge"]') },
        effort: { check: document.getElementById('adv-effort'), btn: document.querySelector('button[data-type="effort"]') },
        skill: { check: document.getElementById('adv-skill'), btn: document.querySelector('button[data-type="skill"]') }
    },
    advanceTierBtn: document.getElementById('advance-tier-btn'),
    advanceMsg: document.getElementById('advance-msg'),

    // Buttons
    addStressBtn: document.getElementById('add-stress-btn'),
    subtractStressBtn: document.getElementById('subtract-stress-btn'),
    burnStressBtn: document.getElementById('burn-stress-btn'),
    saveBtn: document.getElementById('save-btn'),
    loadFile: document.getElementById('load-file')
};

// ================================================================================
// APPLICATION INITIALIZATION
// ================================================================================

/**
 * Initialize the application on page load.
 * Sets up all event listeners and populates the UI with initial/default values.
 */
function init() {
    setupEventListeners();
    updateUI();
}

/**
 * Attach event listeners to all interactive elements.
 * Organized by functional area: character identity, stats, combat, etc.
 */
function setupEventListeners() {
    // Character Identity Text Inputs
    ['name', 'descriptor', 'type', 'focus', 'notes'].forEach(key => {
        els[key].addEventListener('input', (e) => {
            character[key] = e.target.value;
        });
    });

    els.trauma.addEventListener('input', (e) => character.traumaNotes = e.target.value);

    // Equipment Management
    els.addItemBtn.addEventListener('click', addInventoryItem);
    els.armor.addEventListener('change', (e) => character.armor = parseInt(e.target.value) || 0);

    // Abilities & Skills Management
    els.addAbilityBtn.addEventListener('click', addAbility);
    els.addSkillBtn.addEventListener('click', addSkill);

    // Numeric Character Fields
    els.effort.addEventListener('change', (e) => character.effort = parseInt(e.target.value) || 0);
    els.xp.addEventListener('change', (e) => character.xp = parseInt(e.target.value) || 0);

    // Stat Pool Direct Editing (Current, Max, Edge)
    ['might', 'speed', 'intellect'].forEach(stat => {
        els[stat].current.addEventListener('change', (e) => {
            character.stats[stat].current = parseInt(e.target.value) || 0;
        });
        els[stat].max.addEventListener('change', (e) => {
            character.stats[stat].max = parseInt(e.target.value) || 0;
        });
        els[stat].edge.addEventListener('change', (e) => {
            character.stats[stat].edge = parseInt(e.target.value) || 0;
        });
    });

    // Plus/Minus Buttons
    document.querySelectorAll('.adjust-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const stat = e.currentTarget.dataset.stat;
            const action = e.currentTarget.dataset.action;

            if (action === 'increase') {
                if (character.stats[stat].current < character.stats[stat].max) {
                    character.stats[stat].current++;
                }
            } else {
                character.stats[stat].current--;
            }
            updateUI();
        });
    });

    // Stress Mechanics
    els.addStressBtn.addEventListener('click', addStress);
    els.subtractStressBtn.addEventListener('click', subtractStress);
    els.burnStressBtn.addEventListener('click', burnStress);

    // Dice
    document.querySelectorAll('.roll-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const stat = e.currentTarget.dataset.stat;
            rollStat(stat);
        });
    });
    els.closeDiceBtn.addEventListener('click', closeDiceResult);
    els.diceOverlay.addEventListener('click', (e) => {
        if (e.target === els.diceOverlay) closeDiceResult();
    });

    // Recovery
    Object.keys(els.recoveryCheckboxes).forEach(key => {
        els.recoveryCheckboxes[key].addEventListener('change', (e) => {
            character.recovery[key] = e.target.checked;
        });
    });
    els.recoveryBtn.addEventListener('click', rollRecovery);
    els.resetRecoveryBtn.addEventListener('click', resetRecovery);

    // Apply Recovery Buttons
    els.recoveryPoolBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            applyRecovery(e.target.dataset.pool);
        });
    });

    // Advancement
    // Manual Tier change
    els.tier.addEventListener('change', (e) => character.tier = parseInt(e.target.value) || 1);
    // Checkbox synchronization (manual toggle)
    ['stats', 'edge', 'effort', 'skill'].forEach(key => {
        els.advancement[key].check.addEventListener('change', (e) => {
            character.advancement[key] = e.target.checked;
            checkAdvancementReady();
        });

        // Buy Button
        els.advancement[key].btn.addEventListener('click', () => buyAdvancement(key));
    });

    els.advanceTierBtn.addEventListener('click', advanceTier);

    // Persistence
    els.saveBtn.addEventListener('click', saveCharacter);
    els.loadFile.addEventListener('change', loadCharacter);
}

// ================================================================================
// STRESS MECHANICS (Magnus Archives)
// ================================================================================

/**
 * Increment stress by one pip.
 * When 3 pips are filled, stress level increases and pips reset to 0.
 */
function addStress() {
    character.stress.current++;
    if (character.stress.current > 2) {
        character.stress.current = 0;
        character.stress.level++;
    }
    updateUI();
}

/**
 * Decrement stress by one pip.
 * If at 0 pips, reduce stress level by 1 and set pips to 2 (reverse overflow).
 */
function subtractStress() {
    if (character.stress.current > 0) {
        character.stress.current--;
    } else if (character.stress.level > 0) {
        character.stress.level--;
        character.stress.current = 2;
    }
    updateUI();
}

/**
 * Burn (reduce) a stress level as a GM Intrusion.
 * Requires confirmation to prevent accidental activation.
 */
function burnStress() {
    if (character.stress.level > 0) {
        if (confirm("Burn a Stress Level? This counts as an GM Intrusion!")) {
            character.stress.level--;
            updateUI();
            alert("STRESS BURNED. GM INTRUSION IMMINENT.");
        }
    } else {
        alert("No Stress Levels to burn.");
    }
}

// ================================================================================
// DICE ROLLING & SPECIAL EFFECTS
// ================================================================================

/**
 * Roll a d20 for the specified stat pool.
 * Automatically detects special results (intrusion, damage bonuses, effects).
 * 
 * @param {string} statName - The stat being rolled ("might", "speed", or "intellect")
 */
function rollStat(statName) {
    const roll = Math.floor(Math.random() * 20) + 1;
    let message = "";

    if (roll === 1) {
        message = "GM INTRUSION!";
        els.diceValue.style.color = "var(--accent-alert)";
    } else if (roll === 17) {
        message = "+1 DAMAGE";
        els.diceValue.style.color = "var(--accent-green)";
    } else if (roll === 18) {
        message = "+2 DAMAGE";
        els.diceValue.style.color = "var(--accent-green)";
    } else if (roll === 19) {
        message = "MINOR EFFECT";
        els.diceValue.style.color = "var(--accent-green)";
    } else if (roll === 20) {
        message = "MAJOR EFFECT";
        els.diceValue.style.color = "var(--accent-green)";
    } else {
        els.diceValue.style.color = "var(--accent-green)";
    }

    // Add to Log
    const action = els.actionLabel.value.trim();
    addLogEntry(statName, roll, action, message);

    els.diceStatName.innerText = statName.toUpperCase() + " ROLL";
    els.diceValue.innerText = roll;
    els.diceMessage.innerText = message;

    els.diceOverlay.classList.remove('hidden');
}

function addLogEntry(stat, roll, action, effect) {
    const entry = {
        timestamp: new Date().toLocaleTimeString(),
        stat: stat,
        roll: roll,
        action: action,
        effect: effect
    };

    character.rollHistory = character.rollHistory || [];
    character.rollHistory.push(entry);

    renderLogEntry(entry);
}

function renderLogEntry(entry) {
    const div = document.createElement('div');
    div.className = 'log-entry';

    let html = `<span class="timestamp">[${entry.timestamp}]</span>`;
    if (entry.action) {
        html += `<span class="action-tag">${entry.action.toUpperCase()}</span>`;
    }
    html += `<span class="stat-tag">${entry.stat}</span> ROLL: `;
    html += `<span class="roll-val">${entry.roll}</span>`;
    if (entry.effect) {
        html += `<span class="effect-tag">(${entry.effect})</span>`;
    }

    div.innerHTML = html;
    els.logOutput.prepend(div);
}

function closeDiceResult() {
    els.diceOverlay.classList.add('hidden');
    els.recoveryOptions.classList.add('hidden');
}

function rollRecovery() {
    const tier = character.tier || 1;
    const d6 = Math.floor(Math.random() * 6) + 1;
    const roll = d6 + tier;

    const action = "RECOVERY";
    const message = `+${roll} POINTS (1d6+${tier})`;

    // Show in overlay
    els.diceStatName.innerText = "RECOVERY ROLL";
    els.diceValue.innerText = roll;
    els.diceValue.style.color = "var(--accent-green)";
    els.diceMessage.innerText = message;

    // Show Options
    els.recoveryOptions.classList.remove('hidden');
    els.diceOverlay.classList.remove('hidden');

    // Log it
    addLogEntry("RECOVERY", roll, action, message);
}

function resetRecovery() {
    if (confirm("Reset all recovery checkboxes?")) {
        character.recovery.action = false;
        character.recovery.tenMin = false;
        character.recovery.oneHour = false;
        character.recovery.tenHour = false;
        updateUI();
        addLogEntry("SYSTEM", "RESET", "RECOVERY", "TRACKS CLEARED");
    }
}

function applyRecovery(pool) {
    const amount = parseInt(els.diceValue.innerText);
    if (!amount) return;

    const current = character.stats[pool].current;
    const max = character.stats[pool].max;

    // Recovery can exceed max? Usually no.
    const newVal = Math.min(current + amount, max);
    const diff = newVal - current;

    character.stats[pool].current = newVal;

    addLogEntry("APPLIED", keysToTitle(pool), "RECOVERY", `+${diff} POINTS`);
    updateUI();
    closeDiceResult();
}

function keysToTitle(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function buyAdvancement(type) {
    const cost = 4;
    if (character.xp >= cost) {
        character.xp -= cost;
        character.advancement[type] = true;

        // Log
        addLogEntry("ADVANCEMENT", "PAID", type.toUpperCase(), "-4 XP");
        updateUI();

    } else {
        alert("Not enough XP! You need 4 XP to purchase this advancement.");
    }
}

function checkAdvancementReady() {
    const allBought = character.advancement.stats &&
        character.advancement.edge &&
        character.advancement.effort &&
        character.advancement.skill;

    if (allBought) {
        els.advanceTierBtn.disabled = false;
        els.advanceMsg.classList.remove('hidden');
    } else {
        els.advanceTierBtn.disabled = true;
        els.advanceMsg.classList.add('hidden');
    }
}

function advanceTier() {
    if (confirm("Spend all 4 advancements to move to the next Tier?")) {
        character.tier++;

        // Reset advancements
        character.advancement.stats = false;
        character.advancement.edge = false;
        character.advancement.effort = false;
        character.advancement.skill = false;

        addLogEntry("TIER UP", character.tier, "ADVANCE", "TIER INCREASED");
        updateUI();
        alert("WELCOME TO TIER " + character.tier);
    }
}

// --- UI Updates ---

function updateUI() {
    // Stats
    ['might', 'speed', 'intellect'].forEach(stat => {
        els[stat].current.value = character.stats[stat].current;
        els[stat].max.value = character.stats[stat].max;
        els[stat].edge.value = character.stats[stat].edge;

        // Visual indicator for low pool
        if (character.stats[stat].current <= 0) {
            els[stat].current.style.color = 'var(--accent-alert)';
        } else {
            els[stat].current.style.color = 'var(--accent-green)';
        }
    });

    els.effort.value = character.effort;
    els.xp.value = character.xp;
    els.tier.value = character.tier || 1;

    // Stress
    // Update Pips
    els.pips.forEach((pip, index) => {
        if (index < character.stress.current) {
            pip.classList.add('filled');
        } else {
            pip.classList.remove('filled');
        }
    });

    // Update Level & Penalty
    els.stressLevel.innerText = character.stress.level;

    if (character.stress.level === 0) {
        els.stressPenalty.innerText = "No Penalty";
        els.stressPenalty.style.color = "#888";
    } else {
        els.stressPenalty.innerText = `-${character.stress.level} Step Penalty to All Actions`;
        els.stressPenalty.style.color = "var(--accent-alert)";
    }

    // Common fields (for loaded data)
    els.name.value = character.name;
    els.descriptor.value = character.descriptor;
    els.type.value = character.type;
    els.focus.value = character.focus;
    els.notes.value = character.notes;
    els.trauma.value = character.traumaNotes;

    els.armor.value = character.armor || 0;

    // Render Lists
    renderInventory();
    renderAbilities();
    renderSkills();

    // Recovery
    if (character.recovery) {
        els.recoveryCheckboxes.action.checked = character.recovery.action;
        els.recoveryCheckboxes.tenMin.checked = character.recovery.tenMin;
        els.recoveryCheckboxes.oneHour.checked = character.recovery.oneHour;
        els.recoveryCheckboxes.tenHour.checked = character.recovery.tenHour;
    } else {
        // Initialize if missing
        character.recovery = {
            action: false,
            tenMin: false,
            oneHour: false,
            tenHour: false
        };
    }

    // Advancement
    if (!character.advancement) {
        character.advancement = { stats: false, edge: false, effort: false, skill: false };
    }
    if (!character.tier) character.tier = 1;

    ['stats', 'edge', 'effort', 'skill'].forEach(key => {
        const isBought = character.advancement[key];
        els.advancement[key].check.checked = isBought;
        els.advancement[key].btn.disabled = isBought; // Disable if already bought

        if (isBought) {
            els.advancement[key].btn.innerText = "PURCHASED";
        } else {
            els.advancement[key].btn.innerText = "BUY (4 XP)";
        }
    });

    checkAdvancementReady();

    // Render History on Load (only if empty to avoid double render?)
    // Actually simpler to just clear and re-render or let it persist in memory.
    // For now, let's just re-render last 20 entries if they exist
    if (character.rollHistory && character.rollHistory.length > 0) {
        // Clear current log except system msg
        els.logOutput.innerHTML = '<div class="log-entry system-msg">> SYSTEM RELOADED...</div>';
        character.rollHistory.forEach(entry => renderLogEntry(entry));
    }
}

// --- Persistence ---

function saveCharacter() {
    const dataStr = JSON.stringify(character, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = (character.name || 'Unknown_Subject') + '_Statement.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

function loadCharacter(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const loadedData = JSON.parse(e.target.result);
            // Simple validation could go here
            character = loadedData;

            // Migration: Convert string inventory to array if needed
            if (typeof character.inventory === 'string') {
                const lines = character.inventory.split('\n');
                character.inventory = lines
                    .filter(line => line.trim() !== "")
                    .map(line => ({
                        id: Date.now() + Math.random(),
                        text: line,
                        description: "",
                        isOpen: false
                    }));
            } else if (!character.inventory) {
                character.inventory = [];
            }

            // Ensure structure for existing arrays
            if (Array.isArray(character.inventory)) {
                character.inventory.forEach(item => {
                    if (item.isOpen === undefined) item.isOpen = false;
                    if (item.description === undefined) item.description = "";
                });
            }

            // Abilities initialization
            if (!character.abilities) {
                character.abilities = [];
            } else if (Array.isArray(character.abilities)) {
                character.abilities.forEach(ability => {
                    if (ability.isOpen === undefined) ability.isOpen = false;
                    if (ability.cost === undefined) ability.cost = "";
                });
            }

            // Skills initialization
            if (!character.skills) {
                character.skills = [];
            } else if (Array.isArray(character.skills)) {
                character.skills.forEach(skill => {
                    if (skill.isOpen === undefined) skill.isOpen = false;
                    if (skill.level === undefined) skill.level = "";
                });
            }

            updateUI();
            alert("Statement Loaded Successfully.");
        } catch (err) {
            alert("Error parsing statment file: " + err);
        }
    };
    reader.readAsText(file);
}

// --- Inventory Functions ---

function renderInventory() {
    els.inventoryList.innerHTML = "";

    // Ensure array
    if (!Array.isArray(character.inventory)) {
        character.inventory = [];
    }

    character.inventory.forEach(item => {
        const itemWrapper = document.createElement('div');
        itemWrapper.className = 'inventory-item-wrapper';

        // Main Row
        const div = document.createElement('div');
        div.className = 'inventory-item';

        // Toggle Btn
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'inventory-toggle-btn';
        toggleBtn.innerHTML = item.isOpen ? '▼' : '▶';
        toggleBtn.title = "Show Details";
        toggleBtn.addEventListener('click', () => {
            item.isOpen = !item.isOpen;
            renderInventory(); // Re-render to show/hide
        });

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'inventory-input';
        input.value = item.text;
        input.placeholder = "Item name...";
        input.addEventListener('input', (e) => {
            item.text = e.target.value;
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'delete-item-btn';
        delBtn.innerHTML = '×';
        delBtn.title = "Remove Item";
        delBtn.addEventListener('click', () => {
            deleteInventoryItem(item.id);
        });

        div.appendChild(toggleBtn);
        div.appendChild(input);
        div.appendChild(delBtn);
        itemWrapper.appendChild(div);

        // Details Row
        if (item.isOpen) {
            const detailsDiv = document.createElement('div');
            detailsDiv.className = 'inventory-details';

            const textarea = document.createElement('textarea');
            textarea.className = 'inventory-details-input';
            textarea.placeholder = "Mechanics, level, or notes...";
            textarea.value = item.description || "";
            textarea.rows = 2;
            textarea.addEventListener('input', (e) => {
                item.description = e.target.value;
            });

            detailsDiv.appendChild(textarea);
            itemWrapper.appendChild(detailsDiv);
        }

        els.inventoryList.appendChild(itemWrapper);
    });
}

function addInventoryItem() {
    const newItem = {
        id: Date.now(),
        text: "",
        description: "",
        isOpen: true
    };
    character.inventory.push(newItem);
    renderInventory();

    // Focus new input
    const inputs = els.inventoryList.querySelectorAll('.inventory-item .inventory-input');
    if (inputs.length > 0) {
        inputs[inputs.length - 1].focus();
    }
}

function deleteInventoryItem(id) {
    character.inventory = character.inventory.filter(item => item.id !== id);
    renderInventory();
}

// --- Ability Functions ---

function renderAbilities() {
    els.abilitiesList.innerHTML = "";

    // Ensure array
    if (!Array.isArray(character.abilities)) {
        character.abilities = [];
    }

    character.abilities.forEach(ability => {
        const itemWrapper = document.createElement('div');
        itemWrapper.className = 'inventory-item-wrapper'; // Reusing inventory styles

        // Main Row
        const div = document.createElement('div');
        div.className = 'inventory-item'; // Reuse

        // Toggle Btn
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'inventory-toggle-btn';
        toggleBtn.innerHTML = ability.isOpen ? '▼' : '▶';
        toggleBtn.title = "Show Details";
        toggleBtn.addEventListener('click', () => {
            ability.isOpen = !ability.isOpen;
            renderAbilities();
        });

        // Name Input
        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'inventory-input'; // Reuse
        nameInput.value = ability.name;
        nameInput.placeholder = "Ability Name...";
        nameInput.style.flexGrow = "2"; // Give name more space
        nameInput.addEventListener('input', (e) => {
            ability.name = e.target.value;
        });

        // Cost Input
        const costInput = document.createElement('input');
        costInput.type = 'text';
        costInput.className = 'inventory-input'; // Reuse
        costInput.value = ability.cost || "";
        costInput.placeholder = "Cost (e.g. 2 Might)";
        costInput.style.flexGrow = "1";
        costInput.style.maxWidth = "150px";
        costInput.addEventListener('input', (e) => {
            ability.cost = e.target.value;
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'delete-item-btn';
        delBtn.innerHTML = '×';
        delBtn.title = "Remove Ability";
        delBtn.addEventListener('click', () => {
            deleteAbility(ability.id);
        });

        div.appendChild(toggleBtn);
        div.appendChild(nameInput);
        div.appendChild(costInput);
        div.appendChild(delBtn);
        itemWrapper.appendChild(div);

        // Details Row
        if (ability.isOpen) {
            const detailsDiv = document.createElement('div');
            detailsDiv.className = 'inventory-details'; // Reuse

            const textarea = document.createElement('textarea');
            textarea.className = 'inventory-details-input'; // Reuse
            textarea.placeholder = "Ability description, effects, and rules...";
            textarea.value = ability.description || "";
            textarea.rows = 3;
            textarea.addEventListener('input', (e) => {
                ability.description = e.target.value;
            });

            detailsDiv.appendChild(textarea);
            itemWrapper.appendChild(detailsDiv);
        }

        els.abilitiesList.appendChild(itemWrapper);
    });
}

function addAbility() {
    const newAbility = {
        id: Date.now(),
        name: "",
        cost: "",
        description: "",
        isOpen: true
    };
    character.abilities.push(newAbility);
    renderAbilities();

    // Focus new input
    const inputs = els.abilitiesList.querySelectorAll('.inventory-item .inventory-input');
    if (inputs.length > 0) {
        inputs[inputs.length - 2].focus(); // Focus name
    }
}

function deleteAbility(id) {
    character.abilities = character.abilities.filter(a => a.id !== id);
    renderAbilities();
}

// --- Skill Functions ---

function renderSkills() {
    els.skillsList.innerHTML = "";

    // Ensure array
    if (!Array.isArray(character.skills)) {
        character.skills = [];
    }

    character.skills.forEach(skill => {
        const itemWrapper = document.createElement('div');
        itemWrapper.className = 'inventory-item-wrapper'; // Reusing inventory styles

        // Main Row
        const div = document.createElement('div');
        div.className = 'inventory-item'; // Reuse

        // Toggle Btn
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'inventory-toggle-btn';
        toggleBtn.innerHTML = skill.isOpen ? '▼' : '▶';
        toggleBtn.title = "Show Details";
        toggleBtn.addEventListener('click', () => {
            skill.isOpen = !skill.isOpen;
            renderSkills();
        });

        // Name Input
        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'inventory-input'; // Reuse
        nameInput.value = skill.name;
        nameInput.placeholder = "Skill Name...";
        nameInput.style.flexGrow = "2";
        nameInput.addEventListener('input', (e) => {
            skill.name = e.target.value;
        });

        // Level Input (Trained, Specialized)
        const levelInput = document.createElement('input');
        levelInput.type = 'text';
        levelInput.className = 'inventory-input';
        levelInput.value = skill.level || "";
        levelInput.placeholder = "T, S, Inability...";
        levelInput.style.flexGrow = "1";
        levelInput.style.maxWidth = "150px";
        levelInput.addEventListener('input', (e) => {
            skill.level = e.target.value;
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'delete-item-btn';
        delBtn.innerHTML = '×';
        delBtn.title = "Remove Skill";
        delBtn.addEventListener('click', () => {
            deleteSkill(skill.id);
        });

        div.appendChild(toggleBtn);
        div.appendChild(nameInput);
        div.appendChild(levelInput);
        div.appendChild(delBtn);
        itemWrapper.appendChild(div);

        // Details Row
        if (skill.isOpen) {
            const detailsDiv = document.createElement('div');
            detailsDiv.className = 'inventory-details'; // Reuse

            const textarea = document.createElement('textarea');
            textarea.className = 'inventory-details-input'; // Reuse
            textarea.placeholder = "Notes or specifics...";
            textarea.value = skill.description || "";
            textarea.rows = 2;
            textarea.addEventListener('input', (e) => {
                skill.description = e.target.value;
            });

            detailsDiv.appendChild(textarea);
            itemWrapper.appendChild(detailsDiv);
        }

        els.skillsList.appendChild(itemWrapper);
    });
}

function addSkill() {
    const newSkill = {
        id: Date.now(),
        name: "",
        level: "",
        description: "",
        isOpen: true
    };
    character.skills.push(newSkill);
    renderSkills();

    // Focus new input
    const inputs = els.skillsList.querySelectorAll('.inventory-item .inventory-input');
    if (inputs.length > 0) {
        inputs[inputs.length - 2].focus(); // Focus name
    }
}

function deleteSkill(id) {
    character.skills = character.skills.filter(s => s.id !== id);
    renderSkills();
}

// Start
init();
