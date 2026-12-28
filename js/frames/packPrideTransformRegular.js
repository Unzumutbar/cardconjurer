//Pride Regular frame for transforming cards
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/m15/regular/m15MaskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/m15/regular/m15MaskType.png', name:'Type'}, {src:'/img/frames/m15/regular/m15MaskRules.png', name:'Rules'}, {src:'/img/frames/m15/regular/m15MaskFrame.png', name:'Frame'}, {src:'/img/frames/m15/regular/m15MaskBorder.png', name:'Border'}];
var bounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
var borderMasks = [{src:'/img/frames/m15/m15MaskBorderSliver.png', name:'Border'}, {src:'/img/frames/m15/m15MaskBorderSliverCrown.png', name:'Border (With Crown)'}, {src:'/img/frames/m15/regular/m15MaskBorder.png', name:'Full Border'}];
var crownMasks = [{src:'/img/frames/m15/crowns/m15MaskLegendCrown.png', name:'Crown Without Pinlines'}, {src:'/img/frames/m15/crowns/m15MaskLegendCrownPinline.png', name:'Crown With Pinlines'}];
var crownBounds = {x:0.0274, y:0.0191, width:0.9454, height:0.1667};
//transform circle, with the icon as a separate frame
var badgeBounds = {x:30/1500, y:76/2100, width:200/1500, height:170/2100};
var badgeBase = {x:110/2010, y:102/2814, width:84/2010, height:228/2814};
var iconBounds = {x:0.0594, y:0.0505, width:0.0734, height:0.0524};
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
	{name:'Pride Inner Crown (Nyx)', src:'/img/frames/m15/innerCrowns/m15InnerCrownPrideNyx.png', bounds:{x:0.164, y:0.0239, width:0.672, height:0.0239}},
	{name:'Transform Badge', src:'/img/frames/m15/prideDFC/transformWhite.png', bounds:badgeBounds, complementary:28},
	{name:'Transform Badge (Nyx)', src:'/img/frames/m15/prideDFC/transformWhite.png', bounds:badgeBounds, complementary:29},
	{name:'Transform Badge (Over a Legend Crown)', src:'/img/frames/m15/prideDFC/transformWhite.png', bounds:badgeBounds},
	{name:'Default Icon (Front)', src:'/img/frames/m15/transform/icons/default.png', bounds:iconBounds},
	{name:'Down Arrow Icon (Back)', src:'/img/frames/m15/transform/icons/downArrow.png', bounds:iconBounds},
	{name:'Sun Icon (Front)', src:'/img/frames/m15/transform/icons/sun.svg', bounds:iconBounds},
	{name:'Moon Icon (Back)', src:'/img/frames/m15/transform/icons/moon.svg', bounds:iconBounds},
	{name:'Compass Icon (Front)', src:'/img/frames/m15/transform/icons/compass.svg', bounds:iconBounds},
	{name:'Land Icon (Back)', src:'/img/frames/m15/transform/icons/land.svg', bounds:iconBounds},
	{name:'Full Moon Icon (Front)', src:'/img/frames/m15/transform/icons/fullmoon.svg', bounds:iconBounds},
	{name:'Emrakul Icon (Back)', src:'/img/frames/m15/transform/icons/emrakul.svg', bounds:iconBounds},
	{name:'Spark Icon (Front)', src:'/img/frames/m15/transform/icons/spark.svg', bounds:iconBounds},
	{name:'Planeswalker Icon (Back)', src:'/img/frames/m15/transform/icons/planeswalker.svg', bounds:iconBounds},
	{name:'Closed Fan Icon (Front)', src:'/img/frames/m15/transform/icons/fanClosed.svg', bounds:iconBounds},
	{name:'Open Fan Icon (Back)', src:'/img/frames/m15/transform/icons/fanOpen.svg', bounds:iconBounds},
	{name:'Lesson Icon', src:'/img/frames/m15/transform/icons/lesson.svg', bounds:iconBounds},
	{name:'Hammer Icon', src:'/img/frames/m15/transform/icons/hammer.png', bounds:iconBounds},
	{name:'Badge Background', src:'/img/frames/m15/prideDFC/regularBase.png', bounds:badgeBase},
	{name:'Badge Background (Nyx)', src:'/img/frames/m15/prideDFC/nyxBase.png', bounds:badgeBase}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prideTransformRegular';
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
		title: {name:'Title', text:'', x:0.16, y:0.0522, width:0.7546, height:0.0543, oneLine:true, font:'belerenb', size:0.0381},
		type: {name:'Type', text:'', x:0.0854, y:0.5664, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324},
		rules: {name:'Rules Text', text:'', x:0.086, y:0.6303, width:0.828, height:0.2875, size:0.0362},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'},
		pt2: {name:'Reverse PT', text:'', x:0.086, y:0.842, width:0.838, height:0.0362, size:0.0291, oneLine:true, color:'#666', align:'right', font:'belerenbsc'}
	});
}
//loads available frames
loadFramePack();