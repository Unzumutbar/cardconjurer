//Create objects for common properties across available frames
var masks = [{src:'/img/frames/m15/regular/m15MaskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/m15/regular/m15MaskType.png', name:'Type'}, {src:'/img/frames/m15/regular/m15MaskRules.png', name:'Rules'}, {src:'/img/frames/m15/regular/m15MaskFrame.png', name:'Frame'}, {src:'/img/frames/m15/regular/m15MaskBorder.png', name:'Border'}];
var bounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
var borderMasks = [{src:'/img/frames/m15/m15MaskBorderSliver.png', name:'Border'}, {src:'/img/frames/m15/m15MaskBorderSliverCrown.png', name:'Border (With Crown)'}, {src:'/img/frames/m15/regular/m15MaskBorder.png', name:'Full Border'}];
var crownMasks = [{src:'/img/frames/m15/crowns/m15MaskLegendCrown.png', name:'Crown Without Pinlines'}, {src:'/img/frames/m15/crowns/m15MaskLegendCrownPinline.png', name:'Crown With Pinlines'}];
var crownBounds = {x:0.0274, y:0.0191, width:0.9454, height:0.1667};
//defines available frames
availableFrames = [
	{name:'Pride Frame', src:'/img/frames/m15/custom/m15Pride.png', masks:masks},
	{name:'Pride Frame (Pride Border)', src:'/img/frames/m15/custom/m15PridePrideBorder.png', masks:masks},
	{name:'Pride Power/Toughness', src:'/img/frames/m15/custom/m15PTPride.png', bounds:bounds},
	{name:'Pride Border (add with a Border mask)', src:'/img/frames/m15/custom/m15PrideBorder.png', masks:borderMasks, noDefaultMask:true},
	{name:'Pride Legend Crown', src:'/img/frames/m15/crowns/m15CrownPride.png', masks:crownMasks, bounds:crownBounds, complementary:6},
	{name:'Pride Legend Crown (Pride Border)', src:'/img/frames/m15/crowns/m15CrownPride.png', masks:crownMasks, bounds:crownBounds, complementary:7},
	{name:'Legend Crown Border Cover', src:'/img/black.png', bounds:{x:0.0394, y:0.0277, width:0.9214, height:0.0177}},
	{name:'Pride Legend Crown Border Cover', src:'/img/frames/m15/crowns/pridered.png', bounds:{x:0.0394, y:0.0277, width:0.9214, height:0.0177}},
	{name:'Pride Nyx Frame', src:'/img/frames/m15/custom/m15PrideNyx.png', masks:masks},
	{name:'Pride Nyx Frame (Pride Border)', src:'/img/frames/m15/custom/m15PrideNyxPrideBorder.png', masks:masks},
	{name:'Pride Inner Crown (Nyx)', src:'/img/frames/m15/innerCrowns/m15InnerCrownPrideNyx.png', bounds:{x:0.164, y:0.0239, width:0.672, height:0.0239}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'm15Regular';
	//art bounds
	card.artBounds = {x:0.0767, y:0.1129, width:0.8476, height:0.4429};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.5910, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381},
		type: {name:'Type', text:'', x:0.0854, y:0.5664, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324},
		rules: {name:'Rules Text', text:'', x:0.086, y:0.6303, width:0.828, height:0.2875, size:0.0362},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'}
	});
}
//loads available frames
loadFramePack();
//Only for the main version as the webpage loads:
if (!card.text) {
	setTimeout(() => document.querySelector('#loadFrameVersion').click());
}
