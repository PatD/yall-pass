import type { Category, Question } from './core.js';
import { SCENARIOS } from './scenarios.js';
import { VARIANTS } from './variants.js';
import { COVERAGE } from './coverage.js';
type Row = [number, string, string, string, string, string, string];
const rows: Record<Exclude<Category, 'signs'>, Row[]> = {
  signals: [
    [80,'What does a steady red light require?','Stop','Slow down only','Continue if the road is clear','Speed up to clear the intersection','A steady red signal means stop. A right turn may be permitted after a full stop and yielding.'],
    [80,'When may you turn right on a red light?','After stopping and yielding, unless a sign prohibits it','Without stopping if no cars are coming','Whenever the light turns yellow','Only after the light turns green','Stop completely, check for traffic and pedestrians, and obey any NO TURN ON RED sign.'],
    [80,'What should you do at a steady yellow light?','Stop if you can do so safely','Accelerate to beat the red','Always make a U-turn','Treat it as a green arrow','If you are too close to stop safely, proceed cautiously. Never speed up to beat the light.'],
    [80,'What does a green arrow allow?','The indicated movement, with caution','Any movement without checking','Only stopping','A turn in the opposite direction','A green arrow provides a protected movement in the direction shown.'],
    [80,'At a green light, who must a turning driver yield to?','Oncoming traffic and pedestrians','Only traffic behind','Nobody','Only other turning drivers','A green light permits cautious movement. Turning vehicles yield to oncoming traffic and pedestrians.'],
    [80,'What does a red arrow mean?','Turning traffic must stop','The turn is protected','The turn is always permitted','The signal is out of service','A red arrow means turning traffic must stop.'],
    [81,'What does a flashing red signal mean?','Stop, then proceed when safe','Slow down without stopping','Proceed as on green','The road is closed','A flashing red signal has the same meaning as a stop sign.'],
    [81,'What does a flashing yellow signal mean?','Slow down and proceed with caution','Stop and wait for green','Speed up through the intersection','The crossing is closed','A flashing yellow signal is a warning.'],
    [81,'What does a flashing yellow turn arrow mean?','The turn is permitted after yielding','The turn is protected from all traffic','You must wait for a green arrow','You may turn without checking pedestrians','Yield to oncoming traffic and pedestrians before making the indicated turn.'],
    [81,'A traffic light is dark and no officer or other control is present. What should you do?','Treat the intersection as an all-way stop','Follow the vehicle ahead without stopping','Treat it as a green light','Back away from the intersection','A malfunctioning signal is treated like stop signs on all approaches unless another control applies.'],
    [88,'What do yellow pavement lines separate?','Traffic moving in opposite directions','Traffic moving in the same direction','Only bicycle lanes','Only parking spaces','Yellow lines separate opposing traffic.'],
    [88,'What do white pavement lines separate?','Lanes moving in the same direction','Only opposing traffic','Railroad tracks','School zones from roads','White lines separate lanes moving in the same direction.'],
    [88,'What do double solid yellow center lines mean when passing another car?','Do not cross them to pass in either direction','Both directions may pass','Only trucks may pass','Pass if you sound your horn','Do not cross continuous double solid yellow lines to pass a car. NC law has a conditional exception for bicycles and mopeds in marked no-passing zones.'],
    [88,'On a two-lane road, when is passing with care permitted by the yellow center line?','When the broken yellow line is in your lane','When a solid yellow line is in your lane','Whenever the road is straight','Only when both lines are solid','A broken yellow line on your side permits passing with care if safe.'],
    [88,'What is a two-way left-turn lane for?','Left turns from either direction','Passing slower vehicles','Merging into traffic','Parking temporarily','The shared center lane is reserved for left turns, not passing or merging.'],
    [88,'When an officer directs traffic, which instructions should you follow?','The officer’s hand signals','The normal traffic light only','The driver behind you','The nearest guide sign','Obey the officer’s signals instead of normal signals or signs.'],
    [69,'What is the hand signal for a left turn?','Left arm straight out','Left forearm pointing up','Left arm pointing down','Right arm straight out','Extend the left arm and hand straight out from the driver’s window.'],
    [69,'What is the hand signal for a right turn?','Left arm out with forearm and hand up','Left arm straight out','Left arm down, palm back','Both arms up','Bend the left elbow so the forearm points up, palm facing forward.'],
    [69,'What is the hand signal for slowing or stopping?','Left arm down, palm facing back','Left arm straight out','Left forearm up','Right arm straight out','Point the left arm and hand down with the palm facing back.'],
    [69,'At a speed limit of 45 mph or more, how far ahead should you signal a turn?','At least 200 feet','At least 50 feet','At least 100 feet','Only after starting the turn','Signal for at least the last 200 feet before turning where the limit is 45 mph or more.']
  ],
  rules: [
    [53,'What should determine your speed when conditions are poor?','A safe speed at or below the posted limit','Always the posted limit','The speed of the fastest driver','The speed of the vehicle behind','Conditions may require driving slower than the posted limit.'],
    [53,'Unless posted otherwise, what is the limit on an unpaved road or a road without a centerline?','25 mph','35 mph','45 mph','55 mph','North Carolina law sets 25 mph on unpaved roads or roads without a centerline unless otherwise posted. G.S. 20-141(b)(3) uses the centerline standard. The handbook words this as roads that are unpaved or have no pavement markings.'],
    [53,'On paved roads with a centerline in cities and towns, what is the default limit unless posted otherwise?','35 mph','25 mph','45 mph','70 mph','The default is 35 mph in cities and towns, except where another limit applies, including the 25 mph rule for roads without a centerline. The handbook describes these roads as paved with pavement markings.'],
    [53,'On paved roads with a centerline outside cities and towns, what is the usual default unless otherwise posted?','55 mph','35 mph','65 mph','75 mph','The usual default is 55 mph outside cities and towns. Obey posted limits and the 25 mph rule for roads without a centerline.'],
    [54,'How does the two-second rule help you?','It measures following distance using a fixed point','It tells you when to change lanes','It sets the time for a turn signal','It measures how long to stop at a sign','Count the time between the vehicle ahead passing a point and your vehicle reaching it.'],
    [54,'What should you do before entering a curve?','Slow down before the curve','Brake sharply halfway through','Move into the oncoming lane','Accelerate hard before entry','Reduce speed before entering so you do not need to brake in the curve.'],
    [54,'What should you check before changing lanes?','Mirrors and the blind spot over your shoulder','Only the speedometer','Only the rear-view mirror','Only the lane marking','Check mirrors, look over your shoulder, signal, and then change lanes when safe.'],
    [55,'When is passing unsafe on a hill or curve?','When you cannot see at least 500 feet ahead','Whenever the road is dry','Only at night','Only when a truck is ahead','North Carolina law restricts passing on hills and curves when the view is obstructed within 500 feet.'],
    [55,'What should you do when another driver is passing you?','Help them pass and do not increase speed','Speed up to prevent the pass','Move toward the center line','Brake sharply without warning','If the passing driver sounds the horn, move toward the right edge. Never increase speed.'],
    [56,'Before pulling out of a parallel parking space on the right, what should you do?','Check for traffic and signal left','Signal right and pull out immediately','Only check the dashboard','Honk and pull out','Check approaching traffic and give a left-turn signal before pulling out from the right side.'],
    [56,'Where is parking prohibited near a fire hydrant?','Within 15 feet','Within 5 feet','Within 25 feet','Within 50 feet','Do not park within 15 feet of a fire hydrant or fire station entrance.'],
    [57,'At an intersection without signs or signals, two vehicles arrive together. Who goes first?','The vehicle on the right','The vehicle on the left','The faster vehicle','The larger vehicle','When vehicles arrive at the same time, the vehicle to the right has the right of way.'],
    [57,'You want to turn left while an opposing vehicle goes straight. Who yields?','You, the left-turning driver','The vehicle going straight','Neither driver','The vehicle that is smaller','The left-turning driver waits until the turn can be made safely.'],
    [57,'When leaving a private driveway, what must you do?','Stop and yield to vehicles and pedestrians','Roll into the road without stopping','Yield only to trucks','Honk and enter immediately','Stop and yield to all other vehicles and pedestrians.'],
    [57,'Must you slow down when approaching an intersection even if you have the right of way?','Yes','Only if it is raining','Only at night','No','North Carolina law requires slowing at intersections even when you have the right of way.'],
    [58,'Who has the right of way in a roundabout?','Traffic already in the circle','Traffic entering the circle','The largest vehicle','Traffic entering from the right in every case','Yield to traffic already circulating.'],
    [58,'Which direction does traffic travel around a roundabout in NC?','Counterclockwise','Clockwise','Either direction','Straight across the center','Traffic travels counterclockwise around the central island.'],
    [59,'How should you choose a lane for a multilane roundabout?','Follow signs and markings before entering','Always enter the inside lane','Change lanes inside the roundabout','Choose a lane after passing your exit','Choose the appropriate lane before entering. Follow signs and markings, and do not change lanes inside the roundabout.'],
    [60,'When a railroad crossing signal warns of a train, where must you stop?','Within 50 feet but at least 15 feet from the nearest rail','On the tracks','At least 100 feet away','Exactly 5 feet from the rail','North Carolina law requires a stop within 50 feet and no closer than 15 feet when the crossing warning applies.'],
    [61,'After a train passes, when should you move ahead?','After the lights stop and it is safe to cross','Immediately behind the train','As soon as the first car moves','While the gate is still down','Another train may be coming. Wait for the red lights to stop flashing and check both ways.'],
    [64,'What should you do if you miss an interstate exit?','Continue to the next exit','Back up on the shoulder','Make a U-turn through the median','Stop in the travel lane','Continue to the next exit. Never back up or turn around to reach a missed exit.'],
    [64,'How should you enter an interstate?','Use the acceleration lane to match traffic and merge safely','Stop at the end of the ramp in every case','Enter at the lowest possible speed','Cross directly into the left lane','Use the acceleration lane to match the speed of traffic before merging safely.'],
    [56,'Before backing, what should you do?','Check behind the vehicle for children and objects','Rely only on the mirrors','Sound the horn and immediately back up','Look only at the dashboard','Check behind the vehicle before entering, then look over your shoulder as you back slowly.'],
    [56,'Where should you generally park on a two-way street?','On the right side of the road','On the left side facing traffic','Across a crosswalk','On the sidewalk','Park on the right side except on one-way streets, where left-side parking may be allowed.']
  ],
  safety: [
    [42,'What is the safest way to deal with a distraction while driving?','Keep your attention on driving','Read messages at red lights','Look down briefly at the phone','Hold the phone below the window','Avoid distractions and stop in a safe place before handling a phone.'],
    [43,'Why should you wear a seat belt?','It helps keep you restrained in a crash','It prevents every crash','It replaces the need for an air bag','It is only useful on highways','Seat belts help protect occupants by restraining them during a crash.'],
    [45,'Where should children age 12 and under ride to reduce air bag injury risk?','In the rear seat with an appropriate restraint','On an adult’s lap in front','In the front seat without a restraint','Standing behind the driver','Children age 12 and under should ride buckled up in a rear seat. Never put a rear-facing infant seat in front of a passenger-side air bag.'],
    [53,'Why does stopping distance increase at higher speeds?','The vehicle travels farther during reaction and braking','The brakes work faster','The driver’s reaction time disappears','Only tire size changes','Higher speed increases the distance traveled during reaction time and braking.'],
    [54,'Why is following too closely dangerous?','You may lack time to react if the vehicle stops','It makes traffic flow faster','It reduces the need to brake','It improves your view ahead','Leave enough space to react if the vehicle ahead stops suddenly.'],
    [61,'What should you do before entering a railroad crossing?','Look both ways, listen, and be ready to stop','Follow the car ahead regardless of space','Stop on the tracks to look','Drive around a lowered gate','Approach slowly, look and listen, and never stop on the tracks.'],
    [70,'What does a black-on-orange work zone sign tell you?','Be alert for construction or maintenance','A hospital is nearby','The road is a freeway','A school crossing is ahead','Orange signs warn of work zones. Stay alert and follow directions.'],
    [72,'What can help reduce sun glare?','Adjust the visor and wear sunglasses','Close your eyes briefly','Speed up to leave the area','Turn off your headlights at night','Use the visor or sunglasses. If glare prevents safe driving, stop in a safe place.'],
    [73,'What should you do if a flooded road may be unsafe to cross?','Turn around and find another route','Drive through quickly','Follow the vehicle ahead into the water','Stop in the water to check depth','Floodwater can hide hazards and moving water can carry vehicles away.'],
    [73,'How should you drive on ice or packed snow?','Reduce speed gradually and avoid abrupt moves','Use cruise control to hold speed','Brake hard at every turn','Assume tires cannot slide','Even vehicles with chains or snow tires can slide on ice and packed snow.'],
    [77,'If your vehicle runs onto the shoulder, what should you do first?','Ease off the accelerator and steer straight','Brake hard and jerk back onto the road','Accelerate immediately','Turn sharply toward traffic','Slow gradually and check traffic before returning to the road when safe.'],
    [77,'With anti-lock brakes, how should you brake during a skid?','Use firm, steady pressure','Pump the brake pedal repeatedly','Use only the parking brake','Never use the brakes','Use firm, steady pressure with an anti-lock braking system.'],
    [77,'If the rear of your vehicle skids, what should you do?','Ease off the accelerator and steer in the direction of the skid','Accelerate and steer sharply away','Lock the brakes','Turn the wheel repeatedly','Steer in the direction the rear is skidding, then straighten as the vehicle recovers.'],
    [78,'What must you do if you are involved in a crash?','Stop immediately and take steps to prevent further crashes','Leave if your vehicle still runs','Wait for another driver to stop first','Move away without exchanging information','Stop, help injured people as you can, and try to ensure law enforcement is informed.'],
    [78,'When does North Carolina law require an immediate report to law enforcement after a crash?','When someone is injured or killed, or damage appears to be $1,000 or more','Only when a vehicle is totaled','Only when a driver requests it','Only on an interstate','Report immediately if anyone is injured or killed or total damage appears to reach $1,000.'],
    [31,'What BAC can establish DWI for a noncommercial driver without other evidence of impairment?','0.08% or more','0.04% or more','0.10% or more','0.20% or more','A BAC of 0.08% or more can establish DWI. Impairment can also be proven at lower levels.'],
    [31,'Can a driver be impaired below 0.08% BAC?','Yes','No, never','Only in a commercial vehicle','Only if a crash occurs','Alcohol or drugs can appreciably impair driving even below the per se BAC threshold.'],
    [33,'What can happen if a driver under 21 is convicted of driving with any alcohol or drugs in their body?','A one-year license revocation','A warning only','A one-week suspension','No penalty below 0.08%','North Carolina law provides a one-year revocation for this under-21 offense.'],
    [67,'When should tire pressure be checked?','At least monthly, when tires are cool','Only after a flat','Only when tires are hot','Once a year','Check pressure at least monthly. The best time is when tires are cool.'],
    [73,'When must NC drivers use headlights with windshield wipers?','When wipers are used because of inclement weather','Only after midnight','Only on interstates','Only if fog lights are broken','North Carolina requires headlights when windshield wipers are in use due to inclement weather.'],
    [73,'Which road locations often freeze first?','Bridges, overpasses, and shady spots','Only busy intersections','Only sunny parking lots','Only dirt roads','Watch bridges, overpasses and shady areas as temperatures drop.'],
    [40,'What should you do if you become too sleepy to drive safely?','Stop in a safe place and rest','Open a window and keep driving indefinitely','Drive faster to arrive sooner','Follow another vehicle closely','If you become tired while driving, stop. A short nap can help temporarily.']
  ],
  sharing: [
    [48,'What should you do when an emergency vehicle approaches with lights and siren?','Move right and stop when safe','Speed up to stay ahead','Stop in the intersection','Follow it closely','Make room and stop safely to the right until it passes or an officer directs you. The opposite-direction exception applies on a four-lane limited-access highway with a center median.'],
    [49,'What should you do when approaching a stopped emergency vehicle with warning lights within 12 feet of the road?','Move out of the nearest lane if safe; otherwise slow down and be ready to stop','Maintain speed in the nearest lane','Stop beside it','Honk and accelerate','On a road with two or more lanes in your direction, move out of the nearest lane if safe. If there is only one lane or you cannot change safely, slow to a safe speed and be ready to stop until past.'],
    [51,'Why should you be patient around farm equipment?','It may be wider than it appears and turn left','It always travels at highway speed','Its left signal always invites a pass','It must use interstates','Farm equipment may need both lanes. Do not pass self-propelled farm equipment that is turning or signaling left.'],
    [53,'When traffic collects behind a slow vehicle, what may its driver safely do?','Pull over when safe and allow traffic to pass','Drive faster than the limit','Stop in the travel lane','Wave everyone past on a curve','If traffic is collecting behind you, pull over safely and allow it to pass.'],
    [89,'Where may bicyclists ride?','In a bike lane, paved shoulder, or travel lane as conditions allow','Only on sidewalks','Only against traffic','Only on closed roads','Bicyclists are road users and may need the full lane to avoid hazards.'],
    [89,'Which traffic rules apply to bicyclists?','They must obey traffic laws, including stop signs and signals','They may ignore all signals','They must always ride against traffic','They need only obey pedestrians','Bicycles are vehicles under NC law and bicyclists must obey traffic laws.'],
    [90,'What is the safest way to pass a bicyclist?','Change lanes when safe and allow ample clearance','Squeeze by in the same lane','Honk continuously while passing','Pass when oncoming traffic blocks the view','Pass only with abundant clearance and follow vehicle passing laws.'],
    [90,'Which direction should a bicyclist travel?','With traffic on the right','Against traffic on the left','Either direction in any lane','Across traffic diagonally','Riding with traffic makes bicyclists more predictable to motorists.'],
    [90,'At night, how far must a bicycle’s front light be visible?','At least 300 feet','At least 50 feet','At least 100 feet','At least 1,000 feet','The front light must be visible for at least 300 feet and a rear red light or reflector for 200 feet.'],
    [91,'When there is no sidewalk, where should pedestrians walk along a road?','On the left, facing traffic','On the right, with traffic','In the center lane','Behind a moving truck','Walking facing traffic helps pedestrians see approaching vehicles.'],
    [91,'Why do large trucks need extra room when turning?','Their rear wheels do not follow the front wheels’ path','Their brakes steer the trailer','Their mirrors show every blind spot','They cannot use turn signals','Large trucks need additional turning room. Watch their signals and give them space.'],
    [92,'What are truck “No-Zones”?','Large blind spots around the truck','Areas reserved for passing','Mandatory rest stops','Marked bicycle lanes','Truck drivers have significant blind spots along the sides, front, and rear.'],
    [91,'Why should you avoid lingering beside a large truck?','You may be in a blind spot and wind can affect steering','The truck can always see you','Trucks stop faster than cars','It makes the truck easier to turn','Give large vehicles room and avoid remaining in their blind spots.'],
    [92,'Why should you look carefully for motorcycles before turning or changing lanes?','They are small and can be hidden in your blind spots','They always travel at the speed limit','They cannot use a full lane','They have no turn signals','Motorcycles and mopeds are difficult to see and can be entirely hidden by your blind spots. Look for them before you turn, change lanes or pull out.'],
    [47,'A school bus stops with flashing red lights on a two-lane road. Who must stop?','Traffic in both directions','Only traffic behind the bus','Only traffic approaching the bus','Nobody if children are still seated','On a two-lane road, traffic in both directions must stop for the stopped school bus.'],
    [48,'A stopped school bus is on the opposite side of a divided highway with a median and four lanes. Who must stop?','Traffic following the bus','Traffic in both directions','Only traffic across the median','No traffic','On a divided highway with four or more lanes and a median separation, only traffic following the bus must stop.'],
    [48,'A school bus stops on a four-lane road with no median or center turn lane. Who must stop?','Traffic in both directions','Only vehicles behind the bus','Only vehicles in the right lane','Only traffic approaching from the front','With no divider or center turn lane, traffic in both directions must stop.'],
    [48,'When may you pass a stopped school bus that was unloading passengers?','After its stop signal is withdrawn, red lights are off, and it starts moving','As soon as the last child steps off','When the lane beside you is clear','Whenever you have a green light','Wait until the stop signal is withdrawn, the red lights are off and the bus has started moving.']
  ],
  license: [
    [12,'What minimum age does North Carolina law set for a Level One learner permit?','15','14','16','17','Applicants must be at least 15 and under 18 for Level One.'],
    [12,'What tests must a Level One applicant pass?','Written, sign, and vision tests','Only a road test','Only a vision test','A road test and a vehicle inspection','Level One requires written, sign, and vision tests.'],
    [12,'During the first six months of Level One, when may a learner drive with a supervising driver?','5 a.m. to 9 p.m.','Any time','Only 9 a.m. to 5 p.m.','9 p.m. to 5 a.m.','After six months, a Level One learner may drive at any time with a supervising driver.'],
    [12,'How long must a Level One learner hold the permit before applying for Level Two?','Nine months','Three months','Six months','Twelve months','North Carolina requires a nine-month Level One holding period before applying for Level Two.'],
    [12,'How much driving practice must the Level One log document?','60 hours, including at least 10 at night','30 hours, including 5 at night','40 hours, all in daylight','100 hours, all at night','The signed driving log must show at least 60 hours, including 10 nighttime hours.'],
    [12,'Who may supervise a Level One learner?','A parent, grandparent, guardian, or approved adult with a valid license and five years licensed','Any passenger aged 18 or older','Any licensed friend','Only a driving instructor','The supervising driver must be a parent, grandparent, guardian or responsible person approved by a parent or guardian, hold a valid license and have been licensed for at least five years.'],
    [12,'Who may sit in the front seat during Level One driving?','Only the learner and supervising driver','Any family member','One additional friend','Any belted passenger','No one except the driver and supervising driver may sit in front.'],
    [12,'What driver education does North Carolina require for a teen Level One permit?','At least 30 classroom hours and six behind-the-wheel hours','Ten classroom hours only','Six classroom hours and 30 driving hours','No approved course','An approved course includes at least 30 classroom hours and six behind-the-wheel hours.'],
    [13,'What is the minimum age for a Level Two license?','16','15','17','18','Level Two drivers must be at least 16 and under 18.'],
    [13,'When may a Level Two driver generally drive unsupervised?','5 a.m. to 9 p.m.','Any time without exceptions','Only during school hours','9 p.m. to 5 a.m.','Exceptions include direct travel to or from work or qualifying volunteer emergency service.'],
    [13,'How long must a Level Two license be held before applying for Level Three?','At least six months','At least one month','At least nine months','At least two years','Level Two must be held for at least six months.'],
    [13,'What restriction applies to cell phone use by a Level Two driver?','No use while driving except specified emergency calls','Hands-free use is always permitted','Texting is permitted at red lights','Only calls to friends are permitted','North Carolina restricts cell phone use while operating the vehicle to specified emergency calls.'],
    [13,'Before graduating to Level Three, what recent record is required?','No moving, seat belt, or cell phone convictions in the preceding six months','No parking tickets for two years','A perfect record since age 15','No violations in the preceding week','The six-month clean period covers moving violations, seat belt and cell phone infractions.'],
    [13,'Which restriction is removed at Level Three?','Level One and Two time, supervision, and passenger limits','The requirement to obey traffic signals','The need to wear a seat belt','All under-18 phone restrictions','Level Three removes those time, supervision and passenger limits. Under-18 phone restrictions remain.']
  ]
};
const base: Question[] = [];
for (const [category, list] of Object.entries(rows)) {
  list.forEach(([page,prompt,answer,a,b,c,explanation],i) => base.push({
    id: category + '-' + (i+1), category: category as Category, page, prompt,
    variants:VARIANTS[category as Category]?.[i]?.split('|'), answer, choices: [answer,a,b,c], explanation
  }));
}
type SignRow = [string, number, string, string, string[]?];
const signs: SignRow[] = [
  ['stop',86,'Stop completely before proceeding when clear','A red octagon requires a full stop.'],
  ['yield',86,'Slow down and yield; stop if needed','The inverted triangle tells you to yield right of way.'],
  ['speed',86,'Obey the posted speed limit','The white rectangular sign states the speed limit.'],
  ['enter',86,'Do not enter from this direction','The red DO NOT ENTER sign prohibits entry from that direction.'],
  ['no-left',86,'Left turns are prohibited','The crossed-out left-turn arrow prohibits a left turn.'],
  ['one-way',86,'Traffic moves only in the arrow’s direction','A one-way sign shows the permitted direction of traffic.'],
  ['no-right',86,'Right turns are prohibited','The crossed-out right-turn arrow prohibits a right turn.'],
  ['no-u',86,'U-turns are prohibited','The crossed-out U-turn arrow prohibits a U-turn.'],
  ['no-pass',86,'Do not pass','The rectangular DO NOT PASS sign marks a no-passing restriction. NC law provides a conditional exception for bicycles and mopeds.'],
  ['crossbuck',86,'A railroad crossing is here; yield to trains','The crossbuck is mounted at the railroad crossing itself.'],
  ['signal',87,'Traffic signal ahead','The diamond warns of a traffic signal ahead.'],
  ['merge',87,'Merging traffic ahead','Watch for traffic joining your lane.'],
  ['lane-drop',87,'A lane ends ahead','The sign warns that a lane drops ahead.'],
  ['divided',87,'A divided highway is ahead','The symbol warns of a divided highway.'],
  ['deer',87,'Deer crossing may be ahead','Watch for deer near or on the roadway.'],
  ['no-passing-zone',84,'A no-passing zone begins','The yellow pennant is placed on the left side of the road at the beginning of a no-passing zone.'],
  ['right-turn',87,'A sharp right turn is ahead','The arrow warns of a right turn; slow before entering it.'],
  ['curve',87,'A curve to the right is ahead','The sign warns of a right-hand curve.'],
  ['side-road',87,'A side road joins from the right','Watch for vehicles entering from the side road.'],
  ['two-way',87,'Two-way traffic ahead','Opposing arrows warn of traffic moving in both directions.'],
  ['slippery',87,'Road may be slippery when wet','The skidding vehicle warns of reduced traction when wet.'],
  ['bike',87,'Bicycle crossing may be ahead','Watch for bicyclists crossing the roadway.'],
  ['cross-road',87,'A crossroad is ahead','The cross symbol warns of an intersection.'],
  ['winding',87,'Winding road ahead','The winding arrow warns of a series of curves.'],
  ['stop-ahead',87,'A stop sign is ahead','Prepare to stop at the upcoming stop sign.'],
  ['yield-ahead',87,'A yield sign is ahead','Prepare to yield at the upcoming sign.'],
  ['school',87,'School area or school crossing','The five-sided sign warns of a school zone or crossing. Watch for children.'],
  ['rail-ahead',84,'Railroad crossing ahead','The round yellow sign with a black X and RR warns of a crossing ahead.'],
  ['school-crossing',87,'A school crossing is ahead','Watch for children at the school crossing.'],
  ['divided-ends',87,'The divided highway ends ahead','The median ends ahead. Expect two-way traffic with no divider, and keep right.'],
  ['keep-right',86,'Keep to the right of the obstruction','Pass to the right of the obstruction shown.'],
  ['no-stop-tracks',86,'Do not stop on railroad tracks','Keep the tracks clear and cross only when there is room on the other side.'],
  // Added December 2026 from the handbook sign charts. These rows list their own wrong
  // answers so a similar sign's meaning is never offered as a wrong choice.
  ['no-bikes',86,'Bicycles are not allowed on this road','The red circle and slash over a bicycle prohibit bicycles.',['Bicycle crossing may be ahead','Bicycles must use the full lane','Bicycles must ride on the shoulder']],
  ['left-only',86,'This lane is for left turns only','A lane marked with a left arrow and ONLY must turn left.',['Left turns are prohibited','Go straight or turn left from this lane','A sharp left curve is ahead']],
  ['thru-left',86,'Go straight or turn left from this lane','The combined arrow allows either movement from the lane.',['This lane is for left turns only','Left turns are prohibited','A curve to the left is ahead']],
  ['left-lane-left',86,'Traffic in the left lane must turn left','Move out of the left lane before the intersection if you are not turning left.',['Keep left except to pass','Left turns are prohibited','Slower traffic must use the left lane']],
  ['keep-left',86,'Keep to the left of the obstruction','Pass to the left of the island or obstruction shown.',['Keep to the right of the obstruction','The divided highway ends ahead','A lane ends ahead']],
  ['no-turns',86,'No turns are allowed; go straight','Neither left nor right turns are permitted here.',['Only right turns are allowed','Only U-turns are prohibited','Turn left or right; do not go straight']],
  ['double-left',86,'Two lanes may turn left; the left lane must turn left','The left lane is for left turns only. The next lane may turn left or go straight.',['Left turns are prohibited from both lanes','Both lanes must go straight','Only U-turns are allowed from the left lane']],
  ['keep-off-median',86,'Do not drive or park on the median','Stay off the median that separates traffic.',['Use the median as a turn lane','Pass on either side of the median','The median ends ahead']],
  ['pass-with-care',86,'Passing is allowed when it is safe','Passing with care is permitted. You must still see that the road ahead is clear.',['Do not pass','Pass only on the right','Slow vehicles must pull over']],
  ['slower-right',86,'Drive in the right lane if you are slower than other traffic','On a multilane highway, slower traffic drives in the right lane except to pass, turn left or avoid an obstruction.',['Slower traffic should use the left lane','Keep to the right of the obstruction','The right lane ends ahead']],
  ['emergency-parking',86,'Park here only in an emergency','The space is for emergency stops only.',['Parking is allowed for any reason','Parking is reserved for drivers with a disability placard','Do not stop here even in an emergency']],
  ['reserved-parking',83,'Parking is reserved for vehicles with a handicap plate or placard','The space is reserved for people who qualify for and display a handicap license plate or dashboard placard.',['Parking for emergency vehicles only','Free parking for one hour','Parking for carpools only']],
  ['bus-stop',86,'Do not park here; it is a bus stop','Keep the bus stop clear so buses can reach the curb.',['Buses may not stop here','Park here to wait for a bus','A school bus stop is ahead']],
  ['cattle',87,'Cattle may be crossing or on the road ahead','Slow down and watch for livestock near or on the road.',['Deer crossing may be ahead','Farm machinery may be on the road ahead','A rest area is ahead']],
  ['low-clearance',87,'Low clearance ahead; vehicles taller than shown cannot fit','An overpass or other structure ahead has only the clearance shown.',['The road narrows to the width shown','The speed limit ahead is 12 mph','Trucks must keep that distance apart']],
  ['farm',87,'Farm machinery may be on the road ahead','Slow-moving farm equipment may be wide and may turn left. Be patient and pass only when it is legal and safe.',['Cattle may be crossing or on the road ahead','Farm vehicles may not use this road','A tractor dealership is ahead']],
  ['hill',87,'A steep hill is ahead','Slow down, and shift to a lower gear before going downhill.',['Trucks must exit ahead','Falling rocks ahead','Road may be slippery when wet']],
  ['soft-shoulder',87,'The shoulder is soft; stay on the pavement','The road edge may not support your vehicle.',['The shoulder may be used as a travel lane','A lane ends ahead','The road surface is rough ahead']],
  ['road-closed',87,'The road is closed 1,500 feet ahead','Orange signs mark construction and maintenance work zones. Stay alert and be ready to follow a detour.',['The speed limit drops to 15 mph ahead','A school zone starts in 1,500 feet','A rest area is 1,500 feet ahead']]
];
const ORIGINAL_SIGNS = 32;
signs.forEach(([sign,page,answer,explanation,wrong],i) => {
  const alternatives = wrong ?? [1,5,11].map(offset => signs[(i+offset)%ORIGINAL_SIGNS][2]);
  base.push({ id:'sign-'+sign, category:'signs', page, sign, signSkill:'meaning', prompt:'What does this traffic sign mean?',
    variants:['What information does this sign give the driver?','How should a driver interpret this sign?'], answer, choices:[answer,...alternatives], explanation });
});
const signNames: [string,string][] = [
  ['stop','Stop'],['yield','Yield'],['speed','Speed limit'],['enter','Do not enter'],
  ['no-left','No left turn'],['one-way','One way'],['no-right','No right turn'],['no-u','No U-turn'],
  ['no-pass','Do not pass'],['crossbuck','Railroad crossing (crossbuck)'],
  ['signal','Signal ahead'],['merge','Merging traffic'],['lane-drop','Lane drop'],
  ['divided','Divided highway'],['deer','Deer crossing'],['no-passing-zone','No passing zone'],
  ['right-turn','Right turn'],['curve','Curve right'],['side-road','Side road'],
  ['two-way','Two-way traffic'],['slippery','Slippery when wet'],['bike','Bike crossing'],
  ['cross-road','Cross road'],['winding','Winding road'],['stop-ahead','Stop ahead'],
  ['yield-ahead','Yield ahead'],['school','School'],['rail-ahead','Railroad crossing ahead'],
  ['school-crossing','School crossing'],['divided-ends','Divided highway ends'],
  ['keep-right','Keep right'],['no-stop-tracks','Do not stop on tracks'],
  ['no-bikes','No bicycles'],['left-only','Left turn only'],['thru-left','Thru & left'],
  ['left-lane-left','Left lane must turn left'],['keep-left','Keep left'],['no-turns','No turns'],
  ['double-left','Double left turns'],['keep-off-median','Keep off median'],['pass-with-care','Pass with care'],
  ['slower-right','Slower traffic keep right'],['emergency-parking','Emergency parking only'],
  ['reserved-parking','Reserved parking'],['bus-stop','No parking bus stop'],
  ['cattle','Cattle crossing'],['low-clearance','Low clearance'],['farm','Farm machinery'],
  ['hill','Hill'],['soft-shoulder','Soft shoulder'],['road-closed','Road closed ahead']
];
const regulatoryNames = new Set(['stop','yield','speed','enter','no-left','one-way','no-right','no-u','no-pass','crossbuck','keep-right','no-stop-tracks',
  'no-bikes','left-only','thru-left','left-lane-left','keep-left','no-turns','double-left','keep-off-median','pass-with-care','slower-right','emergency-parking','reserved-parking','bus-stop']);
const closeNames: Record<string,string[]> = {
  school:['School crossing','Cross road','Bike crossing'],
  'school-crossing':['School','Bike crossing','Cross road'],
  'right-turn':['Curve right','Winding road','Side road'],
  curve:['Right turn','Winding road','Side road'],
  divided:['Divided highway ends','Two-way traffic','Merging traffic'],
  'divided-ends':['Divided highway','Two-way traffic','Lane drop'],
  'rail-ahead':['Railroad crossing (crossbuck)','Stop ahead','Yield ahead'],
  crossbuck:['Railroad crossing ahead','Do not stop on tracks','Do not pass'],
  'keep-left':['Keep right','Keep off median','Left turn only'],
  'keep-right':['Keep left','Keep off median','One way'],
  'no-turns':['No left turn','No right turn','No U-turn'],
  'left-only':['Thru & left','Double left turns','No left turn'],
  'thru-left':['Left turn only','Double left turns','Keep left'],
  'double-left':['Left turn only','Thru & left','Left lane must turn left'],
  cattle:['Deer crossing','Farm machinery','Bike crossing'],
  farm:['Cattle crossing','Slippery when wet','Hill']
};
signNames.forEach(([sign,name])=>{
  const original=signs.find(s=>s[0]===sign)!;
  const group=signNames.filter(([s])=>regulatoryNames.has(s)===regulatoryNames.has(sign));
  const position=group.findIndex(s=>s[0]===sign);
  const alternatives=closeNames[sign] ?? [2,4,7].map(n=>group[(position+n)%group.length][1]);
  base.push({id:'sign-name-'+sign,category:'signs',sign,signSkill:'name',page:original[1],
    prompt:'What is the name of this sign?', variants:['Which traffic sign is pictured?','Select the name of the sign shown.'],
    answer:name,choices:[name,...alternatives],explanation:name+' — '+original[3]});
});
const signFeatures: [string, number, string, string, string][] = [
  ['stop',86,'Octagon','Red and white','A red octagon with white STOP lettering'],
  ['yield',86,'Inverted triangle','Red and white','A red and white triangle pointing down'],
  ['speed',86,'Rectangle','Black and white','A white rectangle with black SPEED LIMIT 50 lettering'],
  ['crossbuck',86,'X shape','Black and white','Two white crossed boards with black RAILROAD CROSSING lettering'],
  ['signal',87,'Diamond','Black and yellow','A yellow diamond showing a three-color traffic light'],
  ['merge',87,'Diamond','Black and yellow','A yellow diamond with a black upward arrow and a joining branch'],
  ['school',87,'Pentagon','Black and yellow','A yellow five-sided sign with two walking figures'],
  ['rail-ahead',84,'Circle','Black and yellow','A yellow circle with a black X and two R letters'],
  ['no-passing-zone',84,'Pennant','Black and yellow','A yellow sideways pennant with black NO PASSING ZONE lettering']
];
export const SIGN_DESCRIPTIONS: Record<string,string> = {
  ...Object.fromEntries(signFeatures.map(([sign,,,,description])=>[sign,description])),
  'enter':'A red circular symbol with a white horizontal bar and DO NOT ENTER lettering',
  'no-left':'A black left arrow crossed out by a red circle and slash',
  'one-way':'A white rectangle with black ONE WAY lettering and a right arrow',
  'no-right':'A black right arrow crossed out by a red circle and slash',
  'no-u':'A black U-shaped arrow crossed out by a red circle and slash',
  'no-pass':'A white rectangle with black DO NOT PASS lettering',
  'lane-drop':'A yellow diamond with one straight black line and another line bending inward',
  'divided':'A yellow diamond with opposing black arrows on either side of a divider',
  'deer':'A yellow diamond with a black deer silhouette',
  'right-turn':'A yellow diamond with a black arrow making a right-angle turn',
  'curve':'A yellow diamond with a black arrow curving right',
  'side-road':'A yellow diamond with a black vertical line and a branch joining from the right',
  'two-way':'A yellow diamond with one upward and one downward black arrow',
  'slippery':'A yellow diamond with a car and two wavy tire tracks',
  'bike':'A yellow diamond with a black bicycle symbol',
  'cross-road':'A yellow diamond with a black cross',
  'winding':'A yellow diamond with a winding black arrow',
  'stop-ahead':'A yellow diamond with an upward arrow over a red octagon',
  'yield-ahead':'A yellow diamond with YIELD AHEAD lettering',
  'school-crossing':'A yellow five-sided sign with two walking figures above crossing lines',
  'divided-ends':'A yellow diamond with opposing arrows and a divider ending between them',
  'keep-right':'A white rectangle with a black arrow passing to the right of an obstruction',
  'no-stop-tracks':'A white rectangle with black DO NOT STOP ON TRACKS lettering',
  'no-bikes':'A black bicycle crossed out by a red circle and slash',
  'left-only':'A white rectangle with a black left-turn arrow and ONLY lettering',
  'thru-left':'A white rectangle with one black arrow that points straight and branches left',
  'left-lane-left':'A white rectangle with black LEFT LANE MUST TURN LEFT lettering',
  'keep-left':'A white rectangle with a black arrow passing to the left of an obstruction',
  'no-turns':'A white rectangle with black NO TURNS lettering',
  'double-left':'A white rectangle with a left-turn arrow marked ONLY beside a straight-and-left arrow',
  'keep-off-median':'A white rectangle with black KEEP OFF MEDIAN lettering',
  'pass-with-care':'A white rectangle with black PASS WITH CARE lettering',
  'slower-right':'A white rectangle with black SLOWER TRAFFIC KEEP RIGHT lettering',
  'emergency-parking':'A white rectangle with black EMERGENCY PARKING ONLY lettering',
  'reserved-parking':'A white sign with green RESERVED PARKING lettering, a blue wheelchair symbol and a green two-way arrow',
  'bus-stop':'A white sign with red NO PARKING and BUS STOP lettering and a red arrow',
  'cattle':'A yellow diamond with a black cow silhouette',
  'low-clearance':'A yellow diamond with 12 feet 6 inches shown between arrows pointing up and down',
  'farm':'A yellow diamond with a black farm tractor and driver',
  'hill':'A yellow diamond with a black truck on a steep downhill slope',
  'soft-shoulder':'A yellow diamond with black SOFT SHOULDER lettering',
  'road-closed':'An orange diamond with black ROAD CLOSED 1500 FT lettering'
};
// Reinforce the color and shape cues required by the NCDMV sign test after each answer.
for (const q of base) {
  if (q.sign && (q.signSkill === 'name' || q.signSkill === 'meaning')) {
    q.explanation += ' '+SIGN_DESCRIPTIONS[q.sign]+'.';
  }
}
const shapes = ['Octagon','Inverted triangle','Rectangle','X shape','Diamond','Pentagon','Circle','Pennant'];
const colors = ['Red and white','Black and white','Black and yellow','Black and orange'];
for (const [sign,page,shape,color,description] of signFeatures) {
  for (const [feature,answer,values] of [['shape',shape,shapes],['color',color,colors]] as [string,string,string[]][]) {
    const start = values.indexOf(answer);
    const alternatives = [1,2,3].map(offset=>values[(start+offset)%values.length]);
    base.push({
      id:'sign-'+feature+'-'+sign, category:'signs', sign, page, signSkill:feature as 'shape'|'color',
      prompt:feature==='color'?'What are the main colors of this sign?':'What is the shape of this sign?',
      answer, choices:[answer,...alternatives],
      explanation:description+'. Its '+feature+' helps identify the sign at a glance.'
    });
  }
}
export const BANK = [...base,...SCENARIOS,...COVERAGE];
export const STUDY_BANK = BANK.filter(q=>q.signSkill!=='shape' && q.signSkill!=='color');
export const CATEGORIES: Record<Category, {name:string; description:string; color:string; icon:string}> = {
  signs: { name:'Traffic signs', description:'Names & meanings', color:'peach', icon:'sign' },
  signals: { name:'Signals & markings', description:'Lights and road lines', color:'lavender', icon:'signal' },
  rules: { name:'Rules of the road', description:'Turns, lanes & right of way', color:'blue', icon:'road' },
  safety: { name:'Safe driving', description:'Hazards, weather & impairment', color:'mint', icon:'shield' },
  sharing: { name:'Sharing the road', description:'People, bikes & large vehicles', color:'yellow', icon:'bike' },
  license: { name:'Permit basics', description:'Teen licensing & requirements', color:'pink', icon:'card' }
};
export const HANDBOOK = 'https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Documents/nc-driver-handbook.pdf';
