//Create objects for common properties across available frames
var bounds = {x:-0.044, y:-1/35, width:1.088, height:37/35};
var ogBounds = {x:0, y:0, width:1, height:1};
var masks = [{name:'Border Extension', src:'/img/frames/margins/blackBorderExtension.png'}, {name:'Borderless Border Extension', src:'/img/frames/margins/borderlessBorderExtension.png'}, {name:'Box Topper Border Extension', src:'/img/frames/margins/boxTopperBorderExtension.png'}, {name:'Cornered Border Extension', src:'/img/frames/margins/blackCorners.png'}];
//defines available frames
availableFrames = [
	{name:'Pride Extension (Regular / Expeditions)', src:'/img/frames/margins/prideBorderExtension.png', bounds:bounds},
	{name:'Pride Borderless Extension (Borderless / Alt)', src:'/img/frames/margins/prideBorderlessBorderExtension.png', bounds:bounds},
	{name:'Pride ZNR Borderless Extension', src:'/img/frames/expedition/znr/prideBorderless/margin.png', bounds:bounds},
	{name:'Pride ZNR Borderless Extension (More Stone)', src:'/img/frames/expedition/znr/prideBorderlessStone/margin.png', bounds:bounds},
	{name:'Pride Mystical Archive Extension', src:'/img/frames/mysticalArchive/pride/margin.png', bounds:{x:-0.044, y:-1/35, width:2186/2010, height:2974/2814}},
	{name:'Pride Mystical Archive Extension (Pride Border)', src:'/img/frames/mysticalArchive/pride/marginPrideBorder.png', bounds:{x:-0.044, y:-1/35, width:2186/2010, height:2974/2814}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = prideEnableMargin; //also works when this was opened from the frame search
//loads available frames
loadFramePack();