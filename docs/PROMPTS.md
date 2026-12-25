# Prompt review sheet

Generated from `content/prompts.json` by `scripts/check-prompts.py`. Edit the JSON, not this file.

- **Obvious** scores 1, **Sneaky** scores 3.
- **Also accepted**: fair but obscure, so it counts for 3 if typed.
- **Left out**: considered and rejected, with the reason.
- **Coverage** is how complete the list can be: *closed* (nearly everything is here), *leaky* (a few fair answers may be missing), *open* (players will find ones we missed).

## 1. A flower + a girl's name
`flower-girl` · easy · coverage: leaky

- **Obvious:** Rose; Lily; Daisy; Violet; Iris; Poppy; Jasmine
- **Sneaky:** Heather (Heath plant with small purple flowers); Dahlia; Marigold; Petunia (Harry Potter's aunt); Magnolia; Hyacinth (Hyacinth Bucket in Keeping Up Appearances); Primrose (Prim in The Hunger Games); Veronica (Garden flower also called speedwell)
- **Also accepted:** Camellia; Zinnia; Lavender; Azalea; Holly (The plant does flower); Ivy (The plant does flower)
- **Left out:** Flora (not a flower), Blossom (not a kind of flower), Lotus (rare as a name)

## 2. An animal + a car model
`animal-car` · easy · coverage: open

- **Obvious:** Jaguar (The car is a make rather than a model); Mustang (Ford); Beetle (Volkswagen); Ram (Dodge, now Ram trucks); Impala (Chevrolet); Viper (Dodge)
- **Sneaky:** Cobra (Shelby); Barracuda (Plymouth); Stingray (Chevrolet Corvette Stingray); Bronco (Ford); Rabbit (Volkswagen); Cougar (Mercury); Falcon (Ford); Panda (Fiat); Roadrunner (Plymouth)
- **Also accepted:** Fox (Volkswagen); Pinto (Ford; a pinto is a horse with patches); Colt (Dodge); Hornet (Hudson and Dodge); Lynx (Mercury); Bobcat (Mercury); Puma (Ford); Skylark (Buick); Sable (Mercury); Spider (Fiat, Alfa Romeo and others); Bluebird (Nissan); Marlin (AMC)
- **Left out:** Thunderbird and Firebird (mythical), Charger (borderline: a war horse), Greyhound (a bus)

## 3. A candy or gum + something in space
`candy-space` · easy · coverage: closed

- **Obvious:** Mars; Milky Way; Starburst (A starburst galaxy forms stars very quickly); Orbit; Eclipse (Wrigley's gum)
- **Sneaky:** Galaxy (UK chocolate, sold elsewhere as Dove)
- **Left out:** Moon Pie (nothing in space has that name), Cosmic Brownies, Sky Bar, Astro Pops

## 4. A name from Greek or Roman myth + a brand
`myth-brand` · medium · coverage: open

- **Obvious:** Nike (Goddess of victory); Amazon (Warrior women); Pandora (Opened the box; jewelry and music brands); Venus (Gillette razors)
- **Sneaky:** Hermès (Messenger god; fashion house); Mars (God of war; candy company); Midas (Golden touch; car repair); Ajax (Hero at Troy; cleanser); Trojan (People of Troy; condoms); Olympus (Home of the gods; cameras); Saturn (Roman god; car maker); Oracle (Oracle of Delphi; software); Mercury (Messenger god; car maker); Odyssey (Homer's epic; Honda minivan); Phoenix (Mythical bird; several brands use it)
- **Also accepted:** Apollo (Tires); Vulcan (Roman god of fire; cooking ranges); Atlas (Volkswagen SUV); Titan (Nissan truck; watches); Argos (Greek city and Odysseus's dog; UK retailer); Hydra (Many-headed monster; nightclubs and lighting); Triton (Sea god; faucets and boats)
- **Left out:** Versace (its logo is Medusa), Starbucks (its logo is a siren), Dove

## 5. A US state capital + a first name
`capital-name` · easy · coverage: closed

- **Obvious:** Austin (Texas); Jackson (Mississippi); Madison (Wisconsin); Lincoln (Nebraska); Phoenix (Arizona)
- **Sneaky:** Denver (Colorado; singer John Denver, first name Denver Pyle); Helena (Montana); Pierre (South Dakota); Cheyenne (Wyoming); Raleigh (North Carolina); Trenton (New Jersey); Augusta (Maine); Montgomery (Alabama; actor Montgomery Clift); Olympia (Washington; actor Olympia Dukakis); Boston (Massachusetts)
- **Also accepted:** Columbus (Ohio; director Chris Columbus is a surname); Atlanta (Georgia); Albany (New York); Salem (Oregon)
- **Left out:** Charleston, Dover, Concord, Juneau (rare as names); Savannah, Charlotte, Dallas and Houston (not capitals)

## 6. A European city + a first name
`euro-city-name` · medium · coverage: open

- **Obvious:** Paris; Florence; London; Sofia (Bulgaria)
- **Sneaky:** Milan; Vienna; Verona; Siena; Geneva; Valencia; Lourdes (France; Madonna's daughter); Nancy (City in northeast France); Chester (England); Lincoln (England); Odesa (Ukraine)
- **Also accepted:** Bristol (England; Bristol Palin); Preston (England); Carlisle (England); Alba (Italy); Roma; Ravenna; Lorca (Spain)
- **Left out:** Adelaide, Sydney, Victoria (not in Europe); Chelsea (a district)

## 7. A fruit + a color
`fruit-color` · easy · coverage: leaky

- **Obvious:** Orange; Peach; Plum; Lime; Lemon; Cherry
- **Sneaky:** Olive (Botanically a fruit); Apricot; Tangerine; Raspberry; Melon; Cranberry; Avocado (1970s kitchens); Eggplant (Botanically a fruit)
- **Also accepted:** Mulberry; Strawberry; Blueberry; Watermelon; Banana; Mango; Persimmon; Pumpkin; Tomato
- **Left out:** Grape and Blackberry (borderline paint names)

## 8. A flower + a color
`flower-color` · easy · coverage: leaky

- **Obvious:** Rose; Violet; Lavender; Lilac
- **Sneaky:** Pink (Pinks are a garden flower, related to carnations); Fuchsia; Periwinkle; Orchid; Marigold; Cornflower; Goldenrod; Heliotrope
- **Also accepted:** Magnolia; Poppy; Primrose; Wisteria; Amaranth; Hyacinth; Thistle (A web color); Heather; Iris; Buttercup; Carnation
- **Left out:** Indigo (a plant, but not known as a flower), Mauve (French for mallow)

## 9. An alcoholic drink + a color
`drink-color` · medium · coverage: leaky

- **Obvious:** Burgundy; Champagne; Wine
- **Sneaky:** Merlot; Bordeaux; Claret (Red wine from Bordeaux); Chartreuse (Liqueur made by monks; the color is named after it); Cognac
- **Also accepted:** Sangria; Absinthe; Rosé; Whiskey; Brandy; Bourbon
- **Left out:** Amber (an ale style, not a drink's name), Midori (a brand)

## 10. A gemstone + a color
`gem-color` · easy · coverage: closed

- **Obvious:** Ruby; Emerald; Sapphire; Turquoise; Jade; Amber
- **Sneaky:** Coral; Pearl; Aquamarine; Amethyst; Garnet; Topaz; Onyx; Jet (Black gemstone, as in jet black)
- **Also accepted:** Opal; Peridot; Citrine; Lapis; Malachite; Obsidian; Rose quartz
- **Left out:** Ivory (from animals, not usually called a gem), Gold and Silver (metals)

## 11. An herb or spice + a first name
`spice-name` · easy · coverage: closed

- **Obvious:** Rosemary; Basil; Ginger; Sage
- **Sneaky:** Pepper (Pepper Potts); Saffron; Juniper (The berries flavor gin); Bay (Bay leaf); Rue (Bitter herb; Rue McClanahan); Angelica (Candied herb; the Rugrats character)
- **Also accepted:** Cicely (Sweet cicely); Anise; Cinnamon; Cayenne; Marjoram; Tansy; Lavender; Jasmine
- **Left out:** Herb (not itself an herb), Curry (a surname), Dill (Jem and Scout's friend: borderline)

## 12. A bird + something you can do
`bird-verb` · easy · coverage: leaky

- **Obvious:** Duck; Swallow; Crane (Crane your neck); Parrot (Repeat what someone says); Hawk (Sell on the street)
- **Sneaky:** Crow (Boast); Quail (Shrink back in fear); Grouse (Complain); Snipe (Take shots from afar); Rail (Rail against something); Goose (Goose the engine); Lark (Lark about); Gull (Fool someone); Chicken (Chicken out); Kite (Kite a check)
- **Also accepted:** Knot (A shorebird); Ruff (A shorebird; to trump in cards); Cock (Tilt your head); Raven (Eat greedily); Fowl (Hunt birds)
- **Left out:** Swift (not a verb), Turkey, Pigeon

## 13. A farm animal + something you can do
`farm-verb` · easy · coverage: closed

- **Obvious:** Duck; Ram; Hog; Horse (Horse around); Pig (Pig out); Chicken (Chicken out); Dog (Dog someone's steps)
- **Sneaky:** Goose (Goose the engine); Cow (Intimidate); Kid (A young goat; to joke); Steer (A castrated bull); Buck (Buck the trend); Bull (Bull your way through); Lamb (Ewes lamb in spring)
- **Also accepted:** Cock; Rabbit (Rabbit on); Foal
- **Left out:** Calf (the verb is calve), Goat, Sheep, Turkey

## 14. A fish or sea creature + something you can do
`fish-verb` · medium · coverage: closed

- **Obvious:** Perch; Skate; Flounder; Carp (Complain)
- **Sneaky:** Smelt (Melt metal from ore); Char (Burn; a cold-water fish); Drum (Fish named for the sound it makes); Grunt (Fish named for the sound it makes); Dab (A flatfish); Sole (Sole a shoe); Shark (Shark someone at pool); Clam (Clam up); Crab (Complain); Seal; Whale (Whale on someone)
- **Also accepted:** Sponge (A living sea creature); Cod (British slang for hoax)
- **Left out:** Bass, Pike, Ray, Angel; Mussel (the verb is muscle); Fluke (barely a verb)

## 15. A part of a shoe + a part of the body
`shoe-body` · medium · coverage: closed

- **Obvious:** Tongue; Heel; Sole; Toe
- **Sneaky:** Arch; Ankle (The collar area of a boot); Shank (Stiff strip in the sole; the lower leg); Instep
- **Also accepted:** Ball (Ball of the foot); Throat (Where the laces start); Waist (Narrow middle of the sole)
- **Left out:** Eye (a shoe has eyelets), Upper, Foxing

## 16. A part of a plant + a part of the body
`plant-body` · medium · coverage: leaky

- **Obvious:** Trunk; Limb; Root (Roots of teeth and hair); Skin; Heart (Artichoke or celery)
- **Sneaky:** Ear (Corn); Head (Lettuce or cabbage); Eye (Potato); Crown (Top of a tree; top of the head); Flesh; Vein (In a leaf); Knee (Cypress knees stick up from the water); Spine (Cactus); Rib (Celery; the main vein of a leaf); Ovary (Where the seeds form)
- **Also accepted:** Lip (Orchid); Throat (The inside of a tubular flower); Beard (Wheat or iris); Follicle (A type of seed pod); Hair (Root hairs); Finger (A single banana); Hand (A bunch of bananas)
- **Left out:** Palm (a whole tree), Stem (the brain stem is two words), Bulb

## 17. Something you wear + something you can do
`wear-verb` · easy · coverage: open

- **Obvious:** Tie; Belt (Hit hard, or sing loudly); Dress; Suit; Boot; Coat; Cap
- **Sneaky:** Sock (Punch); Slip; Skirt (Go around the edge); Pants (What a hot dog does); Vest (What stock options do); Cloak (Hide); Collar (Catch); Mask
- **Also accepted:** Veil; Shoe (Shoe a horse); Ring; Cuff; Hood; Jacket; Robe; Crown; Pin; Watch; Patch; Glove; Stocking (Stocking the shelves)
- **Left out:** Sweater, Shirt, Hat (not verbs)

## 18. Something you wear + a place on the map
`wear-place` · hard · coverage: leaky

- **Obvious:** Jersey (Channel Island); Bikini (Bikini Atoll in the Pacific); Bermudas; Capris (Italian island)
- **Sneaky:** Panama; Tuxedo (Town in New York); Cardigan (Town in Wales; the garment comes from the Earl of Cardigan); Ascot (English town with the races); Fez (City in Morocco); Balaclava (Balaklava in Crimea); Oxfords; Derby (Hat, shoe and English city)
- **Also accepted:** Jodhpurs (City in India); Homburg (German spa town); Ulster (An overcoat); Guernsey (A sweater); Inverness (A caped coat); Chelsea
- **Left out:** Denim ("de Nîmes", but not the same name), Cashmere (Kashmir is spelled differently)

## 19. A cheese + a place on the map
`cheese-place` · medium · coverage: leaky

- **Obvious:** Cheddar (Village in England); Brie (Region of France); Gouda (Dutch city); Philadelphia (The cream cheese)
- **Sneaky:** Edam (Dutch town); Stilton (Village in England); Gruyère (Swiss district and town (Gruyères)); Colby (Town in Wisconsin); Camembert (Village in France); Roquefort (Village in France); Gorgonzola (Town near Milan); Asiago (Town in Italy); Cotija (Town in Mexico); Oaxaca (Mexican state and city)
- **Also accepted:** Muenster (Town in France); Cheshire (English county); Lancashire (English county); Gloucester; Wensleydale (Valley in England); Emmental (Valley in Switzerland); Neufchâtel (Town in France)
- **Left out:** Swiss, American, Parmesan, Limburger, Monterey Jack (not the same as the place name); Havarti (named after a farm)

## 20. A drink + a place on the map
`drink-place` · medium · coverage: open

- **Obvious:** Champagne; Burgundy; Bordeaux; Manhattan; Java; Fiji (The bottled water)
- **Sneaky:** Bourbon (County in Kentucky); Cognac; Tequila (Town in Mexico); Mocha (Port in Yemen); Evian (French spa town); Madeira; Chablis; Margarita (Island in Venezuela); Daiquiri (Village near Santiago de Cuba)
- **Also accepted:** Rioja; Chianti; Marsala; Beaujolais; Sancerre; Asti; Barolo; Curaçao; Darjeeling; Assam; Ceylon; Sumatra; Kona; Islay; Corona (City in California); Vichy; Poland Spring
- **Left out:** Long Island, Singapore (the drinks have longer names); Port, Scotch, Pilsner (not the place name)

## 21. A dog breed + a place on the map
`dog-place` · medium · coverage: closed

- **Obvious:** Labrador; Chihuahua (Mexican state); Newfoundland
- **Sneaky:** Akita (City in Japan); Airedale (Valley in Yorkshire); Brittany (Region of France)
- **Also accepted:** Cardigan (Town in Wales); Catahoula (Parish in Louisiana); Tosa (Old province in Japan)
- **Left out:** Dalmatian, Rottweiler, Maltese, Pomeranian, Pekingese, Havanese (not the same as the place name)

## 22. Something in baseball + something in a kitchen
`baseball-kitchen` · medium · coverage: closed

- **Obvious:** Plate; Pitcher; Batter; Mitt
- **Sneaky:** Glove; Cup (Protective gear); Slider (A pitch; a small burger); Cutter (A pitch; a cookie cutter); Pickle (Caught between two bases); Dish (Slang for home plate)
- **Also accepted:** Fly; Bag (Slang for a base); Basket (A basket catch); Can (An easy fly ball is a "can of corn")
- **Left out:** Bunt (the pan is a Bundt), Fork (the pitch is a forkball), Strainer

## 23. Something in a kitchen + something you can do
`kitchen-verb` · medium · coverage: open

- **Obvious:** Sink; Can; Pan (Criticize); Grill (Question hard); Plate (Plate the food)
- **Sneaky:** Counter (Argue back); Table (Table a motion); Range (Range from A to Z); Foil (Spoil a plan); Jar (Shake up); Mug (Rob); Spoon (Cuddle); Fork (Fork over the cash); Pot (Pot a plant); Dish (Gossip)
- **Also accepted:** Whisk; Cup (Cup your hands); Skewer; Sponge; Knife; Rack; Mop; Peel; Scale; Ladle; Bowl; Cook; Tap; Bin; Cover
- **Left out:** Toaster, Blender, Fridge (not verbs); Whine, Stove

## 24. A food + slang for money
`food-money` · easy · coverage: leaky

- **Obvious:** Bread; Dough; Cheddar; Cheese; Bacon (Bring home the bacon)
- **Sneaky:** Clams; Lettuce; Cabbage; Peanuts (A tiny amount); Gravy (Easy extra money); Cake
- **Also accepted:** Kale; Beans; Sugar
- **Left out:** Bucks (deer, not venison), Bones, Scratch, Moolah (not foods); Chips (couldn't confirm it as money slang)

## 25. A food + a name you'd call someone annoying or silly
`food-insult` · medium · coverage: leaky

- **Obvious:** Nut; Chicken; Turkey; Wiener; Shrimp
- **Sneaky:** Ham; Crab; Meatball; Crumb; Donut; Noodle (Old word for a fool)
- **Also accepted:** Weenie; Snail; Butterball; Cheeseball; Goose; Lemon; Prune
- **Left out:** Left out on purpose because they are slurs or could hurt: Cracker, Fruitcake, Tart, Vegetable, Coconut, Banana

## 26. A food + a pet name for someone you love
`food-endearment` · easy · coverage: leaky

- **Obvious:** Honey; Sugar; Pumpkin; Cupcake; Muffin
- **Sneaky:** Dumpling; Pudding; Cookie; Lamb; Peach; Sweet pea (Sweet peas are garden peas, too); Bean
- **Also accepted:** Duck (English Midlands); Cabbage (French "mon chou"); Pickle; Peanut; Candy; Treacle (Cockney); Tater tot; Sweet potato; Cinnamon
- **Left out:** Sweetie pie, Cutie pie, Sweetheart (not foods)

## 27. A food + a man's name
`food-man` · hard · coverage: leaky

- **Obvious:** Frank (Short for frankfurter); Basil; Jack (Monterey Jack)
- **Sneaky:** Chuck (Ground chuck); Stew; Herb; Graham (Graham cracker); Mac (Mac and cheese); Chip; Reuben (The sandwich); Caesar (The salad); Colby (The cheese); Alfredo (The sauce)
- **Also accepted:** Cobb (The salad); Benedict (Eggs Benedict); Link (Sausage link); Pat (A pat of butter); Dill; Rye; Cole (Old word for cabbage, as in coleslaw); Napoleon (The pastry); Romano (The cheese); Kale; Ham (Noah's son)
- **Left out:** Curry (a surname), Baby Ruth (a full brand name), Sloppy Joe

## 28. A food + a woman's name
`food-woman` · easy · coverage: leaky

- **Obvious:** Olive; Candy; Honey; Ginger; Rosemary; Cherry
- **Sneaky:** Brie; Patty; Apple (Gwyneth Paltrow's daughter); Clementine; Charlotte (A molded dessert); Madeleine; Margherita (The pizza); Pepper; Saffron
- **Also accepted:** Sage; Plum; Peaches; Melba (Melba toast); Suzette (Crêpes Suzette); Cookie; Anise; Nori; Cinnamon; Berry
- **Left out:** Sherry and Brandy (drinks), Kit Kat

## 29. A band + a place on the map
`band-place` · medium · coverage: leaky

- **Obvious:** Boston; Chicago; Kansas; Alabama
- **Sneaky:** America; Asia; Europe (The Final Countdown); Berlin (Take My Breath Away); Texas; Phoenix; Japan; Nazareth (Love Hurts)
- **Also accepted:** Beirut; Orleans (Still the One); Calexico (Town in California); Bastille (The Paris square); Paris
- **Left out:** Of Montreal, Manchester Orchestra, Black Oak Arkansas (longer names); Cypress Hill (a street)

## 30. A movie + a place on the map
`movie-place` · medium · coverage: open

- **Obvious:** Casablanca; Chicago; Madagascar; Fargo; Troy; Philadelphia; Dunkirk
- **Sneaky:** Rio; Selma; Munich; Brooklyn; Nebraska; Australia; Tombstone (Town in Arizona); Chinatown
- **Also accepted:** Notting Hill; Nashville; Manhattan; Belfast; Roma; Oklahoma; Gettysburg; Waterloo; Pompeii; Lincoln; Amityville; Hawaii; Sahara; Kandahar; Elizabethtown; Hollywood; Roswell; Cuba
- **Left out:** Paris, Texas (borderline and lovely), Atlantis, Wakanda (not real)

## 31. A car + something in the sky or astronomy
`car-sky` · medium · coverage: leaky

- **Obvious:** Eclipse (Mitsubishi); Saturn; Mercury; Taurus (Ford; constellation); Galaxy (Ford)
- **Sneaky:** Equinox (Chevrolet); Solstice (Pontiac); Nova (Chevrolet); Vega (Chevrolet; bright star); Comet (Mercury); Aurora (Oldsmobile); Stratus (Dodge; low cloud); Cirrus (Chrysler; high cloud); Pulsar (Nissan); Aries (Dodge; constellation)
- **Also accepted:** Orion (Ford of Europe); Corona (Toyota; the sun's outer layer); Meteor (Mercury); Subaru (Japanese name for the Pleiades)
- **Left out:** Tesla (a person), Astro and Starlet (not things in the sky), Eos (a goddess), Sunbird, Thunderbird

## 32. An SUV or pickup + a real place
`suv-place` · medium · coverage: leaky

- **Obvious:** Tahoe (Chevrolet); Santa Fe (Hyundai); Tucson (Hyundai); Tacoma (Toyota); Colorado (Chevrolet); Dakota (Dodge)
- **Sneaky:** Yukon (GMC); Telluride (Kia; Colorado ski town); Durango (Dodge; Colorado and Mexico); Kona (Hyundai; Hawaii); Santa Cruz (Hyundai); Aspen (Chrysler); Cayenne (Porsche; capital of French Guiana); Murano (Nissan; Venice's glass island); Taos (Volkswagen)
- **Also accepted:** Sonoma (GMC); Baja (Subaru); Rainier (Buick); Everest (Ford); Palisade (Hyundai; town in Colorado); Atlas (Volkswagen; mountains in North Africa); Sequoia (Toyota; national park); Silverado (Chevrolet; community in California); Rodeo (Isuzu; town in California)
- **Left out:** Sorento (the town is spelled Sorrento), Malibu and Sedona (a car and a minivan), Denali (a trim level), Tundra

## 33. A US president's last name + a first name
`president-name` · easy · coverage: closed

- **Obvious:** Jackson; Taylor; Madison; Carter; Tyler; Grant; Lincoln; Kennedy; Reagan
- **Sneaky:** Harrison; Pierce; Wilson; Monroe; Truman; Arthur (Chester A. Arthur)
- **Also accepted:** Jefferson; Cleveland; Clinton; Hayes; Nixon; Ford; Washington; Garfield; Harding; McKinley; Roosevelt
- **Left out:** Bush, Polk, Trump, Obama, Biden (not used as first names)

## 34. A NATO alphabet word (Alfa, Bravo...) + a first name
`nato-name` · medium · coverage: closed

- **Obvious:** Charlie; Juliett; Mike; Romeo; Oscar; Victor
- **Sneaky:** Sierra; India; Delta (Delta Burke)
- **Also accepted:** Echo; Quebec; Lima
- **Left out:** Papa, Bravo, Golf, Tango

## 35. A day, month, season or time of day + a first name
`calendar-name` · easy · coverage: closed

- **Obvious:** April; May; June; Summer; Autumn
- **Sneaky:** August (Playwright August Wilson); Dawn; Eve; Wednesday (Wednesday Addams); January (January Jones); Winter; Tuesday (Tuesday Weld)
- **Also accepted:** Friday (Robinson Crusoe); Spring; Sunday; Easter; Noel (Another word for Christmas); Holiday
- **Left out:** Julie, Augustus, Avril (not the same word)

## 36. A pro sports team in the US or Canada + a force or thing in nature (not alive)
`team-nature` · medium · coverage: leaky

- **Obvious:** Heat (Miami); Thunder (Oklahoma City); Lightning (Tampa Bay); Suns (Phoenix, and the Connecticut Sun); Hurricanes (Carolina); Avalanche (Colorado)
- **Sneaky:** Rockies (Colorado); Stars (Dallas); Storm (Seattle); Earthquakes (San Jose); Fire (Chicago); Galaxy (Los Angeles); Rapids (Colorado); Sky (Chicago); Nuggets (Denver; gold nuggets)
- **Also accepted:** Flames (Calgary); Rays (Tampa Bay; rays of sunlight); Frost (Minnesota); Torrent (Seattle)
- **Left out:** Maple Leafs (alive), Cyclones and Crimson Tide (college), Comets (no longer play)

## 37. A bird + an NFL, NBA, MLB or NHL team
`team-bird` · easy · coverage: closed

- **Obvious:** Eagles (Philadelphia); Falcons (Atlanta); Ravens (Baltimore); Cardinals (Arizona and St. Louis); Seahawks (Seattle); Hawks (Atlanta); Orioles (Baltimore); Blue Jays (Toronto)
- **Sneaky:** Penguins (Pittsburgh); Pelicans (New Orleans); Ducks (Anaheim); Raptors (Toronto; also a word for birds of prey)
- **Left out:** Blackhawks (named after a person), Thrashers (no longer play)

## 38. Something that carries people or cargo + something you can do
`vehicle-verb` · medium · coverage: leaky

- **Obvious:** Train; Ship; Bike; Truck
- **Sneaky:** Bus (Bus tables); Coach; Tank (Fail badly); Ferry; Barge (Barge in); Balloon; Rocket; Jet; Tug; Cart; Taxi (What planes do on the runway)
- **Also accepted:** Raft; Plane (Smooth wood); Cycle; Canoe; Sled; Ski; Skate; Punt; Boat; Wheelbarrow
- **Left out:** Car, Van (not verbs); Sail (part of a boat)

## 39. A bird + a first name
`bird-name` · medium · coverage: closed

- **Obvious:** Robin; Jay; Raven; Wren
- **Sneaky:** Martin (Purple martin); Drake (A male duck); Merlin (A small falcon); Phoebe (A North American flycatcher); Rhea (A large flightless bird); Dove (Dove Cameron); Teal (A small duck); Lark
- **Also accepted:** Phoenix (Mythical); Peregrine; Mavis (Old name for the song thrush); Linnet; Starling; Kestrel; Crane; Finch
- **Left out:** Swift (a surname), Birdie (not a kind of bird), Paloma (Spanish)

## 40. A board or party game + an everyday word
`boardgame-word` · easy · coverage: open

- **Obvious:** Sorry; Risk; Trouble; Life; Operation; Clue; Monopoly; Battleship
- **Sneaky:** Twister (A tornado); Taboo; Mastermind; Boggle (Boggle the mind); Scrabble (Scrabble around for something); Pandemic; Perfection
- **Also accepted:** Go; Checkers; Mouse trap; Password; Diplomacy; Aggravation; Balderdash; Outburst; Cranium; Dominion; Splendor; Charades; Pit; Wingspan; Hive
- **Left out:** Yahtzee, Jenga, Catan, Othello (not everyday words)

## 41. A Broadway musical + an everyday word
`musical-word` · medium · coverage: leaky

- **Obvious:** Cats; Hair; Grease; Rent; Wicked; Hairspray; Waitress; Carousel
- **Sneaky:** Company; Cabaret; Chess; Once; Six; Nine; Fame
- **Also accepted:** Assassins; Follies; Parade; Big; Passion; Ragtime; Contact; Shucked; Gypsy; Titanic
- **Left out:** Annie, Evita, Hamilton (names); School of Rock (a phrase)

## 42. A soap, detergent or cleaning brand + an everyday word
`soap-word` · medium · coverage: leaky

- **Obvious:** Tide; Dawn; Dove; Gain; Joy
- **Sneaky:** Cheer; All; Era; Dial; Shout; Pledge; Bounce; Cascade; Comet; Ivory
- **Also accepted:** Snuggle; Zest; Coast; Finish; Bold; Surf; Method; Caress; Arm & Hammer
- **Left out:** Mr. Clean, Clorox, Lysol, Ajax (not everyday words)

## 43. A piece of furniture + something else entirely
`furniture-other` · medium · coverage: leaky

- **Obvious:** Table (A chart of numbers); Chest (Part of the body); Cabinet (The president's advisers); Bench (Where judges and substitutes sit); Bed (River bed or flower bed)
- **Sneaky:** Vanity (Being vain); Secretary (An office worker; also a writing desk); Ottoman (The empire); Stool (What a doctor asks for a sample of); Island (Kitchen island); Buffet (All you can eat); Rocker (A musician); Console (Comfort someone; a game machine); Bureau (As in the FBI); Hutch (A rabbit's home)
- **Also accepted:** Couch (Couch it in polite terms); Dresser (A sharp dresser); Chair (Head of a committee); Shelf (Continental shelf); Bar; Crib (Cheat sheet); Counter; Throne; Lounge; Swing; Davenport (City in Iowa)
- **Left out:** Sofa, Futon, Armoire (no other meaning)

## 44. A kind of shoe + something else entirely
`shoe-other` · medium · coverage: leaky

- **Obvious:** Boot (A car boot, or starting a computer); Pump (Moves water or gas); Loafer (A lazy person); Slide (At the playground); Platform (Train station); Trainer (At the gym)
- **Sneaky:** Clog (Blocks a drain); Mule; Wedge (A golf club); Flat (A British apartment; a flat tire); Heel (End of a loaf; wrestling villain); Flip-flop (Change your position); Moccasin (A snake); Oxford; Brogue (An Irish accent)
- **Also accepted:** Runner; Sneaker (Someone who sneaks); Cleat (Ties a boat's rope); Derby; Wellington (Capital of New Zealand); Croc (Crocodile); Mary Jane (Slang for marijuana); Spike; Skate (A fish); Monk; Chelsea
- **Left out:** Sandal, Slipper, Stiletto (borderline: also a knife)

## 45. A cocktail + something else entirely
`cocktail-other` · medium · coverage: open

- **Obvious:** Screwdriver; Manhattan; Cosmopolitan (The magazine); Hurricane; Zombie; White Russian; Bloody Mary (Queen Mary I)
- **Sneaky:** Old Fashioned; Sidecar (On a motorcycle); Grasshopper; Mudslide; Mimosa (A tree with pink puffy flowers); Painkiller; Kamikaze; Gimlet (A tool for boring holes)
- **Also accepted:** Stinger; Greyhound (A dog and a bus); Rusty Nail; Black Russian; Punch; Salty Dog; Godfather; Aviation; Paloma (Spanish for dove); Sea Breeze; Margarita (A woman's name); Bellini (An opera composer); Mule; Lemon Drop; Last Word; Bee's Knees
- **Left out:** Martini, Mojito, Negroni, Daiquiri

## 46. A US president's last name + an everyday word
`president-word` · medium · coverage: closed

- **Obvious:** Bush; Grant; Trump (Trump card); Ford (Cross a river)
- **Sneaky:** Pierce; Hoover (British for vacuum); Carter (Someone who moves goods by cart)
- **Left out:** Polk, Tyler, Hayes, Wilson (only sound like words); Lincoln, Cleveland (names of places, not words)

## 47. A country + an everyday word in lowercase
`country-word` · hard · coverage: closed

- **Obvious:** Turkey; China (Fine plates)
- **Sneaky:** Chad (The paper scraps in the 2000 Florida recount); Japan (A glossy black lacquer); Guinea (An old British coin); Panama (The hat); Brazil (Brazil nut, or a red dye wood)
- **Left out:** Chile, Greece, Hungary, Wales (only sound like words); Jersey (not a country); Niger (never use)

## 48. A part of a car + something else entirely
`carpart-other` · medium · coverage: leaky

- **Obvious:** Trunk (Elephant or tree); Hood; Horn; Clutch (A small purse); Spoiler (Ruins the ending); Tank
- **Sneaky:** Battery (Assault and battery); Muffler (A scarf); Fender (The guitar); Shock; Choke; Plug; Exhaust (Tire out); Transmission; Boot
- **Also accepted:** Bonnet; Wing; Belt; Jack; Bumper (A bumper crop); Dash; Key; Mirror; Seat; Wheel; Fan; Window; Tire (Get tired); Pedal; Mount; Light; Gear
- **Left out:** Radiator (borderline: also heats a room), Brake (the word is break)

## 49. Something from a bakery + something else entirely
`bakery-other` · medium · coverage: leaky

- **Obvious:** Roll; Bun (A hairstyle); Toast (Raise a glass); Cookie (Website tracking); Danish (From Denmark); Cake (The band; "a piece of cake")
- **Sneaky:** Turnover (Losing the ball; staff leaving); Tart (Sour); Loaf (Laze around); Bear claw (An actual bear's claw); Napoleon (The emperor); Bagel (A 6-0 set in tennis); Baguette (A gem cut; a Fendi handbag); Sponge (Sponge cake); Twist
- **Also accepted:** Elephant ear (A plant); Pie (Pie chart); Wrap; Rye (Whiskey); Pretzel (A yoga-like tangle); Cracker (A Christmas cracker); Ladyfinger (Okra); Muffin (A pet name); Biscuit (Unglazed pottery; slang for a hockey puck); Brownie (A junior Girl Scout)
- **Left out:** Croissant (French for crescent), Donut, Scone

## 50. A hairstyle + something else entirely
`hairstyle-other` · easy · coverage: closed

- **Obvious:** Bun; Bob; Beehive; Bangs (Loud noises); Pixie; Mohawk (A Native American nation)
- **Sneaky:** Mullet (A fish); Shag (A carpet); Fade; Cornrows; Crop; Wave; Pigtails; Highlights (The best bits of a game); Part (A role in a play)
- **Also accepted:** Fringe; Flattop (A diner griddle); Layers; Curls (A biceps exercise); Ponytail; Rat tail; Fishtail; Locks; Queue; Spikes
- **Left out:** Afro, Perm, Braid, Crew cut
