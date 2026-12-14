// <reference types="@mapeditor/tiled-api" />
/*
Tiled Plugin for copying an Object Layer across different XML
 - Action 1 : Save the Object Layer data into an external TXT
 - Action 2 : Create the same Object Layer onto the current XML (essentially a copy-paste)

Shortcut : [Ctrl] + [Shift] + [???] <TBA>

 */
(function() {
//-----------------------------------------------------//
//-------------------- [Variables] --------------------//

// Meta Info
//	const action_shortcut  = "Ctrl+8";            // Copy
//	const action_shortcut2 = "Ctrl+9";            // Paste
//	const action_shortcut  = "Ctrl+Shift+Home";
//	const action_shortcut2 = "Ctrl+Shift+Insert";
//	const action_shortcut  = "Ctrl+[";
//	const action_shortcut2 = "Ctrl+]";
	const action_shortcut  = ""; // Leaves empty to disable keyboard shortcut
	const action_shortcut2 = ""; // 

//	const menu_type = "Map";      // Top drop-down menu
	const menu_type = "NewLayer"; // Right-click menu, inside the "New Layer" group

const folder_name = "Temp";



const action_fn_name   = "PluginCopyLayer";
const action_fn_name2  = "PluginPasteLayer";
const action_text      = "Plugin - Copy Object Layers";
const action_text2     = "Plugin - Paste Object Layers";
const print_prefix_msg = "[Plugin - Copy Layer Across Levels]\n\n";

// Filepath for the intermediate layer data, can be deleted
const scriptPath = __filename;
const folder_export = FileInfo.path(scriptPath) + "/" + folder_name;
const filename_prefix = "_layer_intermediate_";
const file_suffix = ".txt";

// Unused
const map = tiled.activeAsset;
const extensionDir = FileInfo.path(scriptPath);
const filepath_export = FileInfo.joinPaths(extensionDir, "_layer_intermediate_");

// Debug Messages
const config_print_msg_end =  false; // For showing the program concludes successfully





//---------------------------------------------------------//
//-------------------- [Main Function] --------------------//

// Export the data of selected Object Layer into TXT
let PluginAction = tiled.registerAction(action_fn_name, function(/* action */) {
	const map = tiled.activeAsset;
	if (!map || !map.isTileMap) { _print("Please open a map first."); return; }
//	const layer = map.currentLayer;
//	if (!layer || !layer.isObjectLayer) { _print("Please select an Object Layer to export."); return; }

	// Create the folder for export if it's not there yet; TODO this doesn't working on older Tiled app
//	_print(folder_export);
//	if (!File.exists(folder_export)) File.makePath(folder_export);

	// Assign all the exported TXT files to be the "same series"
	// [NOTE] It now uses the "number of layers" instead, not random
	let max_num = 0;
	for (const layer of map.selectedLayers) {
		if( !layer.isObjectLayer ) continue;
		max_num += 1;
	}
	if ( max_num == 0 ) { _print("Please select an Object Layer to export."); return; }
	const count_num = max_num;
	const rand_num = Math.random();

	// Create new TXT
	const list_layers = map.selectedLayers;
	let count = 0;
	for (const layer of list_layers) {
		if( !layer.isObjectLayer ) continue;

		// Recognise the filepath
		const filename = filename_prefix + count + file_suffix;
		const filepath = `${folder_export}/${filename}`;
//		_print(filepath);

		// Export into TXT file
		const file = new TextFile(filepath, TextFile.WriteOnly);
		const layerData = {
			rand_num: rand_num, // Deprecated
			count_num: count_num,
			name: layer.name,
			opacity: layer.opacity,
			visible: layer.visible,
			offset: { x: layer.offset.x, y: layer.offset.y },
			parallaxFactor: { x: layer.parallaxFactor.x, y: layer.parallaxFactor.y },
			properties: layer.properties(),
			objects: layer.objects.map(serializeObject),
		};
		file.write(JSON.stringify(layerData, null, 2));
		file.commit();

		count += 1;
	}

	if(config_print_msg_end) _print("End of Procedure!");

	_PlayAudio1();
});





// Import the TXT data into XML as a Object Layer
let PluginAction2 = tiled.registerAction(action_fn_name2, function(/* action */) {
	/** @type TileMap */
	// Prints out an error message and exit
	const map = tiled.activeAsset;
	if (!map.isTileMap) { _print("ERROR\nNot a tile map!"); return; }

	map.macro(action_text2, function() {
		// Read all available file
//		let rand_num = null; // This is used to check if the read files are the same as this one
		let max_num = 9;    // Maximum number of layers to be copy-pasted at a time
		for( let i = 0; i < max_num; ++i ){
			const filename = filename_prefix + i + file_suffix;
			const filepath = `${folder_export}/${filename}`;
//			_print(filepath);
//			if (File.exists(filepath)) {
//				_print(" [ERROR]\nExported layer data not found.\nMake sure you have first created a folder in the eextension folder.");
//			}

			const file = new TextFile(filepath, TextFile.ReadOnly);
			const content = file.readAll();
			file.close();

			// Parse file data into usable JSON
			let layerData;
			try { layerData = JSON.parse(content); }
			catch (e) { break; }

			// For first file, adjust the max number accordingly
			if(i == 0) max_num = layerData.count_num;

			// Check if the file is the "same series" as the first one - DEPRECATED
//			if(rand_num == null) rand_num = layerData.rand_num;
//			else if( rand_num != layerData.rand_num ) break;

			// Create the new layer
			const newLayer = new ObjectGroup(layerData.name || "Imported Object Layer");
			newLayer.opacity = layerData.opacity !== undefined ? layerData.opacity : 1;
			newLayer.visible = layerData.visible !== undefined ? layerData.visible : true;
			if (layerData.offset) newLayer.offset = Qt.point(layerData.offset.x, layerData.offset.y);
			if (layerData.parallaxFactor) newLayer.parallaxFactor = Qt.point(layerData.parallaxFactor.x, layerData.parallaxFactor.y);
			if (layerData.properties) newLayer.setProperties(layerData.properties);
			if (Array.isArray(layerData.objects)) {
				for (const objData of layerData.objects) {
					const obj = deserializeObject(objData, map);
					newLayer.addObject(obj);
				}
			}

			// Find index of selected layer, to insert new layer at
			// With multiple selected, insert right above "bottom-most" of selected layers
			let index = -1;
			for (let i = 0; i < map.layerCount; ++i) {
				const layer = map.layerAt(i);
				if( layer != map.currentLayer ) continue;
				index = i + 1;
				break;
			}
			if(index < 0) map.addLayer(newLayer);
			else          map.insertLayerAt(index, newLayer);
			tiled.log("Imported object layer from " + filepath);

			// Optional: Makes user select the new layer
//			map.currentLayer = newLayer;
		}
	});

	if(config_print_msg_end) _print("End of Procedure!");

	_PlayAudio2();
});



//----------------------------------------------------------//
//-------------------- [Logic Function] --------------------//

//------------------------------------------------------------//
//-------------------- [Helper Functions] --------------------//

function serializeObject(obj) {
	const data = {
		name: obj.name,
		className: obj.className,
		deprecType: obj.type,
		shape: obj.shape,
		x: obj.x,
		y: obj.y,
		width: obj.width,
		height: obj.height,
		rotation: obj.rotation,
		visible: obj.visible,
		properties: obj.properties()
	};

	if (obj.shape === MapObject.Polygon || obj.shape === MapObject.Polyline) {
		data.polygon = obj.polygon.map(pt => ({ x: pt.x, y: pt.y }));
	}

	if (obj.shape === MapObject.Text) {
		data.text = obj.text;
		data.textAlignment = obj.textAlignment;
		data.textColor = obj.textColor;
		data.wordWrap = obj.wordWrap;
		data.font = obj.font;
	}

	if (obj.tile) {
		data.tileId = obj.tile.id;
		data.tilesetName = obj.tile.tileset.name;
		data.tileFlippedHorizontally = obj.tileFlippedHorizontally;
		data.tileFlippedVertically = obj.tileFlippedVertically;
	}

	return data;
}

function deserializeObject(data, targetMap) {
	const obj = new MapObject(data.shape, data.name || "");
	obj.className = data.className || "";
	obj.type = data.deprecType || "";
	obj.x = data.x || 0;
	obj.y = data.y || 0;
	obj.width = data.width || 0;
	obj.height = data.height || 0;
	obj.rotation = data.rotation || 0;
	obj.visible = data.visible !== undefined ? data.visible : true;

	if ((data.shape === MapObject.Polygon || data.shape === MapObject.Polyline) && data.polygon) {
		obj.polygon = data.polygon.map(pt => Qt.point(pt.x, pt.y));
	}

	if (data.shape === MapObject.Text) {
		obj.text = data.text || "";
		if (data.textAlignment !== undefined) obj.textAlignment = data.textAlignment;
		if (data.textColor !== undefined) obj.textColor = data.textColor;
		if (data.wordWrap !== undefined) obj.wordWrap = data.wordWrap;
		if (data.font !== undefined) obj.font = data.font;
	}

	if (data.tileId !== undefined && data.tilesetName) {
		const tileset = targetMap.tilesets.find(ts => ts.name === data.tilesetName);
		if (tileset) {
			const tile = tileset.findTile(data.tileId);
			if (tile) {
				obj.tile = tile;
				obj.tileFlippedHorizontally = !!data.tileFlippedHorizontally;
				obj.tileFlippedVertically = !!data.tileFlippedVertically;
			}
		}
	}

	if (data.properties) {
		obj.setProperties(data.properties);
	}

	return obj;
}





//-----------------------------------------------------------//
//-------------------- [General Utility] --------------------//

function _print(print_msg){ PrintUniversal(print_msg, print_prefix_msg); }
function _PlayAudio1(){ playWav("sfx_obj_layers_copy"); }
function _PlayAudio2(){ playWav("sfx_obj_layers_paste"); }

//-----------------------------------------------------//
//-------------------- [Meta Data] --------------------//

PluginAction.text      = action_text;
PluginAction.shortcut  = action_shortcut;
PluginAction2.text     = action_text2;
PluginAction2.shortcut = action_shortcut2;
tiled.extendMenu(menu_type, [
	{ separator: true },
	{ action: action_fn_name },
	{ action: action_fn_name2 },
]);

//--------------------------------------------------//










})();
// End of File