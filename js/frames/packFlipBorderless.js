//Borderless (Alt) frame for flip cards
var masks = [{src:'/img/frames/m15/flip/borderless/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/flip/borderless/maskHalf1.png', name:'First Half'}, {src:'/img/frames/m15/flip/borderless/maskHalf2.png', name:'Second Half'}, {src:'/img/frames/m15/flip/borderless/maskTitle.png', name:'Title'}, {src:'/img/frames/m15/flip/borderless/maskType.png', name:'Type'}, {src:'/img/frames/m15/flip/borderless/maskRules.png', name:'Rules'}];
var bounds = {x:1166/1500, y:485/2100, width:233/1500, height:119/2100};
var bounds2 = {x:101/1500, y:1337/2100, width:233/1500, height:119/2100};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/m15/flip/borderless/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/m15/flip/borderless/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/m15/flip/borderless/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/m15/flip/borderless/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/m15/flip/borderless/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/m15/flip/borderless/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/m15/flip/borderless/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/m15/flip/borderless/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/m15/flip/borderless/c.png', masks:masks},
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
	{name:'White Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/w.png', bounds:bounds2},
	{name:'Blue Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/u.png', bounds:bounds2},
	{name:'Black Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/b.png', bounds:bounds2},
	{name:'Red Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/r.png', bounds:bounds2},
	{name:'Green Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/g.png', bounds:bounds2},
	{name:'Multicolored Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/m.png', bounds:bounds2},
	{name:'Artifact Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/a.png', bounds:bounds2},
	{name:'Land Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/l.png', bounds:bounds2},
	{name:'Colorless Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/c.png', bounds:bounds2},
	{name:'Vehicle Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/v.png', bounds:bounds2}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'flipBorderless';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:1855/2010, y:2707/2814, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:100/2100, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title 1', text:'', x:0.0854, y:81/2100, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type 1', text:'', x:0.0854, y:494/2100, width:0.67, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		rules: {name:'Rules Text 1', text:'', x:0.086, y:214/2100, width:0.828, height:247/2100, size:0.0362, color:'white'},
		pt: {name:'Power/Toughness 1', text:'', x:0.7928, y:505/2100, width:0.1367, height:0.0372, size:0.034, font:'belerenbsc', oneLine:true, align:'center', color:'white'},
		mana2: {name:'Mana Cost 2', text:'', x:1, y:1839/2100, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0, rotation:180},
		title2: {name:'Title 2', text:'', x:0.9146, y:1858/2100, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white', rotation:180},
		type2: {name:'Type 2', text:'', x:0.9146, y:1446/2100, width:0.67, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white', rotation:180},
		rules2: {name:'Rules Text 2', text:'', x:0.914, y:1725/2100, width:0.828, height:247/2100, size:0.0362, color:'white', rotation:180},
		pt2: {name:'Power/Toughness 2', text:'', x:0.2072, y:1435/2100, width:0.1367, height:0.0372, size:0.034, font:'belerenbsc', oneLine:true, align:'center', color:'white', rotation:180}
	});
}
//loads available frames
loadFramePack();
