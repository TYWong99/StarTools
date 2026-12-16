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
const action_fn_name   = "PluginToggleObjectLayers";
const action_text      = "Plugin - Toggle Object Layers View";
const print_prefix_msg = "[Plugin - Toggle Object Layers View]\n\n";

// Features

// This allows running command again to do reverse
//  i.e. hide object layer with selected objects, then show all other layers
const config_do_reverse =  true;

// This ignores the selected objects if they are not also in the selected layer
const config_ignore_mismatch_object = true;

// Debug Messages
const config_print_msg_end   =  false; // For showing the program concludes successfully
const config_print_no_change =  false; // Show error if no change is made during the operation





//---------------------------------------------------------//
//-------------------- [Main Function] --------------------//

let PluginAction = tiled.registerAction(action_fn_name, function(/* action */) {
	/** @type TileMap */
	// Prints out an error message and exit
	const map = tiled.activeAsset;
	if (!map.isTileMap) { _print("ERROR\nNot a tile map!"); return; }
	let list_layers = map.selectedLayers;

	// Check if any tilelayer selected
	let is_tilelayer_mode = false;
	for (let i = list_layers.length-1; i >= 0; --i) {
		const layer = list_layers[i];
		if( !layer.isTileLayer ) continue;
		is_tilelayer_mode = true;
		break;
	}

	// If no tilelayer selected, add the selected objectgroup to list
	if( !is_tilelayer_mode ){
		for (let i = list_layers.length-1; i >= 0; --i) {
			const layer = list_layers[i];
			if( !layer.isObjectLayer ) list_layers.splice(i, 1);
		}
		// If no object layer selected, print error and exit
		if( list_layers.length <= 0 ) { 
			let print_msg = " ! ERROR !\n";
			print_msg += "No object layer selected!\n";
			print_msg += "Make sure you aren't selecting only folder";
			_print(print_msg);
			return;
		}
	}

	// Perform the Main Action
	map.macro(action_text, function() {
		if(!is_tilelayer_mode) _HideNonSelectedObjectLayers();
		else                   _HideWithTilelayerMode();
	});

	if(config_print_msg_end) _print("End of Procedure!");
	_PlayAudio();
});



//----------------------------------------------------------//
//-------------------- [Logic Function] --------------------//

function _HideNonSelectedObjectLayers(){
	const map = tiled.activeAsset;

	// Make all parent Group visible if they contain at least 1 object layer, otherwise ignore
	let list_layer_in_group = []
	for (let i = 0; i < map.layerCount; ++i) {
		const group = map.layerAt(i);
	    if( !group.isGroupLayer ) continue;

		let has_objectgroup = false;
		for (let j = 0; j < group.layerCount; ++j) {
			const layer = group.layerAt(j);
			if( layer.isObjectLayer ) {
				list_layer_in_group.push(layer);
				has_objectgroup = true;
			}
		}
		if(!has_objectgroup) continue;
		group.visible = true;
	}

	// Check through layers, apply changes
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
	for( const layer of list_layer_in_group ){
		if( layer.selected ) {
			if(layer.visible == false) has_change = true;
			layer.visible = true;
		} else {
			if(layer.visible == true) has_change = true;
			layer.visible = false;
		}
	}

	// If no change is applied, then do reverse, i.e. hide selected and show all others
	if( config_do_reverse && !has_change ) _ShowNonSelected(list_layer_in_group);	
}

function _ShowNonSelected(list_layer_in_group){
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
	for( const layer of list_layer_in_group ){
		if( layer.selected ) {
			layer.visible = false;
		} else {
			layer.visible = true;
		}
	}
}





//----------------------------------------------------------//
//-------------------- [Tilelayer Mode] --------------------//

function _HideWithTilelayerMode(){
	const map = tiled.activeAsset;
	let list_layers = map.selectedLayers;

	// Set all selected tilelayer visible
	let has_change = false;
	for (let i = list_layers.length-1; i >= 0; --i) {
		const layer = list_layers[i];
		if( !layer.isTileLayer ) continue;
		if( layer.visible == false ) { layer.visible = true; has_change = true; }
	}
//	_print(is_tilelayer_mode);

	// Hide all object layers, plus those inside a folder		
	for (let i = 0; i < map.layerCount; ++i) {
		const layer = map.layerAt(i);
		if( layer.isObjectLayer ) {
			if( layer.visible == true ) { layer.visible = false; has_change = true; }
		}

		// If objectgroup in folder, hide the folder itself, not individual layers
		if( layer.isGroupLayer ) {
			if( layer.visible == false ) continue;
			let has_objectgroup = false;
			for (let j = 0; j < layer.layerCount; ++j) {
				const child_layer = layer.layerAt(j);
				if( child_layer.isObjectLayer ) {
					has_objectgroup = true;
//					if( child_layer.visible == true ) { child_layer.visible = false; has_change = true; }
				}
			}
			if( has_objectgroup ) layer.visible = false;
		}
	}

	if(config_print_no_change && !has_change){
		let print_msg = " ! ERROR !\n";
		print_msg += "No change can be applied!\n";
		print_msg += "\n";
		print_msg += "Perhaps the tilelayer is already shown,\n";
		print_msg += " and the objectgroups already hidden?";
		_print(print_msg);
	}
}





//------------------------------------------------------------//
//-------------------- [Helper Functions] --------------------//





//-----------------------------------------------------------//
//-------------------- [General Utility] --------------------//

function _print(print_msg){ PrintUniversal(print_msg, print_prefix_msg); }
function _PlayAudio(){ playWav("sfx_toggle_view"); }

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