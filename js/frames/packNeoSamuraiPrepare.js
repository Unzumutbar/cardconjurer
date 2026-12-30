//Samurai (NEO) frame for creatures with a prepare spell
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/neo/samurai/frame.svg', name:'Frame'}, {src:'/img/frames/neo/samurai/frame2.svg', name:'Rules & Accents'}];
var ptBounds = {x:0.7634, y:0.8858, width:0.1954, height:0.0677};
var crownBounds = {x:0.0294, y:0.0162, width:0.942, height:0.0753};
var spellBounds = {x:100/1500, y:1300/2100, width:1300/1500, height:590/2100};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/neo/samurai/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/neo/samurai/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/neo/samurai/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/neo/samurai/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/neo/samurai/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/neo/samurai/m.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/neo/samurai/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/neo/samurai/c.png', masks:masks},
	{name:'Artifact Overlay', src:'/img/frames/neo/samurai/a.png', masks:masks},
	{name:'White Prepare Spell', src:'/img/frames/neo/samurai/prepare/w.png', bounds:spellBounds},
	{name:'Blue Prepare Spell', src:'/img/frames/neo/samurai/prepare/u.png', bounds:spellBounds},
	{name:'Black Prepare Spell', src:'/img/frames/neo/samurai/prepare/b.png', bounds:spellBounds},
	{name:'Red Prepare Spell', src:'/img/frames/neo/samurai/prepare/r.png', bounds:spellBounds},
	{name:'Green Prepare Spell', src:'/img/frames/neo/samurai/prepare/g.png', bounds:spellBounds},
	{name:'Multicolored Prepare Spell', src:'/img/frames/neo/samurai/prepare/m.png', bounds:spellBounds},
	{name:'Artifact Prepare Spell', src:'/img/frames/neo/samurai/prepare/a.png', bounds:spellBounds},
	{name:'Land Prepare Spell', src:'/img/frames/neo/samurai/prepare/l.png', bounds:spellBounds},
	{name:'Colorless Prepare Spell', src:'/img/frames/neo/samurai/prepare/c.png', bounds:spellBounds},
	{name:'White Power/Toughness', src:'/img/frames/neo/samurai/pt/w.png', bounds:ptBounds},
	{name:'Blue Power/Toughness', src:'/img/frames/neo/samurai/pt/u.png', bounds:ptBounds},
	{name:'Black Power/Toughness', src:'/img/frames/neo/samurai/pt/b.png', bounds:ptBounds},
	{name:'Red Power/Toughness', src:'/img/frames/neo/samurai/pt/r.png', bounds:ptBounds},
	{name:'Green Power/Toughness', src:'/img/frames/neo/samurai/pt/g.png', bounds:ptBounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/neo/samurai/pt/m.png', bounds:ptBounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/neo/samurai/pt/a.png', bounds:ptBounds},
	{name:'Land Power/Toughness', src:'/img/frames/neo/samurai/pt/l.png', bounds:ptBounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/neo/samurai/pt/c.png', bounds:ptBounds},
	{name:'White Legend Crown', src:'/img/frames/neo/samurai/crown/w.png', bounds:crownBounds},
	{name:'Blue Legend Crown', src:'/img/frames/neo/samurai/crown/u.png', bounds:crownBounds},
	{name:'Black Legend Crown', src:'/img/frames/neo/samurai/crown/b.png', bounds:crownBounds},
	{name:'Red Legend Crown', src:'/img/frames/neo/samurai/crown/r.png', bounds:crownBounds},
	{name:'Green Legend Crown', src:'/img/frames/neo/samurai/crown/g.png', bounds:crownBounds},
	{name:'Multicolored Legend Crown', src:'/img/frames/neo/samurai/crown/m.png', bounds:crownBounds},
	{name:'Artifact Legend Crown', src:'/img/frames/neo/samurai/crown/a.png', bounds:crownBounds},
	{name:'Land Legend Crown', src:'/img/frames/neo/samurai/crown/l.png', bounds:crownBounds},
	{name:'Colorless Legend Crown', src:'/img/frames/neo/samurai/crown/c.png', bounds:crownBounds}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prepareNeoSamurai';
	//art bounds
	card.artBounds = {x:0.04, y:0.1253, width:0.92, height:0.4410};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.916, y:0.5910, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.29, y:0.7681, width:0.3867, height:0.2358};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0777, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0686, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.5664, width:0.765, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		rules: {name:'Rules Text', text:'', x:0.0900, y:0.6350, width:0.388, height:0.2520, size:0.0353, color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.9062, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'},
		mana2: {name:'Mana Cost (Prepare Spell)', text:'', x:0.5180, y:0.6391, width:0.398, height:60/2100, oneLine:true, size:60/1638, color:'white', shadowX:-0.001, shadowY:0.0029, align:'right', manaCost:true},
		title2: {name:'Title (Prepare Spell)', text:'', x:0.5180, y:0.6391, width:0.398, height:0.0296, size:0.0296, color:'white', oneLine:true, font:'belerenb'},
		type2: {name:'Type (Prepare Spell)', text:'', x:0.5180, y:0.6852, width:0.398, height:0.0296, size:0.0296, color:'white', oneLine:true, font:'belerenb'},
		rules2: {name:'Rules Text (Prepare Spell)', text:'', x:0.5180, y:0.7290, width:0.392, height:0.1580, size:0.0353, color:'white'}
	});
}
//loads available frames
loadFramePack();
