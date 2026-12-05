(() => {
  const SYSTEMS = [
    { id: "start", label: "Starting", blurb: "Click, crank, stall" },
    { id: "engine", label: "Engine", blurb: "Idle, power, lights" },
    { id: "brakes", label: "Brakes", blurb: "Pedal, noise, pull" },
    { id: "ride", label: "Steering and ride", blurb: "Shake, clunk, pull" },
    { id: "cool", label: "Cooling", blurb: "Gauge, heat, coolant" },
    { id: "trans", label: "Transmission", blurb: "Shift, slip, delay" },
    { id: "electric", label: "Electrical", blurb: "Battery, lights" },
    { id: "smells", label: "Smells and smoke", blurb: "Leaks and exhaust" },
    { id: "climate", label: "Cabin air", blurb: "A/C and airflow" },
  ];

  const CONDITIONS = [
    { id: "cold", label: "Only when cold" },
    { id: "hot", label: "Only when hot" },
    { id: "overnight", label: "After sitting overnight" },
    { id: "highway", label: "At highway speed" },
    { id: "braking", label: "While braking" },
    { id: "turning", label: "While turning" },
    { id: "load", label: "On hills or hard acceleration" },
    { id: "ac", label: "With the A/C on" },
    { id: "rain", label: "In the wet" },
  ];

  const SYMPTOMS = [
    { id: "no-crank-click", systems: ["start"], label: "Clicks, but the engine does not turn over" },
    { id: "slow-crank", systems: ["start"], label: "Cranks slowly" },
    { id: "cranks-no-start", systems: ["start"], label: "Cranks normally but will not fire" },
    { id: "starts-dies", systems: ["start", "engine"], label: "Starts, then stalls" },
    { id: "needs-jump", systems: ["start", "electric"], label: "Only starts with a jump" },
    {
      id: "dies-after-jump",
      systems: ["start", "electric"],
      label: "Runs after a jump, then dies while driving",
      specific: true,
    },
    { id: "no-start-hot", systems: ["start"], label: "Will not start once the engine is hot" },
    { id: "no-start-intermittent", systems: ["start"], label: "Sometimes will not start, then it is fine" },
    { id: "rough-idle", systems: ["engine"], label: "Rough or shaking idle" },
    { id: "misfire-shake", systems: ["engine"], label: "Shakes or misfires while driving" },
    { id: "low-power", systems: ["engine"], label: "Feels down on power" },
    { id: "hesitation", systems: ["engine"], label: "Hesitates when I press the gas" },
    { id: "stall-drive", systems: ["engine"], label: "Stalls while driving" },
    { id: "knock", systems: ["engine"], label: "Pinging or knocking under load" },
    { id: "high-idle", systems: ["engine"], label: "Idle stays too high" },
    { id: "tick-rpm", systems: ["engine"], label: "Ticking that speeds up with the engine" },
    { id: "vib-idle", systems: ["engine"], label: "Shakes in gear at a stop, smoother when revved" },
    { id: "belt-squeal", systems: ["engine", "electric"], label: "Squeals for a few seconds at startup" },
    {
      id: "flashing-cel",
      systems: ["engine"],
      label: "Check engine light is flashing",
      specific: true,
      safety: "park",
      banner:
        "A flashing check engine light usually means an active misfire. That can ruin the catalytic converter. Park the car.",
    },
    { id: "solid-cel", systems: ["engine"], label: "Check engine light is on and steady" },
    { id: "squeal-brake", systems: ["brakes"], label: "Squeals when I brake" },
    {
      id: "grind-brake",
      systems: ["brakes"],
      label: "Grinds when I brake",
      specific: true,
      safety: "park",
      banner:
        "Grinding usually means the pads are worn down to metal. Stopping power is already worse. Park it and have the brakes repaired before another trip.",
    },
    {
      id: "soft-pedal",
      systems: ["brakes"],
      label: "Brake pedal feels soft or spongy",
      safety: "park",
      banner:
        "A soft brake pedal is a braking fault. If the car still stops, go straight to a shop. If the pedal keeps sinking, have it towed.",
    },
    {
      id: "pedal-floor",
      systems: ["brakes"],
      label: "Brake pedal sinks to the floor",
      specific: true,
      safety: "tow",
      banner: "A pedal that sinks to the floor can mean the brakes have lost hydraulics. Have the car towed.",
    },
    { id: "pull-brake", systems: ["brakes", "ride"], label: "Pulls to one side when braking" },
    { id: "vib-brake", systems: ["brakes"], label: "Pedal or wheel shakes when braking" },
    {
      id: "hard-pedal",
      systems: ["brakes"],
      label: "Brake pedal is suddenly hard",
      safety: "park",
      banner:
        "A hard pedal can mean the power brakes are not helping, so the car takes much more distance to stop. If braking feels weak, have it towed.",
    },
    { id: "pull-side", systems: ["ride"], label: "Pulls to one side while driving" },
    { id: "shake-speed", systems: ["ride"], label: "Shakes at highway speed" },
    { id: "wander", systems: ["ride"], label: "Wanders and needs constant correction" },
    { id: "clunk-bumps", systems: ["ride"], label: "Clunks over bumps" },
    { id: "clunk-turn", systems: ["ride"], label: "Clunks when turning" },
    { id: "click-turn", systems: ["ride"], label: "Clicks or pops when turning", specific: true },
    { id: "hum-speed", systems: ["ride"], label: "Hum or roar that changes with speed" },
    {
      id: "loose-steer",
      systems: ["ride"],
      label: "Steering feels loose or vague",
      specific: true,
      safety: "park",
      banner:
        "Loose steering can be a worn joint. If the wheel has play or the car wanders hard, park it. A joint that lets go takes steering with it.",
    },
    {
      id: "tire-bulge",
      systems: ["ride"],
      label: "A tire has a bubble, deep crack, or exposed cord",
      specific: true,
      safety: "park",
      banner:
        "A bulged or corded tire can fail at speed. Drive only slowly to a tire shop, or have it towed if the tire is already low.",
    },
    {
      id: "gauge-red",
      systems: ["cool"],
      label: "Temperature gauge is in the red, or I see steam",
      specific: true,
      safety: "park",
      banner:
        "Stop and shut the engine off. Wait until it is fully cold before you open a coolant cap. Driving an overheating engine can warp the head.",
    },
    { id: "gauge-high", systems: ["cool"], label: "Runs hotter than normal, but not in the red" },
    { id: "gauge-low", systems: ["cool"], label: "Gauge stays low and the heater is weak" },
    { id: "heater-cold", systems: ["cool", "climate"], label: "Heater blows cold when the engine is warm" },
    { id: "coolant-low", systems: ["cool"], label: "Coolant keeps getting low" },
    { id: "slip", systems: ["trans"], label: "Engine revs, but the car does not pick up" },
    { id: "hard-shift", systems: ["trans"], label: "Shifts hard or clunks into gear" },
    { id: "delay-engage", systems: ["trans"], label: "Pause before it goes into gear" },
    { id: "trans-whine", systems: ["trans"], label: "Whines in gear" },
    {
      id: "no-move",
      systems: ["trans"],
      label: "Will not move in gear",
      specific: true,
      safety: "park",
      banner: "Forcing a transmission that will not move can finish it off. Park the car.",
    },
    { id: "dim-lights", systems: ["electric"], label: "Lights are dim, especially at idle" },
    { id: "battery-light", systems: ["electric"], label: "Battery or charging light is on", specific: true },
    { id: "dead-overnight", systems: ["electric", "start"], label: "Battery is dead after sitting" },
    { id: "flicker", systems: ["electric"], label: "Lights flicker while driving" },
    { id: "burn-oil", systems: ["smells", "engine"], label: "Burning oil smell" },
    {
      id: "fuel-smell",
      systems: ["smells"],
      label: "Strong fuel smell",
      specific: true,
      safety: "park",
      banner: "A strong fuel smell can be a leak. Park outdoors, away from flames and sparks, and have it checked before you drive it.",
    },
    { id: "rotten-egg", systems: ["smells"], label: "Rotten egg smell from the exhaust", specific: true },
    { id: "exhaust-smell", systems: ["smells"], label: "Exhaust smell in or under the car" },
    { id: "puddle", systems: ["smells", "cool"], label: "Fresh puddle under the car" },
    { id: "white-smoke", systems: ["smells", "cool"], label: "White smoke from the exhaust" },
    { id: "blue-smoke", systems: ["smells", "engine"], label: "Blue smoke from the exhaust" },
    { id: "black-smoke", systems: ["smells", "engine"], label: "Black smoke under acceleration" },
    { id: "sweet-smell", systems: ["smells", "cool"], label: "Sweet smell, inside or outside" },
    { id: "ac-warm", systems: ["climate"], label: "A/C is not cold" },
    { id: "ac-idle", systems: ["climate"], label: "A/C is cold while moving, warm at a stop" },
    { id: "weak-air", systems: ["climate"], label: "Airflow from the vents is weak" },
    { id: "musty", systems: ["climate"], label: "Musty smell from the vents" },
  ];

  const CAUSES = [
    {
      id: "weak-battery",
      title: "Weak or discharged battery",
      urgency: "soon",
      priority: 1,
      service: "battery",
      symptoms: ["no-crank-click", "slow-crank", "needs-jump", "dim-lights", "dead-overnight"],
      conditions: ["cold", "overnight"],
      summary: "The battery does not have enough power to turn the starter, especially after it sits or in the cold.",
      why: "A battery that is several years old often fails by cranking slower and slower, then clicking instead of turning the engine.",
      checks: [
        "Look at the posts for white or green crust and make sure the clamps do not twist by hand.",
        "If a jump gets it started and it keeps running, the battery is the first part to test. Most parts stores will load-test it for free.",
        "If the same battery dies again overnight after a good test, look at a drain or a weak alternator.",
      ],
    },
    {
      id: "terminals",
      title: "Loose or corroded battery connection",
      urgency: "soon",
      priority: 2,
      service: "battery",
      symptoms: ["no-crank-click", "no-start-intermittent", "dim-lights"],
      conditions: [],
      summary: "A bad connection acts like a dead battery, then works again after a bump or a wiggle.",
      why: "The starter needs a lot of current. A loose clamp or a layer of corrosion is enough to stop that current.",
      checks: [
        "With the car off, try to twist each clamp. It should not move.",
        "Corrosion can be cleaned, but if the clamp is cracked or the cable is green under the insulation, the cable should be replaced.",
      ],
    },
    {
      id: "starter",
      title: "Worn starter",
      urgency: "soon",
      priority: 2,
      symptoms: ["no-crank-click", "no-start-hot", "no-start-intermittent"],
      conditions: ["hot"],
      summary: "A tired starter clicks or does nothing, often after the engine is hot, with a battery that tests fine.",
      why: "Heat soaks into the starter and a worn solenoid or motor fails until it cools.",
      checks: [
        "Confirm the battery tests good before replacing a starter. A weak battery is more common.",
        "Note whether it fails only when hot. That pattern points at the starter more than the battery.",
      ],
    },
    {
      id: "alternator",
      title: "Alternator not charging",
      urgency: "soon",
      priority: 1,
      service: "serpentine",
      symptoms: ["dies-after-jump", "battery-light", "dim-lights", "flicker", "needs-jump", "belt-squeal"],
      conditions: ["ac"],
      summary: "The car runs on the battery until the battery is empty, then it stalls. Lights often dim at idle.",
      why: "The alternator refills the battery while the engine runs. If it quits, or the belt that turns it slips, the battery is on its own.",
      checks: [
        "Look at the serpentine belt. Glazing, cracks, or a squeal at startup mean the belt is part of the story.",
        "A parts store can test the charging system in a few minutes. Do that before buying a battery and an alternator together.",
        "If it already died once while driving, it can stall again in traffic. Have it tested the same day.",
      ],
    },
    {
      id: "fuel-delivery",
      title: "Fuel is not reaching the engine",
      urgency: "soon",
      priority: 2,
      symptoms: ["cranks-no-start", "starts-dies", "hesitation", "low-power"],
      conditions: ["load"],
      summary: "The engine turns over but never catches, or it starves under load. A failed pump, relay, or empty tank all look similar.",
      why: "Starting needs fuel pressure. A pump that is dying often gets loud, then leaves you with a long crank.",
      checks: [
        "Check the gauge before chasing a pump. It happens.",
        "Turn the key to ON and listen by the tank for a two-second hum. Silence does not prove the pump is dead, but a hum means it is at least trying.",
        "A strong fuel smell belongs to a leak, which is a different problem. Park the car if you smell fuel.",
      ],
    },
    {
      id: "crank-sensor",
      title: "Crankshaft position sensor",
      urgency: "soon",
      priority: 2,
      symptoms: ["cranks-no-start", "stall-drive", "no-start-hot"],
      conditions: ["hot"],
      summary: "The engine cranks with no fire, or it stalls hot and will not restart until it cools. There is often a stored code.",
      why: "The computer needs this sensor to time spark and fuel. When it drops out, the engine has nothing to work with.",
      checks: [
        "Read the code. P0335 is the usual one, but other codes can point at the same circuit.",
        "Heat-related no-starts are a known pattern. A shop confirms it with a scan tool while it is failing.",
      ],
    },
    {
      id: "spark-plugs",
      title: "Worn spark plugs",
      urgency: "soon",
      priority: 1,
      service: "spark-plugs",
      symptoms: ["rough-idle", "misfire-shake", "hesitation", "low-power", "knock"],
      conditions: ["cold", "load"],
      summary: "The engine misses, hesitates, or pings, especially cold or under load. Plugs are a wear item.",
      why: "The gap grows as the electrode wears. The coil then struggles to fire the mixture, which feels like a shake or a flat spot.",
      checks: [
        "Check when they were last replaced. Many iridium plugs are due around 100,000 miles. Older copper plugs are sooner.",
        "If one cylinder is named in a code (P0301 and up), a plug or a coil on that cylinder is the usual first step.",
      ],
    },
    {
      id: "coil",
      title: "Ignition coil or plug wire",
      urgency: "soon",
      priority: 1,
      service: "spark-plugs",
      symptoms: ["misfire-shake", "rough-idle", "stall-drive"],
      conditions: ["rain"],
      summary: "A single cylinder quits. The car shakes, and a code often names the cylinder. Wet weather makes some coils worse.",
      why: "One coil per cylinder is common. When it fails, that cylinder pumps raw fuel into the exhaust.",
      checks: [
        "If the light is flashing, park it. Raw fuel overheats the catalytic converter.",
        "Read the code so you know which cylinder. Swapping the coil with a neighbor cylinder, then seeing if the misfire moves, is a fair test on coil-on-plug engines.",
      ],
    },
    {
      id: "vacuum-leak",
      title: "Vacuum leak",
      urgency: "soon",
      priority: 1,
      symptoms: ["rough-idle", "high-idle", "starts-dies"],
      conditions: ["cold"],
      summary: "Idle is high or uneven, and it often smooths out a little as you rev it. A hiss around the intake is a clue.",
      why: "Unmetered air leans the mixture out. The computer may not be able to correct enough at idle.",
      checks: [
        "Listen around the intake hose and brake booster hose for a hiss with the engine running. Keep hands, hair, and clothing clear of the belt.",
        "A cracked intake hose is a common, cheap fix. A smoke test at a shop finds the quieter leaks.",
      ],
    },
    {
      id: "air-filter",
      title: "Clogged engine air filter",
      urgency: "ok",
      priority: 2,
      service: "engine-air",
      symptoms: ["low-power", "hesitation", "black-smoke"],
      conditions: ["load"],
      summary: "The engine feels flat, especially at higher speed. The filter is an easy thing to look at first.",
      why: "A filter packed with dirt restricts air. It is rarely the cause of a sudden failure, and it is still worth ruling out.",
      checks: [
        "Hold the filter up to the sky. If you cannot see light through it, replace it.",
        "A filthy filter does not explain a flashing light or a dead misfire. Keep looking if those are present.",
      ],
    },
    {
      id: "maf",
      title: "Dirty mass airflow sensor",
      urgency: "soon",
      priority: 2,
      symptoms: ["rough-idle", "hesitation", "stall-drive", "starts-dies", "low-power"],
      conditions: [],
      summary: "Idle hunts, the car stalls leaving a stop, or it stumbles as you pull away. The air filter is often dirty too.",
      why: "The sensor tells the computer how much air is entering. Oil from an over-oiled aftermarket filter, or dirt, throws that reading off.",
      checks: [
        "Look at the air filter and the intake hose for splits.",
        "Cleaning the sensor is a known service, and it needs the correct electronics cleaner. Brake cleaner and shop rags can ruin it.",
      ],
    },
    {
      id: "thermostat-closed",
      title: "Thermostat stuck closed",
      urgency: "soon",
      priority: 1,
      service: "coolant",
      symptoms: ["gauge-high"],
      conditions: ["load"],
      summary: "The gauge climbs higher than it used to, especially on hills or in traffic, and there may be no obvious leak.",
      why: "A thermostat that will not open traps hot coolant in the engine. The radiator stays cooler than it should.",
      checks: [
        "If the gauge reaches the red or you see steam, treat it as overheating and shut it down.",
        "Confirm the coolant level when the engine is cold. Low coolant climbs the gauge too.",
      ],
    },
    {
      id: "thermostat-open",
      title: "Thermostat stuck open",
      urgency: "soon",
      priority: 1,
      service: "coolant",
      symptoms: ["heater-cold", "gauge-low"],
      conditions: ["cold"],
      summary: "The engine takes forever to warm up, the gauge sits low, and the heater stays lukewarm on the highway.",
      why: "Coolant circulates through the radiator all the time, so the engine never reaches operating temperature.",
      checks: [
        "This is a fuel-economy and heater problem more than a roadside failure. A code P0128 often comes with it.",
        "Low coolant can also kill heater output. Check the cold level before replacing parts.",
      ],
    },
    {
      id: "overheating",
      title: "Engine is overheating",
      urgency: "park",
      priority: 1,
      service: "coolant",
      symptoms: ["gauge-red", "gauge-high", "coolant-low", "sweet-smell"],
      conditions: ["load"],
      summary: "The engine is making more heat than the cooling system is removing. Steam, a red gauge, or a boiling reservoir all count.",
      why: "Common reasons are low coolant, a stuck thermostat, a failed fan, a slipping belt, or a water pump that is no longer moving coolant.",
      checks: [
        "Shut the engine off and let it go fully cold. Opening a hot cap can throw boiling coolant.",
        "When it is cold, look at the level, then look for crusty green, orange, or pink residue at hoses, the radiator, and the water pump.",
        "If the oil looks like chocolate milk, or thick white smoke keeps coming from the exhaust, stop driving it. That can be a head gasket.",
      ],
    },
    {
      id: "coolant-leak",
      title: "Coolant leak",
      urgency: "soon",
      priority: 1,
      service: "coolant",
      symptoms: ["coolant-low", "sweet-smell", "puddle", "heater-cold", "gauge-high"],
      conditions: [],
      summary: "Coolant disappears and often leaves a sweet smell or a colored puddle. The heater may go cold as the level drops.",
      why: "Hoses, the radiator, the water pump, and the reservoir are the usual external leaks. Some leaks only show up when the system is hot and under pressure.",
      checks: [
        "Check the level only when the engine is cold.",
        "A puddle that feels slippery and looks green, orange, or pink is coolant. Clear water under the front after A/C use is normal condensate.",
        "A leak that keeps returning will become an overheat. Fix the leak before a long trip.",
      ],
    },
    {
      id: "head-gasket",
      title: "Possible head gasket leak",
      urgency: "soon",
      priority: 1,
      service: "coolant",
      symptoms: ["white-smoke", "coolant-low", "sweet-smell", "gauge-high"],
      conditions: [],
      summary: "Coolant is being burned or pushed into the oil. A short white puff on a cold morning is usually just condensation. Continuous white smoke is not.",
      why: "A failed gasket lets coolant into a cylinder or into the crankcase. The engine then overheats and the oil turns milky.",
      checks: [
        "Look at the oil fill cap and the dipstick. Tan foam or a milkshake color is a reason to stop driving.",
        "A shop confirms this with a chemical test of the coolant or a cylinder leak-down. Do not keep topping it off and driving.",
      ],
    },
    {
      id: "low-oil",
      title: "Low oil, or oil not reaching the top end",
      urgency: "soon",
      priority: 1,
      service: "oil",
      symptoms: ["tick-rpm", "blue-smoke"],
      conditions: ["cold"],
      summary: "A tick that follows engine speed can be lifters that are starving, or simply an oil level that is too low.",
      why: "Engines that burn or leak oil get noisy before they get damaged, if you catch the level in time.",
      checks: [
        "Park on level ground, shut the engine off, wait a minute, and read the dipstick. Add the grade printed on the cap if it is low.",
        "If the tick stays loud with the level full, or an oil-pressure light comes on, shut it off and have it towed.",
      ],
    },
    {
      id: "belt",
      title: "Slipping serpentine belt",
      urgency: "soon",
      priority: 1,
      service: "serpentine",
      symptoms: ["belt-squeal", "battery-light", "gauge-high", "hard-pedal"],
      conditions: ["cold", "rain"],
      summary: "A chirp or squeal at startup, then a charging light or a rising temperature gauge, means the belt is not turning its pulleys.",
      why: "One belt often drives the alternator, the water pump, and the power-steering pump. When it slips, several systems fail together.",
      checks: [
        "Look at the belt with the engine off. Cracks, missing ribs, or a shiny glazed side mean it is due.",
        "A charging light plus a hot gauge is a same-day repair. The engine can overheat once the pump stops turning.",
      ],
    },
    {
      id: "brake-pads",
      title: "Brake pads are wearing out",
      urgency: "soon",
      priority: 1,
      service: "brake-inspect",
      symptoms: ["squeal-brake"],
      conditions: ["braking"],
      summary: "A high squeal when you brake is often the wear tab touching the rotor. The brakes can still stop the car.",
      why: "Pads are designed to make noise before the friction material is gone. Grinding is the next stage, and that one is no longer a warning.",
      checks: [
        "Have the pads measured. Many cars are due somewhere around 3 mm or less.",
        "A squeal only on the first stop of a damp morning can be surface rust on the rotors. It should go away after a few stops.",
      ],
    },
    {
      id: "brake-metal",
      title: "Pads worn to metal",
      urgency: "park",
      priority: 1,
      service: "brake-pads",
      symptoms: ["grind-brake", "vib-brake"],
      conditions: ["braking"],
      summary: "A grind while braking means metal is cutting the rotor. Stopping distances are already longer.",
      why: "Once the friction material is gone, the backing plate machines a groove into the rotor and heat builds fast.",
      checks: [
        "Park the car. This is a repair, not a wait-and-see noise.",
        "Plan on rotors as well as pads if it has been grinding. A shop will measure them.",
      ],
    },
    {
      id: "brake-hydraulics",
      title: "Brake fluid leak or air in the lines",
      urgency: "tow",
      priority: 1,
      service: "brake-fluid",
      symptoms: ["soft-pedal", "pedal-floor"],
      conditions: ["braking"],
      summary: "The pedal travels too far because pressure is escaping or the fluid is boiling. This is a braking failure.",
      why: "A leak at a caliper, line, or hose, or fluid that is full of water, lets the pedal sink. Old brake fluid absorbs moisture over a few years.",
      checks: [
        "Look in the reservoir if you can see it without removing a hot cap nearby. A sudden drop means a leak.",
        "Look at the inside of each wheel for wet fluid. Do not drive it to 'see if it gets worse.'",
      ],
    },
    {
      id: "brake-booster",
      title: "Power brake booster or vacuum hose",
      urgency: "park",
      priority: 1,
      symptoms: ["hard-pedal", "rough-idle", "high-idle"],
      conditions: [],
      summary: "The pedal is hard and the car takes a long push to stop. A split booster hose can also make the idle rough.",
      why: "The booster uses engine vacuum to multiply your foot. Lose that vacuum and you are left with manual brakes.",
      checks: [
        "With the engine off, pump the pedal a few times, hold it, and start the engine. The pedal should drop a little. If it does not, the booster help is missing.",
        "If stopping feels unsafe, have it towed.",
      ],
    },
    {
      id: "warped-rotors",
      title: "Uneven rotors",
      urgency: "soon",
      priority: 1,
      service: "brake-inspect",
      symptoms: ["vib-brake"],
      conditions: ["braking", "highway"],
      summary: "The wheel or pedal pulses in time with the wheels, and only when you are on the brakes.",
      why: "Rotor thickness varies, so the pads grab and release as the rotor turns. It is often from heat, not from a rotor that was cast wrong.",
      checks: [
        "A shake only on the brakes points at rotors. A shake at speed with your foot off the brake points at tires.",
        "Have them measured. Replacement is common. Pads usually go with them.",
      ],
    },
    {
      id: "caliper",
      title: "Dragging brake caliper",
      urgency: "soon",
      priority: 1,
      service: "brake-inspect",
      symptoms: ["pull-brake", "pull-side", "vib-brake"],
      conditions: ["braking"],
      summary: "The car pulls when you brake, and one wheel may smell hot or radiate heat after a drive.",
      why: "A caliper slide or piston sticks, so that brake stays on. It wears the pad, overheats the rotor, and tugs the car to that side.",
      checks: [
        "After a careful drive, compare heat near the wheels from a distance. One much hotter wheel is a clue. Do not touch a hot rotor.",
        "Have it repaired soon. A dragging brake can overheat the hub and ruin the rotor.",
      ],
    },
    {
      id: "low-tire",
      title: "Low tire pressure",
      urgency: "ok",
      priority: 1,
      service: "tires",
      symptoms: ["pull-side", "shake-speed", "wander"],
      conditions: ["highway"],
      summary: "A car often pulls or feels vague because one tire is simply low. This is the first thing to measure.",
      why: "A few psi of difference is enough to tug the wheel. Pressure also drops in cold weather.",
      checks: [
        "Set all four tires to the pressures on the driver's door sticker, checked when the tires are cold.",
        "If one tire is much lower than the others, look for a screw or a leak before you only add air.",
      ],
    },
    {
      id: "alignment",
      title: "Alignment off",
      urgency: "soon",
      priority: 2,
      service: "alignment",
      symptoms: ["pull-side", "wander"],
      conditions: ["highway"],
      summary: "The car drifts with the pressures correct, or the wheel sits off-center on a straight road.",
      why: "A curb strike or worn parts knock the angles out. Tires then wear on one edge.",
      checks: [
        "Set the pressures first. Alignment is the next test if it still pulls.",
        "Look at the tread. One shoulder worn smooth means the car has been out of alignment for a while.",
      ],
    },
    {
      id: "tire-balance",
      title: "Wheel out of balance",
      urgency: "ok",
      priority: 1,
      service: "tire-rotation",
      symptoms: ["shake-speed"],
      conditions: ["highway"],
      summary: "A shake shows up in a speed band, often around highway speed, and eases when you slow down. It is there even when you are not braking.",
      why: "A lost wheel weight or a flat-spotted tire makes the wheel hop once per revolution.",
      checks: [
        "Note the speed where it starts and stops. Balance problems are speed-specific.",
        "A shake only while braking is the rotors, not the balance.",
      ],
    },
    {
      id: "tire-damage",
      title: "Damaged tire or bent wheel",
      urgency: "soon",
      priority: 1,
      service: "tires",
      symptoms: ["shake-speed", "pull-side", "tire-bulge"],
      conditions: ["highway"],
      summary: "A bend, a separated belt, or a bulge shakes the car and can fail without much warning.",
      why: "Potholes bend wheels and break belts inside the tire. The tread can look normal while the sidewall is bubbling.",
      checks: [
        "Inspect each sidewall for a bubble, a deep crack, or cord. That tire comes off the car.",
        "A slow trip to a tire shop is reasonable if the tire is holding air and you cannot see damage. A low or bulged tire should be towed.",
      ],
    },
    {
      id: "steering-joint",
      title: "Worn ball joint or tie rod",
      urgency: "soon",
      priority: 1,
      symptoms: ["clunk-turn", "loose-steer", "wander", "clunk-bumps"],
      conditions: ["turning"],
      summary: "A clunk when you turn, play in the wheel, or a wander that alignments do not fix.",
      why: "These joints locate the wheel. Wear starts as a clunk and can end with the wheel leaning at an angle.",
      checks: [
        "Have the play checked with the wheel off the ground. This is a shop inspection, not a driveway guess.",
        "If the steering already feels loose, park the car.",
      ],
    },
    {
      id: "sway-link",
      title: "Sway bar link or bushing",
      urgency: "ok",
      priority: 2,
      symptoms: ["clunk-bumps"],
      conditions: ["turning"],
      summary: "A light clunk over small bumps, often at parking-lot speeds. The car still steers straight.",
      why: "Links and bushings wear and knock. They are a comfort and handling item, and a different sound from a loose steering joint.",
      checks: [
        "If the clunk comes with wandering or loose steering, treat it as a joint and have it inspected before driving.",
        "Links are a common, inexpensive rattle. A shop can shake them down in minutes.",
      ],
    },
    {
      id: "wheel-bearing",
      title: "Wheel bearing",
      urgency: "soon",
      priority: 1,
      symptoms: ["hum-speed", "shake-speed"],
      conditions: ["highway", "turning"],
      summary: "A hum or growl that rises with speed. It often changes when you steer gently left or right.",
      why: "The bearing race pits, then the noise tracks road speed. It gets louder over days or weeks, not in one pothole.",
      checks: [
        "Note whether the sound gets louder in a gentle turn. Bearings usually do. Tire noise usually does not change as clearly.",
        "Have it checked soon. A bearing that runs dry can overheat the hub.",
      ],
    },
    {
      id: "cv-axle",
      title: "CV axle",
      urgency: "soon",
      priority: 1,
      symptoms: ["click-turn"],
      conditions: ["turning"],
      summary: "A rhythmic click or pop when you turn, especially accelerating through a parking-lot turn.",
      why: "The outer joint wears once the rubber boot tears and the grease leaves. The click is the joint.",
      checks: [
        "Look behind the front wheels for a torn boot and flung grease on the nearby suspension.",
        "It will keep clicking until the joint is replaced. If it binds or vibrates hard, park it.",
      ],
    },
    {
      id: "transmission",
      title: "Transmission slipping or low on fluid",
      urgency: "soon",
      priority: 1,
      service: "transmission",
      symptoms: ["slip", "hard-shift", "delay-engage", "trans-whine", "no-move"],
      conditions: ["hot", "load"],
      summary: "The engine flares between gears, engagement is late, or the car will not move. Heat makes it worse.",
      why: "Low or burned fluid, or worn clutches, all slip. Many newer transmissions have no dipstick and are easy to overfill if you guess.",
      checks: [
        "If the manual shows a dipstick and a procedure, check the level the way the manual describes. Sealed units need a shop.",
        "Burned fluid smells sharp and looks dark brown. If it will not move, park it instead of revving it.",
      ],
    },
    {
      id: "engine-mount",
      title: "Worn engine or transmission mount",
      urgency: "ok",
      priority: 2,
      symptoms: ["vib-idle", "clunk-bumps"],
      conditions: ["load"],
      summary: "A shake at a stop in Drive that smooths out in Neutral or when you raise the rpm a little.",
      why: "A collapsed mount lets the engine rock. You feel it in the seat and sometimes hear a thud as you shift into gear.",
      checks: [
        "With the brake held firmly, shift between Drive and Reverse. A big thunk is a mount clue. Do this once, not as a stress test.",
        "Mounts are a comfort repair until the engine is contacting something. Have a heavy clunk looked at.",
      ],
    },
    {
      id: "catalyst",
      title: "Catalytic converter efficiency",
      urgency: "soon",
      priority: 1,
      symptoms: ["rotten-egg", "low-power"],
      conditions: ["load"],
      summary: "A rotten-egg smell or a P0420/P0430 code. Real power loss means the converter may be restricted.",
      why: "The converter cleans exhaust. Misfires and a rich mixture overheat it. A restricted one feels like the car is holding its breath.",
      checks: [
        "Fix misfires and rich-running problems before anyone sells you a converter. A new converter will fail for the same reason.",
        "Read the code. P0420 does not, by itself, prove the converter is the part that failed.",
      ],
    },
    {
      id: "fuel-vapor",
      title: "Fuel vapor leak or a loose gas cap",
      urgency: "soon",
      priority: 1,
      symptoms: ["fuel-smell"],
      conditions: [],
      summary: "A fuel smell, or an EVAP code such as P0442, P0455, P0456, or P0457. The cap and the filler neck are the first checks.",
      why: "The tank is sealed. A loose cap, a cracked hose, or a stuck vent leaks vapor and turns the light on.",
      checks: [
        "If you smell liquid fuel, park the car outdoors and have it inspected. That is a leak, not a loose cap.",
        "If there is no smell and you only have a small-leak code, tighten the cap until it clicks and drive a few days. If the light returns, the leak is elsewhere.",
      ],
    },
    {
      id: "exhaust-leak",
      title: "Exhaust leak",
      urgency: "soon",
      priority: 2,
      symptoms: ["exhaust-smell", "tick-rpm"],
      conditions: ["cold"],
      summary: "A tick near the engine that is louder when cold, or an exhaust smell under the floor.",
      why: "A leaking manifold gasket or a cracked pipe lets exhaust out before the converter. Exhaust in the cabin is the part that matters.",
      checks: [
        "If you smell exhaust inside the car, drive with the windows open only as far as you must, and have it fixed before daily use.",
        "A shop finds manifold leaks with the engine running. Keep clear of fans and belts.",
      ],
    },
    {
      id: "parasitic",
      title: "Battery drain while parked",
      urgency: "soon",
      priority: 1,
      service: "battery",
      symptoms: ["dead-overnight"],
      conditions: ["overnight"],
      summary: "A battery that tests good still goes flat after the car sits. Something stays awake.",
      why: "A light, a module that will not sleep, or an aftermarket stereo can pull the battery down over a day or two.",
      checks: [
        "Confirm no glove box, trunk, or visor light stays on.",
        "Have the draw measured. Replacing the battery without finding the drain brings the same no-start back.",
      ],
    },
    {
      id: "cel-flash",
      title: "Active misfire",
      urgency: "park",
      priority: 1,
      service: "spark-plugs",
      symptoms: ["flashing-cel", "misfire-shake"],
      conditions: ["load", "rain"],
      summary: "A flashing light means the computer is seeing a misfire bad enough to damage the converter.",
      why: "Unburned fuel dumps into the converter and overheats it. The cause is often a coil, a plug, or a fuel injector on one cylinder.",
      checks: [
        "Park it and read the code. P0300 is random. P0301 through P0308 name a cylinder.",
        "Driving it 'just to the shop' across town is how converters get ruined. A short trip is still a risk.",
      ],
    },
    {
      id: "cel-steady",
      title: "Stored trouble code",
      urgency: "soon",
      priority: 1,
      symptoms: ["solid-cel"],
      conditions: [],
      summary: "A steady light means the computer stored a code. The code is the diagnosis, not the light itself.",
      why: "The light covers everything from a loose gas cap to a misfire. Guessing the part from the lamp is how people buy the wrong thing.",
      checks: [
        "Read the code with a scan tool, or ask a parts store to read it, and use the code lookup in Bay.",
        "Write down the code and the freeze-frame if the tool shows it. The conditions at the moment it set matter.",
      ],
    },
    {
      id: "burning-oil",
      title: "Engine burning oil",
      urgency: "soon",
      priority: 1,
      service: "oil",
      symptoms: ["blue-smoke", "burn-oil"],
      conditions: ["load", "cold"],
      summary: "Blue smoke on startup or when you accelerate, and the oil level slowly drops.",
      why: "Worn valve guides or piston rings let oil into the cylinder. A smell without blue smoke is more often a leak onto the exhaust.",
      checks: [
        "Track the dipstick every fuel fill. Note how much it uses per thousand miles.",
        "Fix external leaks first if the engine is wet with oil. Burning and leaking get mixed up all the time.",
      ],
    },
    {
      id: "oil-on-exhaust",
      title: "Oil leaking onto the exhaust",
      urgency: "soon",
      priority: 1,
      service: "oil",
      symptoms: ["burn-oil"],
      conditions: ["hot"],
      summary: "A burning smell after the engine is hot, often with no blue smoke. Valve cover gaskets do this.",
      why: "Oil drips onto the exhaust manifold and cooks. You smell it in the cabin when you stop.",
      checks: [
        "Look along the valve cover edge for wet oil and dirt stuck in it. Check the level so a leak has not left you low.",
        "A small seep can wait a little. Oil that is actively dripping, or a level that falls fast, should be fixed now.",
      ],
    },
    {
      id: "rich",
      title: "Engine running rich",
      urgency: "soon",
      priority: 2,
      symptoms: ["black-smoke", "low-power", "rotten-egg"],
      conditions: ["load"],
      summary: "Black smoke under throttle, a rich code, or a sulfur smell. The engine is getting more fuel than it can burn.",
      why: "A stuck injector, a leaking regulator, or a sensor lying to the computer dumps extra fuel. The converter then smells like rotten eggs.",
      checks: [
        "Read fuel-trim codes such as P0172. Do not replace a converter to chase a smell.",
        "A rich misfire that flashes the light is a park-it problem.",
      ],
    },
    {
      id: "ac-charge",
      title: "A/C low on refrigerant",
      urgency: "ok",
      priority: 1,
      symptoms: ["ac-warm", "ac-idle"],
      conditions: ["ac"],
      summary: "Air from the vents is not cold, or it is only cold while you are moving. The system is low, or the fan is not moving air across the condenser.",
      why: "Refrigerant does not get used up. If it is low, it leaked. At idle, a weak condenser fan shows up because less air is moving through the front.",
      checks: [
        "Confirm the compressor clutch engages when you turn the A/C on. A shop can watch that in a minute.",
        "Refrigerant should be recovered, not vented. A shop leak-checks the system instead of adding cans until it is cold.",
      ],
    },
    {
      id: "cabin-filter",
      title: "Clogged cabin filter",
      urgency: "ok",
      priority: 1,
      service: "cabin-air",
      symptoms: ["weak-air", "musty"],
      conditions: ["ac"],
      summary: "The blower sounds like it is working, but little air comes out. A musty smell often rides along.",
      why: "The cabin filter sits in the outside-air path. Leaves and dust choke it, and a damp filter smells.",
      checks: [
        "Replace the cabin filter if you cannot remember the last one. Many are behind the glove box.",
        "If airflow is strong on some vents and dead on others, a blend door is more likely than the filter.",
      ],
    },
  ];

  const TROUBLE_CODES = [
    {
      code: "P0300",
      title: "Random or multiple misfire",
      urgency: "park",
      meaning: "More than one cylinder is failing to burn its mixture, or the computer cannot pin it to one cylinder.",
      common: ["Worn plugs or coils", "Vacuum leak", "Low fuel pressure", "A connector that gets wet"],
      checks: [
        "If the light is flashing, park the car. A random misfire still sends raw fuel into the converter.",
        "Read whether more specific cylinder codes are stored beside P0300. Those are the better clue.",
      ],
    },
    {
      code: "P0420",
      title: "Catalyst efficiency below threshold, bank 1",
      urgency: "soon",
      meaning: "The converter on bank 1 is not cleaning the exhaust as well as the computer expects.",
      common: ["A converter that is actually tired", "An exhaust leak ahead of the rear oxygen sensor", "A misfire or rich mixture that damaged the converter", "An oxygen sensor that is reporting badly"],
      checks: [
        "Fix any misfire codes first. Replacing the converter while the engine still misfires wastes the new part.",
        "A shop should compare the two oxygen sensors and look for exhaust leaks before condemning the converter.",
      ],
    },
    {
      code: "P0430",
      title: "Catalyst efficiency below threshold, bank 2",
      urgency: "soon",
      meaning: "Same idea as P0420, on the other bank of a V engine.",
      common: ["Tired converter on bank 2", "Exhaust leak", "Misfires on that bank"],
      checks: [
        "Treat it like P0420. Bank 2 is the side with cylinder 2, which is the side opposite cylinder 1.",
        "Do not replace both converters because one code is set.",
      ],
    },
    {
      code: "P0171",
      title: "System too lean, bank 1",
      urgency: "soon",
      meaning: "The engine is getting more air than fuel, or the computer thinks it is.",
      common: ["Vacuum leak", "Dirty or failing mass airflow sensor", "Low fuel pressure", "A leaking intake hose"],
      checks: [
        "Listen for a hiss and inspect the intake hose and PCV line.",
        "If the car idles high and rough, a vacuum leak is the classic match.",
      ],
    },
    {
      code: "P0174",
      title: "System too lean, bank 2",
      urgency: "soon",
      meaning: "The lean condition is on bank 2. If both P0171 and P0174 are set, the cause is usually shared, such as a vacuum leak or a mass airflow sensor.",
      common: ["Vacuum leak affecting both banks", "Mass airflow sensor", "Low fuel pressure"],
      checks: [
        "Both-bank lean codes point away from a single injector and toward air metering or fuel supply.",
        "Have fuel pressure checked if the simple intake inspection is clean.",
      ],
    },
    {
      code: "P0172",
      title: "System too rich, bank 1",
      urgency: "soon",
      meaning: "Too much fuel is being added for the air the engine is taking in.",
      common: ["Leaking injector", "Stuck fuel pressure", "A sensor skewed by a dirty air filter or a dirty mass airflow sensor"],
      checks: [
        "Black smoke and a fuel smell fit this code.",
        "A rich condition can cook the converter. If the light flashes, park it.",
      ],
    },
    {
      code: "P0442",
      title: "EVAP small leak",
      urgency: "ok",
      meaning: "The vapor system that seals the fuel tank has a small leak.",
      common: ["Gas cap that is loose, cracked, or has a bad seal", "A cracked vapor hose", "A vent valve"],
      checks: [
        "Tighten the cap until it clicks, or replace the cap if the seal looks torn. Drive normally for a few days.",
        "If you smell raw fuel, this is no longer a small-leak code you can ignore. Park it.",
      ],
    },
    {
      code: "P0455",
      title: "EVAP large leak",
      urgency: "soon",
      meaning: "A large vapor leak, often a cap left off, a filler neck, or a disconnected hose.",
      common: ["Missing or loose gas cap", "Disconnected EVAP hose after other work", "Cracked canister or neck"],
      checks: [
        "Check that the cap is present and tight.",
        "A large leak with a fuel smell needs a real inspection, not another month of driving.",
      ],
    },
    {
      code: "P0456",
      title: "EVAP very small leak",
      urgency: "ok",
      meaning: "A tiny vapor leak. It is often the cap seal or a pinhole hose.",
      common: ["Gas cap seal", "Small hose crack"],
      checks: ["Install a known-good cap and see if the code stays away.", "There is rarely a drivability symptom with this code alone."],
    },
    {
      code: "P0457",
      title: "EVAP leak, fuel cap",
      urgency: "ok",
      meaning: "The computer specifically suspects the fuel cap.",
      common: ["Loose cap", "Wrong cap", "Torn cap seal"],
      checks: ["Replace or reseat the cap. This is one of the few codes where the named part is often the right part."],
    },
    {
      code: "P0128",
      title: "Coolant below the temperature the thermostat should hold",
      urgency: "soon",
      meaning: "The engine is not warming up fully. The thermostat is the usual reason.",
      common: ["Thermostat stuck open", "Coolant temperature sensor reading low"],
      checks: [
        "A weak heater and a gauge that never rises fit this code.",
        "It will not strand you, and it does waste fuel. Replace the thermostat rather than clearing the light.",
      ],
    },
    {
      code: "P0125",
      title: "Insufficient coolant temperature for closed loop",
      urgency: "soon",
      meaning: "The engine stayed too cool for the computer to switch into normal fuel control.",
      common: ["Stuck-open thermostat", "Coolant sensor"],
      checks: ["Often travels with P0128. The thermostat is the first part to prove out."],
    },
    {
      code: "P0401",
      title: "EGR flow insufficient",
      urgency: "soon",
      meaning: "The exhaust-gas recirculation system is not flowing as much as the computer commanded.",
      common: ["Carbon-clogged passages", "Failed EGR valve", "A bad vacuum supply on older valves"],
      checks: [
        "Rough idle and pinging under load can travel with this code. Carbon in the passages is very common.",
        "Cleaning is sometimes the whole repair. A shop can see whether the valve moves before you buy one.",
      ],
    },
    {
      code: "P0440",
      title: "EVAP system fault",
      urgency: "soon",
      meaning: "A general vapor-system fault. The computer is not naming a small or large leak specifically.",
      common: ["Purge valve", "Vent valve", "Wiring", "Hoses"],
      checks: ["Read for companion codes. P0440 alone is vague, and the companions usually name the circuit."],
    },
    {
      code: "P0441",
      title: "EVAP purge flow incorrect",
      urgency: "soon",
      meaning: "The purge valve is flowing when it should not, or not flowing when it should.",
      common: ["Purge valve stuck open or closed"],
      checks: [
        "A purge valve stuck open often causes a hard start after a fill-up, and a rough idle.",
        "It is a common, replaceable part after the valve is actually tested.",
      ],
    },
    {
      code: "P0135",
      title: "Oxygen sensor heater, bank 1 sensor 1",
      urgency: "soon",
      meaning: "The heater inside the upstream oxygen sensor on bank 1 is not working.",
      common: ["Failed sensor heater", "Blown heater fuse", "Wiring near the exhaust"],
      checks: [
        "The car may run fine once it is warm and still fail inspection, or idle poorly for the first minute.",
        "Confirm the heater fuse and the wiring before replacing the sensor. Exhaust heat cracks these wires.",
      ],
    },
    {
      code: "P0335",
      title: "Crankshaft position sensor circuit",
      urgency: "soon",
      meaning: "The computer lost the signal that tells it the crankshaft speed and position.",
      common: ["Failed crank sensor", "Broken wire", "A sensor connector full of oil"],
      checks: [
        "This can be a no-start or a stall, sometimes only when hot.",
        "Have it diagnosed while it is failing if the problem is intermittent. A sensor that tests fine when cold is a known annoyance.",
      ],
    },
    {
      code: "P0340",
      title: "Camshaft position sensor circuit",
      urgency: "soon",
      meaning: "The computer lost the camshaft signal it uses to time fuel injection.",
      common: ["Failed cam sensor", "Wiring", "In some engines, a timing problem"],
      checks: [
        "A crank-and-no-start or a hard start is a typical feel.",
        "If a correlation code such as P0016 is stored with it, think timing, not only the sensor.",
      ],
    },
    {
      code: "P0016",
      title: "Crankshaft and camshaft correlation",
      urgency: "soon",
      meaning: "The cam and crank signals do not line up the way they should.",
      common: ["Stretched timing chain", "Jumped timing", "A sensor that is lying"],
      checks: [
        "This is a shop job. Continuing to drive a jumped chain can bend valves on many engines.",
        "If it also misfires or rattles from the timing cover, park it.",
      ],
    },
    {
      code: "P0325",
      title: "Knock sensor circuit",
      urgency: "soon",
      meaning: "The knock sensor circuit is faulty. The computer may pull timing to be safe, which feels like lost power.",
      common: ["Failed knock sensor", "Broken wire under the intake", "Connector corrosion"],
      checks: [
        "Low power with no other dramatic symptom fits.",
        "Do not ignore a real pinging sound. That can be fuel quality, carbon, or timing, and it is harder on the engine than this code alone.",
      ],
    },
    {
      code: "P0507",
      title: "Idle higher than expected",
      urgency: "ok",
      meaning: "Idle speed is above the target and the computer cannot bring it down.",
      common: ["Vacuum leak", "Dirty throttle body", "Stuck PCV valve"],
      checks: ["Listen for a hiss. A high idle with a lean code is very often a vacuum leak."],
    },
    {
      code: "P0562",
      title: "System voltage low",
      urgency: "soon",
      meaning: "Electrical system voltage dropped below what the computer wants to see.",
      common: ["Weak battery", "Failing alternator", "Loose connection", "A belt that slips"],
      checks: [
        "Have the battery and charging system tested together.",
        "Dim lights at idle plus this code point at charging, not at a single bulb.",
      ],
    },
    {
      code: "P0700",
      title: "Transmission control system",
      urgency: "soon",
      meaning: "The transmission computer told the engine computer that it has a code. P0700 is a pointer, not the fault itself.",
      common: ["A more specific transmission code stored in the transmission module"],
      checks: [
        "A basic code reader sometimes shows only P0700. A better scan tool reads the transmission module for the real code.",
        "If it is slipping or will not move, park it.",
      ],
    },
    {
      code: "P0730",
      title: "Incorrect gear ratio",
      urgency: "park",
      meaning: "The transmission is not turning the output at the ratio the gear it selected should produce. It is slipping internally.",
      common: ["Worn clutches", "Low or burned fluid", "A failed solenoid that is not applying a clutch"],
      checks: [
        "Stop driving it if you can. Slipping under this code grinds the friction material into the fluid.",
        "Have a transmission shop read the specific ratio code. P0731 through P0734 name the gear.",
      ],
    },
  ];

  function symptomById(id) {
    return SYMPTOMS.find((s) => s.id === id) || null;
  }

  function diagnose(symptomIds, conditionIds) {
    const selected = SYMPTOMS.filter((s) => symptomIds.includes(s.id));
    const banners = [];
    selected.forEach((s) => {
      if (s.banner && !banners.includes(s.banner)) banners.push(s.banner);
    });
    const safety = selected.some((s) => s.safety === "tow")
      ? "tow"
      : selected.some((s) => s.safety === "park")
        ? "park"
        : null;

    const causes = CAUSES.map((cause) => {
      const matched = cause.symptoms.filter((id) => symptomIds.includes(id));
      const cond = (cause.conditions || []).filter((id) => conditionIds.includes(id));
      const score = matched.length + cond.length * 0.6;
      return { ...cause, matched, cond, score };
    })
      .filter((cause) => cause.matched.length > 0)
      .sort((a, b) => b.score - a.score || a.priority - b.priority);

    return { safety, banners, causes: causes.slice(0, 4), selected };
  }

  function matchStrength(cause) {
    const specific = cause.matched.some((id) => symptomById(id)?.specific);
    if (specific || cause.matched.length >= 2) return "strong";
    return "possible";
  }

  function lookupCode(raw) {
    const code = String(raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (!code) return { status: "empty" };
    const cylinder = code.match(/^P030([1-8])$/);
    if (cylinder) {
      const n = cylinder[1];
      return {
        status: "found",
        entry: {
          code,
          title: `Cylinder ${n} misfire`,
          urgency: "park",
          meaning: `Cylinder ${n} is failing to burn its mixture. The computer counted enough misfires to store this code.`,
          common: [
            `Ignition coil on cylinder ${n}`,
            `Spark plug on cylinder ${n}`,
            `Fuel injector on cylinder ${n}`,
            "Low compression in that cylinder, less commonly",
          ],
          checks: [
            "If the check engine light is flashing, park the car. This misfire can destroy the catalytic converter.",
            "On a coil-on-plug engine, swapping this coil with another cylinder and seeing the code follow the coil is a useful test.",
          ],
        },
      };
    }
    const found = TROUBLE_CODES.find((item) => item.code === code);
    if (found) return { status: "found", entry: found };
    if (/^[PCBU][0-3][0-9A-F]{3}$/.test(code)) {
      return { status: "unknown", code };
    }
    return { status: "invalid", code };
  }

  function audit() {
    const ids = new Set(SYMPTOMS.map((s) => s.id));
    const conds = new Set(CONDITIONS.map((c) => c.id));
    CAUSES.forEach((cause) => {
      cause.symptoms.forEach((id) => {
        if (!ids.has(id)) console.warn("Unknown symptom", cause.id, id);
      });
      (cause.conditions || []).forEach((id) => {
        if (!conds.has(id)) console.warn("Unknown condition", cause.id, id);
      });
    });
  }

  audit();

  window.BayDiag = {
    SYSTEMS,
    CONDITIONS,
    SYMPTOMS,
    diagnose,
    matchStrength,
    lookupCode,
    symptomById,
  };
})();
