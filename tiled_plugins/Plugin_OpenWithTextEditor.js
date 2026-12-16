// <reference types="@mapeditor/tiled-api" />
/*
Tiled Plugin for opening the currently edited XML in notepad externally
Shortcut : [Ctrl] + [Shift] + [N]

 */
(function() {
//-----------------------------------------------------//
//-------------------- [Variables] --------------------//

// Meta Info
const action_shortcut  = "Ctrl+Shift+N";
const action_fn_name   = "PluginOpenWithTextEditor";
const action_text      = "Plugin - Open With Text Editor";
const print_prefix_msg = "[Plugin - Open With Text Editor]\n\n";

// Features
const APP_PATH_WIN = "C:/Program Files/Notepad++/notepad++.exe";
const APP_PATH_MAC = "TextEdit";

// Debug Messages
const config_print_msg_end  =  false; // For showing the program concludes successfully
const config_print_filepath =  false; // Shows the TBA





//---------------------------------------------------------//
//-------------------- [Main Function] --------------------//

let PluginAction = tiled.registerAction(action_fn_name, function(/* action */) {
	/** @type TileMap */
	// Prints out an error message and exit
	const map = tiled.activeAsset;
	if (!map.isTileMap) { _print("ERROR\nNot a tile map!"); return; }
	const list_objects = map.selectedObjects;
	if (list_objects == null) { _print("ERROR\nNo object selected!"); return; }

	// Perform the Main Action
	const filepath = map.fileName;
	if(config_print_filepath) _print(`Opening from Notepad...\n${filepath}`);
	OpenInWin(filepath);
	OpenInMac(filepath);

	if(config_print_msg_end) _print("End of Procedure!");
	_PlayAudio();
});

//----------------------------------------------------------//
//-------------------- [Logic Function] --------------------//

function OpenInWin(filepath){
	const process = new Process();
	process.start(APP_PATH_WIN, [filepath]);
}

function OpenInMac(filepath){
	const process = new Process();
	process.start("open", ["-a", APP_PATH_MAC, filepath]);
}





//------------------------------------------------------------//
//-------------------- [Helper Functions] --------------------//





//-----------------------------------------------------------//
//-------------------- [General Utility] --------------------//

function _print(print_msg){ PrintUniversal(print_msg, print_prefix_msg); }
function _PlayAudio(){ playWav("sfx_fail"); }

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