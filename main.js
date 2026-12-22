/**
 * Parallax Tiles
 * Original module by EndlesNights (https://github.com/EndlesNights/parallax-tiles), AGPL-3.0.
 * Updated for Foundry VTT v14 by Nioret. See CHANGELOG.md for the changes.
 */

const MODULE_ID = "parallax-tiles";

Hooks.once("init", () => {
	registerModuleSettings();
	game.parallaxTiles = {
		getParallaxTiles,
		parallaxafyTileArray,
		parallaxTileArray: []
	};
});

/* -------------------------------------------- */
/*  Tile Config tab                             */
/* -------------------------------------------- */

Hooks.on("renderTileConfig", (app, html) => {
	html = html[0] ?? html;
	const form = html.form ?? html.querySelector("form") ?? html;
	const nav = form.querySelector(".sheet-tabs");
	const footer = form.querySelector(".form-footer");
	if ( !nav || !footer || form.querySelector('[data-tab="parallax"]') ) return;

	const wasLastActive = app.tabGroups?.sheet === "parallax";

	nav.insertAdjacentHTML("beforeend", `
		<a data-action="tab" data-group="sheet" data-tab="parallax" class="${wasLastActive ? "active" : ""}">
			<i class="fa-solid fa-layer-group" inert=""></i>
			<span>Parallax</span>
		</a>`);

	const doc = app.document;
	const enableCheckbox = doc.getFlag(MODULE_ID, "enable") ? "checked" : "";
	const modeSelector = doc.getFlag(MODULE_ID, "mode") || 0;
	const maxDisplacement = doc.getFlag(MODULE_ID, "maxDisplacement") ?? getDefaultMaxDisplacement();
	const defaultFactor = game.settings.get(MODULE_ID, "defaultParallaxFactor");
	const parallaxFactor = doc.getFlag(MODULE_ID, "parallaxFactor") ?? defaultFactor;
	const lockX = doc.getFlag(MODULE_ID, "lockX") ? "checked" : "";
	const lockY = doc.getFlag(MODULE_ID, "lockY") ? "checked" : "";

	footer.insertAdjacentHTML("beforebegin", `
	<div class="tab${wasLastActive ? " active" : ""}" data-group="sheet" data-tab="parallax" data-application-part="parallax">
		<p class="notes">Parallax Tile options.</p>
		<div class="form-group">
			<label>Enable Parallax Tile</label>
			<div class="form-fields">
				<input type="checkbox" name="flags.${MODULE_ID}.enable" ${enableCheckbox}>
			</div>
		</div>

		<div class="form-group">
			<label>Parallax Mode</label>
			<div class="form-fields">
				<select name="flags.${MODULE_ID}.mode" data-dtype="Number">
					<option value="0" ${modeSelector == 0 ? "selected" : ""}>Mesh Mode</option>
					<option value="1" ${modeSelector == 1 ? "selected" : ""}>Texture Mode</option>
				</select>
			</div>
			<p class="hint">Mesh Mode: the tile moves relative to the canvas.</p>
			<p class="hint">Texture Mode: the tile stays still, but its texture moves. Works best with a seamless texture.</p>
		</div>

		<div class="form-group">
			<label>Max Displacement</label>
			<div class="form-fields">
				<input type="number" step="any" name="flags.${MODULE_ID}.maxDisplacement" value="${maxDisplacement}" placeholder="${getDefaultMaxDisplacement()}">
			</div>
			<p class="hint">The maximum distance in pixels the tile can move from its origin. (Defaults to the scene's grid size.)</p>
		</div>

		<div class="form-group">
			<label>Parallax Factor</label>
			<div class="form-fields">
				<input type="text" name="flags.${MODULE_ID}.parallaxFactor" value="${parallaxFactor}" placeholder="${defaultFactor}">
			</div>
			<p class="hint">Strength of the parallax relative to the canvas position. You can use a formula, e.g. <code>@elevation * 0.1</code> uses a tenth of the tile's elevation.</p>
		</div>

		<div class="form-group">
			<label>Lock Axis: <strong>X</strong></label>
			<div class="form-fields">
				<input type="checkbox" name="flags.${MODULE_ID}.lockX" ${lockX}>
			</div>
		</div>
		<div class="form-group">
			<label>Lock Axis: <strong>Y</strong></label>
			<div class="form-fields">
				<input type="checkbox" name="flags.${MODULE_ID}.lockY" ${lockY}>
			</div>
		</div>
	</div>`);
});

/* -------------------------------------------- */
/*  Canvas hooks                                */
/* -------------------------------------------- */

function clientEnabled() {
	return game.settings.get(MODULE_ID, "enableClient");
}

function refreshTileArray() {
	game.parallaxTiles.parallaxTileArray = getParallaxTiles();
}

Hooks.on("canvasReady", () => {
	if ( !clientEnabled() ) return;
	refreshTileArray();
	parallaxafyTileArray();
});

// Foundry resets a tile's mesh position whenever it redraws the tile, so re-apply parallax to that tile.
Hooks.on("refreshTile", tile => {
	if ( !clientEnabled() || !tile.document.getFlag(MODULE_ID, "enable") ) return;
	parallaxafyTile(tile.document);
});

Hooks.on("updateTile", (tile, changes) => {
	if ( !foundry.utils.hasProperty(changes, `flags.${MODULE_ID}`) && !("elevation" in changes) ) return;
	preComputeParallaxFactor(tile);
	if ( !clientEnabled() ) return;
	refreshTileArray();
	// Switching parallax off: put the tile back where Foundry draws it.
	if ( !tile.getFlag(MODULE_ID, "enable") ) tile.object?.renderFlags.set({ refreshPosition: true, refreshMesh: true });
	parallaxafyTileArray();
});

Hooks.on("createTile", () => { if ( clientEnabled() ) refreshTileArray(); });
Hooks.on("deleteTile", () => { if ( clientEnabled() ) refreshTileArray(); });
Hooks.on("canvasTearDown", () => { game.parallaxTiles.parallaxTileArray = []; });

// Make the magic happen!
Hooks.on("canvasPan", () => {
	if ( !clientEnabled() ) return;
	parallaxafyTileArray();
});

/* -------------------------------------------- */
/*  Parallax                                    */
/* -------------------------------------------- */

function parallaxafyTileArray() {
	for ( const tile of game.parallaxTiles.parallaxTileArray ) parallaxafyTile(tile);
}

function parallaxafyTile(tile) {
	if ( !tile?.object?.mesh ) return;
	if ( tile.getFlag(MODULE_ID, "mode") ) parallaxafyTileTexture(tile);
	else parallaxafyTileMesh(tile);
}

function preComputeParallaxFactor(tile) {
	const fallback = () => tile.precomputedParallaxFactor = Number(game.settings.get(MODULE_ID, "defaultParallaxFactor")) || 0;
	const input = tile.getFlag(MODULE_ID, "parallaxFactor");
	if ( (input === undefined) || (input === null) || (String(input).trim() === "") ) return fallback();

	// A plain number
	if ( !isNaN(input) ) return tile.precomputedParallaxFactor = Number(input);

	// A formula, e.g. "@elevation * 0.1"
	try {
		const r = new Roll(String(input).replaceAll("@elevation", Math.abs(tile.elevation)));
		if ( r.isDeterministic ) {
			r.evaluateSync();
			return tile.precomputedParallaxFactor = r.total;
		}
	} catch(err) {
		console.warn(`${MODULE_ID} | Invalid Parallax Factor "${input}" on tile ${tile.id}`, err);
	}
	return fallback();
}

function computeParallaxFactor(tile) {
	if ( tile.precomputedParallaxFactor !== undefined ) return tile.precomputedParallaxFactor;
	return preComputeParallaxFactor(tile);
}

/** Work out how far the tile should be offset for the current camera position. */
function computeOffset(tile) {
	const lockX = tile.getFlag(MODULE_ID, "lockX");
	const lockY = tile.getFlag(MODULE_ID, "lockY");
	const parallaxFactor = computeParallaxFactor(tile);
	const maxOffset = tile.getFlag(MODULE_ID, "maxDisplacement") ?? getDefaultMaxDisplacement();
	if ( (lockX && lockY) || !parallaxFactor || !maxOffset ) return null;

	// In v14 a tile's x/y is its center.
	const centerX = tile.x;
	const centerY = tile.y;

	// Distance between the camera center and the tile's center
	const deltaX = canvas.stage.pivot.x - centerX;
	const deltaY = canvas.stage.pivot.y - centerY;

	// Apply the parallax, constrained smoothly with tanh
	const rawX = deltaX * parallaxFactor * 0.1;
	const rawY = deltaY * parallaxFactor * 0.1;
	return {
		centerX, centerY, lockX, lockY,
		x: maxOffset * Math.tanh(rawX / maxOffset),
		y: maxOffset * Math.tanh(rawY / maxOffset)
	};
}

function parallaxafyTileMesh(tile) {
	const o = computeOffset(tile);
	if ( !o ) return;
	const mesh = tile.object.mesh;
	if ( !o.lockX ) mesh.x = o.centerX - o.x;
	if ( !o.lockY ) mesh.y = o.centerY - o.y;
}

function parallaxafyTileTexture(tile) {
	const o = computeOffset(tile);
	if ( !o ) return;
	const mesh = tile.object.mesh;
	const texture = mesh.texture;
	if ( !texture?.baseTexture ) return;
	texture.baseTexture.wrapMode = PIXI.WRAP_MODES.REPEAT;
	if ( !o.lockX ) texture.orig.x = o.x;
	if ( !o.lockY ) texture.orig.y = o.y;
	texture.update();
}

function getParallaxTiles() {
	if ( !canvas.scene ) return [];
	return canvas.scene.tiles.filter(t => t.getFlag(MODULE_ID, "enable"));
}

function getDefaultMaxDisplacement() {
	return canvas.scene?.grid.size ?? 100;
}

/* -------------------------------------------- */
/*  Settings                                    */
/* -------------------------------------------- */

function registerModuleSettings() {
	game.settings.register(MODULE_ID, "enableClient", {
		name: "Enable on Client",
		hint: "Enables Parallax Tiles to render on this game client.",
		scope: "client",
		config: true,
		type: Boolean,
		default: true,
		onChange: () => canvas.draw()
	});

	game.settings.register(MODULE_ID, "defaultParallaxFactor", {
		name: "Default Parallax Factor",
		hint: "Strength of the parallax when a tile's Parallax Factor is left blank.",
		scope: "world",
		config: true,
		type: String,
		default: "1",
		onChange: () => canvas.draw()
	});
}
