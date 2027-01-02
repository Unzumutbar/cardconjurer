//Borderless (Alt) frame for level up creatures
var masks = [{src:'/img/frames/levelers/borderless/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/levelers/borderless/maskType.png', name:'Type'}, {src:'/img/frames/levelers/borderless/maskRules.png', name:'Rules'}];
var bounds = {x:1146/1500, y:1344/2100, width:274/1500, height:140/2100};
var bounds2 = {x:1146/1500, y:1548/2100, width:274/1500, height:140/2100};
var bounds3 = {x:1146/1500, y:1754/2100, width:274/1500, height:140/2100};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/levelers/borderless/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/levelers/borderless/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/levelers/borderless/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/levelers/borderless/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/levelers/borderless/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/levelers/borderless/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/levelers/borderless/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/levelers/borderless/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/levelers/borderless/c.png', masks:masks},
	{name:'White Power/Toughness', src:'/img/frames/m15/borderless/pt/w.png', bounds:bounds},
	{name:'Blue Power/Toughness', src:'/img/frames/m15/borderless/pt/u.png', bounds:bounds},
	{name:'Black Power/Toughness', src:'/img/frames/m15/borderless/pt/b.png', bounds:bounds},
	{name:'Red Power/Toughness', src:'/img/frames/m15/borderless/pt/r.png', bounds:bounds},
	{name:'Green Power/Toughness', src:'/img/frames/m15/borderless/pt/g.png', bounds:bounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/m15/borderless/pt/m.png', bounds:bounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/m15/borderless/pt/a.png', bounds:bounds},
	{name:'Land Power/Toughness', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/m15/borderless/pt/c.png', bounds:bounds},
	{name:'Vehicle Power/Toughness', src:'/img/frames/m15/borderless/pt/v.png', bounds:bounds},
	{name:'White Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/w.png', bounds:bounds2},
	{name:'Blue Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/u.png', bounds:bounds2},
	{name:'Black Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/b.png', bounds:bounds2},
	{name:'Red Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/r.png', bounds:bounds2},
	{name:'Green Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/g.png', bounds:bounds2},
	{name:'Multicolored Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/m.png', bounds:bounds2},
	{name:'Artifact Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/a.png', bounds:bounds2},
	{name:'Land Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds2},
	{name:'Colorless Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/c.png', bounds:bounds2},
	{name:'Vehicle Power/Toughness (Middle)', src:'/img/frames/m15/borderless/pt/v.png', bounds:bounds2},
	{name:'White Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/w.png', bounds:bounds3},
	{name:'Blue Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/u.png', bounds:bounds3},
	{name:'Black Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/b.png', bounds:bounds3},
	{name:'Red Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/r.png', bounds:bounds3},
	{name:'Green Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/g.png', bounds:bounds3},
	{name:'Multicolored Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/m.png', bounds:bounds3},
	{name:'Artifact Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/a.png', bounds:bounds3},
	{name:'Land Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds3},
	{name:'Colorless Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/c.png', bounds:bounds3},
	{name:'Vehicle Power/Toughness (Bottom)', src:'/img/frames/m15/borderless/pt/v.png', bounds:bounds3}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'levelerBorderless';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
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
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.5664, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		levelup: {name:'Level Up', text:'Level up {1}{c} {i}({1}{c}: Put a level counter on this. Level up only as a sorcery.){/i}', x:0.086, y:1322/2100, width:0.67, height:190/2100, size:0.0305, color:'white'},
		rules2: {name:'Rules Text 2', text:'', x:0.195, y:1525/2100, width:0.561, height:192/2100, size:0.0305, color:'white'},
		rules3: {name:'Rules Text 3', text:'', x:0.195, y:1729/2100, width:0.561, height:192/2100, size:0.0305, color:'white'},
		pt: {name:'Power/Toughness 1', text:'', x:0.7928, y:1377/2100, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'},
		pt2: {name:'Power/Toughness 2', text:'', x:0.7928, y:1581/2100, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'},
		pt3: {name:'Power/Toughness 3', text:'', x:0.7928, y:1787/2100, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'},
		level2: {name:'Level 2', text:`LEVEL\n{fontsize${scaleHeight(0.0162)}}1-5`, x:104/1500, y:1560/2100, width:0.08, height:0.0572, size:0.0139, font:'belerenbsc', align:'center', color:'white'},
		level3: {name:'Level 3', text:`LEVEL\n{fontsize${scaleHeight(0.0162)}}6+`, x:104/1500, y:1767/2100, width:0.08, height:0.0572, size:0.0139, font:'belerenbsc', align:'center', color:'white'}
	});
}
//loads available frames
loadFramePack();
