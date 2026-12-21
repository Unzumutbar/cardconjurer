//Pride borderless emblem with the short text box: the emblem's planeswalker-spark window in a
//Pride-colored panel, with the Pride Borderless (Alt) bars and the Short token text box layout
var masks = [{src:'/img/frames/m15/borderless/prideToken/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/m15/borderless/prideToken/maskType.png', name:'Type'}, {src:'/img/frames/m15/borderless/prideToken/maskRules.png', name:'Rules'}, {src:'/img/frames/m15/borderless/prideToken/maskNoBorder.png', name:'No Border'}, {src:'/img/frames/m15/borderless/prideToken/maskBorder.png', name:'Border'}];
//defines available frames
availableFrames = [
	{name:'Pride Emblem Frame', src:'/img/frames/m15/borderless/prideEmblem/pride.png', masks:masks},
	{name:'Pride Emblem Frame (Pride Border)', src:'/img/frames/m15/borderless/prideEmblem/pridePrideBorder.png', masks:masks},
	//for 1/8th inch margins: the Pride panel in the margin (add a margin extension on top for the bottom edge)
	{name:'Pride Emblem Extension', src:'/img/frames/m15/borderless/prideEmblem/margin.png', bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prideEmblemBorderless';
	//art bounds (the emblem's spark window)
	card.artBounds = {x:0.142, y:0.0496, width:0.716, height:0.8548};
	autoFitArt();
	//set symbol bounds (same as the Pride short token)
	card.setSymbolBounds = {x:0.9213, y:0.5910 + 234/2100, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762 + 117/2100, width:0.75, height:0.2305 - 234/2100};
	resetWatermark();
	//text (emblem title: centered, small caps)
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