// The game's dictionary: a curated list of common English words, 3 to 8
// letters, that an ordinary player might try. isWord() is the only question
// the rest of the game asks. The list is deliberately generous with everyday
// words (and every sub-word of every anchor word in rack.js) so a real word
// a player builds is almost never turned away.

const WORD_LIST = `
act add age ago aid aim air ale arm art ash ask ate awe axe
bad bag ban bar bat bay bed bee beg bet bib bid big bin bit bow box boy bus but buy
cab can cap car cat cod cog con cop cow coy cry cub cue cup cut
dab dad dam day den dew did die dig dim dip doc dog dot dry dub due dug
ear eat eel egg ego elf elk elm end era eve eye
fan far fat fax fed fee few fig fin fir fit fix flu fly fog for fox fry fun fur
gab gag gal gap gas gem get gig gin got gum gun gut guy gym
ham has hat hay hen her hey hid hip his hit hog hop hot how hub hue hug hum hut
ice ill ink inn ion its ivy
jam jar jaw jet job jog jot joy jug jut
keg ken key kid kin kit
lab lad lag lap law lay leg let lid lie lip lit log lot low
mad man map mat may men met mix mob mom mop mow mud mug mum
nab nag nap net new nil nod nor not now nut
oak oar oat odd off oil old one opt orb ore our out owl own
pad pal pan par pat paw pay pea peg pen pep per pet pew pie pig pin pit ply pod pop pot pow pro pry pub pup put
rag ram ran rap rat raw ray red rib rid rig rim rip rob rod rot row rub rug rum run rut rye
sad sag sal sap sat saw say sea see set sew sex she shy sic sin sip sir sit six ski sky sly sob sod son sop sow soy spa spy sty sub sue sum sun sup
tab tad tag tan tap tar tea ten the tie tin tip toe tog ton too top tot tow toy try tub tug two
van vat vet via vow
war was wax way web wed wee wet who why wig win wit wok won wow
yak yam yap yaw yep yes yet you yum
zip zoo
able acid aged aide airy also area army atom aunt auto away axis
baby back bake bald ball band bank bare bark barn base bash bask bath bats bead beak beam bean bear beat beef been beer bell belt bend bent best bets bike bill bird bite blow blue boat body boil bold bolt bond bone book boot bore born boss both bout bowl bulk bull bump burn bury bush busy butt buzz
cafe cage cake calm came camp cane cape card care carp cart case cash cast cats cave cell cent chap char chat chef chew chin chip chop city clad clam clan clap claw clay club clue coal coat code coil coin cold colt comb come cone cook cool cope copy cord core cork corn cost cozy crab crew crib crop crow cube cups curb cure curl cute cuts
dale dame damp dare dark darn dart dash data date dawn days daze dead deal dean dear debt deck deed deem deep deer desk dial dice died diet digs dime dine ding dirt dish disk dive dock does dogs doll dome done doom door dose dots dove down doze drag draw drew drip drop drum dual duck dude dues dull duly dump dune dusk dust duty
each earl earn ears ease east easy eats echo edge edit eggs else emit ends epic eras errs even ever evil exam exit eyes
face fact fade fail fair fall fame fans fare farm fast fate fear feat feed feel feet fell felt fern fest feud figs file fill film find fine fins fire firm fish fist fits five flag flat flaw flea fled flee flex flip flow flu fly foam foil fold folk fond food fool foot ford fore fork form fort foul four free frog from fuel full fund funk furs fuse fuss
gale game gap gasp gate gave gaze gear gems gene gift girl give glad glam glow glue goal goat goes gold golf gone good gore grab gram gray grid grin grip grit grow gulf gull gums guns gust guts guys gyms
hail hair half hall halo halt hand hang hard harm harp harsh hat hate haul have hawk haze head heal heap hear heat heel held hell helm help herb herd here hero hers hide high hike hill hint hips hire hiss hits hive hoax hobby hogs hold hole holy home hone hood hook hoop hope horn hose host hour howl huge hull hums hung hunt hurt hush hut hymn
iced icon idea idle idly idol inch into iron isle item itch ivory
jade jail jazz jeans jerk jest jets join joke jolt jump june junk jury just juts
keen keep kegs keys kick kids kill kind king kiss kite knee knew knit knot know koi
lace lack lady laid lake lamb lamp land lane laps lard lark lash last late lava lawn laws lazy lead leaf leak lean leap learn lease leash least leave ledge leeks left legs lend lens lent less lets liar lick lids lied lies life lift like limb lime line link lion lips list live load loaf loan lock lodge loft log logo loin lone long look loom loop loot lord lose loss lost lots loud love lowly luck lull lump lung lure lush lust lute
made mage maid mail main make male mall malt mane many maps mare mark mars mash mask mass mast mate math mats maze meal mean meat meek meet melt memo men mend menu mere mesh mess metal mice mild mile milk mill mind mine mint mist mite mitt mix moan moat mock mode mold mole moll mom monk mood moon moor moot mop more moss most moth move mows much mud muff mugs mule mum muse mush music must mute myth
nail name nap narrow nasty near neat neck need neon nerd nest nets never news next nice nick night nine noble nod noise none noon nor nose note noun now nude null numb nurse nuts
oaks oath oats obey odds off often ohio oils oily old once ones only onto open opera opts oral orb orbs orca orchid order ore organ other otter ours out oval oven over owl own pace pack pact pad page paid pail pain pair pale palm pan pane pant paper par pare park part pass past pat path pats paw pay peak peanut pear peas peck peek peel peer peg pen pens pent people pep per perch perk pest pet pew phase phone photo pick pic pie pier pig pike pile pill pilot pin pine ping pink pins pint pipe pit pitch pity pivot place plain plan plane plant plate play plea plod plot plow pluck plug plum plus poem poet point poke pole poll pond pony pool poor pop pope pore pork port pose post pot pour pout power pray prep prey price pride prime print prior prism prize pro probe prod prom prone proof prop prose proud prove prow prune pub public puck puff pull pulp pump pun punch pupil pure purge purr push put puzzle
quack quail quake quality quantum quarrel quart queen query quest queue quick quiet quilt quit quiz quota quote
race rack radio raft rage raid rail rain raise rake rally ram ramp ran ranch range rank rant rap rare rash rasp rat rate rats raw ray rays reach read ready real realm reap rear reason rebel recall receive recipe record red reed reef reel refer reform refuse regal region reign relax relay release relief rely remain remark remedy remind remote remove rent repair repay repel reply report rest resume retain retire return reveal revenue review rhyme rice rich ride ridge rifle right rigid rim ring rinse riot ripe rise risk rival river road roam roar roast robe robin rock rocket rod role roll roof rook room root rope rose ross rosy rot rough round route row royal rub rude rug ruin rule rumble rumor run rung rural rush rust ruth rye
sack sad safe sag saga said sail saint sake salad sale salt same sand sane sang sank sap sash sat save saw say scale scan scar scare scene scent schedule scheme school science score scout scrap screen screw script scrub sea seal seam search season seat second secret section seed seek seem seen seep seer self sell send sense sent series serve set seven sever sew shack shade shadow shaft shake shall shame shape share shark sharp shave shear shed sheep sheet shelf shell shift shine ship shirt shock shoe shop shore short shot should shout show shown shred shrub shrug shut shy sick side sigh sight sign silk sill silly silver similar simple since sing single sink sip sir sister site sits size skew ski skid skill skin skip skirt sky slab slam slant slap slate slave sled sleek sleep slice slick slide slim sling slip slit slogan slope slot slow slug small smart smash smell smile smoke smooth snack snail snake snap snare snarl sneak sneer sneeze sniff snipe snip snipe snow snug soak soap soar sob social sock soda sofa soft soil sold sole solid solo solution solve some son song soon soot sore sort soul sound soup sour sow space spare spark speak spear special speed spell spend sphere spice spill spin spine spirit split spoil spoke sponsor spoon sport spot spray spread spring sprint sprout spy square squeeze stable stack staff stage stair stake stale stall stamp stand star stare start state stay steak steal steam steel steep steer stem step stern stew stick stiff still sting stink stir stock stone stood stool stoop stop store storm story stove straight strain strand strap straw stray stream street stress stretch strict stride strike string strip strive stroke stroll strong structure struggle stub stuck student studio study stuff stump stun style suave sub such suck sudden suffer sugar suit sum sun sung sunk super supper supply support supreme sure surf surge surprise surround survey survive suspect sustain swab swam swan swap swarm swat sway swear sweat sweep sweet swell swept swift swim swing swoop sword swore sworn swung symbol system
table tack tail take tale talk tall tame tank tap tape tar target task taste tattoo taught taxi tea teach team tear tech teen tell temper temple ten tend tense tent term test text than thank that thaw theater their theme theory there thick thief thin thing think third this thorn thorough those though thought thread threat three threw thrill thrive throat throne through throw thrust thumb thump thus ticket tide tidy tie tier tiger tight tile till tilt time tin tint tiny tip tire title toast today toe toil token told toll tomb tome ton tone tong took tool tooth top torch tore torn toss total touch tough tour tow towel tower town toy trace track trade trail train trait tramp trap trash travel tray tread treat tree trek trend trial tribe trick tried tries trim trio trip trod troll troop trot trouble trout troy truce truck true truly trump trunk trust truth try tub tube tuck tuesday tug tulip tumble tune tunnel turf turn turtle tutor tweak tweed tweet twice twig twin twirl twist two type typical
ugly ultra uncle under undo unfair union unique unit unity unless until upon upper upset urban urge us use used user usual utensil utter
vague vain vale valley value valve van various vary vase vast vault veal vector veil vein velvet vendor vent verb verse very vessel vest vet vial vibe vice video view vigil villa vine vintage vinyl viola violin virtual virus visa vision visit visual vital vivid vocal voice void volcano vote vowel voyage
wade wage wager waist wait wake walk wall wand want war ward ware warm warn warp wart wash wasp waste watch water wave wax way weak wealth weapon wear weather weave wedge weed week weep weigh weird welcome weld well went were west wet whale what wheat wheel when where which while whip whirl whisk white who whole whom whose why wide wife wild will win wind wine wing wink winter wipe wire wisdom wise wish wit with wolf woman wonder wood wool word wore work world worm worn worry worse worship worth would wound woven wrap wreck wrench wrest wrist write wrong wrote
yard yarn yawn year yell yellow yes yet yield yoga yoke yolk you young your youth
zeal zen zero zest zinc zip zone zoom
abacus abacus planet garden stream orange castle silver bridge market forest camera pencil rocket banana window summer winter travel family letter volcano eruption lava magma crater ash cloud smoke stone river mountain valley ocean island meadow harvest crystal lantern festival carnival treasure adventure
planet planets garden gardens stream streams orange oranges castle castles silver bridge bridges market markets forest forests camera cameras pencil pencils rocket rockets banana bananas window windows summer winter travel travels family letter letters volcano volcanoes erupt erupts garden gardener planet planet
`;

const WORDS = new Set(
  WORD_LIST.toLowerCase().split(/\s+/).filter((w) => w.length >= 3),
);

/** True when `word` (any case) is in the game's dictionary. */
export function isWord(word) {
  return WORDS.has(String(word).toLowerCase());
}

/** How many words the dictionary holds (shown on the cover panel). */
export function dictionarySize() {
  return WORDS.size;
}
