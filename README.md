# Artificial Life Project - Design Patterns`
**Viktoriia Bielhrad**

A 20 x 12 grid with an ant, a rabbit and some food - a starting point for exploring design patterns
(MVC, observer / pub-sub, state, ...).

This project adapts and extends Dr Matt Smith's
[Artificial Life starter project](https://github.com/dr-matt-smith/artificial_life_OO_TS), 
starting from its`ex4-observer-pattern` folder (a solution to exercise 4).

It adds a lizard, creatures that live on their own (they wander, get hungry, walk to the nearest carrot and eat it), carrots that grow back, a message log and a stats panel - to illustrate **five design patterns**:
1. Model-View-Controller - `World`, `Display`, `Game` 
2. Observer - `Subject`, `Observer`, `World`, `Display`
3. Factory  - `EntityFactory`
4. Publish / Subscribe (event bus) - `EventBus`, `World`, `MessageLog`, `StatsPanel`, `FoodSpawner` 
5. State - `Creature`, `CreatureState`, `WanderingState`, `HungryState`, `EatingState`, `ControlledByUserState`

![screenshot](README_images/screenshot2.png)

- a 20 wide by 12 high grid; each square is empty, or has a creature or food (🥕) in it
- tree creatures: 
    - the ant: 🐜
    - the rabbit: 🐇
    - the lizard: 🦎
- **1** / **2** / **3** takes control of the ant / rabbit / lizard; the **arrow keys** move it one step. **0** releases control
- a creature can't move off the grid or into another creature; moving onto food eats it
- creatures not controlled by user - live on their own. they wander, get hungry and walk to the nearest food and eat it (that's where the state pattern works). 
- each square coloured by state (wandering - light-blue, hungry - orange, eating - yellow, controlled - green)
- when a carrot is eaten, a new one grows in an empty square
- a simple **game loop**: every animation frame (about 60 a second, using `requestAnimationFrame`),
  `main.ts` calls `game.update()` (which does nothing yet), then shows the counters. Every 40 frames, `game.update()` lets every creature take one step (whatever its state says)
- two **counters** above the grid: how many frames have been drawn, and how many times `render()` has been
  called. Frames climbs about 60 a second, but `render()` calls only go up when the world changes - 1 for
  the start, and 1 for each change. A move that is blocked (by the edge, or another creature) changes
  nothing, so it doesn't redraw either
- a **stats** line above the grid (moves, bumps, carrots eaten) and a **"What happened"** log under it - both are subscribers to the event bus (the publish/subscribe pattern)

## Running it

Open this folder in Celbridge - it is a Celbridge project of its own (`artificial_life_ex4.celbridge`). The
console at the bottom starts by itself, and runs `deno task dev`:

1. **builds** `src/` (TypeScript) and `public/` (HTML, CSS, images) into `dist/`
2. **tests** everything in `tests/`, printing the results in the console (in TAP format) and writing a
   readable report to `test_output/index.html` (and `test_output/summary.md`)
3. **watches** - every time you save a file in `src/`, `public/` or `tests/`, it does it all again. Only
   one build runs at a time: saving during a build just means one more build once it has finished

`dist/index.html` opens beside the console. After a rebuild, its preview's **refresh** button lights
up - press it to see your changes. The clipboard icon opens the test report.

The console's buttons: rebuild-and-watch, build once, test once, and lint. To use them while the
watcher is running, press **Ctrl+C** first to stop it.

Without Celbridge: run `deno task dev` from a terminal in this folder, and open `dist/index.html` in any
browser - no server is needed, `dist/` is a plain web page.

## User controls
1. key **1** - take control of the ant
2. key **2** - take control of the rabbit
3. take control of the lizard
4. **Arrow keys** - move the creature you control one square
5. kay **0** - let go - the creature you controlled goes back to living on its own

Creatures you dont control - live on their own. Square colours show each creature's state. The status line shows each creature's state and hunger.

## Design patterns
 
### 1. Model-View-Controller (MVC)

- **Model - `World`** (`src/World.ts`): the grid and everything on it, plus the rules (`moveCreature()`, `findNearestFood()`, ...). 
- **View - `Display`** (`src/Display.ts`): the class that writes the grid to the page. `render()` rebuilds the HTML table from the `World`.
- **Controller - `Game`** (`src/Game.ts`): pressed keys -> model (`handleKey()`), runs one step of the simulation per game-loop tick (`update()`).

### 2. Observer
The `Display` is attached to the `World` as an observer. Every change to the world (a creature moves, or is selected) notifies the Display, which redraws - nobody has to check for changes
In `main.ts`- `game.world.attach(display)` registers the Display. After that, every change in the World (move, selection, creature changing state) calls `notify()`, and the grid is redrawn.

### 3. Factory 
`EntityFactory` (`src/EntityFactory.ts`) is the place that knows how to create creatures and food:
 
- `createCreature(type, row, col)` - type is "ant", "rabbit" or "lizard". The factory picks the right name and picture for each type with a simple if/else.
- `createFood()` - makes a carrot.
- `Game` (in its constructor, to build the starting world) and `FoodSpawner` (to grow new carrots).
 
Game only says what it wants (for example , rabbit at 8, 15), not how to build it. Adding the lizard needed one new branch in the factory and no change to `Creature` or to how `Game` uses it.
 
### 4. Publish / Subscribe (event bus)
Publishers and subscribers only know the bus and the topic names, never each other.

- **EventBus** (`src/EventBus.ts`) - list of topic&handler subscriptions
subscribe function - adds a topic, unsubscribe - removes it, ans publish calls every handler subsribed to that topic. 'Topic' is a union type of the allowed toppic names, so ts can check the spelling and throw a compile error. 
- **Word.ts** is a publisher. method `moveCreature()` publishes `creature-moved`, `move-blocked` or `food-eaten`; `addFood()` publishes `food-added`; `selectCreature()` publishes `creature-selected`; `changeState()` publishes `state-changed`.
- Subscribers - `MessageLog` (the "What happened" list), `StatsPanel` (moves/bumps/carrots eaten) and `FoodSpawner` (grows a new carrot, made by the factory, when one is eaten).
- **Push, not pul**l - `update()` makes observer pull what it needs from World. The publisher pushes the event with the details like creature name, message and row/col, so the message log shows messages, for example "rabbit ate a carrot at 5, 3".

### 5. State
 
Each creature has a life of its own, and what it does on each step depends on its **state**.

**Context** - `Creature` - holds current state. update(world) calls state.update()
**State** - `CreatureState` (interface) - name, update(creature, world)
**ConcreteState** - `WanderingState`, `HungryState`, `EatingState`, `ControlledByUserState`

-> ***wandering state:** one random step adds +1 hunger, if HUNGRY_AT = 15 , it goes to hungry state
-> **hungry state**: one step adds +1 hunger and the creature moves towards the nearest food,found by `word.findNearestFood()`; when moveCreature() returns "ate" - goes to eating state
-> **eating state**: -3 hunger per step, than back to wandering state. it keeps data in stepsLeft so every meal = new eatingstate object
-> controlled by user state - only allows to move the creature by pressing the arrow keys 

Eow each state decides when to switch and to whitch state?
by calling the method `world.changeState()`. It alsso publishes "state-changed" and notifies the observeer. This way logs and colours update by themselves.

### How the patterns work together
 
`FoodSpawner` shows three patterns at once: it is a subscriber(pub/sub) to `food-eaten`, it uses the Factory to make the new carrot, and it keeps the State machine going by spawning new food, so the creatures can keep looking for food when they hungry. Every state change goes through the world.changeState(), which publishes an event and notifies the observer.
 

## Class diagram

The diagrams for each pattern are in [Design patterns](#design-patterns) above. The picture below is the class diagram of the starting point(`ex4-observer-pattern`), before the Factory, Publish/Subscribe
and State patterns were added.

![Class diagram](README_images/class_diagram.svg)

The code follows **MVC**: `World` is the model, `Display` is the view, and `Game` is the controller.
`main.ts` is not a class: it creates the game and its display, passes key presses to the game, and runs the
game loop.

It also follows the **Observer** pattern (Gang of Four):

| GoF role | Class |
|---|---|
| Subject | `Subject` - abstract: keeps the list of observers; `attach()`, `detach()`, `notify()` |
| Observer | `Observer` - an interface: `update(subject)` |
| ConcreteSubject | `World` - calls `notify()` every time it changes |
| ConcreteObserver | `Display` - its `update()` redraws the page |

## The files

### Classes (`src/`)

- `src/Creature.ts` - **Creature** (the Context in the State pattern): a creature on the grid (ant, rabbit or lizard). Holds its name, its picture, its row and column, its `hunger`, and its current state; `update(world)` passes each step to the state.
- `src/Food.ts` - **Food**: something a creature can eat. Holds just its picture.
- `src/Subject.ts` - **Subject** (abstract): something observers can watch. Keeps a private list of
  observers; `attach()` and `detach()` add and remove one, and `notify()` (protected) calls `update()` on
  each of them.
- `src/Observer.ts` - **Observer** (an interface): anything that wants to be told when a subject changes -
  just `update(subject)`.
- `src/World.ts` - **World** (**model**,**Subject**, and **publisher**): the 20 x 12 grid. Each square is `null` (empty), a Creature or a Food. It has the rules for moving: a creature can't leave the grid or walk into another creature, and it eats any food it moves onto (`moveCreature()` returns "moved","ate" or "blocked"). It also holds which creature is selected(`selectCreature()`, `getSelected()`), and helps the states: `findNearestFood()`, `findEmptySquare()`,
  `changeState()`, `updateCreatures()`. Every change calls `notify()` and publishes an event on the bus. Also exports the `WIDTH` and `HEIGHT` constants.
- `src/Game.ts` - **Game** (controller): creates the event bus, the world, and - with the factory - the ant, the rabbit, the lizard and the food; gives control of the ant to the player.
  `handleKey()` turns a key press into a change to the world. `update()` is one frame of the game loop:every 40 frames, every creature takes one step.
- `src/Display.ts` - **Display** (the **view**, and an **Observer**): the only class that touches the web
  page. `update()` is called by the world when it changes, and calls `render()`, which rebuilds the HTML
  table from the grid (and counts how often it is called); `showCounters()` shows the frame and `render()`
  counts.

Every square with creature inside it - gets a CSS class according to its state (for example orange colour for hungry state), and the status line shows every creature's state and hunger.
- `src/EntityFactory.ts` - **EntityFactory** (the Factory): `createCreature(type, row, col)` and `createFood()`.
- `src/EventBus.ts` - **EventBus** (**Publish / Subscribe**): `subscribe()`, `unsubscribe()`, `publish()`; also the Topic and GameEvent types.
- `src/MessageLog.ts` - **MessageLog** (a subscriber): the "What happened" list under the grid.
- `src/StatsPanel.ts` - **StatsPanel** (a subscriber): the moves/bumps/carrots eaten line.
- `src/FoodSpawner.ts` - **FoodSpawner** (a subscriber): grows a new carrot when one is eaten.
- `src/states/CreatureState.ts` - **CreatureState** (the State interface): `name`, `update(creature, world)`.
- `src/states/WanderingState.ts`, `src/states/HungryState.ts`, `src/states/EatingState.ts`,
  `src/states/ControlledByUserState.ts` - the concrete states.
- `src/main.ts` - the entry point (not a class). Creates the `Game` and the `Display`, attaches the display
  to the world (`game.world.attach(display)`), creates the `MessageLog` and `StatsPanel` subscribers, draws the first frame, passes each key press to
  `game.handleKey()`, and runs the game loop: every frame, `frame()` calls `game.update()`, then
  `display.showCounters()`.

### Tests (`tests/`)

- `tests/Subject.test.ts` - tests for attaching, notifying and detaching observers
- `tests/World.test.ts` - tests for the grid, the movement rules and selecting, and which changes notify
- `tests/Game.test.ts` - tests for the player controls (selecting and moving creatures), and which key
  presses notify
- `tests/EntityFactory.test.ts` - the factory makes the right creatures and food
- `tests/EventBus.test.ts` - subscribers get their own topics only, unsubscribing works, and the world publishes `food-eaten`
- `tests/States.test.ts` - each state does its job and switches at the right time
- `tests/CountingObserver.ts` - not a test file, a test observer that counts how often it is told about a
change, used by the tests above

### The web page (`public/`, copied into `dist/` by the build)

- `public/index.html` - the page: a heading, the instructions, the status and counters lines, and the empty `<table>` that `Display` fills and the What Happened list
- `public/css/styles.css` - the look; the grid's styles are at the bottom, under "this project", colours for each state and message logs style
- `public/images/sprites/` - the PNG pictures for the creatures and food

### Everything else

- `exercises/` - the exercises: what to build next, step by step, and the solution
  notes (`exercise<n>_SOLUTION.md`) for the exercises solved so far
- `README_images/` - pictures used in this README
- `build.ts` - builds `src/` and `public/` into `dist/`, then runs the tests; with `--watch` it rebuilds on
  every save (you never need to edit it)
- `deno.json` - the `deno task` commands (`dev`, `build`, `test`, `check`, `lint`) and settings
- `deno.lock` - the exact versions of the libraries the tests use
- `terminal.console` - the Celbridge console, and its buttons
- `claude.console` - a Celbridge console for Claude
- `artificial_life_ex4.celbridge` - the Celbridge project file (which files open when the project loads)
- `tools/test_report.ts` - runs the tests and writes the report in `test_output/`
- `tools/emoji-sprite/`, `tools/image-editor/`, `tools/sound-fx/` - Celbridge tools for making sprites,
  editing images, and making sound effects
- `dist/`, `test_output/` - made by the build; don't edit these, they are rebuilt on every save

## Credits
 
Starter project, sprites and build tools: Dr Matt Smith,
[artificial_life_OO_TS](https://github.com/dr-matt-smith/artificial_life_OO_TS).

## AI declaration

I used an AI assistant (Claude, by Anthropic) to support my work on this project. I used it for:

- **Planning** - breaking the project into steps and making a timetable to finish on time
- **Code** - suggestions, hints and example code
- **Fixing and debugging** - explaining compiler errors, test failures and lint warnings, and how to fix them
- **Explanations and study** - explaining the design patterns (Factory, Publish / Subscribe, State), the TypeScript syntax used, and how the classes work together
- **README** - helping to draft and structure this file, so that it is professional, grammatically correct, and has all the necessary sections, including credits
- writing deno tests in `/tests`