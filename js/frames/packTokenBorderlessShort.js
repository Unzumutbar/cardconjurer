//Borderless (Alt) token with the short text box: the Borderless (Alt) frames with the
//type line and text box at the height of the Short tokens
var masks = [{src:'/img/frames/m15/borderless/token/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/m15/borderless/token/maskType.png', name:'Type'}, {src:'/img/frames/m15/borderless/token/maskRules.png', name:'Rules'}, {src:'/img/frames/m15/borderless/token/maskFrame.png', name:'Frame'}, {src:'/img/frames/m15/borderless/token/maskBorder.png', name:'Border'}];
var bounds = {x:1146/1500, y:1861/2100, width:274/1500, height:140/2100};
//color identity pips at this frame's type line (the regular pips moved down 234/2100 with it)
var tokenPipFolder = '/img/frames/m15/ciPips/';
var tokenPipMasks = [{src:tokenPipFolder + 'firstHalf.svg', name:'First Half'}, {src:tokenPipFolder + 'secondHalf.svg', name:'Second Half'}, {src:tokenPipFolder + 'firstThird.svg', name:'First Third'}, {src:tokenPipFolder + 'secondThird.svg', name:'Second Third'}, {src:tokenPipFolder + 'thirdThird.svg', name:'Third Third'}];
var tokenPipBounds = {x:0, y:234/2100, width:1, height:1};
var tokenPipOgBounds = {x:0, y:0, width:1, height:1};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/m15/borderless/token/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/m15/borderless/token/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/m15/borderless/token/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/m15/borderless/token/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/m15/borderless/token/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/m15/borderless/token/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/m15/borderless/token/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/m15/borderless/token/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/m15/borderless/token/c.png', masks:masks},
	{name:'White Power/Toughness', src:'/img/frames/m15/borderless/pt/w.png', bounds:bounds},
	{name:'Blue Power/Toughness', src:'/img/frames/m15/borderless/pt/u.png', bounds:bounds},
	{name:'Black Power/Toughness', src:'/img/frames/m15/borderless/pt/b.png', bounds:bounds},
	{name:'Red Power/Toughness', src:'/img/frames/m15/borderless/pt/r.png', bounds:bounds},
	{name:'Green Power/Toughness', src:'/img/frames/m15/borderless/pt/g.png', bounds:bounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/m15/borderless/pt/m.png', bounds:bounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/m15/borderless/pt/a.png', bounds:bounds},
	{name:'Land Power/Toughness', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds},
	{name:'Vehicle Power/Toughness', src:'/img/frames/m15/borderless/pt/v.png', bounds:bounds},
	{name:'White Pip', src:tokenPipFolder + 'w.svg', masks:tokenPipMasks, bounds:tokenPipBounds, ogBounds:tokenPipOgBounds, complementary:24},
	{name:'Blue Pip', src:tokenPipFolder + 'u.svg', masks:tokenPipMasks, bounds:tokenPipBounds, ogBounds:tokenPipOgBounds, complementary:24},
	{name:'Black Pip', src:tokenPipFolder + 'b.svg', masks:tokenPipMasks, bounds:tokenPipBounds, ogBounds:tokenPipOgBounds, complementary:24},
	{name:'Red Pip', src:tokenPipFolder + 'r.svg', masks:tokenPipMasks, bounds:tokenPipBounds, ogBounds:tokenPipOgBounds, complementary:24},
	{name:'Green Pip', src:tokenPipFolder + 'g.svg', masks:tokenPipMasks, bounds:tokenPipBounds, ogBounds:tokenPipOgBounds, complementary:24},
	{name:'Color Identity Pip Base', src:tokenPipFolder + 'base.png', bounds:{x:0.0767, y:0.5748 + 234/2100, width:0.0467, height:0.0334}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'tokenBorderlessShort';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds (borderless values, moved down with the type line by 234/2100)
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