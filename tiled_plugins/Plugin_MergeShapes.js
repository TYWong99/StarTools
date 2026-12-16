// <reference types="@mapeditor/tiled-api" />    // NOTE: dunno what it's for...
/*
Tiled Plugin for merging all the selected objects one polygon (convex hull)
Shortcut : [Ctrl] + [B]

*/
(function() {
//-----------------------------------------------------//
//-------------------- [Variables] --------------------//

// Meta Info
let action_shortcut  = "Ctrl+B";
let action_fn_name   = "PluginMergeShapes";
let action_text      = "Plugin - Merge Shapes";
let print_prefix_msg = "[Plugin - Merge Shapes]\n\n";

// Features
const name_layer_bu = "_collisions backup";

// Feature Toggles
const config_keep_bu   = false;       // Create backup layer; Move processed objects to the backup layer
const config_highlight =  true;       // Highlight the types of output objects if criteria met
const max_vertices_allowed = 8;       // If the output polygon has more than (8) vertices, highlight it red
let   is_property_mismatched = false; // If the input objects have properties (or attributes) not shared by ALL other objects, highlight yellow
let   saved_properties = null;        // Dictionary of the properties saved, to be added to the output object
let   saved_name = "";                // From 1st object
let   saved_type = "";                // From 1st object
let   num_property = 0;               // Only remember ths initially assigned value, since there will always be mismatched if number changes



// Debug Messages
const config_show_msg_end  =  false; // For showing the program concludes successfully
const config_print_convex  =  false; // Shows the coordinates of the convex hull created





//---------------------------------------------------------//
//-------------------- [Main Function] --------------------//

const PluginAction = tiled.registerAction(action_fn_name, function(/* action */) {
	/** @type TileMap */
	// Prints out an error message and exit
	const map = tiled.activeAsset;
	if (!map.isTileMap) { _print("ERROR\nNot a tile map!"); return; }
	const list_objects = map.selectedObjects;
	if (list_objects == null) { _print("ERROR\nNo object selected!"); return; } // TODO this isn't responding

	// Merge the selected polygons into 1 convex hull
	_MergePolygonsIntoOne(map, map.selectedObjects);

	if(config_show_msg_end) _print("End of Procedure!");
	_PlayAudio();
});





//-----------------------------------------------------------//
//-------------------- [Logic Functions] --------------------//

function _MergePolygonsIntoOne( map, list_object ){
	// Reset initial values
	is_property_mismatched = false;
	saved_properties = null;
	saved_name = list_object[0].name;
	saved_type = list_object[0].type;
	num_property = 0;

	// Add vertices from objects to the array
	let list_vertices = [];
	let count = 0;
	for( const obj of list_object ){
		count += 1;
		let curr_vertices = GetVertices(obj);
		for( const pt of curr_vertices ) list_vertices.push(pt);
		_CheckPropertyMismatched(obj);
	}
//	PrintDictionary(saved_properties);
	let convex_hull = getConvexHull(list_vertices);

	// Create object in current layer
	let new_object = VerticesToPolygon(convex_hull);
	new_object.setProperties(saved_properties);
	let curr_layer = list_object[0].layer;
	if (!(curr_layer && curr_layer.isObjectLayer)) {
		_print("ERROR\nObject layer not selected!");
		return;
	}

	// The only modifying-actions in the plugin
	map.macro(action_text, function() {
		curr_layer.addObject(new_object);
		target_layer = GetObjectLayerByName(name_layer_bu, config_keep_bu);
		for(let i = list_object.length-1; i >= 0; --i) {
			obj = list_object[i];
			obj.layer.removeObject(obj);
			if(config_keep_bu) target_layer.addObject(obj);
		}
		new_object.name = saved_name;
		new_object.type = saved_type;

		if(config_highlight) {
			too_many_vertices = convex_hull.length > max_vertices_allowed;
			if(too_many_vertices)                           new_object.type = "1";
			if(is_property_mismatched)                      new_object.type = "2";
			if(too_many_vertices && is_property_mismatched) new_object.type = "3";
		}
	});

	// Print message if needed
	if(!config_print_convex) return;
	let print_msg  = `Merged ${list_object.length} polygons into ${count}`;
	print_msg += `\n${list_vertices.length} -> ${convex_hull.length}`;
	print_msg += "\n"; for( const pt of convex_hull ) print_msg += `\n(${pt["x"]}, ${pt["y"]})`;
	_print(print_msg);
}





//------------------------------------------------------------//
//-------------------- [Helper Functions] --------------------//

function _CheckPropertyMismatched(object){
	// Save the first properties found
	let list_properties = object.properties();
	if(list_properties == null) list_properties = {};
	if(saved_properties == null){
		saved_properties = list_properties;
		num_property = GetDictLength(saved_properties);
		return;
	}

	// Saved name & type are of the first object's, also highlight if mismatched
	if(saved_name != object.name) is_property_mismatched = true;
	if(saved_type != object.type) is_property_mismatched = true;

	// If length is not equal, either current property is missing in the saved, or the other way around
	// If current property is not saved, add it to dictionary
	// If only value is mismatched, just change the boolean
	if( num_property != GetDictLength(list_properties) ){ is_property_mismatched = true; }
	for(let key in list_properties){
		if(saved_properties[key] == list_properties[key]) continue;
		saved_properties[key] = list_properties[key];
		is_property_mismatched = true;
	}
}





//----------------------------------------------------------//
//-------------------- [Math Functions] --------------------//

function crossProduct(o, a, b) {
	return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}
function getConvexHull(points) {
	if (points.length <= 3) return points;

	// Sort points lexicographically (by x, then by y)
	const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);

	// Build lower hull
	const lower = [];
	for (const p of sorted) {
		while (lower.length >= 2 && crossProduct(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
			lower.pop();
		}
		lower.push(p);
	}

	// Build upper hull
	const upper = [];
	for (let i = sorted.length - 1; i >= 0; i--) {
		const p = sorted[i];
		while (upper.length >= 2 && crossProduct(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
			upper.pop();
		}
		upper.push(p);
	}

	// Last point of each half is repeated at the start of the other
	lower.pop();
	upper.pop();
	
	return lower.concat(upper);
}







//-----------------------------------------------------------//
//-------------------- [General Utility] --------------------//

function _print(print_msg){ PrintUniversal(print_msg, print_prefix_msg); }
function _PlayAudio(){ playWav("sfx_merge_shapes"); }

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