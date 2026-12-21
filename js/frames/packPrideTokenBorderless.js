//Pride borderless token with the short text box: the Pride Borderless (Alt) frame with the
//type line and text box at the height of the Short tokens
var masks = [{src:'/img/frames/m15/borderless/prideToken/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/m15/borderless/prideToken/maskType.png', name:'Type'}, {src:'/img/frames/m15/borderless/prideToken/maskRules.png', name:'Rules'}, {src:'/img/frames/m15/borderless/prideToken/maskNoBorder.png', name:'No Border'}, {src:'/img/frames/m15/borderless/prideToken/maskBorder.png', name:'Border'}];
var bounds = {x:1146/1500, y:1861/2100, width:274/1500, height:140/2100};
//color identity pips at this frame's type line (the regular pips moved down 234/2100 with it);
//ogBounds makes the half/third masks move along with the pips
var prideTokenPipFolder = '/img/frames/m15/ciPips/';
var pipMasks = [{src:prideTokenPipFolder + 'firstHalf.svg', name:'First Half'}, {src:prideTokenPipFolder + 'secondHalf.svg', name:'Second Half'}, {src:prideTokenPipFolder + 'firstThird.svg', name:'First Third'}, {src:prideTokenPipFolder + 'secondThird.svg', name:'Second Third'}, {src:prideTokenPipFolder + 'thirdThird.svg', name:'Third Third'}];
var pipBounds = {x:0, y:234/2100, width:1, height:1};
var pipOgBounds = {x:0, y:0, width:1, height:1};
//defines available frames
availableFrames = [
	{name:'Pride Frame', src:'/img/frames/m15/borderless/prideToken/pride.png', masks:masks},
	{name:'Pride Frame (Pride Border)', src:'/img/frames/m15/borderless/prideToken/pridePrideBorder.png', masks:masks},
	{name:'Pride Power/Toughness', src:'/img/frames/m15/borderless/pt/pride.png', bounds:bounds},
	{name:'Pride Legend Crown (Floating)', src:'/img/frames/m15/crowns/m15CrownPrideFloating.png', bounds:{x:0.0307, y:0.0191, width:0.9387, height:0.1024}},
	{name:'Legend Crown Outline (Place this under crown layer)', src:'/img/frames/m15/crowns/m15CrownFloatingOutline.png', bounds:{x:0.028, y:0.0172, width:0.944, height:0.1062}},
	{name:'White Pip', src:prideTokenPipFolder + 'w.svg', masks:pipMasks, bounds:pipBounds, ogBounds:pipOgBounds, complementary:10},
	{name:'Blue Pip', src:prideTokenPipFolder + 'u.svg', masks:pipMasks, bounds:pipBounds, ogBounds:pipOgBounds, complementary:10},
	{name:'Black Pip', src:prideTokenPipFolder + 'b.svg', masks:pipMasks, bounds:pipBounds, ogBounds:pipOgBounds, complementary:10},
	{name:'Red Pip', src:prideTokenPipFolder + 'r.svg', masks:pipMasks, bounds:pipBounds, ogBounds:pipOgBounds, complementary:10},
	{name:'Green Pip', src:prideTokenPipFolder + 'g.svg', masks:pipMasks, bounds:pipBounds, ogBounds:pipOgBounds, complementary:10},
	{name:'Color Identity Pip Base', src:prideTokenPipFolder + 'base.png', bounds:{x:0.0767, y:0.5748 + 234/2100, width:0.0467, height:0.0334}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prideTokenBorderless';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds (Borderless (Alt) values, moved down with the type line by 234/2100)
	card.setSymbolBounds = {x:0.9213, y:0.5910 + 234/2100, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762 + 117/2100, width:0.75, height:0.2305 - 234/2100};
	resetWatermark();
	//text (token title: centered, small caps)
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenbsc', size:0.0381, color:'white', align:'center'},
		type: {name:'Type', text:'', x:0.0854, y:0.5664 + 234/2100, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		rules: {name:'Rules Text', text:'', x:0.086, y:0.6303 + 234/2100, width:0.828, height:0.2875 - 234/2100, size:0.0362, color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'}
	});
}
//loads available frames
loadFramePack();