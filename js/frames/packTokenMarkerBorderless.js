//defines available frames
availableFrames = [
	{name:'Marker Frame', src:'/img/frames/token/marker/borderless/marker.png'},
	{name:'Marker Frame (Full Art)', src:'/img/frames/token/marker/borderless/markerFullArt.png'}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'tokenMarkerBorderless';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:1};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.7024, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.8458, width:0.75, height:0.1191};
	resetWatermark();
	//text
	loadTextOptions({
		title: {name:'Title', text:'', x:0.0854, y:0.6781, width:0.8292, height:0.0543, oneLine:true, font:'belerenbsc', size:0.0381, color:'white', align:'center'},
		rules: {name:'Rules Text', text:'', x:0.086, y:0.7424, width:0.828, height:0.1767, size:0.0362, color:'white'},
	});
}
//loads available frames
loadFramePack();
