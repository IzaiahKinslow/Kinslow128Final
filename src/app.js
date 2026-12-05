// app.js runs in the browser.
//
// The browser can't talk to the database directly. Instead, it uses fetch()
// to send a message to one of our Netlify Functions (in netlify/functions/),
// and the function talks to the database.
//
// "async" and "await" are needed whenever we talk to the server.
// "await" just means: wait for the server to answer before moving on.

// a copy of the characters from the database, so editItem() can find the current values
let allItems = [];


// the stats every character has
const statNames = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];

// each class gets +2 on its two main stats (these are positions in statNames)
const mainStats = {
  "Barbarian": [0, 2],
  "Bard": [5, 1],
  "Cleric": [4, 2],
  "Druid": [4, 2],
  "Fighter": [0, 2],
  "Monk": [1, 4],
  "Paladin": [0, 5],
  "Ranger": [1, 4],
  "Rogue": [1, 3],
  "Sorcerer": [5, 2],
  "Warlock": [5, 2],
  "Wizard": [3, 2]
};

// roll one six-sided die
function rollDie() {
  return Math.floor(Math.random() * 6) + 1;
}

// make random stats for a class: roll 3 dice for each stat, then add the class bonus
function makeStats(job) {
  const values = [];
  for (let i = 0; i < statNames.length; i++) {
    values.push(rollDie() + rollDie() + rollDie());
  }

  const bonuses = mainStats[job];
  values[bonuses[0]] = values[bonuses[0]] + 2;
  values[bonuses[1]] = values[bonuses[1]] + 2;

  // turn it into text so it can be saved, like "STR 12, DEX 9, ..."
  let text = "";
  for (let i = 0; i < statNames.length; i++) {
    if (i > 0) {
      text = text + ", ";
    }
    text = text + statNames[i] + " " + values[i];
  }
  return text;
}


// READ: get all the characters from the server and show them on the page
async function loadItems() {
  const response = await fetch("/api/get-items");
  const items = await response.json();
  allItems = items;

  const list = document.getElementById("item-list");
  list.innerHTML = "";

  for (const item of items) {
    list.innerHTML += `
      <li>
        <div class="char-info">
          <span class="char-title">${item.title}</span>
          <span class="char-build">${item.build}</span>
          <span class="char-stats">${item.stats}</span>
        </div>
        <div class="char-buttons">
          <button class="edit-btn" onclick="editItem(${item.id})">Edit</button>
          <button class="delete-btn" onclick="deleteItem(${item.id})">Delete</button>
        </div>
      </li>
    `;
  }
}


// CREATE: add a new character using the name, race, and class
async function addItem() {
  const titleInput = document.getElementById("title-input");
  const raceSelect = document.getElementById("race-select");
  const classSelect = document.getElementById("class-select");
  // .trim() removes extra spaces, so a box with only spaces counts as empty
  const title = titleInput.value.trim();
  const race = raceSelect.value;
  const job = classSelect.value;

  if (title === "" || race === "" || job === "") {
    alert("Please enter a name and choose a race and a class!");
    return;
  }

  // race and class are joined into one piece of text, like "Elf Wizard"
  const build = race + " " + job;

  // every new character gets its own random stats
  const stats = makeStats(job);

  const response = await fetch("/api/add-item", {
    method: "POST",
    body: JSON.stringify({ title: title, build: build, stats: stats }),
  });

  // only clear the form if the server saved it
  if (response.ok === false) {
    alert("Sorry, the character could not be saved.");
    return;
  }

  titleInput.value = "";
  raceSelect.value = "";
  classSelect.value = "";
  loadItems();
}


// UPDATE: ask for a new name and a new race/class, then save them
async function editItem(id) {
  // find the character that was clicked, so the prompts start with its current values
  let current = null;
  for (const item of allItems) {
    if (Number(item.id) === Number(id)) {
      current = item;
    }
  }

  if (current === null) {
    return;
  }

  const newTitle = prompt("Enter the new character name:", current.title);
  if (newTitle === null || newTitle.trim() === "") {
    return;
  }

  const newBuild = prompt("Enter the new race and class (example: Elf Wizard):", current.build);
  if (newBuild === null || newBuild.trim() === "") {
    return;
  }

  await fetch("/api/update-item", {
    method: "POST",
    body: JSON.stringify({ id: id, title: newTitle.trim(), build: newBuild.trim() }),
  });

  loadItems();
}


// DELETE: remove a character (this removes the whole row, race and class included)
async function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this?")) {
    return;
  }

  await fetch("/api/delete-item", {
    method: "POST",
    body: JSON.stringify({ id: id }),
  });

  loadItems();
}


// Show the characters as soon as the page opens
loadItems();
