import {
  PACKAGES,
  PACKAGE_CATEGORIES,
  formatPrice,
  lowestPackagePriceCents,
  packagesForCategory,
} from "./pricing.js";
export const SITE_URL = "https://editgenlx.com";
export const BUSINESS_NAME = "EditGenlx";
const BUSINESS_ID = `${SITE_URL}/#business`;
export const HOME_BASE = {
  city: "West Bend",
  state: "WI",
  stateName: "Wisconsin",
  county: "Washington County",
  lat: 43.4253,
  lng: -88.1834,
  radiusMiles: 50,
};
const PACKAGE_OFFERS = PACKAGES.map((e) => ({
  name: e.name,
  category: e.category,
  price: formatPrice(e.priceCents),
  priceValue: (e.priceCents / 100).toFixed(2),
  blurb: e.description,
}));
export const STARTING_PRICE = formatPrice(lowestPackagePriceCents()).replace("$", "");
const EARTH_RADIUS_MILES = 3958.8;
const toRadians = (e) => (e * Math.PI) / 180;
export function distanceMiles(e, t) {
  let n = toRadians(t.lat - e.lat),
    r = toRadians(t.lng - e.lng),
    i = Math.sin(n / 2) ** 2 + Math.cos(toRadians(e.lat)) * Math.cos(toRadians(t.lat)) * Math.sin(r / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(i));
}
const COMPASS_POINTS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
export function compassDirection(e, t) {
  let n = Math.sin(toRadians(t.lng - e.lng)) * Math.cos(toRadians(t.lat)),
    r =
      Math.cos(toRadians(e.lat)) * Math.sin(toRadians(t.lat)) -
      Math.sin(toRadians(e.lat)) * Math.cos(toRadians(t.lat)) * Math.cos(toRadians(t.lng - e.lng)),
    i = (Math.atan2(n, r) * 180) / Math.PI;
  return COMPASS_POINTS[Math.round(((i + 360) % 360) / 45) % 8];
}
function describeDistance(e) {
  return e < 1
    ? "under a mile"
    : e < 25
      ? `about ${Math.round(e)} miles`
      : `about ${Math.ceil(e / 5) * 5} miles`;
}
const SERVICE_AREAS = [
  {
    slug: "west-bend-wi",
    name: "West Bend",
    kind: "city",
    county: "Washington County",
    lat: 43.4253,
    lng: -88.1834,
    venues: [],
    note: "West Bend is home base and the Washington County seat, so local bookings carry no travel time to plan around and short-notice dates are often workable.",
  },
  {
    slug: "hartford-wi",
    name: "Hartford",
    kind: "city",
    county: "Washington County",
    lat: 43.3189,
    lng: -88.379,
    venues: [],
    note: "Hartford sits at the western end of Washington County, a short drive from West Bend.",
  },
  {
    slug: "germantown-wi",
    name: "Germantown",
    kind: "city",
    county: "Washington County",
    lat: 43.2286,
    lng: -88.1104,
    venues: [],
    note: "Germantown sits on the Washington and Waukesha county line, so a Germantown booking often pairs with a game in Menomonee Falls the same weekend.",
  },
  {
    slug: "jackson-wi",
    name: "Jackson",
    kind: "city",
    county: "Washington County",
    lat: 43.3225,
    lng: -88.167,
    venues: [],
    note: "Jackson is one of the closest towns to home base, which makes it one of the easiest places to add a second game to the same trip.",
  },
  {
    slug: "slinger-wi",
    name: "Slinger",
    kind: "city",
    county: "Washington County",
    lat: 43.3336,
    lng: -88.2843,
    venues: [],
    note: "Slinger sits between West Bend and Hartford in central Washington County.",
  },
  {
    slug: "kewaskum-wi",
    name: "Kewaskum",
    kind: "city",
    county: "Washington County",
    lat: 43.5225,
    lng: -88.2287,
    venues: [],
    note: "Kewaskum is the northern end of Washington County, up by the Kettle Moraine.",
  },
  {
    slug: "richfield-wi",
    name: "Richfield",
    kind: "city",
    county: "Washington County",
    lat: 43.2364,
    lng: -88.2312,
    venues: [],
    note: "Richfield covers a lot of ground in southern Washington County, so it helps to name the field or complex in the booking request.",
  },
  {
    slug: "cedarburg-wi",
    name: "Cedarburg",
    kind: "city",
    county: "Ozaukee County",
    lat: 43.2967,
    lng: -87.9873,
    venues: [],
  },
  {
    slug: "grafton-wi",
    name: "Grafton",
    kind: "city",
    county: "Ozaukee County",
    lat: 43.32,
    lng: -87.954,
    venues: [],
    note: "Grafton and Cedarburg are close enough together that one Saturday can cover a game in each.",
  },
  {
    slug: "mequon-wi",
    name: "Mequon",
    kind: "city",
    county: "Ozaukee County",
    lat: 43.2361,
    lng: -87.9639,
    venues: [],
    note: "Mequon is the southern edge of Ozaukee County, bordering Milwaukee County.",
  },
  {
    slug: "port-washington-wi",
    name: "Port Washington",
    kind: "city",
    county: "Ozaukee County",
    lat: 43.3872,
    lng: -87.8756,
    venues: [],
    note: "Port Washington is the Ozaukee County seat and sits right on Lake Michigan, so afternoon light on the lakeside fields is worth planning around.",
  },
  {
    slug: "saukville-wi",
    name: "Saukville",
    kind: "city",
    county: "Ozaukee County",
    lat: 43.3808,
    lng: -87.9401,
    venues: [],
  },
  {
    slug: "waukesha-wi",
    name: "Waukesha",
    kind: "city",
    county: "Waukesha County",
    lat: 43.0117,
    lng: -88.2315,
    venues: [],
    note: "Waukesha is the Waukesha County seat and one of the busiest youth sports towns in the coverage area.",
  },
  {
    slug: "menomonee-falls-wi",
    name: "Menomonee Falls",
    kind: "city",
    county: "Waukesha County",
    lat: 43.1789,
    lng: -88.1173,
    venues: [],
    note: "Menomonee Falls is the closest Waukesha County town to home base.",
  },
  {
    slug: "sussex-wi",
    name: "Sussex",
    kind: "city",
    county: "Waukesha County",
    lat: 43.1339,
    lng: -88.2223,
    venues: [],
  },
  {
    slug: "brookfield-wi",
    name: "Brookfield",
    kind: "city",
    county: "Waukesha County",
    lat: 43.0605,
    lng: -88.1065,
    venues: [],
  },
  {
    slug: "pewaukee-wi",
    name: "Pewaukee",
    kind: "city",
    county: "Waukesha County",
    lat: 43.0806,
    lng: -88.2612,
    venues: [],
  },
  {
    slug: "oconomowoc-wi",
    name: "Oconomowoc",
    kind: "city",
    county: "Waukesha County",
    lat: 43.1103,
    lng: -88.4993,
    venues: [],
    note: "Oconomowoc is the western edge of Waukesha County, out in the Lake Country area.",
  },
  {
    slug: "milwaukee-wi",
    name: "Milwaukee",
    kind: "city",
    county: "Milwaukee County",
    lat: 43.0389,
    lng: -87.9065,
    venues: [],
    note: "Milwaukee is the largest city in the coverage area, and field and court sports there run close to year round.",
  },
  {
    slug: "wauwatosa-wi",
    name: "Wauwatosa",
    kind: "city",
    county: "Milwaukee County",
    lat: 43.0495,
    lng: -88.0076,
    venues: [],
  },
  {
    slug: "west-allis-wi",
    name: "West Allis",
    kind: "city",
    county: "Milwaukee County",
    lat: 43.0167,
    lng: -88.007,
    venues: [],
  },
  {
    slug: "fond-du-lac-wi",
    name: "Fond du Lac",
    kind: "city",
    county: "Fond du Lac County",
    lat: 43.773,
    lng: -88.447,
    venues: [],
    note: "Fond du Lac sits at the south end of Lake Winnebago, near the northern limit of the coverage radius.",
  },
  {
    slug: "sheboygan-wi",
    name: "Sheboygan",
    kind: "city",
    county: "Sheboygan County",
    lat: 43.7508,
    lng: -87.7145,
    venues: [],
    note: "Sheboygan is on the Lake Michigan shore at the northeast corner of the coverage radius, so a trip out there is usually worth two games rather than one.",
  },
  {
    slug: "plymouth-wi",
    name: "Plymouth",
    kind: "city",
    county: "Sheboygan County",
    lat: 43.7489,
    lng: -87.9773,
    venues: [],
  },
  {
    slug: "beaver-dam-wi",
    name: "Beaver Dam",
    kind: "city",
    county: "Dodge County",
    lat: 43.4578,
    lng: -88.8373,
    venues: [],
    note: "Beaver Dam is the western edge of the coverage radius, over in Dodge County.",
  },
  {
    slug: "washington-county-wi",
    name: "Washington County",
    kind: "county",
    seat: "West Bend",
    lat: 43.37,
    lng: -88.23,
    venues: [],
    note: "Washington County is home turf. West Bend is the county seat, and no corner of the county is a long drive.",
  },
  {
    slug: "ozaukee-county-wi",
    name: "Ozaukee County",
    kind: "county",
    seat: "Port Washington",
    lat: 43.38,
    lng: -87.9,
    venues: [],
    note: "Ozaukee County runs from Mequon up the Lake Michigan shore to Port Washington, the county seat.",
  },
  {
    slug: "waukesha-county-wi",
    name: "Waukesha County",
    kind: "county",
    seat: "Waukesha",
    lat: 43.02,
    lng: -88.3,
    venues: [],
    note: "Waukesha County is the largest youth sports market in the coverage area outside Milwaukee County.",
  },
  {
    slug: "milwaukee-county-wi",
    name: "Milwaukee County",
    kind: "county",
    seat: "Milwaukee",
    lat: 42.96,
    lng: -87.97,
    venues: [],
    note: "Milwaukee County packs more teams into less ground than anywhere else in the coverage area.",
  },
  {
    slug: "fond-du-lac-county-wi",
    name: "Fond du Lac County",
    kind: "county",
    seat: "Fond du Lac",
    lat: 43.75,
    lng: -88.49,
    venues: [],
  },
  {
    slug: "sheboygan-county-wi",
    name: "Sheboygan County",
    kind: "county",
    seat: "Sheboygan",
    lat: 43.72,
    lng: -87.85,
    venues: [],
  },
  {
    slug: "dodge-county-wi",
    name: "Dodge County",
    kind: "county",
    seat: "Juneau",
    lat: 43.42,
    lng: -88.7,
    venues: [],
  },
];
export const SERVICE_CITIES = SERVICE_AREAS.filter((e) => e.kind === "city");
export const SERVICE_COUNTIES = SERVICE_AREAS.filter((e) => e.kind === "county");
const SERVICE_COUNTY_NAMES = SERVICE_COUNTIES.map((e) => e.name);
export function getServiceArea(e) {
  return SERVICE_AREAS.find((t) => t.slug === e) || null;
}
function nearestCities(e, t = 5) {
  return SERVICE_CITIES.filter((t) => t.slug !== e.slug)
    .map((t) => ({
      ...t,
      distance: distanceMiles(e, t),
    }))
    .sort((e, t) => e.distance - t.distance)
    .slice(0, t);
}
export function citiesInCounty(e) {
  return SERVICE_CITIES.filter((t) => t.county === e).sort(
    (e, t) => distanceMiles(HOME_BASE, e) - distanceMiles(HOME_BASE, t),
  );
}
export const SPORTS = [
  {
    slug: "baseball-photography",
    name: "Baseball",
    setting: "outdoor",
    season: "spring into summer",
    moments: [
      "the swing at contact",
      "a pitcher at release",
      "the throw across the diamond",
      "a slide into second",
      "the dugout after a run scores",
    ],
    craft: [
      "Baseball is a long game with short bursts, which is exactly what full-game coverage is for. Shooting from behind the backstop or down the first and third base lines gets the batter, the pitcher, and the play at the bag without ever stepping where the umpires need to be.",
      "Spring games in Wisconsin start cold and often finish in low, angled evening light, so exposure gets reset inning by inning rather than locked in at first pitch. Late innings are where most of the good frames live, and a fixed-length block usually ends before them.",
    ],
  },
  {
    slug: "softball-photography",
    name: "Softball",
    setting: "outdoor",
    season: "spring into summer",
    moments: [
      "the pitcher at the top of the windmill",
      "the batter squared up",
      "a diving stop at short",
      "the tag at the plate",
      "the team meeting the runner after a home run",
    ],
    craft: [
      "Softball puts the pitcher, the batter, and the infield much closer together than baseball does, so a single position can cover the whole sequence from pitch to play. The windmill delivery in particular rewards being ready a beat early rather than reacting to the ball.",
      "Fastpitch tempo means very little dead time. Full-game coverage on a doubleheader Saturday is usually the better value than a fixed block, because the second game is often the one where the light finally cooperates.",
    ],
  },
  {
    slug: "football-photography",
    name: "Football",
    setting: "outdoor",
    season: "late summer through fall",
    moments: [
      "the handoff",
      "a receiver at the catch",
      "the break into open field",
      "a goal-line stand",
      "the sideline in the fourth quarter",
    ],
    craft: [
      "Football coverage means working the sideline and moving with the ball, staying between the numbers and the end zone so the play develops toward the camera instead of away from it. Special teams and short-yardage sets get their own positions.",
      "Friday nights under stadium lights are the hardest light of any sport on this list, and it is worth saying out loud before you book: mixed, flickering field lighting is a real constraint. Fall afternoon games are the easy ones, and night games are shot for the moment rather than the perfect frame.",
    ],
  },
  {
    slug: "basketball-photography",
    name: "Basketball",
    setting: "indoor",
    season: "winter",
    moments: [
      "a drive to the rim",
      "the shot at the top of its arc",
      "a block at the basket",
      "the bench reacting",
      "the handshake line",
    ],
    craft: [
      "Basketball is shot from the baseline, off to the side of the hoop, where the drive, the shot, and the rebound all happen in one frame. Working both baselines across halves means both teams get real coverage rather than one end of the floor.",
      "Gym lighting is the whole technical problem in basketball, and no two gyms in Washington County light the same. Coverage is planned around that: fast glass, high ISO, and a white balance set per gym rather than trusted to the camera.",
    ],
  },
  {
    slug: "lacrosse-photography",
    name: "Lacrosse",
    setting: "outdoor",
    season: "spring",
    moments: [
      "a face-off win",
      "the shot on goal",
      "a goalie save",
      "a dodge through traffic",
      "the celebration after a goal",
    ],
    craft: [
      "Lacrosse moves faster than almost anything else on a field this size, and the ball is small enough that anticipating the play matters more than tracking it. Shooting from behind and to the side of the attacking goal gets shots, saves, and the scrum in front of the crease.",
      "Because possession changes constantly, lacrosse benefits from full-game coverage more than most sports — a 90-minute block can easily miss both of a player’s goals.",
    ],
  },
  {
    slug: "soccer-photography",
    name: "Soccer",
    setting: "outdoor",
    season: "spring and fall",
    moments: [
      "a strike on goal",
      "the keeper full stretch",
      "a header in a crowd",
      "a slide tackle",
      "the run to the corner after a goal",
    ],
    craft: [
      "Soccer is a big field and a low-scoring game, so coverage is about the buildup as much as the finish: the tackle, the cross, the header, and the keeper are the frames that carry a gallery when the score stays 1–0.",
      "Working from a corner rather than midfield puts the attacking third and the goal in the same sightline, and switching corners at halftime keeps both ends of the pitch in the gallery.",
    ],
  },
  {
    slug: "volleyball-photography",
    name: "Volleyball",
    setting: "indoor",
    season: "fall",
    moments: [
      "a kill at the top of the jump",
      "the block at the net",
      "a dig off the floor",
      "the serve",
      "the huddle between points",
    ],
    craft: [
      "Volleyball is the most predictable sport here to shoot, and that is an advantage: the ball comes back to the same places, so the attack at the net can be framed properly rather than caught. Shooting from a front corner of the court gets the hitter and the block together.",
      "Rally scoring keeps the whole match tight, so full-match coverage produces an unusually even gallery — every player on the floor rotates through the front row and gets frames.",
    ],
  },
  {
    slug: "wrestling-photography",
    name: "Wrestling",
    setting: "indoor",
    season: "winter",
    moments: [
      "the shot on a takedown",
      "a pin at the whistle",
      "the escape",
      "the hand raised",
      "the corner coaching mid-match",
    ],
    craft: [
      "Wrestling is close-quarters work at mat level, which means shooting low and reading the wrestler rather than the referee. Individual matches are short, so coverage is planned around a specific athlete’s bracket unless the whole team is the point.",
      "Tournaments and duals are different jobs. A dual is a clean two-hour block; a Saturday tournament runs all day across several mats, and that is worth saying in the booking request so the right coverage length gets quoted.",
    ],
  },
  {
    slug: "hockey-photography",
    name: "Hockey",
    setting: "indoor",
    season: "winter",
    moments: [
      "a shot from the point",
      "the goalie sealing the post",
      "a rush up the boards",
      "the faceoff",
      "the pile-up after a goal",
    ],
    craft: [
      "Hockey is shot through the glass or from an opening in it, and where you stand decides what you get: near the attacking blue line for rushes and shots, behind the net for saves and scrambles. Clean glass matters more than most people expect.",
      "Rink lighting is dim and the action is the fastest of any sport in this list, so hockey coverage leans on fast glass and a high frame rate. Cold rinks are also hard on batteries, which is a planning detail rather than a client one.",
    ],
  },
  {
    slug: "track-and-field-photography",
    name: "Track & Field",
    setting: "outdoor",
    season: "spring",
    moments: [
      "the start out of the blocks",
      "the handoff in a relay",
      "a hurdle clearance",
      "the release in a throw",
      "clearing the bar",
    ],
    craft: [
      "A track meet is a dozen events happening at once, so coverage starts with a schedule: which athlete, which events, and in what order. Without that, a meet turns into a lot of frames of the wrong heat.",
      "The field events are where the strongest single images usually come from — a jumper at the bar or a thrower at release is a cleaner frame than a pack of runners on a straightaway — so both usually get worked into the same booking.",
    ],
  },
];
export function getSport(e) {
  return SPORTS.find((t) => t.slug === e) || null;
}
export const SERVICES = [
  {
    slug: "game-day-action-coverage",
    name: "Game Day Action Coverage",
    pageTitle: "Game Day Action Shot Coverage in West Bend, WI",
    tagline: "Live action shots from a single game, delivered as a private gallery.",
    lede: "Game day action coverage is the core booking: one photographer at one game, shooting live play from the sideline, baseline, or fence line, and delivering the whole thing as a private online gallery a few days later.",
    body: [
      "Coverage runs the length of the game on the full-game packages rather than a fixed block, which matters more than it sounds. Fourth quarters, late innings, and overtime are where the frames people actually print tend to come from, and a timed block routinely ends before them.",
      "Nothing is staged. There is no break in play for posed shots unless you ask for them, and no interruption of warmups. What you get back is the game as it happened, edited and colour-corrected, at full resolution.",
    ],
    bullets: [
      "Full-game or fixed-window coverage depending on package",
      "Athlete-focused or full-team shooting",
      "Full-resolution downloads through a private gallery",
      "Standard 5-day delivery, or 3-day priority on the Pro and Athlete packages",
    ],
  },
  {
    slug: "youth-sports-photography",
    name: "Youth Sports Photography",
    pageTitle: "Youth Sports Action Photographer in West Bend, WI",
    tagline: "Action photography for club, rec, and travel teams.",
    lede: "Youth sports photography here means real action from a real game — not a backdrop in a gym and not a template with a logo dropped on it. Club, rec, travel, and middle-school teams all book the same way.",
    body: [
      "Most youth bookings come from one of two places: a single family who wants their own kid covered properly for a season, or a team parent and coach splitting one booking across the roster. Both work. The Athlete packages are built for the first, the Team packages for the second.",
      "Parents get a private gallery link and a PIN by email, and can pass extra share links to grandparents and teammates without handing out the PIN. Full-resolution files are included, so a photo can go on a wall or a banner rather than only on a phone.",
    ],
    bullets: [
      "Club, rec, travel, and middle-school teams",
      "One-athlete or whole-roster coverage from a single booking",
      "Share links for family who were not at the game",
      "No print-shop upsell — downloads are included",
    ],
  },
  {
    slug: "high-school-sports-photography",
    name: "High School Sports Photography",
    pageTitle: "High School Sports Photographer in West Bend, WI",
    tagline: "Varsity and JV action coverage, plus senior and recruiting frames.",
    lede: "High school sports photography covers varsity and JV games with an eye on the two things that matter most at that level: a gallery the whole team can use, and a handful of frames strong enough for a senior wall or a recruiting profile.",
    body: [
      "Recruiting and senior-year timelines are the reason priority delivery exists. Three-day delivery on the Pro and Athlete packages means photos reach a coach, a profile, or a program while the game is still recent, instead of a week and a half later when the season has moved on.",
      "Booster clubs and team parents often book one game and split it across the roster; individual families book a single athlete for a season. Either way it is one photographer covering the game, and the gallery is private to whoever booked it.",
    ],
    bullets: [
      "Varsity and JV game coverage",
      "Senior-night and recruiting-ready frames",
      "3-day priority delivery available",
      "Booster-club and team-parent bookings welcome",
    ],
  },
  {
    slug: "team-and-individual-photos",
    name: "Team & Individual Photos",
    pageTitle: "Team & Individual Sports Pictures in West Bend, WI",
    tagline: "Posed team and player photos, shot at your field or gym.",
    lede: "Team and individual pictures are the posed side of the job: a full team photo plus a portrait of each player, shot on location at your own field, gym, or complex rather than in a studio.",
    body: [
      "These are scheduled around your practice or game rather than as a separate errand. A roster and a start time are all that is needed up front; the run order is set on site so kids are not standing in line in uniform longer than they have to be.",
      "Delivery is the same private gallery as an action booking, and every photo comes at full resolution. That is the difference from a traditional photo-day vendor: there is no locked print catalogue and no per-pose pricing sheet.",
    ],
    bullets: [
      "Full team photo plus individual portraits",
      "Shot on location at your field, gym, or complex",
      "Roster-driven run order, scheduled around practice",
      "Full-resolution downloads, no print packages required",
    ],
  },
  {
    slug: "league-photo-day",
    name: "League Photo Day",
    pageTitle: "Sports League Photo Day Photographer in West Bend",
    tagline: "One photographer, a whole league, one day.",
    lede: "A league photo day is a single scheduled block that runs team after team through posed team and individual photos, usually at one complex on one Saturday.",
    body: [
      "The scheduling is the whole job. Working from your league schedule, teams get slot times so no team waits and no field sits empty, and the day is built around how many teams have to get through rather than a fixed hourly rate.",
      "Every team ends up in its own private gallery, so a coach or team parent can hand out one link that only shows that team. Leagues that also want action coverage from opening weekend usually pair a photo day with a game-day booking.",
    ],
    bullets: [
      "Slot-timed schedule built from your league roster",
      "Team photo and individual portraits per team",
      "A separate private gallery per team",
      "Pairs with opening-weekend action coverage",
    ],
  },
  {
    slug: "tournament-coverage",
    name: "Tournament Coverage",
    pageTitle: "Sports Tournament Photographer in West Bend, WI",
    tagline: "Multi-game weekend coverage for tournaments and invitationals.",
    lede: "Tournament coverage is a different booking from a single game: several games across a day or a weekend, often on more than one field, with a bracket that changes as the day goes.",
    body: [
      "Because a bracket is not knowable in advance, tournament bookings are quoted as blocks of hours rather than by the game. That way a team that keeps winning keeps getting covered, and the schedule can shift with the bracket instead of against it.",
      "Tournament galleries are typically organised by game so a family can find their own team quickly, and delivery is staged when a weekend produces a very large shoot — the first day’s photos go out while the rest are still being edited.",
    ],
    bullets: [
      "Single-day or full-weekend blocks",
      "Multiple fields and bracket changes handled on site",
      "Galleries organised by game",
      "Staged delivery on large weekends",
    ],
  },
  {
    slug: "senior-night-and-banquets",
    name: "Senior Night & Banquets",
    pageTitle: "Senior Night & Banquet Photographer in West Bend",
    tagline: "End-of-season nights, awards, and team banquets.",
    lede: "Senior night, an awards banquet, and an end-of-season gathering are all the same kind of booking: a scheduled ceremony with a handful of moments that cannot be missed, plus the room around them.",
    body: [
      "These run on a program, so coverage is planned from it. Senior introductions, the walk out with family, the handoff of flowers or a plaque, the speech, and the team photo afterward all get shot deliberately rather than hoped for.",
      "Banquets are usually indoors in a room that was not lit for photography, which is a known constraint rather than a surprise. Ceremony coverage and candids of the room are delivered together in one private gallery, at full resolution, in time to actually be used.",
    ],
    bullets: [
      "Senior introductions and family walk-outs",
      "Awards, speeches, and the team photo",
      "Candid coverage of the room",
      "One private gallery, full-resolution downloads",
    ],
  },
  {
    slug: "community-event-photography",
    name: "Community Event Photography",
    pageTitle: "Community Event Photographer in West Bend, WI",
    tagline: "Fundraisers, festivals, and local events.",
    lede: "Not every booking is a game. Community event photography covers fundraisers, festivals, camps, clinics, parades, ribbon cuttings, and the sort of local event that needs photos an organiser can actually use afterward.",
    body: [
      "Event coverage is quoted by the hour and shot documentary-style: the crowd, the volunteers, the sponsors’ signage, and the moments the event exists for. Organisers usually need a handful of images fast for social media and the full set later, and both are part of the delivery.",
      "Because the gallery is private by default, an organiser controls who sees it — and can generate share links for sponsors, a board, or a local paper without opening the whole gallery to the internet.",
    ],
    bullets: [
      "Hourly coverage for events of any length",
      "Documentary-style, no staged setups required",
      "Sponsor and volunteer coverage included",
      "Private gallery with organiser-controlled share links",
    ],
  },
];
export function getService(e) {
  return SERVICES.find((t) => t.slug === e) || null;
}
function joinWithAnd(e) {
  return e.length <= 1 ? e[0] || "" : `${e.slice(0, -1).join(", ")} and ${e[e.length - 1]}`;
}
const FULL_GAME_PACKAGES = PACKAGES.filter((e) => e.features.includes("Full Game Coverage")).map(
  (e) => e.name,
);
const PRIORITY_PACKAGES = PACKAGES.filter((e) => e.features.some((e) => e.startsWith("Priority"))).map(
  (e) => e.name,
);
const isFullGalleryPackage = (e) => e.features.some((e) => e.endsWith("Gallery Download"));
const FULL_GALLERY_PACKAGES = PACKAGES.filter(isFullGalleryPackage).map((e) => e.name);
const FIXED_COUNT_PACKAGES = PACKAGES.filter((e) => !isFullGalleryPackage(e)).map((e) => e.name);
export const COVERAGE_SUMMARY = `Full-game coverage comes with the ${joinWithAnd(FULL_GAME_PACKAGES)}; the Starter packages cover a fixed time window, and the Elite packages cover up to three tournament games.`;
export const PRIORITY_SUMMARY = `Priority three-day delivery comes with the ${joinWithAnd(PRIORITY_PACKAGES)}.`;
export const DOWNLOAD_SUMMARY = `The ${joinWithAnd(FULL_GALLERY_PACKAGES)} unlock the whole gallery for download; the ${joinWithAnd(FIXED_COUNT_PACKAGES)} include a fixed number of photos of your choosing.`;
const PACKAGE_LINES = PACKAGE_CATEGORIES.flatMap((e) =>
  packagesForCategory(e.key).map((e) => `${e.name} — ${formatPrice(e.priceCents)}: ${e.description}`),
);
const PRICE_RANGE_TEXT = PACKAGE_CATEGORIES.map((e) => {
  let t = packagesForCategory(e.key).map((e) => e.priceCents);
  return `${e.label.toLowerCase()} packages run ${formatPrice(Math.min(...t))} to ${formatPrice(Math.max(...t))}`;
}).join("; ");
const PRICE_RANGE_SENTENCE = `${PRICE_RANGE_TEXT.charAt(0).toUpperCase()}${PRICE_RANGE_TEXT.slice(1)}.`;
export const PACKAGES_OVERVIEW = `There are six packages: three for a single athlete and three for a full team. ${PRICE_RANGE_SENTENCE}`;
const SPORTS_LIST_TEXT =
  "softball, baseball, football, basketball, lacrosse, soccer, volleyball, wrestling, hockey, and track and field";
const sportLinks = () =>
  SPORTS.map((e) => ({
    label: `${e.name} photography`,
    path: `/sports/${e.slug}`,
  }));
const serviceLinks = () =>
  SERVICES.map((e) => ({
    label: e.name,
    path: `/services/${e.slug}`,
  }));
function serviceSchema({ name: e, description: t, path: n, areaServed: r }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${n}#service`,
    name: e,
    description: t,
    serviceType: e,
    url: `${SITE_URL}${n}`,
    provider: {
      "@type": "ProfessionalService",
      "@id": BUSINESS_ID,
      name: BUSINESS_NAME,
      url: SITE_URL,
    },
    areaServed: r,
    offers: PACKAGE_OFFERS.map((e) => ({
      "@type": "Offer",
      name: e.name,
      description: e.blurb,
      price: e.priceValue,
      priceCurrency: "USD",
      url: `${SITE_URL}/booking`,
    })),
  };
}
export function faqSchema(e) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: e.map(({ q: e, a: t }) => ({
      "@type": "Question",
      name: e,
      acceptedAnswer: {
        "@type": "Answer",
        text: t,
      },
    })),
  };
}
function breadcrumbSchema(e) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: e.map(({ name: e, path: t }, n) => ({
      "@type": "ListItem",
      position: n + 1,
      name: e,
      item: `${SITE_URL}${t}`,
    })),
  };
}
function cityLandingPage(e) {
  let t = `/sports-photographer/${e.slug}`,
    n = e.name,
    r = distanceMiles(HOME_BASE, e),
    i = e.slug === "west-bend-wi",
    a = compassDirection(HOME_BASE, e),
    o = nearestCities(e, 5),
    s = i
      ? `${n} is home base.`
      : `${n} is ${describeDistance(r)} ${a} of West Bend, well inside the ${HOME_BASE.radiusMiles}-mile radius EditGenlx covers, so ${n} games and events are ordinary travel rather than a special trip.`;
  return {
    path: t,
    kind: "city",
    title: i ? `${n} Sports Photography Packages & Coverage` : `Sports Photographer in ${n}, WI`,
    description: `Sports photographer covering ${n}, WI. Youth, high school, and travel-team action from $${STARTING_PRICE}. Private gallery in 3-5 days.`,
    eyebrow: `${e.county}, Wisconsin`,
    h1: i ? `${n} Sports Photography Packages & Coverage` : `Sports Photographer in ${n}, WI`,
    lede: `EditGenlx is a one-person sports and event photography business covering ${n} and the rest of ${e.county}. Youth, high school, and travel-team game coverage, packages from $${STARTING_PRICE}, and a private online gallery back in three to five business days.`,
    intro: [
      s,
      e.note ||
        `${n} sits in ${e.county}, and it is the same photographer for a ${n} booking as for anything else: one person answers the first email, shoots the game, edits the photos, and sends the gallery.`,
    ],
    sections: [
      {
        heading: `Sports photographed in ${n}`,
        paragraphs: [
          `Most ${n} bookings are youth and amateur team sports — ${SPORTS_LIST_TEXT}. Other field and court sports are fine too; just say which one in the booking request so the right coverage plan gets quoted.`,
        ],
        links: sportLinks(),
      },
      {
        heading: `High school and youth sports photography in ${n}`,
        paragraphs: [
          `Coverage comes in two shapes. Athlete-focused photography follows one player for the whole game, so the gallery is built around that athlete — this is what most ${n} families book for a varsity season or a recruiting profile. Full-team coverage spreads the shooting across the roster, which is what ${n} teams, booster clubs, and team parents want when one booking has to serve every family.`,
          "Varsity and JV games, club and travel teams, rec leagues, and middle-school programs all book the same way. Priority three-day delivery is available when photos need to reach a coach or a senior wall while the game is still recent.",
        ],
        links: [
          {
            label: "High school sports photography",
            path: "/services/high-school-sports-photography",
          },
          {
            label: "Youth sports photography",
            path: "/services/youth-sports-photography",
          },
          {
            label: "Game day action coverage",
            path: "/services/game-day-action-coverage",
          },
        ],
      },
      {
        heading: `${n} sports photography pricing`,
        paragraphs: [
          `Pricing is the same in ${n} as everywhere else in the coverage area — there is no travel surcharge inside the ${HOME_BASE.radiusMiles}-mile radius. ${PACKAGES_OVERVIEW} Every package includes full-resolution digital files delivered through a private online gallery.`,
        ],
        bullets: PACKAGE_LINES,
        links: [
          {
            label: "See full packages and book a date",
            path: "/booking",
          },
        ],
      },
      {
        heading: `Event photography in ${n}`,
        paragraphs: [
          `Beyond games, EditGenlx covers ${n} tournaments, league photo days, senior nights, banquets, fundraisers, camps, and community events. These are quoted differently from a single game — a tournament is booked as a block of hours, a photo day is built from your roster — so it helps to say which one you need up front.`,
        ],
        links: serviceLinks(),
      },
      {
        heading: `Getting to ${n}`,
        paragraphs: [
          i
            ? `Being based in ${n} means no travel time to plan around, and short-notice dates are often workable when the calendar allows.`
            : `${n} is ${describeDistance(r)} from West Bend, in ${e.county}. Naming the field, gym, or complex in the booking request is the single most useful thing you can do — a large park with six diamonds is easy to arrive at and hard to find you in.`,
          `Nearby towns in the same coverage area: ${o.map((e) => e.name).join(", ")}.`,
          ...(e.venues.length ? [`Venues covered in ${n}: ${e.venues.join(", ")}.`] : []),
        ],
        links: [
          ...o.map((e) => ({
            label: `${e.name} sports photographer`,
            path: `/sports-photographer/${e.slug}`,
          })),
          {
            label: `${e.county} sports photography`,
            path: `/sports-photographer/${countySlug(e.county)}`,
          },
        ],
      },
      {
        heading: `How to hire a ${n} sports photographer`,
        paragraphs: [
          "Submit a booking request with the date, the venue, the sport, and the package you want. You get an email back from the photographer — not a scheduling desk — confirming the date, the location, and payment. After the game, a private gallery link and PIN arrive from no-reply@editgenlx.com; enter the PIN and your full-resolution photos unlock for browsing and download.",
        ],
        links: [
          {
            label: `Book a ${n} photographer`,
            path: "/booking",
          },
          {
            label: "Read the FAQ",
            path: "/faq",
          },
          {
            label: "Browse public galleries",
            path: "/galleries",
          },
        ],
      },
    ],
    faqs: [
      {
        q: `Do you travel to ${n} for sports photography?`,
        a: i
          ? `Yes — ${n} is where EditGenlx is based. There is no travel charge and short-notice dates are often workable.`
          : `Yes. ${n} is ${describeDistance(r)} ${a} of West Bend, inside the ${HOME_BASE.radiusMiles}-mile coverage radius, and there is no travel surcharge for ${n} bookings.`,
      },
      {
        q: `How much does a ${n} sports photographer cost?`,
        a: `${PACKAGES_OVERVIEW} Every package includes full-resolution downloads through a private gallery, and there is no travel surcharge inside the coverage radius.`,
      },
      {
        q: `Do you photograph high school sports in ${n}?`,
        a: `Yes. Varsity and JV games, club and travel teams, and youth rec leagues in ${n} are all covered, either focused on one athlete or across the full roster.`,
      },
      {
        q: `How quickly do ${n} clients get their photos?`,
        a: `Standard delivery is five business days. ${PRIORITY_SUMMARY} Photos arrive as a private gallery link and PIN by email.`,
      },
    ],
    jsonLd: [
      serviceSchema({
        name: `Sports Photography in ${n}, WI`,
        description: `Youth, high school, and event sports photography covering ${n}, ${e.county}, Wisconsin.`,
        path: t,
        areaServed: {
          "@type": "City",
          name: n,
          address: {
            "@type": "PostalAddress",
            addressLocality: n,
            addressRegion: "WI",
            addressCountry: "US",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: e.lat,
            longitude: e.lng,
          },
        },
      }),
      breadcrumbSchema([
        {
          name: "Home",
          path: "/",
        },
        {
          name: "Service Area",
          path: "/service-area",
        },
        {
          name: `${n}, WI`,
          path: t,
        },
      ]),
    ],
  };
}
function countySlug(e) {
  let t = SERVICE_COUNTIES.find((t) => t.name === e);
  return t ? t.slug : "washington-county-wi";
}
function countyLandingPage(e) {
  let t = `/sports-photographer/${e.slug}`,
    n = e.name,
    r = citiesInCounty(n),
    i = r.map((e) => e.name);
  return {
    path: t,
    kind: "county",
    title: `${n} Sports Photography`,
    description: `${n} sports photography: youth, high school, and tournament coverage from $${STARTING_PRICE}. Private galleries in 3-5 days, based in West Bend, WI.`,
    eyebrow: "Wisconsin",
    h1: `${n} Sports Photography`,
    lede: `EditGenlx covers ${n} for youth, high school, and amateur sports photography, plus tournaments, league photo days, and community events. Based in West Bend, packages from $${STARTING_PRICE}, galleries back in three to five business days.`,
    intro: [
      e.note ||
        `${n} sits inside the ${HOME_BASE.radiusMiles}-mile radius EditGenlx works within, with ${e.seat} as the county seat.`,
      "It is one photographer for the whole job: the first email, the game, the editing, and the private gallery. No booking desk, no hand-off to whoever was free that Saturday.",
    ],
    sections: [
      {
        heading: `Cities and towns covered in ${n}`,
        paragraphs: [
          i.length
            ? `${n} towns with their own coverage page: ${i.join(", ")}. Anywhere else in the county is covered too — these are just the places that come up most.`
            : `Every community in ${n} is inside the coverage radius. Submit a booking request with the venue and the date and it gets quoted like anywhere else.`,
        ],
        links: r.map((e) => ({
          label: `${e.name} sports photographer`,
          path: `/sports-photographer/${e.slug}`,
        })),
      },
      {
        heading: `Sports covered across ${n}`,
        paragraphs: [
          `Youth and amateur team sports are the bulk of it: ${SPORTS_LIST_TEXT}. Coverage is either focused on one athlete for the whole game or spread across the full roster, depending on the package.`,
        ],
        links: sportLinks(),
      },
      {
        heading: `${n} sports photography pricing`,
        paragraphs: [
          `Pricing does not change by town or county inside the coverage radius. ${PACKAGES_OVERVIEW} Every package includes full-resolution digital files delivered through a private online gallery.`,
        ],
        bullets: PACKAGE_LINES,
        links: [
          {
            label: "See full packages and book a date",
            path: "/booking",
          },
        ],
      },
      {
        heading: `Tournaments, photo days, and events in ${n}`,
        paragraphs: [
          "Weekend tournaments, league photo days, senior nights, banquets, and community events are all quoted differently from a single game — by the hour or by the roster rather than by the game — so say which one you need in the booking request.",
        ],
        links: serviceLinks(),
      },
      {
        heading: `Booking a ${n} sports photographer`,
        paragraphs: [
          "Send a booking request with the date, the venue, the sport, and the package. The reply comes from the photographer with the date, location, and payment confirmed. After the event, a private gallery link and PIN arrive by email and your full-resolution photos unlock.",
        ],
        links: [
          {
            label: "Book a session",
            path: "/booking",
          },
          {
            label: "Full service area",
            path: "/service-area",
          },
          {
            label: "Read the FAQ",
            path: "/faq",
          },
        ],
      },
    ],
    faqs: [
      {
        q: `Do you cover all of ${n}?`,
        a: `Yes. ${n} is inside the ${HOME_BASE.radiusMiles}-mile radius EditGenlx works within, and there is no travel surcharge anywhere in the county.`,
      },
      {
        q: `What does sports photography cost in ${n}?`,
        a: `${PACKAGES_OVERVIEW} Pricing is the same across the whole county.`,
      },
      {
        q: `Can you photograph a weekend tournament in ${n}?`,
        a: "Yes. Tournaments are booked as blocks of hours rather than by the game, so coverage follows the bracket instead of ending when it changes.",
      },
    ],
    jsonLd: [
      serviceSchema({
        name: `${n} Sports Photography`,
        description: `Youth, high school, and event sports photography across ${n}, Wisconsin.`,
        path: t,
        areaServed: {
          "@type": "AdministrativeArea",
          name: n,
          containedInPlace: {
            "@type": "State",
            name: "Wisconsin",
          },
        },
      }),
      breadcrumbSchema([
        {
          name: "Home",
          path: "/",
        },
        {
          name: "Service Area",
          path: "/service-area",
        },
        {
          name: n,
          path: t,
        },
      ]),
    ],
  };
}
export function areaLandingPage(e) {
  return e.kind === "county" ? countyLandingPage(e) : cityLandingPage(e);
}
const FEATURED_CITY_SLUGS = [
  "west-bend-wi",
  "milwaukee-wi",
  "waukesha-wi",
  "hartford-wi",
  "germantown-wi",
  "menomonee-falls-wi",
  "cedarburg-wi",
  "mequon-wi",
];
export function sportLandingPage(e) {
  let t = `/sports/${e.slug}`,
    n = e.name,
    r = n.toLowerCase(),
    i = FEATURED_CITY_SLUGS.map((e) => getServiceArea(e)).filter(Boolean);
  return {
    path: t,
    kind: "sport",
    title: `${n} Photographer in West Bend, WI`,
    description: `${n} action photography for youth, club, and high school teams near West Bend, WI. From $${STARTING_PRICE}, private gallery in 3-5 days.`,
    eyebrow: `${e.setting === "indoor" ? "Indoor" : "Outdoor"} · ${e.season}`,
    h1: `${n} Photographer in West Bend, WI`,
    lede: `EditGenlx photographs ${r} for youth, club, travel, and high school teams across the West Bend, Milwaukee, and Waukesha area. One photographer, live game action, and a private online gallery of full-resolution files back in three to five business days.`,
    intro: [
      `${n} runs ${e.season} and is played ${e.setting === "indoor" ? "indoors, which makes lighting the whole technical problem" : "outdoors, so the light changes across the game and the exposure has to change with it"}. Coverage is planned around that rather than in spite of it.`,
      `Packages start at $${STARTING_PRICE}. ${COVERAGE_SUMMARY} For ${r} that is usually the difference between having a player's best moment and not.`,
    ],
    sections: [
      {
        heading: `How ${r} coverage is shot`,
        paragraphs: e.craft,
      },
      {
        heading: `${n} moments that get photographed`,
        paragraphs: [
          `Every ${r} gallery is built out of the same handful of moments, shot deliberately rather than sprayed at:`,
        ],
        bullets: e.moments.map((e) => e.charAt(0).toUpperCase() + e.slice(1)),
      },
      {
        heading: `${n} photography packages and pricing`,
        paragraphs: [
          `The same packages cover ${r} as everything else, and the choice comes down to one question: is a single athlete or the whole roster the point of the booking? ${PRICE_RANGE_SENTENCE}`,
        ],
        bullets: PACKAGE_LINES,
        links: [
          {
            label: "See full packages and book a date",
            path: "/booking",
          },
        ],
      },
      {
        heading: `Where ${r} games get covered`,
        paragraphs: [
          `EditGenlx is based in West Bend and travels about ${HOME_BASE.radiusMiles} miles, which covers most of ${SERVICE_COUNTY_NAMES.slice(0, 4).join(", ")} and parts of ${SERVICE_COUNTY_NAMES.slice(4).join(", ")}. There is no travel surcharge inside that radius.`,
        ],
        links: [
          ...i.map((e) => ({
            label: `${r} photographer in ${e.name}`,
            path: `/sports-photographer/${e.slug}`,
          })),
          {
            label: "Full service area",
            path: "/service-area",
          },
        ],
      },
      {
        heading: `Booking a ${r} photographer`,
        paragraphs: [
          "Send a booking request with the game date, the venue, and whether you want one athlete or the full team covered. The reply comes from the photographer. After the game, a private gallery link and PIN arrive by email and the full-resolution files unlock for download.",
        ],
        links: [
          {
            label: `Book ${r} coverage`,
            path: "/booking",
          },
          {
            label: "All sports covered",
            path: "/sports",
          },
          {
            label: "Read the FAQ",
            path: "/faq",
          },
        ],
      },
    ],
    faqs: [
      {
        q: `How much does a ${r} photographer cost?`,
        a: `${PACKAGES_OVERVIEW} All include full-resolution downloads.`,
      },
      {
        q: `Do you photograph youth and high school ${r}?`,
        a: `Yes — youth, club, travel, middle-school, JV, and varsity ${r} are all covered, either focused on one athlete or across the whole roster.`,
      },
      {
        q: `Do you cover the whole ${r} game?`,
        a: `${COVERAGE_SUMMARY} A fixed window suits a scrimmage, one half, or an event where a shorter visit is enough.`,
      },
      {
        q: `Where do you photograph ${r}?`,
        a: `Anywhere within about ${HOME_BASE.radiusMiles} miles of West Bend, Wisconsin, including Milwaukee, Waukesha, Washington, Ozaukee, Sheboygan, Fond du Lac, and Dodge counties.`,
      },
    ],
    jsonLd: [
      serviceSchema({
        name: `${n} Photography`,
        description: `${n} action photography for youth, club, and high school teams within ${HOME_BASE.radiusMiles} miles of West Bend, Wisconsin.`,
        path: t,
        areaServed: {
          "@type": "GeoCircle",
          geoMidpoint: {
            "@type": "GeoCoordinates",
            latitude: HOME_BASE.lat,
            longitude: HOME_BASE.lng,
          },
          geoRadius: "80467",
        },
      }),
      breadcrumbSchema([
        {
          name: "Home",
          path: "/",
        },
        {
          name: "Sports",
          path: "/sports",
        },
        {
          name: n,
          path: t,
        },
      ]),
    ],
  };
}
export function serviceLandingPage(e) {
  let t = `/services/${e.slug}`,
    n = FEATURED_CITY_SLUGS.map((e) => getServiceArea(e)).filter(Boolean);
  return {
    path: t,
    kind: "service",
    title: e.pageTitle,
    description: `${e.tagline} Around West Bend and within ${HOME_BASE.radiusMiles} miles, from $${STARTING_PRICE}.`,
    eyebrow: "Wisconsin · within 50 miles of West Bend",
    h1: e.name,
    lede: e.lede,
    intro: e.body,
    sections: [
      {
        heading: `What ${e.name.toLowerCase()} includes`,
        paragraphs: [],
        bullets: e.bullets,
      },
      {
        heading: "Pricing",
        paragraphs: [
          `Game and event coverage runs off the same six packages. ${PRICE_RANGE_SENTENCE} Photo days, tournaments, and multi-day events are quoted per job instead — by the roster or by the block of hours — because a fixed per-game price does not fit them.`,
        ],
        bullets: PACKAGE_LINES,
        links: [
          {
            label: "See full packages and book a date",
            path: "/booking",
          },
        ],
      },
      {
        heading: "Sports covered",
        paragraphs: [
          `Youth and amateur team sports are the bulk of the work: ${SPORTS_LIST_TEXT}. Other field and court sports are fine — name the sport in the booking request.`,
        ],
        links: sportLinks(),
      },
      {
        heading: "Where",
        paragraphs: [
          `Based in West Bend, Wisconsin, travelling about ${HOME_BASE.radiusMiles} miles with no surcharge inside that radius. That covers most of ${SERVICE_COUNTY_NAMES.slice(0, 4).join(", ")} and parts of ${SERVICE_COUNTY_NAMES.slice(4).join(", ")}.`,
        ],
        links: [
          ...n.map((e) => ({
            label: `${e.name}, WI`,
            path: `/sports-photographer/${e.slug}`,
          })),
          {
            label: "Full service area",
            path: "/service-area",
          },
        ],
      },
      {
        heading: "How to book",
        paragraphs: [
          "Submit a booking request with the date, the venue, and what you need covered. The reply comes from the photographer with the date, location, and payment confirmed. Afterward, a private gallery link and PIN arrive by email and the full-resolution files unlock for download.",
        ],
        links: [
          {
            label: "Book a session",
            path: "/booking",
          },
          {
            label: "All services",
            path: "/services",
          },
          {
            label: "Read the FAQ",
            path: "/faq",
          },
        ],
      },
    ],
    faqs: [
      {
        q: `What does ${e.name.toLowerCase()} cost?`,
        a: `${PACKAGES_OVERVIEW} Photo days, tournaments, and multi-day events are quoted per job.`,
      },
      {
        q: "How far do you travel?",
        a: `About ${HOME_BASE.radiusMiles} miles from West Bend, Wisconsin, with no travel surcharge inside that radius — including Milwaukee, Waukesha, Washington, Ozaukee, Sheboygan, Fond du Lac, and Dodge counties.`,
      },
      {
        q: "How do photos get delivered?",
        a: "As a private online gallery. A link and PIN arrive by email from no-reply@editgenlx.com; entering the PIN unlocks browsing and full-resolution downloads. Standard delivery is 5 business days, or 3 with the Elite package.",
      },
    ],
    jsonLd: [
      serviceSchema({
        name: e.name,
        description: e.tagline,
        path: t,
        areaServed: {
          "@type": "GeoCircle",
          geoMidpoint: {
            "@type": "GeoCoordinates",
            latitude: HOME_BASE.lat,
            longitude: HOME_BASE.lng,
          },
          geoRadius: "80467",
        },
      }),
      breadcrumbSchema([
        {
          name: "Home",
          path: "/",
        },
        {
          name: "Services",
          path: "/services",
        },
        {
          name: e.name,
          path: t,
        },
      ]),
    ],
  };
}
export function sportsHubPage() {
  let e = "/sports";
  return {
    path: e,
    kind: "hub",
    title: "Sports We Photograph",
    description: `Sport-by-sport action photography near West Bend, WI — baseball, softball, football, basketball, lacrosse, and more. Youth to varsity, from $${STARTING_PRICE}.`,
    eyebrow: "West Bend, Wisconsin",
    h1: "Sports We Photograph",
    lede: "Every sport gets shot a little differently — where you stand, what the light does, and which moments are worth the frame all change. These pages cover how each one is photographed, and what a booking looks like.",
    intro: [
      `EditGenlx is one photographer covering youth, club, travel, and high school sports within about ${HOME_BASE.radiusMiles} miles of West Bend, Wisconsin. Packages start at $${STARTING_PRICE} and galleries come back in three to five business days.`,
      "If your sport is not on the list, it is almost certainly still fine — say which one in the booking request and it gets quoted like any other.",
    ],
    sections: [
      {
        heading: "Sport-by-sport coverage",
        paragraphs: [],
        links: SPORTS.map((e) => ({
          label: `${e.name} photographer`,
          path: `/sports/${e.slug}`,
          note: `${e.setting === "indoor" ? "Indoor" : "Outdoor"}, ${e.season}`,
        })),
      },
      {
        heading: "Kinds of booking",
        paragraphs: [
          "Some jobs are about the shape of the booking rather than the sport — a photo day, a weekend tournament, a senior night.",
        ],
        links: serviceLinks(),
      },
      {
        heading: "Where",
        paragraphs: [
          `Within about ${HOME_BASE.radiusMiles} miles of West Bend: most of ${SERVICE_COUNTY_NAMES.slice(0, 4).join(", ")} and parts of ${SERVICE_COUNTY_NAMES.slice(4).join(", ")}.`,
        ],
        links: [
          {
            label: "Full service area",
            path: "/service-area",
          },
          {
            label: "Book a session",
            path: "/booking",
          },
        ],
      },
    ],
    faqs: [],
    jsonLd: [
      breadcrumbSchema([
        {
          name: "Home",
          path: "/",
        },
        {
          name: "Sports",
          path: e,
        },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Sports photographed by EditGenlx",
        itemListElement: SPORTS.map((e, t) => ({
          "@type": "ListItem",
          position: t + 1,
          name: `${e.name} Photography`,
          url: `${SITE_URL}/sports/${e.slug}`,
        })),
      },
    ],
  };
}
export function servicesHubPage() {
  let e = "/services";
  return {
    path: e,
    kind: "hub",
    title: "Photography Services",
    description: `Game day action coverage, league photo days, tournament coverage, senior nights, and community events around West Bend, WI. From $${STARTING_PRICE}.`,
    eyebrow: "West Bend, Wisconsin",
    h1: "Photography Services",
    lede: "Not every booking is one game. A league photo day, a weekend tournament, and a senior-night ceremony are scheduled, shot, and delivered differently — these pages explain how each one works.",
    intro: [
      `Everything here is the same one photographer within about ${HOME_BASE.radiusMiles} miles of West Bend, Wisconsin, and everything is delivered the same way: a private online gallery with full-resolution downloads included.`,
    ],
    sections: [
      {
        heading: "What can be booked",
        paragraphs: [],
        links: SERVICES.map((e) => ({
          label: e.name,
          path: `/services/${e.slug}`,
          note: e.tagline,
        })),
      },
      {
        heading: "By sport",
        paragraphs: ["If you already know the sport, start here instead."],
        links: sportLinks(),
      },
      {
        heading: "Pricing",
        paragraphs: [
          `${PACKAGES_OVERVIEW} Photo days, tournaments, and multi-day events are quoted per job.`,
        ],
        bullets: PACKAGE_LINES,
        links: [
          {
            label: "See full packages and book a date",
            path: "/booking",
          },
        ],
      },
    ],
    faqs: [],
    jsonLd: [
      breadcrumbSchema([
        {
          name: "Home",
          path: "/",
        },
        {
          name: "Services",
          path: e,
        },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "EditGenlx photography services",
        itemListElement: SERVICES.map((e, t) => ({
          "@type": "ListItem",
          position: t + 1,
          name: e.name,
          url: `${SITE_URL}/services/${e.slug}`,
        })),
      },
    ],
  };
}
const HOME_FAQ = [
  {
    q: "What areas does EditGenlx serve?",
    a: `EditGenlx is based in West Bend, Wisconsin and serves clients within about ${HOME_BASE.radiusMiles} miles, including Milwaukee, Waukesha, and all of Washington County.`,
  },
  {
    q: "Is EditGenlx a studio or a single photographer?",
    a: "EditGenlx is a one-person operation. You work directly with the photographer from booking through delivery. There is no studio team and no hand-offs.",
  },
  {
    q: "What sports and events does EditGenlx photograph?",
    a: `EditGenlx photographs ${SPORTS_LIST_TEXT}, plus other youth and amateur team sports, and community and team events, in and around West Bend, WI.`,
  },
  {
    q: "How much does a sports photographer cost in the West Bend area?",
    a: `${PACKAGES_OVERVIEW}`,
  },
  {
    q: "Do you photograph high school and youth sports?",
    a: "Yes. Varsity and JV games, club and travel teams, rec leagues, and middle-school programs are all covered, either focused on one athlete or across the full roster.",
  },
  {
    q: "How do I get my photos after an EditGenlx shoot?",
    a: "EditGenlx emails you a private gallery link and PIN from no-reply@editgenlx.com. Click the link, enter your PIN, and your full-resolution photos unlock for viewing and download.",
  },
  {
    q: "How long does EditGenlx take to deliver a gallery?",
    a: "EditGenlx delivers galleries within 5 business days standard, or within 3 business days with the Elite package.",
  },
  {
    q: "How do I book a session with EditGenlx?",
    a: "Submit a booking request through the Booking page with your event details and preferred package. EditGenlx will follow up by email to confirm the date, location, and payment.",
  },
];
function howToSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to book EditGenlx and get your photo gallery",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Book your session",
        text: "Submit a booking request with your event details and preferred package. EditGenlx follows up by email to confirm your date, location, and payment.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "EditGenlx covers the event",
        text: "EditGenlx photographs the game or event, covering the full team or an individual athlete depending on the package.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Get your gallery",
        text: "EditGenlx emails a private gallery link and PIN from no-reply@editgenlx.com. Standard delivery is 5 business days, or 3 days with the Elite package.",
      },
    ],
  };
}
function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BUSINESS_NAME,
    publisher: {
      "@id": BUSINESS_ID,
    },
    inLanguage: "en-US",
  };
}
export function homeJsonLd() {
  return [websiteSchema(), faqSchema(HOME_FAQ), howToSchema()];
}
