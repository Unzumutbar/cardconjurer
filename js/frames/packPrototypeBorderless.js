//Borderless (Alt) frame for prototype cards (the boxes go on top of the Borderless (Alt) frame)
var bounds = {x:1146/1500, y:1861/2100, width:274/1500, height:140/2100};
var bounds2 = {x:1146/1500, y:1423/2100, width:274/1500, height:140/2100};
//defines available frames
availableFrames = [
	{name:'White Prototype Box', src:'/img/frames/m15/prototype/borderless/w.png'},
	{name:'Blue Prototype Box', src:'/img/frames/m15/prototype/borderless/u.png'},
	{name:'Black Prototype Box', src:'/img/frames/m15/prototype/borderless/b.png'},
	{name:'Red Prototype Box', src:'/img/frames/m15/prototype/borderless/r.png'},
	{name:'Green Prototype Box', src:'/img/frames/m15/prototype/borderless/g.png'},
	{name:'Multicolored Prototype Box', src:'/img/frames/m15/prototype/borderless/m.png'},
	{name:'Artifact Prototype Box', src:'/img/frames/m15/prototype/borderless/a.png'},
	{name:'Land Prototype Box', src:'/img/frames/m15/prototype/borderless/l.png'},
	{name:'Colorless Prototype Box', src:'/img/frames/m15/prototype/borderless/c.png'},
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
	{name:'White Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/w.png', bounds:bounds2},
	{name:'Blue Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/u.png', bounds:bounds2},
	{name:'Black Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/b.png', bounds:bounds2},
	{name:'Red Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/r.png', bounds:bounds2},
	{name:'Green Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/g.png', bounds:bounds2},
	{name:'Multicolored Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/m.png', bounds:bounds2},
	{name:'Artifact Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/a.png', bounds:bounds2},
	{name:'Land Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds2},
	{name:'Colorless Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/c.png', bounds:bounds2},
	{name:'Vehicle Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/v.png', bounds:bounds2}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prototypeBorderless';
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
		prototype: {name:'Prototype Rules', text:'Prototype {i}(You may cast this spell with different mana cost, color, and size. It keeps its abilities and types.){/i}', x:129/1500, y:1335/2100, width:1000/1500, height:200/2100, size:0.0295, color:'white'},
		rules2: {name:'Rules Text', text:'', x:129/1500, y:1562/2100, width:1242/1500, height:364/2100, size:0.0324, color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'},
		mana2: {name:'Prototype Mana Cost', text:'', x:-24/1500, y:1340/2100, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		pt2: {name:'Prototype P/T', text:'', x:0.7928, y:0.6935, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'}
	});
}
//loads available frames
loadFramePack();
