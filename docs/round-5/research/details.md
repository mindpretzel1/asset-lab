> A research pass of round 5, kept as it was written (15 December 2026). It was cut short: its last sections

> may be thinner than its first. `docs/round-5/SPEC.md` is what the model is built to.

# B-17G-40-BO: visible detail and moving parts

Subject: Boeing-built B-17G-40-BO, natural metal, 8th Air Force, summer 1944, original "stinger" tail guns, unstaggered waist windows.

How to read this file

- `[S7]` etc. point to the numbered source list at the end. Every `[S..]` fact was read in a page or document that was actually opened.
- **READ** = read in the source named. **RECALLED** = from memory of the standard references, not confirmed in anything opened; these sit only under "Recalled, not confirmed" headings (and in the last column of the quick tables) and carry a confidence word.
- **PHOTO** = my own reading of a small period photograph or of the redrawn Boeing drawing; treat as an observation, not a measurement.
- Sizes are given in the source's units and metres. Angles are degrees.
- Not reachable from this sandbox, so not used: the Boeing Field Service Manual D-5500 (digitalcollections.museumofflight.org), the Erection and Maintenance manual AN 01-20EG-2, the parts catalogue, aircorpslibrary, hangarthirteen.org. www.nationalmuseum.af.mil refused automated requests (403). aerovintage.com's B-17 information pages returned 429/409 on every retry (only its two drawing PDFs were fetched). archive.org page images are blocked, so the Haynes rigging diagrams could be read only as OCR fragments. **The control-surface travel table, cowl-flap angle, bomb-door angle and hand-held gun arcs were not found in any source I could open.**

---

## 0. Quick tables for modelling

### 0.1 Moving parts

| Part | Range / behaviour | Status and source |
| --- | --- | --- |
| Chin turret (Bendix) azimuth | 86 each side of dead ahead | READ [S3], same in [S7] |
| Chin turret elevation | +26 above, -46 below horizontal | READ [S3], [S7] |
| Chin turret stowed | guns swung to the extreme right, -3 elevation (303rd BG order, Oct 1944); pilots' check: "guns stowed and locked" | READ [S11], [S2] |
| Chin turret controller | pivots out from stowed position on bombardier's right, locks in front of him; seat does not turn | READ [S3], [S7] |
| Top turret (Sperry) azimuth | 360 continuous | READ [S7] |
| Top turret elevation | 0 to +85 | READ [S7] |
| Top turret interrupter | "fire cut-off cam" stops fire into propeller arcs and tail | READ [S7] |
| Top turret stowed | guns pointing aft, parallel to aircraft centre line | READ [S1] |
| Ball turret azimuth | 360 | READ [S7], hydraulic drive [S1] |
| Ball turret elevation | 0 (horizontal) to -90 (straight down): "low limit of elevation (-90 degrees)" [S1]; Haynes says "rotate 90" in one place and "between 22 and 90 in depression" in another | READ, sources differ: [S1] vs [S7] |
| Ball turret interrupter | has a "fire cut-off cam" | READ [S2] |
| Ball turret stowed | guns horizontal pointing aft, locked, door closed, nobody inside for take-off and landing; never rotate in elevation on the ground | READ [S1], [S2] |
| Ball turret entry | guns driven to -90 so the door (in the back of the ball) faces up into the fuselage | READ [S1], [S9], [S21] |
| Tail guns (stinger) | "about 30 in both the horizontal and vertical planes" (ambiguous: reads as the total cone, i.e. roughly 15 each way) | READ [S9] |
| Waist, cheek, radio-room guns | no numeric limits found | not found; see B6 recalled |
| Aileron, elevator, rudder travel | not found. Only the cockpit trim travel was read: aileron tab 3-3/4 turns of knob, rudder tab about 7 turns, elevator tab about 6 turns | READ [S1] (turns only) |
| Control locks | ailerons lock neutral; rudder locks neutral; **elevators lock in the DOWN position** | READ [S1] |
| Flaps | split flaps; settings used are "1/3" and "full"; modern checklist says "up or 15"; so full = 45 by inference; lowering takes 15 to 30 s; limit 147 mph (237 km/h) | READ [S1], [S2], [S7]; 45 is INFERRED/RECALLED |
| Cowl flaps | hydraulic, one cylinder per nacelle, open/closed/locked; open on the ground and for take-off; angle not found | READ [S1], [S7]; angle not found |
| Bomb doors | two doors hinged at the fuselage sides, driven by retracting screws from one electric motor; open in about 12 s; open angle not found (in-flight photo: hang about vertical) | READ [S3], [S7], [S2]; PHOTO [S22] |
| Main gear | electric screw jack; retracts forward and up into inboard nacelle; part of tyre stays exposed; full travel not over 45 s | READ [S7], [S9] |
| Tail wheel | electric screw jack; retracts together with main gear on one switch; castors 360; locked fore-and-aft by a pin for take-off and landing; direction of retraction disputed inside [S7] | READ [S1], [S2], [S7] |
| Propellers | 3 blades, 11 ft 7 in (3.53 m); blade angle 20 low, 80 high, 88 feathered; clockwise seen from behind; gear ratio 16:9, so 2,500 engine rpm = 1,406 propeller rpm | READ [S7], [S9], [S2] |
| Turbo wheel | free-spinning (can be turned by hand on the ground); B-22 governed at 26,400 rpm | READ [S2] |

### 0.2 Sizes

| Item | Size | Status and source |
| --- | --- | --- |
| Span | 103 ft 9 in (31.62 m) | READ [S1] |
| Length | 74 ft 9 in (22.78 m) [S1]; 74 ft 4 in (22.66 m) [S21]; drawing note "74 ft 3.60 in on later B-17G with revised Plexiglas nose" (22.65 m) [S7] | READ, sources differ |
| Height, tail down | 19 ft 1 in (5.82 m) | READ [S1] |
| Tailplane span | 43 ft (13.11 m) | READ [S9] |
| Main wheel track | 21 ft 1.52 in (6.44 m) | READ [S9] |
| Wing sweep and dihedral | sweepback 8 deg 9 min (8.15) on the drawing; dihedral 4.5 | READ [S7] |
| Main tyre | 56 in (1.42 m) [S7], [S8]; 55 in (1.40 m) [S9] | READ, sources differ |
| Tail tyre | 26 in (0.66 m), smooth contour, rolling radius 10.10 in (0.257 m) | READ [S7], [S9] |
| Ball turret sphere | 44 in (1.12 m) [S7]; "3 and a half feet" (1.07 m) [S21] | READ, sources differ |
| .50 M2 aircraft gun | 57 in long (1.45 m), 64 lb (29 kg) [S8], [S17]; barrel 36 in (0.91 m), 61 lb (28 kg) [S21] | READ |
| Engine | diameter 55.125 in (1.400 m), length 48.22 in (1.225 m) [S7]; 54.25 in (1.378 m), 47.76 in (1.213 m) [S21] | READ, sources differ |
| 500 lb AN-M64 bomb | 56.8 in long (1.443 m), body 14.2 in dia (0.361 m), fin box 18.9 in wide (0.480 m) | READ [S4] |
| 1,000 lb AN-M65 bomb | 67.1 in long (1.704 m), body 18.8 in dia (0.478 m), fin box 25.4 in wide (0.645 m) | READ [S4] |
| Chin turret housing, top turret dome, tail gun tunnel, gun barrel exposed lengths, bomb-door size | no dimension found in any opened source | not found; see recalled notes in A1, A4, A6, A7 |

---

## 0.3 What block 40-BO means (block-specific facts)

- B-17G-40-BO = serials 42-97058 to 42-97172, 115 aircraft [S15]. READ.
- Natural metal from the factory: the last camouflaged Boeing aircraft was 42-32044 (in block 35-BO) [S15]; Boeing drawing 15-7966 sheet 1A (natural metal) applies to "AF42-32045 & on" [S5]; the 95th BG list of uncamouflaged serials starts "297058 - 297407" [S18]. READ.
- Timing: 42-97061 "General Ike" (block 40-BO) was delivered to Cheyenne 24 Jan 1944 and assigned in England 13-16 March 1944 [S16]. "Delivered Cheyenne" means it passed through the United Air Lines modification centre there. READ.
- Already present on this block (introduced earlier): Bendix chin turret and new Plexiglas nose (1-BO); electric turbo regulators (provision 10-BO); improved A-2 ball turret and 600-round waist ammunition boxes (15-BO, 20-BO); B-22 turbosuperchargers and revised elevator trim tabs (35-BO) [S15], [S9]. READ.
- New on block 40-BO: "External access to life-raft release and RC-43B marker beacon added" [S15]. READ.
- NOT yet on this block: staggered, enclosed waist windows (from 50-BO) [S15], [S10]; bulged, staggered cheek windows (from 60-BO, 42-102944) [S15], [S10]; trailing-wire static discharger (70-BO) [S15]; enclosed radio-room gun, Cheyenne tail, factory SCR-522 VHF (80-BO) [S15], [S9]; engine fire extinguishers (50-BO) [S15]. READ.
- Early G nose: "Many of the early Gs also retained the standard F model nose window configuration"; one caption says all nose guns were deleted in favour of the chin turret and cheek guns were later reinstated [S10]. The 95th BG history speaks of "retrofitting of the cheek guns to B-17Fs and early B-17Gs" in the field, leaving fresh patches [S18]. The Oct 1943 pilot's handbook describes both the two side-window nose guns and the G's chin turret [S1]. So on a 40-BO in summer 1944 cheek guns are a modification-centre or field fit in flat (not bulged) windows. READ, but the exact window used is not stated.
- Two period photographs of block 40-BO aircraft were examined [S22]:
  - 42-97075 "Flak Dodger", 457th BG, in flight, bombs just released: natural metal; fin and rudder dark with white triangle; a framed, multi-pane waist window directly behind the fuselage star on the left side; tail guns projecting from the narrow stinger; top-turret guns pointing aft; bomb doors hanging down about vertically, each door reaching roughly 40 percent of the fuselage depth below the belly; main wheel partly visible under the nacelle. PHOTO.
  - 42-97123, 457th BG, parked at Kingman after the war: left waist window is a framed, glazed three-pane unit (two wide panes and a narrow aft pane) directly behind the star-and-bar, upper half of the fuselage side; three windows on the left side of the nose; no de-icer boot on the fin leading edge; heavy dark staining on the nacelle sides aft of the cowl flaps; fabric rudder a different tone from the metal fin; left main wheel seen from outboard shows a clear wheel disc with a ring of holes, no leg in front of it; tail wheel fully extended on its oleo just ahead of the stabilizer leading edge. PHOTO.

---

# PART A - visible areas

## A1. Nose

Sourced

- The fuselage is built in four sections: Plexiglas nose, forward section, rear section, "stinger" tail section [S2].
- Nose cone: "Frameless Plexiglass nose" with an "Optically flat bomb sight panel" [S7 cutaway key]; the Plexiglas nosecone is bolted to fuselage station 1 [S7]. Block 1-BO introduced the "new Plexiglas nose" and deleted the nose screen wiper [S15]; the Oct 1943 handbook still lists a wiper, alcohol anti-icer and defroster for the bomb-sight window [S1]. A flat panel is set in the nose glass for the bomb sight [S8].
- Bomb sight and bombardier: Norden sight on the centre line behind the flat panel; bombardier's seat; bomb control panel on his left; cheek-gun ammunition boxes on the right [S7], [S9 key: "Norden bombsight, chin turret controller, bomb controls, bombardier's seat, bomb sight storage box"]. The seat is fixed; the gun sight turns [S3].
- Chin turret: "type A-16 chin turret with two .50 calibre machine guns... remotely controlled from the bombardier's compartment" [S1]; electrically powered [S2]. The sight (N-6, N-6A or N-8 reflector sight) hangs from the top of the nose bowl directly over the bomb sight [S3], [S7], [S8], [S10]. The controller with its trigger yoke swings out in front of the bombardier and stows to his right [S3], [S7], [S10]. The guns "ran in slots protected by zippered covers" [S7]. Ammunition 365 rounds per gun [S7], [S9]; Walk Around says 300 [S8].
- Chin turret finish on natural-metal aircraft: "Phenolic chin turret fairing & pitot mast to be finished with one coat of primer... & two coats of aluminum lacquer" [S5]. So the fairing is moulded phenolic painted aluminium, slightly duller than the Alclad around it.
- Blast problem: firing at maximum elevation tended to crack the Plexiglas nose until blast tubes were fitted to the barrels [S17].
- Side windows: the Boeing markings drawing shows three small round-cornered windows on each side of the nose [S5, PHOTO reading of the redrawn drawing]. Cheek guns: see 0.3; the bulged windows do not apply to this block [S10], [S15].
- Navigator: table on the left side of the compartment; seat; drift meter, aperiodic compass, radio compass control box, map case [S7], [S9 key].
- Astrodome: on top of the nose on the centre line, inside the anti-glare panel [S5, PHOTO], [S7], [S9].
- Pitot: B-17G has a single mast (F had two) [S2]; it is on the lower left of the nose on the drawing [S5, PHOTO]; mast painted aluminium, the pitot head itself left unpainted [S5].
- Forward entry hatch: "front hatch in the bottom of the fuselage below the pilot's compartment" [S1]; on the lower left side of the nose [S7], [S8]; quick-release hinge pins so it can be jettisoned [S7].
- Plywood was used for ammunition boxes, tables and floors and was often left unpainted [S8].

Disagreements

- Chin turret ammunition: 365 rounds per gun [S7], [S9] against 300 [S8].
- Cheek gun ammunition: 610 rounds total [S9] against 150 per gun [S8].
- Overall length changes with the nose: 74 ft 9 in (22.78 m) [S1], against 74 ft 3.6 in (22.65 m) "with revised Plexiglas nose" [S7].

Recalled, not confirmed

- The G nose is one blown piece with no internal ribs, held by a ring of screws at station 1; the flat sighting panel is a framed glass plate set low in the front, tilted, roughly a rounded rectangle (confident on shape, no dimensions).
- Norden M-series sight: black crackle-finish sight head on a stabiliser box, roughly 0.45 m tall overall (medium).
- Bendix chin turret movable housing: a shallow drum about 1.0 m across hanging about 0.3 to 0.35 m below the nose contour, guns about 0.3 m apart, barrels with perforated cooling jackets projecting about 0.6 to 0.7 m; two spent-case chutes on the underside (low confidence on every number: estimates from photographs).
- Flat (unbulged) cheek gun windows on F-style noses carried the gun in a ball-and-socket or K-5 type mount in an enlarged window; on the later G (block 60 on) the right gun is in the forward window and the left gun in the aft window (medium). Which windows a modification-centre 40-BO used could not be confirmed.
- Cheek and chin gun barrels are unpainted dark parkerised steel; sockets and mounts dark (medium).

## A2. Engines, nacelles, propellers

Sourced

- Engine: Wright R-1820-97, nine cylinders in a single row; 1,200 bhp at 2,500 rpm for take-off, 1,000 bhp at 2,300 rpm rated; bore 6.125 in, stroke 6.875 in; reduction gear 16:9; crankshaft and propeller turn clockwise seen from the rear; cylinder 1 at the top; push-rod tubes on the front of the cylinders; baffles between cylinders; magnesium reduction-gear (nose) case [S7], [S1], [S2].
- Through the cowl front you see the reduction-gear casing behind the propeller hub, the cylinders and the baffles; pilots are told to look for "dirt, stones... wedged between the cylinders or cooling fins" and to check "propeller governor cables" at the front of the engine [S2], [S9 key "Propeller reduction gear casings"].
- Cowl: nose cowl ring; on the F/G its leading-edge contour was reshaped so the wider blades clear it when feathered [S9]. Cowl flaps at the rear of the cowl, hydraulic, one cylinder per engine at the top of the nacelle forward of the carburettor, four cockpit valves (open, closed, locked) [S1], [S7], [S8].
- Exhaust: a collector ring behind the cylinders (seen through open cowl flaps, rust brown on a restored aircraft), then an exhaust pipe in a shroud running aft along the nacelle to the turbo; the shroud also feeds the heating system [S8]. [S7 key] lists an "exhaust duct to inboard engine supercharger"; inboard and outboard ducting differ because of the landing gear [S7].
- Turbosupercharger: General Electric, type B-22 on this block (B-2 earlier) [S15], [S2]; mounted under the nacelle "with the turbine wheel flush with the lower surface of the nacelle"; waste gate at the nozzle-box exit; compressor above the turbine [S7]. On the ground the waste gate is fully open and the wheel turns freely by hand; look for missing buckets [S2]. Heat "burned the metal to many different colors" and discolours the surrounding nacelle skin [S8].
- Intakes in the wing leading edge between and beside the nacelles: oil cooler ram intake, intercooler intake, supercharger (carburettor) ram air intake [S7 key], [S9 key: "Cooling intake, Intercooler intake, Supercharger intake"], [S8]. Oil coolers are in the wing leading edge [S7]. Used cooling air leaves through "cooling air spill ducts", slots in the top of the wing [S7], [S8].
- Main gear bay in each inboard nacelle: oil tank (36.9 to 37 US gal, 140 l; yellow or black on survivors) and a fuel cell on the rear wall are visible in the well [S8], [S9], [S1].
- Propellers: Hamilton Standard three-blade Hydromatic, constant speed, full feathering, "paddle blade" type, diameter 11 ft 7 in (3.53 m) [S1], [S9]. Feathering pump on the forward side of the firewall [S2]. Propeller anti-icer boots and a slinger ring at the blade roots [S2].
- Propeller finish on the Boeing drawing: all external surfaces of blades and hubs primed and given "one light coat of black camoflage finish"; "4 inches of each propeller tip to be bright yellow" (4 in = 0.10 m) [S5], [S6].
- The 457th BG painted propeller bosses in squadron colours (red, blue, white, yellow) [S12 page 8af-markings].

Disagreements

- Engine diameter and weight: 55.125 in (1.400 m), 1,308 lb (593 kg) [S7] against 54.25 in (1.378 m), 1,184 lb (537 kg) [S21].

Recalled, not confirmed

- Hub is the Hamilton Standard 23E50 with 6477A-0 blades (confident). The Hydromatic dome is a plain cylinder with a domed cap on the front of the hub; in service it is often bare or worn metal even though the drawing calls for black (medium).
- Hamilton Standard oval decal on the front face of each blade at about mid-span, blade data stencil near the root (medium).
- Cowl flaps run round the sides and bottom of the nacelle and are absent across the top where the nacelle fairs into the wing (medium); the number of flaps per nacelle could not be confirmed.
- Nose case engine grey, ignition harness a ring round the nose case, propeller governor on top of the nose case, push-rod tubes black, cylinders dark (medium).
- On the inboard nacelles the turbo sits under the rear of the nacelle behind the wheel well, with the exhaust pipe run along the outboard lower side; on the outboard nacelles it sits further forward on the underside (medium).
- The wheel-well interior on natural-metal aircraft is unpainted aluminium (medium).

## A3. Cockpit through the glass

Sourced

- Windshield is a V; a red button "in the vee of the windshield" controls the wiper/de-icing [S1]. Most G models have bulletproof windshield panels [S2]. The drawing shows a V windscreen, three side panes each side and overhead windows [S5, PHOTO]. Side gunners' style sliding is not relevant here; the pilots' side windows slide (see recalled).
- Two seats side by side with head rests and armour plate behind [S9 key]; pilot's seat with a plywood back on the Walk Around aircraft [S8].
- Control columns with three-spoke, semi-circular (half-wheel) control wheels [S7]; the aileron lock pin goes through the left column and holds the centre spoke [S1].
- Central pedestal between the seats: four throttles, propeller, mixture and turbo controls; autopilot (AFCE) panel on its front; elevator trim wheel on its left side; rudder trim wheel on the floor in front of it; aileron trim knob on the pilot's floor panel; control-lock lever recessed in the floor behind it; four hydraulic cowl-flap valves; switch box with magneto, flap, landing gear, identification-light and landing-light switches [S1], [S7]. Walk Around colours: silver throttle levers, shorter brown propeller knobs, red lock handles [S8].
- A switch panel above the instrument board carries the pilot's bomb-door and salvo switches on all-electric aircraft [S2].
- Top turret directly behind the pilots (see A4); doors and the hydraulic panel on the bulkhead behind [S9 key].
- Interior colours. The only sources that could be opened are forum posts by restorers, so treat as tertiary: exposed metal in the nose, cockpit and radio room was Dull Dark Green (the matt 1942 replacement for Bronze Green, said to be close to FS 34092); cockpit side walls, aft bulkhead and ceiling were bare metal covered with olive-green or olive-drab fabric padding, much of which was deleted by the time of the G; the bomb bay and everything aft of the radio room were unpainted aluminium on natural-metal aircraft; overall "Interior Green" or light grey seen in restorations is wrong [S19], [S20]; Walk Around also calls the light grey of restorations "inaccurate" [S8].

Recalled, not confirmed

- Instrument panel flat black with white markings; control wheels black with a round Boeing centre badge; seats Dull Dark Green or bare with olive cushions (medium).
- Pilots' side windows slide aft to open; two small overhead "eyebrow" windows each side of the centre line (medium).

## A4. Fuselage

Sourced

- Structure: aluminium-alloy rings (circumferential stiffeners), longitudinal stiffeners and stressed skin [S2]. Stations are numbered 1 to 11 with lettered sub-stations; main bulkheads at stations 3, 4, 5, 6 and 9; bomb bay between 4 and 5; radio room 5 to 6; waist 6 to 11; ball turret hung between frames 6A and 6B; tail wheel at station 7; the dorsal fin joins the fin at station 8; the tail gunner sits aft of station 11 [S7].
- Finish: "All metal surfaces... unfinished except as noted" [S5].
- Radio room: a window on each side, roof glazing with the upward-firing gun [S9 key "Radio compartment roof glazing", "Radio compartment window"], [S8]. On this block the gun fires through an open hatch: early aircraft had a removable Plexiglas panel and a gun on a sliding yoke; the enclosed swivel mount came at block 80-BO [S7], [S9], [S15]. Many 8th AF groups removed the radio gun altogether in 1944 (303rd BG order of Oct 1944; general statement for May 1944) [S11], [S17]. Camera pit doors in the floor [S1].
- Waist positions on this block: side by side ("straight across"), not staggered [S10]. The handbook describes windows that "slide forward to open", with an emergency release bar on the forward side of each window [S1]; In Action labels the two types "sliding Plexiglas window" and (later) sealed [S10]; Freeman says Plexiglas coverings came into production and that modification centres fitted framed covers early in 1944 [S9]. Both block 40-BO photographs show a framed multi-pane glazed window [S22, PHOTO]. Gun on a mount at the sill or on a post; slipstream deflector shield ahead of the window, shown raised [S9 key], [S7]. Wooden walkway and wooden ammunition boxes; 600 rounds per gun [S7], [S9], [S15]. Circumferential waist armour was still fitted on this block (deleted at 50-BO) [S15].
- Fuselage markings relative to the window (303rd BG): squadron code forward of the waist window, national insignia between, aircraft letter aft of the window; letters 48 in (1.22 m) high, black on natural metal [S12].
- Main entry door: right side, "just forward of the horizontal stabilizer" [S1]; between stations 6C/6G and 7 on the drawing [S5, PHOTO]; opens outward and has quick-release pins [S7].
- Ball turret (Sperry, A-2 model on this block [S15]): in the bottom of the fuselage aft of the radio compartment [S1]; hung from a tube and frame, turning in a ring gear, held by a yoke and gimbal [S7], [S9]; entry door in the rear of the ball [S8]; spent cases ejected outside [S9]; 500 rounds per gun in aluminium boxes [S7], [S8], [S9]; the ball is attached by 12 yoke nuts and 4 safety hooks and can be dropped in flight in about 20 minutes [S2].
- Top turret (Sperry A-1): behind the pilots; two guns; hand grips, range knob, hydraulic power unit [S1]; early low dome replaced by a taller dome with better view, the "later type" on G [S7], [S9 key]; 375 to 400 rounds per gun [S9], [S7].
- Marker beacon antenna on the belly between the entry door and the ball turret [S2].

Disagreements

- Waist mount name: K-6 [S10] against K-5 [S15].
- Top turret ammunition: 375 [S9] against 400 [S7] rounds per gun.
- Ball turret diameter: 44 in (1.12 m) [S7] against 3.5 ft (1.07 m) [S21].

Recalled, not confirmed

- Entry door is hinged on its forward edge (confident); it is a small rounded-corner door about 1.2 m high (low).
- Ball turret: a round, optically flat sighting window between the guns, smaller side panels, guns exiting through slots low on the front; aluminium castings left natural or painted to match the airframe (medium).
- Top turret dome about 1.0 m across with the guns about 0.6 m apart (low; estimates).
- Skin shows shallow "oil-canning" between frames on the rear fuselage, flush riveting forward and dome-head rivets aft (low).

## A5. Wings

Sourced

- Each wing: inboard panel (flap and nacelles), outboard panel (aileron), tip. Two truss spars; ribs numbered 1 at the root to 37 at the tip; "corrugated dural sheet, attached to the rib cords, reinforces the skin" [S2], [S7], [S9 key "Wing corrugated inner skin"]. The corrugation is inside; the outer skin is smooth.
- Flaps: all-metal split trailing-edge flaps on the inboard panels; one electric motor drives both through a retracting screw and rods; a hand-crank drive is under the camera-pit door in the radio room [S7], [S2].
- Ailerons: metal frame, fabric covered; trim tab on the left aileron only [S2], [S7], [S9 key].
- Fabric surfaces on natural-metal aircraft are finished to Boeing spec BAC5603 "Army specular" (aluminium dope) [S5]; survivors show a colour difference between fabric surfaces and metal [S8].
- De-icer boots on the wing, stabilizer and fin leading edges; "Do not paint under de-icer boot" [S5], [S7]. Combat crews often removed them because flak shredded them; an aircraft still wearing boots reads as new [S10].
- Fuel and oil filler caps on the wing upper surface (centre section) [S2], [S9 key "Fuel filler caps"]. Outer wing "Tokyo tanks": nine cells per side [S7], [S21].
- Walkway: "the black strip on top of the wing is a reinforced walkway" beside the fuselage [S8].
- Lights: navigation light at each wing tip; landing light in the leading edge outboard of the intakes (one each side) [S7], [S8]; passing light, position lights, four identification lights [S1], [S2]. A wing-tip light change came at block 15-VE (Vega) [S15].
- Three batteries in the wing leading edges just outboard of the fuselage [S1].
- National insignia: 60 in (1.52 m) diameter, centred 156 in (3.96 m) from the tip, upper left and lower right [S5].

Recalled, not confirmed

- Flap span runs from the fuselage to the inboard end of the aileron, flap chord about one fifth of the wing chord, full deflection 45 (medium).
- Passing light (red) is in the left wing leading edge beside the landing light; three coloured recognition lights (red, green, amber) are under the fuselage or right wing and a white one on top (low).
- Blue formation lights along the top of the wing and fuselage (low).

## A6. Tail

Sourced

- Fin with a long dorsal fin joined at station 8; horizontal stabilizers built like the wings, left and right interchangeable; tail surfaces use sheet stiffeners instead of corrugation [S7], [S2].
- Rudder and elevators: metal frame, fabric covered, each with a metal trim tab; elevator trim tabs were revised at block 35-BO [S7], [S15], [S9 key].
- De-icer boots on fin and stabilizer leading edges (often removed in service; the 42-97123 photo shows none on the fin) [S5], [S10], [S22 PHOTO].
- Tail gun position (original type, which this block has): "Conventional; closed in by canvas cover on tail" [S2]; "a tunnel opening at the extremity of the fuselage through which the guns projected... The sighting of these weapons was by a ring and bead placed just outside the gunner's armoured glass panel and linked to the gun movement by a series of levers and bell cranks" [S9]. Two .50 guns; gunner kneels on knee pads behind armour plate; seat tilts to three positions; ammunition boxes forward [S1]. The canvas boot round the guns is not painted [S5].
- Entry to the tail position: a small door in the bulkhead from the tail-wheel compartment, and an outside escape door [S1].
- Ammunition: 500 [S9] or 565 [S7] rounds per gun; a 303rd BG order limited the load to 800 rounds total [S11].
- Alarm bell "in the tail wheel compartment inside the dorsal fin" [S1].

Disagreements

- Escape door side: "below the right elevator" [S7] against "under the port stabilizer" [S8]. The handbook only says "side door" [S1].

Recalled, not confirmed

- The stinger has flat side windows and a small flat rear panel above the guns; the two barrels sit about 0.25 m apart and project about 0.5 to 0.6 m (low; estimates).
- There are no tail-wheel doors: the wheel goes up into an open well lined with a canvas boot (medium).
- White tail navigation light on the tail cone below the rudder (low).

## A7. Bomb bay

Sourced

- Between stations 4 and 5, where the wing spars attach [S7]. Narrow catwalk down the middle; four vertical racks: two outboard on the side walls and two inboard meeting the catwalk in a V [S7], [S8]. Bomb hoist brackets and a bay light [S9 key].
- 42 rack stations for bombs of 100 to 2,000 lb, each station marked with the weights it takes; B-7 shackles for 100 to 1,100 lb bombs; two external wing racks for 1,000 to 4,000 lb [S3].
- Bombs hang horizontally from shackles on the racks, stacked one above another [S7]. US GP bombs have two suspension lugs 14 in (0.356 m) apart on one side and a single lug on the opposite side at the centre of gravity; Army aircraft hoisted them with canvas slings [S4].
- Doors: two, hinged from the fuselage sides, complex curved shape with the actuating rod at the front of each door; electric motor under the forward end of the catwalk drives retracting screws; hand-crank socket in the step at the forward end of the catwalk [S7], [S8], [S2].
- Colours: on restored aircraft the inside of the door is chromate green and the racks silver [S8]; restorers' forum posts say the bay was unpainted on natural-metal aircraft [S20].
- Loads read in sources: "ten 500 lb bombs" (photo caption and a general description) [S10], [S17]; bombs of 500, 1,000 and 2,000 lb for industrial targets; the M64 500 lb and M65 1,000 lb types "accounted for most of the bombs dropped in the final year"; the 500 lb M17 incendiary cluster from January 1944 [S13].
- AN-M64 500 lb GP: overall 56.8 in (1.443 m); body length 45.0 in (1.143 m); body diameter 14.2 in (0.361 m); tail length 13.9 in (0.353 m); tail width 18.9 in (0.480 m); 510 to 535 lb [S4].
- AN-M65 1,000 lb GP: overall 67.1 in (1.704 m); body length 53.1 in (1.349 m); body diameter 18.8 in (0.478 m); tail length 18.5 in (0.470 m); tail width 25.4 in (0.645 m); about 965 to 1,040 lb [S4].
- Shape and colour: ogival nose, parallel sides, boat-tailed rear; box tail of four sheet-steel fins joined by four struts; olive drab body; a 1 in (25 mm) yellow band at the nose and another at the rear of the body (two at each end for Composition B filling); black stencilling [S4].

Recalled, not confirmed

- Usual 8th AF loads in mid-1944: 12 x 500 lb or 6 x 1,000 lb GP, or 10 x 500 lb incendiary clusters; 5,000 to 6,000 lb on long missions (medium).
- Bay opening roughly 2.4 m long by 1.3 m wide (low; estimate).
- Bombs hang nose forward with arming wires from the shackle to the nose and tail fuzes (confident).

## A8. Landing gear

Sourced

- Main legs: one oleo (oil-air) shock strut per side with torsion links, a drag strut and drag link, and a retraction screw; 24 V motor at the top of the nacelle with a 40:1 gearbox; hand-crank sockets on the forward bomb-bay bulkhead [S7], [S2].
- "Retracted forward and up into the nacelles, remaining partly exposed" [S9]; the drawing and the in-flight photo show about the lower third to half of the tyre below the nacelle [S5, S22 PHOTO].
- Wheels and tyres: 56 in (1.42 m) [S7], [S8] or 55 in (1.40 m) [S9]; duplex expander-tube brakes; brake valve on the rear of the leg; wheel hub discs (painted neutral grey on camouflaged aircraft) [S7], [S8], [S6].
- Left main gear in the 42-97123 photo: seen from outboard, the whole wheel disc is visible with no leg in front of it, so the single leg is on the inboard side of that wheel [S22 PHOTO]. Walk Around captions ("outboard view... showing hydraulic lines and brake assembly") are ambiguous on this [S8].
- Tail gear: wheel, fork/knuckle, treadle, oleo, electric retracting screw, anti-shimmy brake, lock [S2], [S7]; 26 in (0.66 m) smooth-contour tyre [S7], [S9].

Disagreements

- Tail wheel retraction direction, both in [S7]: the text says the "oleo strut retracts upwards and forwards towards the fuselage roof"; a photo caption says "the tail wheel retracts backwards and fully into the fuselage". The motor and screw are behind the oleo [S7].

Recalled, not confirmed

- The oleo pivots at its top about a cross axis; the screw behind it pulls the top linkage so the wheel swings aft and up until it is fully inside the well (this agrees with the caption, not the text) (medium).
- Main gear swings forward through roughly 85 to 90 about a pivot near the front spar (low).
- Legs natural aluminium or aluminium paint, oleo piston polished steel (medium).

## A9. Antennas and wires

Positions that were read

| Item | Position | Source |
| --- | --- | --- |
| Radio compass loop (SCR-269-G) | streamlined housing under the fuselage forward of the bomb-bay doors | [S7] |
| Radio compass sense antenna | whip just behind the chin turret | [S7] |
| Marker beacon (RC-43, RC-43B on this block) | under the fuselage between the main entry door and the ball turret | [S2], [S7], [S15] |
| Command set (SCR-274-N) and liaison set (SCR-287-A) wires | "HF antenna cables" at the fin; "dorsal aerial mast" and "antenna mast" on top of the fuselage near the radio room and waist | [S7 key], [S9 key] |
| Trailing wire antenna | reel/winch in the rear fuselage near the ball turret, fairlead below; retracted on the ground; about 50 ft (15 m) let out to reduce static | [S7 key], [S9 key], [S1], [S2] |
| VHF (SCR-522) | antenna at the forward end of the dorsal fin; factory fit only from block 80-BO, so on a 40-BO it is a theatre fit if present | [S7], [S15] |
| Blind-landing localiser (SCR-570 / RC-103) | antenna assembly just ahead of the astrodome; factory provision only from 42-102844, so normally absent on a 40-BO | [S7], [S15] |
| IFF (SCR-595 or SCR-695) | set in the waist; provision from block 10-BO | [S7], [S15] |
| Retractable rod antenna | exists; not to be extended above 240 mph (386 km/h) | [S1] |
| Static dischargers | not on wartime B-17s [S8]; a trailing-wire static discharger appears at block 70-BO [S15] | [S8], [S15] |
| Pitot | single mast, lower left nose | [S2], [S5 PHOTO] |

- The loop housing can be dropped before a wheels-up landing [S2].
- The in-flight photo of 42-97075 shows a mast standing on the fuselage top behind the radio room [S22 PHOTO].

Recalled, not confirmed

- Wire runs: two wires from the upper fin leading edge forward to masts or lead-ins on the fuselage top beside the radio room, one for the command set and one for the liaison set (low; I could not confirm the exact attachment points).
- IFF antenna is a short rod under the rear fuselage (low).

## A10. Finish and weathering, natural-metal 8th AF B-17G

Sourced

- Bare Alclad overall, "unfinished except as noted" [S5].
- Olive drab anti-glare panels (hatched on the drawing): the top of the nose from the windscreen forward to the nose-cone joint, bounded each side by a stringer line and converging forward; and on each nacelle and cowl the half that faces the fuselage, from the cowl front back to about 12 in (0.30 m) from the front spar line [S5, PHOTO]. "Note the anti-glare panels on the inside of the engine nacelles" [S10].
- Painted aluminium, not bare: chin turret fairing, pitot mast, fabric control surfaces [S5]. Black: propellers (yellow 4 in tips), de-icer boots, walkway strips [S5], [S8].
- Markings on natural metal: serial, codes and group symbol in black [S18], [S12]. The 303rd used a black triangle with a white C on some natural-metal aircraft from March 1944 and red-bordered triangles from August 1944 [S12].
- New aircraft are shiny; the finish "deteriorated quickly in the English weather" [S10].
- Mixed components: natural-metal aircraft with camouflaged outer wings, tails or other replacement parts, and fresh or mismatched patches from repairs and cheek-gun retrofits, were common [S18].
- De-icer boots often removed, leaving bare leading edges [S10], [S22 PHOTO].
- Exhaust and turbo heat discolour the nacelle skin around and behind the turbo; cowl flaps chip heavily [S8]. The 42-97123 photo shows broad dark streaks along the nacelle sides and over the under-wing area behind each engine [S22 PHOTO].
- Fabric surfaces differ in tone from the metal [S8], [S22 PHOTO].
- Crews painted names by their positions and ground crews on the nacelles [S10]; mission tallies in rows of small bombs beside the nose (five or more rows on 42-97123) [S22 PHOTO].

Recalled, not confirmed

- Panel-to-panel tone variation in the Alclad, a grey-brown exhaust plume back over the wing upper surface behind each turbo, oil streaks aft from the cowl flaps and under the nacelles, grey powder stains aft of the gun muzzles and case chutes, scuffed walkways at the wing roots, mud thrown up the rear fuselage from the main wheels (medium; general wartime photo knowledge).

---

# PART B - moving parts

## B1. Control surfaces and flaps

Sourced

- Ailerons: cable operated from the half-wheels; lock in neutral with a pin through the pilot's column [S1]. An OCR fragment of the Boeing aileron rigging diagram reproduced in Haynes says control-wheel rotation is limited to 126 by stops on the quadrant and 289 by stops on the control column, and that trailing-edge travel is given "for convenience in rigging and is approximately equivalent to the angular travel"; the surface angles themselves did not survive the OCR [S7].
- Trim: aileron tab (left aileron only) full travel = about 3-3/4 turns of the cockpit knob; rudder tab about 7 turns; elevator tabs about 6 turns [S1], [S2].
- Gust lock: rudder locks at neutral and the elevators lock in the DOWN position, so a parked aircraft has elevators drooped and rudder centred [S1]. External locks may also be fitted on the ground [S2].
- Autopilot: three servos on the main control cables (forum statement) [S19 search summary only; not opened, so treat as unconfirmed].
- Flaps: split flaps, electric, one motor in the left wing driving both sides [S7]. Do not lower above 147 mph (237 km/h); lowering takes 15 to 30 s; the switch must not be allowed to snap to UP or the flaps retract at once [S1]. Positions used: "1/3 flaps" and "full flaps" [S2]; a present-day operator's checklist says "Flaps - up or 15 as required" for take-off [S7]. Full flap lowers the stall by about 15 mph [S1], [S2], [S8].

Recalled, not confirmed (low confidence unless stated; verify against AN 01-20EG-2 before fixing these in a model)

- Flaps: full down 45 (confident; it agrees with 1/3 = 15 above).
- Ailerons: about 12 up and 12 down.
- Elevators: about 23 up and 14 down.
- Rudder: about 20 each side.
- Trim tabs: of the order of 10 each way.

## B2. Cowl flaps

Sourced

- Hydraulic; one actuating cylinder per engine at the top of the nacelle; four valves on the pedestal with OPEN, CLOSED and LOCKED positions; kept open for all ground running, taxi and take-off, and closed as needed in flight; valves left at LOCKED to guard against loss of oil through leaks [S1], [S7], [S2], [S14].
- Each nacelle's flaps move together as one group [S1], [S7].

Recalled, not confirmed

- Fully open the flap trailing edges stand out roughly 25 to 30 from the nacelle line (low; estimate from photographs).

## B3. Bomb bay doors

Sourced

- Two doors hinged at the fuselage sides, moved by retracting screws from one electric motor under the forward end of the catwalk [S7], [S1].
- Any salvo switch "opens the bomb bay doors electrically in about 12 seconds"; doors open, bombs gone, about 15 s in all [S3].
- Controls: bombardier's door handle or switch; pilot's switch on all-electric aircraft; hand crank in the catwalk step (counter-clockwise opens) [S1], [S2].
- Emergency release: the first part of the handle stroke unlocks the door latches so the doors drop free of the screws and are "held open by wind pressure" [S1], [S2].
- A bomb-bay tank vent line protrudes through a door when tanks are fitted [S2].
- Open position in flight (42-97075): the doors hang about vertically either side of the bay [S22 PHOTO].
- Ball turret clearance: the ball turret is in the next-but-one compartment aft (behind the radio room), not under the bay [S1], [S7]; no source read mentions a door interlock with the ball turret.

Recalled, not confirmed

- Each door swings outward and down through roughly 90 about a hinge line along the lower fuselage side (medium).
- The ball turret's fire cut-off cam also keeps its fire clear of open bomb doors and the propeller discs (low).

## B4. Landing gear

Sourced

- One toggle switch runs main wheels and tail wheel together [S1].
- Main gear: electric retraction screw, 40:1 gearbox; "full extension and retraction of either leg should take no longer than 45 seconds", stopped by limit switches [S7]. Retracts forward and up; tyre stays partly exposed [S9], [S7].
- A landing-gear safety switch on the leg was added at block 55-BO, so not on this block [S15], [S2].
- Tail wheel: retracting screw jack with shear bolt; castors through 360 when unlocked; a spring-loaded pin drops into a socket in the treadle when the wheel is centred; locked for take-off and landing, unlocked for taxi [S1], [S2], [S7].

Disagreement: tail wheel direction, see A8.

Recalled, not confirmed: see A8.

## B5. Propellers and turbo

Sourced

- Three-blade Hamilton Standard Hydromatic, 11 ft 7 in (3.53 m) [S9].
- Blade angles: 20 low pitch, 80 high pitch, 88 fully feathered [S7].
- Rotation: clockwise seen from behind, all four engines [S7].
- Reduction gear 16:9 (propeller turns at 0.5625 of engine speed) [S2], [S7]. Engine speeds read: idle 800 rpm then 1,100 for warm-up; 1,600 for magneto check; 2,500 take-off; 2,300 rated; 1,200 before shutdown [S14], [S1], [S2]. Propeller speeds by arithmetic: 450, 619, 900, 1,406, 1,294 and 675 rpm.
- A feathered propeller is stopped with blades edge-on; feathering pump pressure about 400 psi [S7].
- Turbo wheel: B-22 governed speed 26,400 rpm (earlier B-2 limit 23,400); on the ground it turns freely by hand; the waste gate is a butterfly at the nozzle-box exit, fully open at rest [S2], [S7].

Recalled, not confirmed

- Cruise is usually 2,000 to 2,100 engine rpm, about 1,125 to 1,180 propeller rpm (medium).

## B6. Turrets and guns

Sourced

- Bendix chin turret: 86 each side; +26 and -46; electric; two guns; sight N-6A or N-8 on the controller; controller swings in from the right; stowed extreme right at -3 elevation in the 303rd BG so water does not run down the barrels into the receivers [S3], [S7], [S11].
- Sperry A-1 top turret: 360; 0 to +85; fire cut-off cam for propeller arcs and tail; hand cranks for emergency positioning; stowed guns aft [S7], [S1]. Sperry type K computing sight driven by flexible shafts from the turret [S23].
- Sperry ball turret: 360 azimuth; elevation from horizontal to -90 [S1] (Haynes: "between 22 and 90 in depression" in one place [S7]); hydraulic drive; fire cut-off cam [S2]; stowed guns horizontal pointing aft and locked [S1]; entered with guns at -90 [S1]; never turned in elevation on the ground ("Be sure that the guns are not driven down into the ground") [S1]. The gunner can see a target "considerably above elevation limit of fire" when the turret points out to the side [S23].
- Powered turrets in general could slew at about 50 per second (general statement, not B-17 specific) [S17].
- Stinger tail guns: hand-held pair, about 30 in both planes, ring-and-bead sight outside the armoured glass linked to the guns by levers [S9]; "severely limited lateral traverse" [S8]; pilots check "guns locked in position" [S2].
- Waist guns: hand-held single .50 each side through the window; stowed with straps when not in use [S1].
- Cheek guns: hand-held single .50 each side when fitted [S1].
- Radio-room gun: single hand-held .50 firing up and aft through the roof opening [S7].
- All flexible guns and the chin turret were harmonised at 1,000 yards [S11].

Recalled, not confirmed (all low confidence; no manual figures were available)

- Waist gun in the unstaggered window: roughly 60 forward to 60 aft of straight out, about 30 up to 60 down, limited by the window frame.
- Cheek gun: roughly 30 to 40 either side of straight out abeam-forward, about 30 up and down.
- Radio-room gun: an upward cone from near vertical back to about 20 above the fuselage line, blocked forward by the top turret and aft by the fin.
- Stowed positions: waist guns swung inboard and strapped muzzle-aft; tail guns centred and level.

## B7. Doors and hatches

Sourced

- Main entry door: right rear, opens outward, quick-release pins for jettison [S1], [S7].
- Nose hatch: bottom left of the nose below the cockpit, quick-release for jettison [S1], [S7], [S8].
- Tail gunner: inside door in the bulkhead from the tail-wheel compartment, plus an outside emergency door with a release handle [S1], [S2].
- Ball turret door: in the back of the ball; handles pushed fully up to lock [S1], [S8].
- Waist windows slide forward to open (early type) and have an emergency release [S1].
- Radio compartment: camera-pit doors in the floor, double, hinged [S1]; roof hatch/panel removable [S7].
- Bomb-bay doors: B3.

Recalled, not confirmed

- Main entry door hinges on its forward edge and is usually removed or pinned open on the ground (medium).
- Nose hatch hinges at its forward edge and swings down and forward (medium).

## B8. Other things that move

Sourced

- Slipstream deflectors ahead of the waist windows hinge out ("raised position") [S9 key].
- Chin turret zip covers over the gun slots [S7].
- Trailing antenna reels in and out [S1], [S2].
- Landing lights: switched; no source read says they retract.
- Windshield wiper(s) [S1].
- Tail gunner's seat tilts to three positions [S1].
- De-icer boots pulse (alternately inflate and deflate) [S7].

Recalled, not confirmed

- Landing lights are fixed behind clear covers in the leading edge, not retractable (medium).

---

# Sources

Primary = wartime or official document (or a faithful copy). Secondary = later book or site. Tertiary = encyclopaedia or forum.

| No. | URL | What it is | Kind |
| --- | --- | --- | --- |
| S1 | https://archive.org/details/AN_01-20EF-1 (text read through https://archive.org/stream/AN_01-20EF-1/) | Pilot's Flight Operating Instructions, B-17F and G, AN 01-20EF-1, 1 Aug 1943 revised 1 Oct 1943 | Primary |
| S2 | https://archive.org/details/50-13 | Pilot Training Manual for the Flying Fortress B-17, AAF Manual 50-13, revised 1 May 1945 | Primary |
| S3 | https://archive.org/details/bif-mar-1945 | Bombardier's Information File, March 1945 | Primary |
| S4 | https://archive.org/details/OP1664USExplosiveOrdnance | NAVORD OP 1664, U.S. Explosive Ordnance, 28 May 1947 | Primary |
| S5 | https://aerovintage.com/B-17%20DWG%2015-7966%20NMF%20Markings%20and%20Insignia.pdf | Boeing drawing 15-7966 sheet 1A, markings and insignia, natural-metal B-17G (AF42-32045 and on), redrawn 2013 by Bill Stanczak; image PDF, read by eye | Primary (redrawn copy) |
| S6 | https://aerovintage.com/B-17%20DWG%2015-7966%20Camouflage%20Markings%20and%20Insignia.pdf | Same drawing, sheet 1 (camouflaged aircraft), redrawn | Primary (redrawn copy) |
| S7 | https://archive.org/details/boeing-b-17-flying-fortress-1935-0nwards-all-marks-owners-workshop-manual | Graeme Douglas, Boeing B-17 Flying Fortress Owners' Workshop Manual (Haynes); reproduces wartime manual diagrams; OCR text only | Secondary |
| S8 | https://archive.org/details/squadron-signal-walk-around-5516-b-17-flying-fortress-squadron-signal-walk-around-5516 | Lou Drendel, B-17 Flying Fortress Walk Around (Squadron/Signal 5516); mostly restored aircraft | Secondary |
| S9 | https://archive.org/details/b-17-flying-fortress | Roger Freeman and Rikyu Watanabe, B-17 Flying Fortress (text and cutaway key) | Secondary |
| S10 | https://archive.org/details/squadron-signal-in-action-n-63-b-17-flying-fortress-special | Larry Davis, B-17 in Action (Squadron/Signal Aircraft No. 63) | Secondary |
| S11 | https://www.303rdbg.com/sop-gunners.html | 303rd Bomb Group standing orders "Combat Gunners", 15 Oct 1944, transcribed | Primary (transcript) |
| S12 | https://www.303rdbg.com/aircraft-markings.html and https://www.303rdbg.com/8af-markings.html | 303rd BG and 8th AF markings summaries | Secondary |
| S13 | https://www.303rdbg.com/bombs.html | 8th AF bomb types summary | Secondary |
| S14 | https://www.303rdbg.com/sop-engine.html | 303rd BG standing orders, engine and aircraft operation, transcribed | Primary (transcript) |
| S15 | https://b17flyingfortress.de/en/datenbank/ | Production block list with per-block change notes (hover text) | Secondary |
| S16 | https://b17flyingfortress.de/en/b17/42-97061-general-ike/ | Aircraft history card for a block 40-BO aircraft | Secondary |
| S17 | https://b17flyingfortress.de/en/versionen/b-17g/ , https://b17flyingfortress.de/en/details/verteidigung/ , https://b17flyingfortress.de/en/details/abschnitte/ | B-17G, armament and sections pages | Secondary |
| S18 | https://95thbg.com/cms/2019/12/6/camouflage-and-markings | 95th BG, chronological development of B-17 camouflage and markings (abstract of Paul Andrews, 1990) | Secondary |
| S19 | https://warbirdinformationexchange.org/phpBB3/viewtopic.php?f=3&t=66403 | Forum thread on B-17 interiors (restorers' posts) | Tertiary |
| S20 | https://warbirdinformationexchange.org/phpBB3/viewtopic.php?p=430599 | Forum thread "Shoo Shoo Baby B-17G Interior" | Tertiary |
| S21 | https://en.wikipedia.org/wiki/Boeing_B-17_Flying_Fortress , https://en.wikipedia.org/wiki/Ball_turret , https://en.wikipedia.org/wiki/Tokyo_tanks , https://en.wikipedia.org/wiki/Wright_R-1820_Cyclone , https://en.wikipedia.org/wiki/M2_Browning | Wikipedia articles (plain-text extracts) | Tertiary |
| S22 | https://commons.wikimedia.org/wiki/File:457bg-B-17G-40-BO-42-97075.jpg and https://commons.wikimedia.org/wiki/File:B-17GatKingmanTriangleU_(4437666860).jpg (found through https://commons.wikimedia.org/wiki/Category:Boeing_B-17G-40-BO) | Two period photographs of block 40-BO aircraft, viewed at 500 px and 960 px | Primary (photographs; my reading) |
| S23 | https://archive.org/details/ob14-227a_42-08 | Sperry Type K Automatic Computing Sights, Information for Gunners, August 1942 | Primary |

Opened but nothing used: Instructors' Supplement to the Pilot Training Manual (https://archive.org/details/ISPTMB17); the Oct 1944 printing of the Pilot Training Manual (https://archive.org/details/usaf-pilot-training-manual-for-the-flying-fortress-b-17); Wright R-1820 handbooks TO 02-35GC-1 and -2; Hamilton Standard "Prop to Pilot"; Navy "Aircraft Turrets" 1946; AAF turret development history; https://www.303rdbg.com/crew-duties.html; https://b17flyingfortress.de/en/details/turbolader/.

Tried and refused or blocked: www.nationalmuseum.af.mil fact sheets (403 to automated requests); aerovintage.com/b17bits.htm and its forum (429, 409); digitalcollections.museumofflight.org (host not reachable); archive.org lending-only books (Bowers, Lloyd, the Army Models B-17F and G handbook reprint); Wikimedia Commons search API (busy/rate limited).
