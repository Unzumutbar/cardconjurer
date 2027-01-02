loadFramePacks([
	{name:'Regular', value:'PrideRegular'},
	{name:'Borderless', value:'PrideBorderless'},
	{name:'Borderless (Alt)', value:'PrideBorderlessAlt'},
	{name:'Borderless (Alt) (Textless)', value:'PrideTextlessBorderless'},
	{name:'Token (Borderless, Short)', value:'PrideTokenBorderless'},
	{name:'Token (Textless, Borderless)', value:'PrideTokenTextlessBorderless'},
	{name:'Token (Textless, Borderless (Alt))', value:'PrideTokenTextlessBorderlessAlt'},
	{name:'Saga (Borderless)', value:'PrideSagaBorderless'},
	{name:'Planeswalker (Borderless)', value:'PridePlaneswalkerBorderless'},
	{name:'Planeswalker (Tall Borderless)', value:'PridePlaneswalkerTallBorderless'},
	{name:'Transform (Regular)', value:'PrideTransformRegular'},
	{name:'Transform (Borderless)', value:'PrideTransformBorderless'},
	{name:'Transform (Borderless (Alt))', value:'PrideTransformBorderlessAlt'},
	{name:'Modal DFC (Regular)', value:'PrideModalRegular'},
	{name:'Modal DFC (Borderless)', value:'PrideModalBorderless'},
	{name:'Modal DFC (Borderless (Alt))', value:'PrideModalBorderlessAlt'},
	{name:'ZNR Expeditions (2020)', value:'PrideExpeditionZNR'},
	{name:'ZNR Expeditions (2020) (Borderless)', value:'PrideExpeditionZNRBorderless'},
	{name:'ZNR Expeditions (2020) (Borderless, More Stone)', value:'PrideExpeditionZNRBorderlessStone'},
	{name:'BFZ Expeditions (2015)', value:'PrideExpeditionBFZ'},
	{name:'Mystical Archive (STA)', value:'PrideMysticalArchive'},
	{name:'Transform (ZNR Expeditions (2020))', value:'PrideTransformExpeditionZNR'},
	{name:'Transform (BFZ Expeditions (2015))', value:'PrideTransformExpeditionBFZ'},
	{name:'Transform (Mystical Archive (STA))', value:'PrideTransformMysticalArchive'},
	{name:'Modal DFC (ZNR Expeditions (2020))', value:'PrideModalExpeditionZNR'},
	{name:'Modal DFC (BFZ Expeditions (2015))', value:'PrideModalExpeditionBFZ'},
	{name:'Modal DFC (Mystical Archive (STA))', value:'PrideModalMysticalArchive'},
	{name:'1/8th Inch Margins', value:'PrideMargin'}
])

//For multiple Margin packs
var loadMarginVersion = async () => {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities({canvas:[getStandardWidth(), getStandardHeight(), 0.044, 1/35], resetOthers:false});
	//sets card version
	// card.version = 'margin';
	card.margins = true;
	//art stuff
	var changedArtBounds = false;
	if (card.artBounds.width == 1) {
		card.artBounds.width += 0.044;
		changedArtBounds = true;
	}
	if (card.artBounds.x == 0) {
		card.artBounds.x = -0.044;
		card.artBounds.width += 0.044;
		changedArtBounds = true;
	}
	if (card.artBounds.height == 1) {
		card.artBounds.height += 1/35;
		changedArtBounds = true;
	}
	if (card.artBounds.y == 0) {
		card.artBounds.y = -1/35;
		card.artBounds.height += 1/35;
		changedArtBounds = true;
	}
	if (changedArtBounds) {
		autoFitArt();
	}
	//runs anything that needs to run
	if (card.version.includes('planeswalker')) {
		planeswalkerEdited();
	}
	if (card.version.includes('saga')) {
		sagaEdited();
	}
	if (card.version.includes('class') && !card.version.includes('classic')) {
		classEdited();
	}
	if (card.version.includes('station')) {
		stationEdited();
	}
	drawTextBuffer();
	drawFrames();
	bottomInfoEdited();
	watermarkEdited();
	drawNewGuidelines();
}
