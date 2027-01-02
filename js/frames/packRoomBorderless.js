//Borderless (Alt) frame for Rooms
var masks = [{src:'/img/frames/m15/room/borderless/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/room/borderless/maskHalf1.png', name:'First Half'}, {src:'/img/frames/m15/room/borderless/maskHalf2.png', name:'Second Half'}, {src:'/img/frames/m15/room/borderless/maskRightParts.png', name:'Right Parts'}, {src:'/img/frames/m15/room/borderless/maskSharedRight.png', name:'Shared Bars (Right Part)'}, {src:'/img/frames/m15/room/borderless/maskTitle.png', name:'Title'}, {src:'/img/frames/m15/room/borderless/maskType.png', name:'Type'}, {src:'/img/frames/m15/room/borderless/maskRules.png', name:'Rules'}];
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/m15/room/borderless/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/m15/room/borderless/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/m15/room/borderless/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/m15/room/borderless/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/m15/room/borderless/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/m15/room/borderless/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/m15/room/borderless/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/m15/room/borderless/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/m15/room/borderless/c.png', masks:masks}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'roomBorderless';
	//the art is turned like the text
	card.artTurn = -90;
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:1992/2100};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:1855/2010, y:2707/2814, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost (Left)', text:'', x:127/1500, y:1878/2100, width:805/1500, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0, rotation:-90},
		title: {name:'Title (Left)', text:'', x:108/1500, y:1878/2100, width:805/1500, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white', rotation:-90},
		type: {name:'Type', text:'', x:820/1500, y:1878/2100, width:1762/1500, height:0.0286, oneLine:true, font:'belerenb', size:0.0286, color:'white', rotation:-90},
		rules: {name:'Rules Text (Left)', text:'', x:1063/1500, y:1870/2100, width:788/1500, height:362/2100, size:0.0362, color:'white', rotation:-90},
		mana2: {name:'Mana Cost (Right)', text:'', x:127/1500, y:920/2100, width:805/1500, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0, rotation:-90},
		title2: {name:'Title (Right)', text:'', x:108/1500, y:920/2100, width:805/1500, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white', rotation:-90},
		rules2: {name:'Rules Text (Right)', text:'', x:1063/1500, y:912/2100, width:788/1500, height:362/2100, size:0.0362, color:'white', rotation:-90},
		reminder: {name:'Room Rules', text:'{i}(You may cast either half. That door unlocks on the battlefield. As a sorcery, you may pay the mana cost of a locked door to unlock it.){/i}', x:915/1500, y:1868/2100, width:1734/1500, height:110/2100, color:'white', align:'center', size:0.0343, rotation:-90}
	});
}
//loads available frames
loadFramePack();
