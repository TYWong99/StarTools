// <reference types="@mapeditor/tiled-api" />
/*
Tiled Plugin for <TBA>
Shortcut : [Alt] + [Shift] + [A]

 */
(function() {
//-----------------------------------------------------//
//-------------------- [Variables] --------------------//

// Meta Info
	const action_shortcut  = "Alt+Shift+A";
//	const action_shortcut  = "Ctrl+9";

const action_fn_name   = "Plugin ActivateLayers";
const action_text      = "Plugin - Activate Layers";
const print_prefix_msg = "[Plugin - Activate Layers]\n\n";

// Debug Messages
const config_print_msg_end =  false; // For showing the program concludes successfully
const config_print_names   =  false; // Shows the TBA





//---------------------------------------------------------//
//-------------------- [Main Function] --------------------//

let PluginAction = tiled.registerAction(action_fn_name, function(/* action */) {
	/** @type TileMap */
	// Prints out an error message and exit
	const map = tiled.activeAsset;
	if (!map.isTileMap) { _print("ERROR\nNot a tile map!"); return; }

	// Identify the selected layers
	const list_layers = [];
	for (const layer of map.selectedLayers) {
		if( !(layer.isObjectLayer || layer.isTileLayer) ) continue;
		list_layers.push(layer);
	}
	if ( list_layers.length == 0 ) { _print("Please select a Tile or Object Layer first."); return; }

	// Perform the Main Action
	map.macro(action_text, function() {
		// Activate first, i.e. remove '_'
		let has_change = false;
		for( const layer of list_layers ) {
			has_change = _ActivateLayer(layer) || has_change;
		}

		// If all already activated, deactivate instead, i.e. add '_'
		if(has_change){
			_PlayAudio1();
		} else {
			for( const layer of list_layers ) _DeactivateLayer(layer);
			_PlayAudio2();
		}

		// DEBUG - Print the list of selected layers' names
		if(config_print_names){
			let print_msg = "";
			for( const layer of list_layers ) print_msg += `${layer.name}\n`;
			_print(print_msg);
		}
	});

	if(config_print_msg_end) _print("End of Procedure!");
});



//----------------------------------------------------------//
//-------------------- [Logic Function] --------------------//

//------------------------------------------------------------//
//-------------------- [Helper Functions] --------------------//

function _DeactivateLayer(layer){
	// May rename a layer to ensure it always starts with "_"
	// Returns true if there is a change
	if(layer.name.startsWith('_')) return false;
	layer.name = "_" + layer.name;
	return true;
}
function _ActivateLayer(layer){
	// May rename a layer to ensure it never starts with "_"
	// Returns true if there is a change
	if(!layer.name.startsWith('_')) return false;
	layer.name = layer.name.slice(1);
	return true;
}





//-----------------------------------------------------------//
//-------------------- [General Utility] --------------------//

function _print(print_msg){ PrintUniversal(print_msg, print_prefix_msg); }
function _PlayAudio1(){ playWav("sfx_rotate_shape_clockwise"); }
function _PlayAudio2(){ playWav("sfx_rotate_shape_counter_clockwise"); }

//-----------------------------------------------------//
//-------------------- [Meta Data] --------------------//

PluginAction.text     = action_text;
PluginAction.shortcut = action_shortcut;
tiled.extendMenu("Map", [
	{ separator: true },
	{ action: action_fn_name },
]);

//--------------------------------------------------//










})();
// End of File