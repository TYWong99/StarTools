// <reference types="@mapeditor/tiled-api" />
/*
Tiled Plugin for <TBA>
Shortcut : [Ctrl] + [Shift] + [H]

 */
(function() {
//-----------------------------------------------------//
//-------------------- [Variables] --------------------//

// Meta Info
const action_shortcut  = "Ctrl+Shift+H";
const action_fn_name   = "Plugin HideNonSelected";
const action_text      = "Plugin - Hide Layers With No Object Selected";
const print_prefix_msg = "[Plugin - Hide Non Selected Object]\n\n";

// Features

// This allows running command again to do reverse
//  i.e. hide object layer with selected objects, then show all other layers
const config_do_reverse =  true;

// This ignores the selected objects if they are not also in the selected layer
const config_ignore_mismatch_object = true;

// Debug Messages
const config_print_msg_end =  false; // For showing the program concludes successfully
const config_print_convex  =  false; // Shows the TBA





//---------------------------------------------------------//
//-------------------- [Main Function] --------------------//

let PluginAction = tiled.registerAction(action_fn_name, function(/* action */) {
	/** @type TileMap */
	// Prints out an error message and exit
	const map = tiled.activeAsset;
	if (!map.isTileMap) { _print("ERROR\nNot a tile map!"); return; }

	// If no object layer selected, print error and exit
	let list_layers = map.selectedLayers;
	for (let i = list_layers.length-1; i >= 0; --i) {
		const layer = list_layers[i];
		if( !layer.isObjectLayer ) list_layers.splice(i, 1);
	}
	if( list_layers.length <= 0 ) { _print("ERROR\nNo object layer selected!"); return; }

	// Perform the Main Action
	map.macro(action_text, function() {
		_HideNonSelected();
	});

	if(config_print_msg_end) _print("End of Procedure!");
});



//----------------------------------------------------------//
//-------------------- [Logic Function] --------------------//

function _HideNonSelected(){
	const map = tiled.activeAsset;
	let has_change = false;
	for (let i = 0; i < map.layerCount; ++i) {
		const layer = map.layerAt(i);
		if( !layer.isObjectLayer ) continue;
		if( layer.selected ) {
			if(layer.visible == false) has_change = true;
			layer.visible = true;
		} else {
			if(layer.visible == true) has_change = true;
			layer.visible = false;
		}
	}
	if( config_do_reverse && !has_change ) _ShowNonSelected();	
}

function _ShowNonSelected(){
	const map = tiled.activeAsset;
	for (let i = 0; i < map.layerCount; ++i) {
		let layer = map.layerAt(i);
		if( !layer.isObjectLayer ) continue;
		if( layer.selected ) {
			layer.visible = false;
		} else {
			layer.visible = true;
		}
	}
}









//------------------------------------------------------//
//-------------------- [Deprecated] --------------------//


function _HideNonSelected_deprec2(list_objects){
	const map = tiled.activeAsset;

	if( config_ignore_mismatch_object && map.selectedLayers[0].isObjectLayer ){
//		_print("Count: " + list_objects.length);
//		for( const obj of list_objects ){
		for (let i = list_objects.length-1; i >= 0; --i) {
			const obj = list_objects[i];
			if( !obj.layer.selected ) list_objects.splice(i, 1);
		}
//		_print("Count: " + list_objects.length);
	}

	let has_change = false;
	for (let i = 0; i < map.layerCount; ++i) {
		let layer = map.layerAt(i);
		if( !layer.isObjectLayer ) continue;
		const layer_has_object = layer.objects.some(layerObj => list_objects.includes(layerObj));
		if( layer_has_object ) {
			if(layer.visible == false) has_change = true;
			layer.visible = true;
		} else {
			if(layer.visible == true) has_change = true;
			layer.visible = false;
		}
	}

//	_print("CONFIG: " + config_do_reverse);
//	_print("Has Change? " + has_change);
	if( config_do_reverse && !has_change ) _ShowNonSelected(list_objects);
}

function _ShowNonSelected_deprec(list_objects){
//	_print("DO REVERSE");
	const map = tiled.activeAsset;
	for (let i = 0; i < map.layerCount; ++i) {
		let layer = map.layerAt(i);
		if( !layer.isObjectLayer ) continue;
		const layer_has_object = layer.objects.some(layerObj => list_objects.includes(layerObj));
		if( layer_has_object ) {
			layer.visible = false;
		} else {
			layer.visible = true;
		}
	}
}





//------------------------------------------------------------//
//-------------------- [Helper Functions] --------------------//





//-----------------------------------------------------------//
//-------------------- [General Utility] --------------------//

function _print(print_msg){ PrintUniversal(print_msg, print_prefix_msg); }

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