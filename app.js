/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mem={};
const store={
  get(k,d){try{const v=localStorage.getItem('iq:'+k);return v==null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}},
  set(k,v){mem[k]=v;try{localStorage.setItem('iq:'+k,JSON.stringify(v))}catch(e){}}
};
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,r=Math.random){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,Math.round(v)));
const cls=v=>v>=70?'g':v>=40?'o':'r';
const word=v=>v>=70?'Strong':v>=40?'Fair':'Needs work';
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3600)}
const COST=50;

/* ---------- data ---------- */
const DEPTS=[
  {id:'CSE',name:'Computer Science & Engineering',topics:['cpp','java','python','js'],role:'Software Developer'},
  {id:'IT',name:'Information Technology',topics:['python','java','js','sql'],role:'Software Developer'},
  {id:'E&TC',name:'Electronics & Telecommunication',topics:['dig','ana','emb','sig'],role:'Electronics / Embedded Engineer'},
  {id:'Mechanical',name:'Mechanical Engineering',topics:['thr','som','flu','man'],role:'Mechanical Design Engineer'},
  {id:'Civil',name:'Civil Engineering',topics:['str','con','sur','geo'],role:'Site / Structural Engineer'},
  {id:'Electrical',name:'Electrical Engineering',topics:['cir','mac','pow'],role:'Electrical Engineer'},
  {id:'Other',name:'Management / Other',topics:[],role:'Management Trainee'}
];
const TOPICS={
  cpp:['C / C++','Pointers, memory, OOP basics'],java:['Java','OOP, collections, core syntax'],python:['Python','Data types, syntax, built-ins'],js:['JavaScript','Types, scope, arrays, operators'],
  sql:['SQL & Databases','Queries, joins, keys'],dig:['Digital Electronics','Gates, flip-flops, Boolean algebra'],ana:['Analog Electronics','Diodes, op-amps, transistors'],
  emb:['Embedded Systems','Microcontrollers, protocols, interrupts'],sig:['Signals & Communication','Sampling, modulation, bandwidth'],
  thr:['Thermodynamics','Laws, entropy, cycles'],som:['Strength of Materials','Stress, strain, beams'],flu:['Fluid Mechanics','Viscosity, Bernoulli, flow'],man:['Manufacturing & CAD','Casting, machining, design'],
  str:['Structural Analysis','Beams, supports, columns'],con:['Concrete Technology','Mix, curing, tests'],sur:['Surveying','Levelling, contours, instruments'],geo:['Geotechnical Engineering','Soil, shear strength, bearing'],
  cir:['Circuit Theory','Ohm, Kirchhoff, components'],mac:['Electrical Machines','Transformers, motors, slip'],pow:['Power Systems','Grid, protection, losses']
};
const NONTECH={mkt:['Marketing','Branding, SEO, segmentation'],sal:['Sales Manager','Funnel, objections, CRM'],pm:['Product Manager','MVP, roadmap, prioritisation'],ba:['Business Analyst','Requirements, KPIs, SWOT']};
const APT_INFO={
  quant:['Quantitative Aptitude','Tests your speed and accuracy with numbers, arithmetic, percentages, and algebra.'],
  logic:['Logical Reasoning','Tests your pattern recognition, puzzles, blood relations, and deductive logic.'],
  verbal:['Verbal Ability','Tests your English grammar, vocabulary, and reading comprehension.']
};
/* each question: [text, [options], correctIndex] */
const APT={
quant:[
["What is 25% of 480?",["100","120","140","160"],1],
["A 120 m long train running at 60 km/h crosses a pole in about how many seconds?",["6","7.2","8","9"],1],
["Two numbers are in the ratio 3:5 and their sum is 160. What is the larger number?",["60","80","100","120"],2],
["A price rises by 20% and then falls by 20%. What is the net change?",["No change","2% decrease","4% decrease","4% increase"],2],
["If 2x + 7 = 25, what is x?",["8","9","10","11"],1],
["Simple interest on ₹5,000 at 8% per year for 3 years is:",["₹1,000","₹1,200","₹1,240","₹1,500"],1],
["A can finish a job in 10 days and B in 15 days. Working together they finish it in:",["5 days","6 days","7.5 days","8 days"],1],
["The average of 5 numbers is 24. After removing one number the average of the rest is 22. The removed number is:",["30","32","34","36"],1]],
logic:[
["Find the next number: 2, 6, 12, 20, 30, ?",["40","42","44","46"],1],
["Pointing to a man, Riya says, \"He is the son of my mother's only brother.\" How is the man related to Riya?",["Brother","Cousin","Uncle","Nephew"],1],
["All cats are animals. All animals are living things. Which conclusion must be true?",["All living things are cats","All cats are living things","Some animals are not living","No cat is an animal"],1],
["If CAT is coded as 24 (sum of letter positions), what is DOG?",["24","26","28","30"],1],
["A man faces North, turns right, turns right again, then turns left. Which direction does he face now?",["North","South","East","West"],2],
["Find the odd one out: 8, 27, 64, 100, 125",["27","64","100","125"],2],
["What is the angle between the hour and minute hands at 3:00?",["60°","90°","120°","180°"],1],
["A > B, B > C and C > D. Who is the smallest?",["A","B","C","D"],3]],
verbal:[
["Choose the correct option: Each of the students ___ present.",["are","is","were","have been"],1],
["Choose the synonym of \"abundant\".",["Scarce","Plentiful","Tiny","Rigid"],1],
["Choose the antonym of \"transparent\".",["Clear","Opaque","Thin","Bright"],1],
["She has been working here ___ 2019.",["for","since","from","during"],1],
["Choose the correct spelling.",["Recieve","Receive","Receve","Receeve"],1],
["The idiom \"break the ice\" means:",["Break something frozen","Start a conversation to ease tension","End a relationship","Win a contest"],1],
["Choose the passive form of: \"The manager approved the plan.\"",["The plan approved by the manager.","The plan was approved by the manager.","The plan is approving by the manager.","The manager was approved by the plan."],1],
["Choose the correct sentence.",["He doesn't like coffee.","He didn't likes coffee.","He not like coffee.","He don't likes coffee."],0]]
};
const TECH={
cpp:[
["What does printf(\"%d\", 5/2); print in C?",["2","2.5","3","Compile error"],0],
["Which operator accesses a structure member through a pointer?",[".","->","::","&"],1],
["Which C++ feature lets one function name have several parameter lists?",["Overriding","Overloading","Inheritance","Encapsulation"],1],
["Memory allocated by malloc() comes from the:",["Stack","Heap","Register","Code segment"],1],
["What is the default access specifier for members of a C++ class?",["public","private","protected","internal"],1]],
java:[
["Which of these is NOT a primitive type in Java?",["int","boolean","String","char"],2],
["Which keyword prevents a class from being inherited?",["static","final","abstract","super"],1],
["Which collection does not allow duplicate elements?",["ArrayList","LinkedList","HashSet","Vector"],2],
["Program execution in Java starts from which method?",["start()","main()","run()","init()"],1],
["How many interfaces can a Java class implement?",["One","Two","Only abstract ones","Any number"],3]],
python:[
["Which of these data types is immutable?",["list","dict","tuple","set"],2],
["What is len(\"hello\"[1:3])?",["2","3","4","1"],0],
["Which keyword creates an anonymous function?",["def","lambda","func","anon"],1],
["What does print(2 ** 3) output?",["6","8","9","5"],1],
["What does range(3) produce?",["1,2,3","0,1,2","0,1,2,3","1,2"],1]],
js:[
["What does typeof null return in JavaScript?",["\"null\"","\"undefined\"","\"object\"","\"number\""],2],
["Which keyword declares a block-scoped variable that can be reassigned?",["var","let","const","function"],1],
["What is the result of \"5\" + 3 ?",["8","\"53\"","Error","NaN"],1],
["Which array method adds an element to the end?",["push","pop","shift","unshift"],0],
["Which statement about === is true?",["It checks value and type","It checks value only","It checks type only","It is identical to =="],0]],
sql:[
["Which command retrieves data from a table?",["GET","SELECT","FETCH","OPEN"],1],
["Which clause filters groups created by GROUP BY?",["WHERE","HAVING","ORDER BY","LIMIT"],1],
["A primary key:",["Can contain duplicates","Uniquely identifies each row","Is always text","Allows many NULLs"],1],
["Which join returns only rows with matches in both tables?",["LEFT JOIN","INNER JOIN","FULL JOIN","CROSS JOIN"],1]],
dig:[
["Which gates are called universal gates?",["AND, OR","NAND, NOR","XOR, XNOR","NOT only"],1],
["What is decimal 10 in binary?",["1001","1010","1100","1110"],1],
["A flip-flop stores how many bits?",["1","2","4","8"],0],
["Boolean simplification: A + A·B equals:",["A","B","A + B","AB"],0]],
ana:[
["Forward voltage drop of a silicon diode is about:",["0.3 V","0.7 V","1.2 V","5 V"],1],
["The input impedance of an ideal op-amp is:",["Zero","Low","Infinite","100 Ω"],2],
["For amplification, a BJT operates in the:",["Cut-off region","Saturation region","Active region","Breakdown region"],2],
["A rectifier converts:",["AC to DC","DC to AC","DC to DC","AC to AC"],0]],
emb:[
["The 8051 is a ___ bit microcontroller.",["4","8","16","32"],1],
["Which serial protocol uses SDA and SCL lines?",["SPI","UART","I2C","CAN"],2],
["A watchdog timer is used to:",["Measure temperature","Reset the system if software hangs","Generate PWM","Store data"],1],
["ISR stands for:",["Internal Status Register","Interrupt Service Routine","Instruction Set Rule","Input Signal Receiver"],1]],
sig:[
["The Nyquist sampling rate must be at least:",["Equal to the highest frequency","Half the highest frequency","Twice the highest frequency","Four times the highest frequency"],2],
["In AM, which property of the carrier varies?",["Frequency","Phase","Amplitude","Bandwidth"],2],
["The SI unit of bandwidth is:",["Hertz","Watt","Volt","Decibel"],0],
["Which is generally more noise-immune?",["AM","FM","Both equal","Neither"],1]],
thr:[
["The first law of thermodynamics is about conservation of:",["Mass","Energy","Momentum","Entropy"],1],
["The SI unit of entropy is:",["J","J/K","W","K"],1],
["Carnot engine efficiency depends on:",["Working fluid","Source and sink temperatures","Piston size","Fuel type"],1],
["A process at constant volume is called:",["Isobaric","Isothermal","Isochoric","Adiabatic"],2]],
som:[
["Stress is defined as:",["Force × Area","Force / Area","Area / Force","Force × Length"],1],
["Young's modulus relates:",["Stress and strain","Force and mass","Torque and angle","Pressure and volume"],0],
["Poisson's ratio is the ratio of:",["Lateral strain to longitudinal strain","Stress to strain","Load to area","Shear to normal stress"],0],
["Maximum bending moment of a simply supported beam with central point load W and span L:",["WL/2","WL/4","WL/8","WL"],1]],
flu:[
["The SI unit of dynamic viscosity is:",["Pa·s","N/m","m²/s","kg/m³"],0],
["Bernoulli's equation is based on conservation of:",["Mass","Energy","Charge","Entropy"],1],
["Flow in a pipe is laminar when Reynolds number is roughly:",["Below 2000","Above 4000","Exactly 3000","Above 10000"],0],
["Pascal's law says pressure in a confined fluid is:",["Zero","Transmitted equally in all directions","Higher at the top","Lower at the bottom"],1]],
man:[
["Casting involves:",["Cutting with a tool","Pouring molten metal into a mould","Bending sheets","Joining by rivets"],1],
["Which process removes material using a rotating multi-point cutter?",["Turning","Milling","Forging","Casting"],1],
["CAD stands for:",["Computer-Aided Design","Central Axis Drawing","Computed Angle Data","Cut And Drill"],0],
["Hardness of steel is commonly increased by:",["Annealing only","Quenching","Painting","Polishing"],1]],
str:[
["The unit of bending moment is:",["kN","kN·m","kN/m²","m"],1],
["A statically determinate beam can be analysed using:",["Equilibrium equations alone","Finite elements only","Compatibility only","Trial and error"],0],
["A simply supported beam typically has:",["Two fixed ends","A pin and a roller support","One free end","Two roller supports only"],1],
["Slenderness ratio is most related to:",["Shear failure","Column buckling","Beam deflection only","Creep"],1]],
con:[
["The basic ingredients of concrete are:",["Cement, water, aggregates","Cement, sand only","Lime, brick, water","Steel, cement"],0],
["Standard cube size for compressive strength testing is:",["100 mm","150 mm","200 mm","250 mm"],1],
["Curing of concrete is done to:",["Make it dry fast","Retain moisture for hydration","Add colour","Reduce weight"],1],
["The slump test measures:",["Strength","Workability","Density","Durability"],1]],
sur:[
["Which instrument measures horizontal and vertical angles?",["Level","Theodolite","Chain","Compass only"],1],
["Levelling is used to determine:",["Relative heights","Bearings only","Areas only","Volumes only"],0],
["A contour line joins points of:",["Equal slope","Equal elevation","Equal distance","Equal bearing"],1],
["Chain surveying is best suited for:",["Large hilly areas","Small, fairly flat areas","Underwater areas","Tunnels"],1]],
geo:[
["Soil with particle size smaller than 0.002 mm is classified as:",["Sand","Silt","Clay","Gravel"],2],
["Which test finds the shear strength of soil?",["Slump test","Triaxial test","Vicat test","Los Angeles test"],1],
["Plasticity index equals:",["LL + PL","LL − PL","PL − LL","LL × PL"],1],
["Bearing capacity of soil is its ability to:",["Hold water","Support loads without failure","Conduct heat","Resist fire"],1]],
cir:[
["Ohm's law states:",["V = I / R","V = I × R","V = R / I","I = V × R"],1],
["Three 10 Ω resistors in series give:",["3.3 Ω","10 Ω","30 Ω","100 Ω"],2],
["The unit of capacitance is:",["Henry","Farad","Ohm","Tesla"],1],
["Kirchhoff's voltage law says the sum of voltages around a closed loop is:",["Infinite","Zero","Equal to current","Equal to power"],1]],
mac:[
["A transformer works on the principle of:",["Self induction only","Mutual induction","Electrostatics","Photoelectric effect"],1],
["Synchronous speed of a 4-pole machine on a 50 Hz supply is:",["1000 rpm","1500 rpm","3000 rpm","750 rpm"],1],
["In a DC motor, back EMF:",["Aids the supply voltage","Opposes the supply voltage","Is always zero","Doubles the current"],1],
["Slip of an induction motor is zero when the rotor runs at:",["Zero speed","Synchronous speed","Half speed","Double speed"],1]],
pow:[
["The standard grid frequency in India is:",["25 Hz","50 Hz","60 Hz","100 Hz"],1],
["A fuse protects a circuit against:",["Overcurrent","Low frequency","Noise","Under-voltage only"],0],
["Power is transmitted at high voltage mainly to:",["Increase current","Reduce I²R losses","Make cables heavier","Increase frequency"],1],
["Power factor is the cosine of the angle between:",["Voltage and current","Power and energy","Resistance and reactance only","Frequency and time"],0]]
};
const NT={
mkt:[
["The classic 4Ps of marketing are:",["Product, Price, Place, Promotion","People, Process, Profit, Plan","Plan, Pitch, Push, Pay","Product, Profit, Power, Position"],0],
["SEO stands for:",["Search Engine Optimization","Social Engagement Operation","Sales Effort Objective","Site Entry Order"],0],
["Click-through rate (CTR) is:",["Clicks ÷ Impressions","Impressions ÷ Clicks","Sales ÷ Clicks","Cost ÷ Clicks"],0],
["Market segmentation means:",["Raising prices","Dividing a market into groups with similar needs","Copying a competitor","Reducing product range"],1]],
sal:[
["Lead qualification decides:",["Product colour","Whether a prospect is likely to buy","Employee salary","Warehouse location"],1],
["The best response to a customer objection is to:",["Ignore it","Argue","Listen, acknowledge and address it with value","Offer a discount immediately"],2],
["The top stage of a sales funnel is:",["Purchase","Awareness","Loyalty","Renewal"],1],
["CRM stands for:",["Customer Relationship Management","Central Revenue Method","Client Return Metric","Cost Reduction Model"],0]],
pm:[
["MVP stands for:",["Most Valuable Player","Minimum Viable Product","Maximum Value Plan","Main Vision Process"],1],
["Which is a feature prioritisation framework?",["RICE","ERP","CRUD","OSI"],0],
["A product roadmap shows:",["Office layout","Planned direction and priorities over time","Employee leaves","Server logs"],1],
["A North Star metric is:",["The CEO's target","One key metric that captures the value users get","The total revenue only","Number of employees"],1]],
ba:[
["SWOT stands for:",["Strengths, Weaknesses, Opportunities, Threats","Sales, Work, Orders, Targets","Systems, Workflows, Outputs, Tools","Scope, Wins, Options, Trends"],0],
["BRD stands for:",["Business Requirements Document","Budget Review Draft","Basic Report Design","Brand Rollout Deck"],0],
["Which tool is commonly used for business data visualisation?",["Power BI","Notepad","Paint","Calculator"],0],
["KPI stands for:",["Key Performance Indicator","Known Process Input","Keep Prices Increasing","Kernel Program Interface"],0]]
};
const PLANS=[
 {name:'Free',price:0,credits:250,desc:'Perfect for beginners starting interview preparation.',feat:['250 AI Interview Credits','Basic Performance Report','Voice Interview Access','Limited History Tracking'],tag:'Default'},
 {name:'Starter Pack',price:150,credits:500,desc:'Great for focused practice and skill improvement.',feat:['500 AI Interview Credits','Detailed Feedback','Performance Analytics','Full Interview History']},
 {name:'Pro Pack',price:300,credits:750,desc:'Best value for serious job preparation.',feat:['750 AI Interview Credits','Advanced AI Feedback','Skills Trend Analysis','Priority AI Processing'],tag:'Best Value'}
];

/* ---------- state ---------- */
let S={
  user:store.get('user',null),credits:store.get('credits',null),dept:store.get('dept',null),
  resume:store.get('resume',null),history:store.get('history',[]),scores:store.get('scores',[]),plan:store.get('plan','Free'),
  view:'',ctx:{ivType:'technical',role:'mkt'},quiz:null,iv:null,rep:null
};
let T=null,rec=null,aiOff=false;
function save(){['user','credits','dept','resume','history','scores','plan'].forEach(k=>store.set(k,S[k]))}
function stopSpeech(){try{speechSynthesis.cancel()}catch(e){}}
function go(v,ctx){clearInterval(T);stopSpeech();stopMic();S.view=v;if(ctx)Object.assign(S.ctx,ctx);window.scrollTo(0,0);render()}
const deptObj=()=>DEPTS.find(d=>d.id===S.dept)||DEPTS[0];

/* ---------- icons ---------- */
const ICO={
 bot:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="11" rx="4"/><path d="M12 8V5M10 13h.01M14 13h.01M9 16h6"/><circle cx="12" cy="4" r="1"/></svg>',
 coin:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.4-.8-1.3-1.2-2.5-1.2-1.4 0-2.4.7-2.4 1.8 0 2.4 5 1.1 5 3.6 0 1.1-1.1 1.9-2.6 1.9-1.3 0-2.3-.5-2.7-1.4M12 6.5v11"/></svg>',
 back:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
 mic:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 check:'<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="var(--green)"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 spark:'<svg width="16" height="16" viewBox="0 0 24 24" fill="var(--green)"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7zM19 15l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/></svg>'
};
const ASST="assets/assistant.jpg";

/* ---------- shell ---------- */
function header(){
  return `<div class="bar-wrap no-print"><header class="bar">
    <button class="brand" data-a="home" aria-label="InterviewIQ.AI home"><span class="logo">${ICO.bot}</span>InterviewIQ.AI</button>
    <nav class="nav">
      <button class="pill" data-a="pricing" aria-label="Credits: ${S.credits}. Open plans">${ICO.coin}<span>${S.credits}</span></button>
      <button class="avatar" data-a="menu" aria-label="Account menu">${esc((S.user.name||'U')[0].toUpperCase())}</button>
    </nav>
    <div class="menu" id="menu" hidden>
      <div class="who">${esc(S.user.name)}<br>${esc(S.user.email)}</div>
      <button data-a="home">Departments</button>
      <button data-a="history">Interview history</button>
      <button data-a="pricing">Plans &amp; credits</button>
      <button data-a="logout">Sign out</button>
      <button data-a="reset">Reset demo data</button>
    </div></header></div>`;
}
function backBtn(a,v){return `<button class="back no-print" data-a="${a}" ${v?`data-v="${v}"`:''} aria-label="Go back">${ICO.back}</button>`}

function render(){
  clearInterval(T);
  if(!S.user){app.innerHTML=authView();return}
  const V={dept:deptView,hub:hubView,apt:aptView,tech:techView,nt:ntView,quiz:quizView,resume:resumeView,setup:setupView,iv:ivView,history:historyView,report:reportView,pricing:pricingView};
  if(!V[S.view])S.view=S.dept?'hub':'dept';
  app.innerHTML=header()+`<main class="wrap" id="main">${V[S.view]()}</main>`;
  if(S.view==='iv')ivAfterRender();
}

/* ---------- part 1: account ---------- */
function authView(){
  return `<div class="wrap"><div class="bar-wrap" style="padding:0"><header class="bar"><div class="brand"><span class="logo">${ICO.bot}</span>InterviewIQ.AI</div></header></div>
  <section class="hero">
    <span class="chip">${ICO.spark} AI placement preparation for every department</span>
    <h1>Crack your campus placement<br>with <span class="mark">AI practice</span></h1>
    <p class="lead">Aptitude tests, technical and non-technical practice, a resume builder and a mock interview taken by an AI interviewer who reads your resume.</p>
    <div class="card auth">
      <h3>Create your account</h3>
      <p class="note" style="margin:6px 0 18px">Start with 250 free credits. Each mock interview uses ${COST} credits, so you get 5 free interviews.</p>
      <div class="field"><label for="su-name">Full name</label><input id="su-name" autocomplete="name" placeholder="Minal Shah"></div>
      <div class="field"><label for="su-mail">Email</label><input id="su-mail" type="email" autocomplete="email" placeholder="you@college.edu"></div>
      <div class="field"><label for="su-col">College (optional)</label><input id="su-col" placeholder="Your college name"></div>
      <button class="btn" style="width:100%" data-a="signup">Create account and get 250 credits</button>
      <p class="note" style="margin-top:12px">Prototype: your profile and credits are stored only in this browser.</p>
    </div>
  </section></div>`;
}

/* ---------- part 2: departments ---------- */
function deptView(){
  return `<div class="center" style="margin-bottom:30px"><h2>Choose your department</h2><p class="lead">Everything you practise next is matched to the department you pick.</p></div>
  <div class="grid dept-grid">${DEPTS.map(d=>`<button class="tile" data-a="dept" data-v="${esc(d.id)}"><span class="code">${esc(d.id)}</span><span><div class="name">${esc(d.name)}</div><div class="sub">${d.topics.length?TOPICS[d.topics[0]][0]+(d.topics.length>1?' and '+(d.topics.length-1)+' more subjects':''):'Aptitude and non-technical roles'}</div></span></button>`).join('')}</div>`;
}
function hubView(){
  const d=deptObj();
  const tiles=[
   ['Aptitude','Quantitative, Logical Reasoning and Verbal practice.','apt',false],
   ['Technical',d.topics.length?d.topics.map(t=>TOPICS[t][0]).join(', '):'Not available for this department.','tech',!d.topics.length],
   ['Non-Technical','Marketing, Sales, Product Manager, Business Analyst.','nt',false],
   ['Build Resume','Make a resume and use it in your mock interview.','resume',false],
   ['Mock Interview',`10 questions from an AI assistant, scored live. ${COST} credits per interview.`,'setup',false]
  ];
  return `<div class="row between" style="margin-bottom:26px"><div><span class="chip">${esc(d.id)} · ${esc(d.name)}</span><h2 style="margin-top:14px">What do you want to practise?</h2></div><button class="btn ghost sm" data-a="home">Change department</button></div>
  <div class="grid dept-grid">${tiles.map(t=>`<button class="tile ${t[3]?'dis':''}" data-a="go" data-v="${t[2]}"><span class="code" style="font-size:30px">${t[0]}</span><span class="sub" style="font-size:15px">${esc(t[1])}</span></button>`).join('')}</div>`;
}

/* ---------- aptitude / technical / non-technical ---------- */
function aptView(){
  return `${backBtn('go','hub')}<h2>Aptitude</h2><p class="mute" style="margin:8px 0 26px">The same three sections for every department. The question set changes with your department. 5 questions per round.</p>
  <div class="grid dept-grid">${Object.entries(APT_INFO).map(([k,v])=>`<button class="tile" data-a="apt" data-v="${k}"><span class="code" style="font-size:28px">${v[0]}</span><span class="sub" style="font-size:15px">${v[1]}</span></button>`).join('')}</div>`;
}
function techView(){
  const d=deptObj();
  return `${backBtn('go','hub')}<h2>Technical · ${esc(d.id)}</h2><p class="mute" style="margin:8px 0 26px">Pick a subject for your department.</p>
  <div class="grid dept-grid">${d.topics.map(t=>`<button class="tile" data-a="tech" data-v="${t}"><span class="code" style="font-size:28px">${TOPICS[t][0]}</span><span class="sub" style="font-size:15px">${TOPICS[t][1]} · ${TECH[t].length} questions</span></button>`).join('')}</div>`;
}
function ntView(){
  return `${backBtn('go','hub')}<h2>Non-Technical</h2><p class="mute" style="margin:8px 0 26px">For careers in marketing, sales, product and business analysis.</p>
  <div class="grid dept-grid">${Object.entries(NONTECH).map(([k,v])=>`<button class="tile" data-a="nt" data-v="${k}"><span class="code" style="font-size:28px">${v[0]}</span><span class="sub" style="font-size:15px">${v[1]} · ${NT[k].length} questions</span></button>`).join('')}</div>`;
}
function startQuiz(title,list,back){
  const items=list.map(q=>{const correct=q[1][q[2]];const o=shuffle(q[1]);return{q:q[0],o,a:o.indexOf(correct)}});
  S.quiz={title,items,i:0,score:0,picked:null,back,done:false};go('quiz');
}
function quizView(){
  const Q=S.quiz;
  if(Q.done){
    const pct=Math.round(Q.score/Q.items.length*100),c=cls(pct);
    return `<div class="card center" style="max-width:560px;margin:20px auto"><p class="mute">${esc(Q.title)}</p><div class="score-big ${c}" style="margin:14px 0">${Q.score}/${Q.items.length}</div><h3>${pct>=70?'Strong round':pct>=40?'Decent start, keep practising':'Needs more practice'}</h3><p class="mute" style="margin:8px 0 24px">${pct}% correct</p><div class="row" style="justify-content:center"><button class="btn" data-a="retry">Try a new round</button><button class="btn ghost" data-a="go" data-v="${Q.back}">Back</button></div></div>`;
  }
  const it=Q.items[Q.i];
  return `${backBtn('go',Q.back)}<div style="max-width:720px;margin:0 auto"><div class="row between"><b>${esc(Q.title)}</b><span class="mute">Question ${Q.i+1} of ${Q.items.length}</span></div>
  <div class="prog"><i style="width:${(Q.i)/Q.items.length*100}%"></i></div>
  <h3 style="margin-bottom:20px;line-height:1.3">${esc(it.q)}</h3>
  ${it.o.map((o,i)=>{let c='';if(Q.picked!=null){c='lock '+(i===it.a?'ok':i===Q.picked?'bad':'')}return `<button class="opt ${c}" data-a="opt" data-v="${i}">${esc(o)}</button>`}).join('')}
  ${Q.picked!=null?`<div class="row between" style="margin-top:14px"><span class="${Q.picked===it.a?'g':'r'}"><b>${Q.picked===it.a?'Correct':'Not quite. The right answer is highlighted.'}</b></span><button class="btn" data-a="qnext">${Q.i+1<Q.items.length?'Next question':'See result'}</button></div>`:''}</div>`;
}

/* ---------- part 3: resume ---------- */
function blankResume(){return{name:S.user?S.user.name:'',email:S.user?S.user.email:'',phone:'',location:'',links:'',summary:'',skills:'',certs:'',edu:[{school:'',degree:'',year:'',score:''}],proj:[{title:'',desc:''}],exp:[{role:'',org:'',period:'',desc:''}]}}
function inp(label,attr,val,ph,area){return `<div class="field"><label>${label}</label>${area?`<textarea ${attr} placeholder="${esc(ph||'')}">${esc(val)}</textarea>`:`<input ${attr} value="${esc(val)}" placeholder="${esc(ph||'')}">`}</div>`}
function resumeView(){
  if(!S.resume){S.resume=blankResume();store.set('resume',S.resume)}
  const r=S.resume;
  const list=(key,title,fields,addLbl)=>`<h3 class="sec-title" style="font-size:18px">${title}</h3>`+r[key].map((x,i)=>`<div class="li-card">${fields.map(f=>inp(f[1],`data-l="${key}" data-i="${i}" data-f="${f[0]}"`,x[f[0]],f[2],f[3])).join('')}<button class="btn ghost sm" data-a="del" data-v="${key}:${i}">Remove</button></div>`).join('')+`<button class="btn ghost sm" data-a="add" data-v="${key}">${addLbl}</button>`;
  return `${backBtn('go','hub')}<div class="row between" style="margin-bottom:20px"><h2>Build your resume</h2><div class="row no-print"><button class="btn ghost sm" data-a="dlresume">Download</button><button class="btn ghost sm" data-a="print">Print / Save as PDF</button><button class="btn sm" data-a="go" data-v="setup">Use it in a mock interview</button></div></div>
  <div class="two"><div class="card no-print">
    ${inp('Full name','data-k="name"',r.name,'Your name')}
    ${inp('Email','data-k="email"',r.email,'you@college.edu')}
    ${inp('Phone','data-k="phone"',r.phone,'+91 98xxxxxxx')}
    ${inp('Location','data-k="location"',r.location,'Pune, Maharashtra')}
    ${inp('Links (LinkedIn, GitHub)','data-k="links"',r.links,'linkedin.com/in/…')}
    ${inp('Career objective','data-k="summary"',r.summary,'Two lines about your goal and strengths',true)}
    ${inp('Skills (comma separated)','data-k="skills"',r.skills,'Python, Excel, SQL, Communication')}
    ${list('edu','Education',[['school','College / school'],['degree','Degree / branch'],['year','Year'],['score','CGPA / %']],'Add education')}
    ${list('proj','Projects',[['title','Project title'],['desc','What you built and the result','',true]],'Add project')}
    ${list('exp','Experience / internships',[['role','Role'],['org','Company'],['period','Period'],['desc','What you did','',true]],'Add experience')}
    <h3 class="sec-title" style="font-size:18px">Certifications</h3>
    ${inp('One per line','data-k="certs"',r.certs,'Power BI Fundamentals\nSQL Basics',true)}
  </div><div><div class="rp" id="rp">${rpInner(r)}</div></div></div>`;
}
function rpInner(r){
  const sk=(r.skills||'').split(',').map(s=>s.trim()).filter(Boolean);
  const certs=(r.certs||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const edu=r.edu.filter(e=>e.school||e.degree),proj=r.proj.filter(p=>p.title||p.desc),exp=r.exp.filter(e=>e.role||e.org);
  const contact=[r.email,r.phone,r.location,r.links].filter(Boolean).map(esc).join(' | ');
  return `<h1>${esc(r.name||'Your Name')}</h1><div class="ct">${contact||'email | phone | location'}</div>
  ${r.summary?`<h4>OBJECTIVE</h4><pre>${esc(r.summary)}</pre>`:''}
  ${sk.length?`<h4>SKILLS</h4><div>${sk.map(esc).join(' · ')}</div>`:''}
  ${edu.length?`<h4>EDUCATION</h4>${edu.map(e=>`<div class="it"><b>${esc(e.degree)}</b>${e.school?', '+esc(e.school):''}${e.year?' ('+esc(e.year)+')':''}${e.score?' — '+esc(e.score):''}</div>`).join('')}`:''}
  ${proj.length?`<h4>PROJECTS</h4>${proj.map(p=>`<div class="it"><b>${esc(p.title)}</b><pre>${esc(p.desc)}</pre></div>`).join('')}`:''}
  ${exp.length?`<h4>EXPERIENCE</h4>${exp.map(e=>`<div class="it"><b>${esc(e.role)}</b>${e.org?', '+esc(e.org):''}${e.period?' ('+esc(e.period)+')':''}<pre>${esc(e.desc)}</pre></div>`).join('')}`:''}
  ${certs.length?`<h4>CERTIFICATIONS</h4>${certs.map(c=>`<div class="it">${esc(c)}</div>`).join('')}`:''}`;
}
function resumeText(r){
  if(!r)return'';
  const L=[r.name,[r.email,r.phone,r.location,r.links].filter(Boolean).join(' | ')];
  if(r.summary)L.push('OBJECTIVE: '+r.summary);
  if(r.skills)L.push('SKILLS: '+r.skills);
  const e=r.edu.filter(x=>x.school||x.degree);if(e.length)L.push('EDUCATION:',...e.map(x=>`- ${x.degree}, ${x.school} (${x.year}) ${x.score}`));
  const p=r.proj.filter(x=>x.title||x.desc);if(p.length)L.push('PROJECTS:',...p.map(x=>`- ${x.title}: ${x.desc}`));
  const x=r.exp.filter(y=>y.role||y.org);if(x.length)L.push('EXPERIENCE:',...x.map(y=>`- ${y.role} at ${y.org} (${y.period}): ${y.desc}`));
  const c=(r.certs||'').split('\n').filter(s=>s.trim());if(c.length)L.push('CERTIFICATIONS:',...c.map(s=>'- '+s));
  return L.join('\n').trim();
}
const HEADS='objective|career objective|summary|profile|professional summary|skills?|technical skills|core skills|key skills|education|academics?|projects?|academic projects?|personal projects?|experience|work experience|internships?|certifications?|certificates|achievements|awards|interests|hobbies|declaration';
function parseResume(t){
  const re=new RegExp('^(?:'+HEADS+')\\s*(?::\\s*(.*))?$','i');
  const lines=t.split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
  const sec={skills:[],projects:[],certs:[]};let cur=null;
  for(const l of lines){
    const m=l.match(re);
    if(m){const k=l.toLowerCase().split(':')[0];cur=/skill/.test(k)?'skills':/project/.test(k)?'projects':/certif/.test(k)?'certs':'other';if(m[1]&&sec[cur])sec[cur].push(m[1]);continue}
    if(cur&&sec[cur])sec[cur].push(l);
  }
  const skills=[],seen=new Set();
  sec.skills.forEach(l=>{const body=l.includes(':')?l.split(':').slice(1).join(':'):l;body.split(/[,;|•·●▪]/).forEach(s=>{s=s.replace(/^[-–—*•\s]+/,'').replace(/[.\s]+$/,'').trim();const k=s.toLowerCase();if(s.length>=2&&s.length<=32&&s.split(' ').length<=4&&!seen.has(k)){seen.add(k);skills.push(s)}})});
  const projects=[];
  sec.projects.forEach(l=>{
    const bullet=/^[-–•●▪*]/.test(l),s=l.replace(/^[-–•●▪*\s]+/,'');
    const hasSep=/\s[|–—-]\s|:\s/.test(s),title=s.split(/\s[|–—-]\s|:\s*/)[0].trim();
    if(!title||title.length>70||title.split(' ').length>10)return;
    if(bullet&&(!hasSep||title.split(' ').length>6))return;
    if(!bullet&&/[.]$/.test(s))return;
    if(!projects.includes(title))projects.push(title);
  });
  const certs=sec.certs.map(l=>l.replace(/^[-–•●▪*\s]+/,'')).filter(l=>l&&l.length<=90);
  return{skills:skills.slice(0,30),projects:projects.slice(0,6),certs:certs.slice(0,6)};
}
async function analyzeResume(text){
  const sample=await getSample();
  if(sample){
    try{
      const o=await sample.json(`Read the resume below. List the candidate's projects (titles only, max 8) and skills (short names such as Python, SQL, Power BI; max 30). Reply with only JSON: {"projects":["..."],"skills":["..."]}\n\nRESUME:\n${text.slice(0,6000)}`,{modelTier:'quick'});
      if(o&&Array.isArray(o.projects)&&Array.isArray(o.skills))return{projects:o.projects.map(String).slice(0,8),skills:o.skills.map(String).slice(0,30),ai:true};
    }catch(e){aiFail(e)}
  }
  return{...parseResume(text),ai:false};
}
async function runAnalysis(text){
  S.ctx.analyzing=true;S.ctx.analysis=null;refreshAnalysis();
  const a=await analyzeResume(text);
  S.ctx.analyzing=false;S.ctx.analysis=a;refreshAnalysis();
}
function refreshAnalysis(){const el=$('#analysis');if(el)el.innerHTML=analysisHTML()}
function analysisHTML(){
  const c=S.ctx,a=c.analysis;
  if(c.analyzing)return `<div class="card an center"><div class="spin" style="margin:6px auto 12px"></div><p class="mute">Analyzing your resume…</p></div>`;
  if(!a)return '';
  return `<div class="card an"><h3>Resume Analysis Result</h3>
  <h4 class="anh">Projects :</h4>${a.projects.length?`<ul class="anl">${a.projects.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="note">No projects found.</p>'}
  <h4 class="anh">Skills :</h4>${a.skills.length?`<div class="chips">${a.skills.map(x=>`<span class="achip">${esc(x)}</span>`).join('')}</div>`:'<p class="note">No skills found.</p>'}
  ${a.ai?'':`<p class="note" style="margin-top:14px">Read with a simple parser. If something is missing, edit the resume text above and press Analyze resume.</p>`}</div>`;
}
function docWrap(title,body){return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Arial,Helvetica,sans-serif;color:#111;max-width:780px;margin:32px auto;padding:0 24px;line-height:1.5;font-size:14px}h1{font-size:26px;margin:0 0 4px}h2{font-size:20px}h4{margin:18px 0 6px;font-size:13px;border-bottom:1.5px solid #111;padding-bottom:3px}pre{white-space:pre-wrap;font-family:inherit;margin:2px 0}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;padding:8px 6px;text-align:left;vertical-align:top;font-size:13px}.dot{color:#fff;padding:2px 8px;border-radius:10px;font-weight:700}.ct{color:#444}</style></head><body>${body}</body></html>`}
async function saveFile(name,data){
  try{const d=await window.claude.use('downloads');if(!d){toast('Downloads are not available here. Use Print / Save as PDF instead.');return}await d.save({filename:name,data});toast('File saved')}
  catch(e){if(e&&e.code==='declined')return;toast('Could not save the file. Try Print / Save as PDF.')}
}

/* ---------- pricing ---------- */
function pricingView(){
  return `${backBtn('go',S.dept?'hub':'dept')}<div class="center" style="margin-bottom:34px"><h2>Choose your plan</h2><p class="lead" style="margin-top:10px">Flexible pricing to match your interview preparation goals. You have <b>${S.credits}</b> credits. Each mock interview uses ${COST}.</p></div>
  <div class="grid plans">${PLANS.map(p=>`<div class="plan ${S.plan===p.name?'cur':''}">${p.tag?`<span class="tag ${p.tag==='Best Value'?'best':''}">${p.tag}</span>`:''}
   <h3>${p.name}</h3><div class="price">₹${p.price}</div><div class="mute">${p.credits} Credits</div><p class="mute" style="margin-top:14px">${p.desc}</p>
   <ul>${p.feat.map(f=>`<li>${ICO.check}<span>${f}</span></li>`).join('')}</ul>
   ${p.price?`<button class="btn ghost" style="background:var(--soft);border:0" data-a="plan" data-v="${p.name}">Select plan</button>`:`<p class="note">${S.plan==='Free'?'Your current plan':'Included with every account'}</p>`}</div>`).join('')}</div>`;
}

/* ---------- history ---------- */
function historyView(){
  const h=S.history,sc=S.scores.slice(0,8);
  return `${backBtn('go',S.dept?'hub':'dept')}<h2>History</h2>
  <h3 class="sec-title">Mock interviews</h3>
  ${h.length?`<div class="grid">${h.map((x,i)=>`<button class="card" style="text-align:left;border:0" data-a="hv" data-v="${i}"><div class="row between"><div><b>${esc(x.label)}</b><div class="note">${esc(x.date)} · ${esc(x.role)}</div></div><span class="score-big ${cls(x.overall)}" style="font-size:36px">${x.overall}</span></div></button>`).join('')}</div>`:`<p class="mute">No interviews yet. Build a resume, then start your first mock interview.</p>`}
  <h3 class="sec-title">Recent practice rounds</h3>
  ${sc.length?`<div class="card"><table><tr><th>Round</th><th>Score</th><th>Date</th></tr>${sc.map(s=>`<tr><td>${esc(s.title)}</td><td><span class="dot bg-${cls(s.pct)==='g'?'g':cls(s.pct)==='o'?'o':'r'}">${s.score}/${s.total}</span></td><td>${esc(s.date)}</td></tr>`).join('')}</table></div>`:`<p class="mute">No practice rounds yet.</p>`}`;
}

/* ---------- part 4: mock interview ---------- */
function setupView(){
  const c=S.ctx,d=deptObj();
  const txt=c.rtext!=null?c.rtext:resumeText(S.resume);
  if(!c.analysis&&!c.analyzing&&txt.trim().length>=40)c.analysis={...parseResume(txt),ai:false};
  const types=[['technical','Technical interview'],['hr','HR interview'],['nontech','Non-technical interview']];
  return `${backBtn('go','hub')}<div style="max-width:760px;margin:0 auto"><h2>Mock interview</h2><p class="mute" style="margin:8px 0 24px">The AI assistant reads your resume, then asks 10 questions: 3 basic, 4 average and 3 hard. Answer by typing or by voice.</p>
  <div class="card">
   <div class="field"><label>Interview type</label><div class="seg">${types.map(t=>`<button class="${c.ivType===t[0]?'on':''}" data-a="ivtype" data-v="${t[0]}">${t[1]}</button>`).join('')}</div></div>
   ${c.ivType==='nontech'?`<div class="field"><label for="role">Role you are applying for</label><select id="role">${Object.entries(NONTECH).map(([k,v])=>`<option value="${v[0]}" ${c.role===k?'selected':''}>${v[0]}</option>`).join('')}</select></div>`:`<div class="field"><label for="role">Target role</label><input id="role" value="${esc(c.roleText||d.role)}"></div>`}
   <div class="field"><label for="rpdf">Upload your resume PDF</label>
    <div class="row"><input type="file" id="rpdf" accept=".pdf,application/pdf" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none" tabindex="-1">
    <button class="btn ghost sm" type="button" data-a="browse">Browse PDF</button><span class="note" id="pdfnote" role="status">${c.pdfNote?esc(c.pdfNote):'Text is read from the PDF in your browser. Scanned (image-only) PDFs cannot be read.'}</span></div></div>
   <div class="field"><label for="rtext">Resume text</label><textarea id="rtext" style="min-height:200px" placeholder="Build a resume first, upload a PDF, or paste your resume text here.">${esc(txt)}</textarea>
    <div class="row between"><span class="note">${S.resume&&resumeText(S.resume).length>40?'Filled from your resume builder. You can edit it.':'No resume built yet.'} <a href="#" data-a="go" data-v="resume" style="color:var(--green)">Open resume builder</a></span><button class="btn ghost sm" data-a="analyze">Analyze resume</button></div></div>
  </div>
  <div id="analysis">${analysisHTML()}</div>
  <button class="bigbtn" data-a="startiv" ${S.credits<COST?'disabled':''}>Start Interview</button>
  <p class="note center" style="margin-top:12px">Uses ${COST} credits · you have ${S.credits}. ${S.credits<COST?`<a href="#" data-a="pricing" style="color:var(--green)">View plans</a>`:''}</p>
  <p class="note center" style="margin-top:6px">Questions and scoring come from Claude on your own account, so the first use asks for permission. If you decline, built-in questions and a simple scoring estimate are used instead.</p></div>`;
}
const LEVELS=['Basic','Basic','Basic','Average','Average','Average','Average','Hard','Hard','Hard'];
const LIMIT={Basic:60,Average:90,Hard:120};
function fallbackQs(type,role,dept,txt){
  const p=parseResume(txt);const s1=p.skills[0]||'your strongest skill',s2=p.skills[1]||'another skill you know',p1=p.projects[0]||'your main project',c1=p.certs[0]||'a subject from your coursework';
  const R=role||'this role';
  const T=[
   ["Please introduce yourself and tell me about your education and key technical skills.","स्वतःची ओळख, शिक्षण आणि मुख्य कौशल्ये सांगा","अपना परिचय, शिक्षा और मुख्य कौशल बताएं"],
   [`Explain ${s1} in simple words, as if to a beginner.`,"सोप्या शब्दांत मूलभूत संकल्पना समजावा","आसान शब्दों में बुनियादी अवधारणा समझाएं"],
   [`Why did you choose ${dept} and which subject do you like most?`,"शाखा का निवडली आणि आवडता विषय सांगा","शाखा क्यों चुनी और पसंदीदा विषय बताएं"],
   [`Walk me through your project "${p1}": the goal, your role and the tools you used.`,"प्रकल्पाचे उद्दिष्ट, तुमची भूमिका, साधने सांगा","प्रोजेक्ट का लक्ष्य, आपकी भूमिका और टूल्स बताएं"],
   [`What was the hardest problem in "${p1}" and how did you solve it?`,"सर्वात कठीण अडचण आणि तिचे निराकरण सांगा","सबसे कठिन समस्या और उसका समाधान बताएं"],
   [`Compare ${s1} and ${s2}. Where would you use each one?`,"दोन्हींची तुलना करा, वापर कुठे ते सांगा","दोनों की तुलना करें और उपयोग बताएं"],
   ["How do you test and verify that your work is correct?","काम बरोबर आहे हे कसे तपासता ते सांगा","काम सही है यह कैसे जांचते हैं बताएं"],
   [`If "${p1}" had to handle 100 times more load, what would you redesign?`,"100 पट भार आल्यास काय बदलाल ते सांगा","100 गुना लोड आए तो क्या बदलेंगे बताएं"],
   [`Pick one topic from ${c1} and explain it in depth with an example.`,"एक विषय निवडा, उदाहरणासह सविस्तर सांगा","एक विषय चुनें और उदाहरण सहित विस्तार से समझाएं"],
   ["Describe a technical trade-off you made and defend your decision.","तुम्ही घेतलेला तडजोडीचा निर्णय आणि कारण सांगा","आपके लिए गए समझौते वाले निर्णय का कारण बताएं"]
  ];
  const H=[
   ["Tell me about yourself in two minutes.","तुमच्याबद्दल थोडक्यात सांगा","अपने बारे में संक्षेप में बताएं"],
   ["What are your key strengths? Give one example.","तुमची ताकद आणि एक उदाहरण सांगा","अपनी ताकत और एक उदाहरण बताएं"],
   ["Why do you want to work in this field?","या क्षेत्रात का यायचे आहे ते सांगा","इस क्षेत्र में क्यों आना चाहते हैं बताएं"],
   ["Tell me about a time you worked in a team and faced a disagreement.","संघातील मतभेद आणि तुम्ही काय केले ते सांगा","टीम में मतभेद और आपने क्या किया बताएं"],
   ["What is your biggest weakness and how are you working on it?","कमजोरी आणि ती सुधारण्याचे प्रयत्न सांगा","कमजोरी और उसे सुधारने के प्रयास बताएं"],
   [`What did you learn from "${p1}" beyond technical skills?`,"प्रकल्पातून शिकलेले गुण सांगा","प्रोजेक्ट से सीखी बातें बताएं"],
   ["How do you manage time when several deadlines arrive together?","अनेक डेडलाइन्स कशा सांभाळता ते सांगा","कई डेडलाइन कैसे संभालते हैं बताएं"],
   ["Describe a failure and what you changed afterwards.","अपयश आणि त्यानंतर केलेले बदल सांगा","असफलता और उसके बाद के बदलाव बताएं"],
   ["Where do you see yourself in five years, and how will this job help?","पाच वर्षांतील ध्येय आणि नोकरीची मदत सांगा","पांच साल का लक्ष्य और नौकरी की मदद बताएं"],
   ["Why should we hire you over other equally qualified candidates?","इतरांपेक्षा तुम्हालाच का निवडावे ते सांगा","दूसरों के बजाय आपको क्यों चुनें बताएं"]
  ];
  const N=[H[0],H[1],H[2],
   [`What would a ${R} do in the first 90 days of a new job?`,"पहिल्या 90 दिवसांत काय कराल ते सांगा","पहले 90 दिनों में क्या करेंगे बताएं"],
   [`Which metrics would you track to judge success as a ${R}?`,"यश मोजण्याचे निकष सांगा","सफलता मापने के मानक बताएं"],
   H[3],
   ["Tell me about a time you persuaded someone to accept your idea.","एखाद्याला तुमचे म्हणणे पटवल्याचा अनुभव सांगा","किसी को अपनी बात मनवाने का अनुभव बताएं"],
   [`A customer is unhappy and a deadline is near. How would you handle it as a ${R}?`,"नाराज ग्राहक आणि डेडलाइन कशी हाताळाल ते सांगा","नाराज ग्राहक और डेडलाइन कैसे संभालेंगे बताएं"],
   [`How would you plan the launch of a new product or campaign as a ${R}?`,"नवीन उत्पादन किंवा मोहिमेचे नियोजन सांगा","नए प्रोडक्ट या कैंपेन की योजना बताएं"],
   H[9]];
  const src=type==='hr'?H:type==='nontech'?N:T;
  return src.map(x=>({q:x[0],hint_mr:x[1],hint_hi:x[2]}));
}
async function getSample(){try{if(aiOff||!window.claude||!window.claude.use)return null;return await window.claude.use('sample')}catch(e){return null}}
function aiFail(e){if(e&&['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'].includes(e.code))aiOff=true}
async function genQuestions(iv){
  const sample=await getSample();
  if(sample){
    const kind=iv.type==='hr'?'HR and behavioural questions about the candidate\'s background, teamwork, motivation and goals':iv.type==='nontech'?`role-based questions for a ${iv.role} position (marketing/sales/product/business-analysis style: scenarios, metrics, communication, customer handling), tied to the resume`:`technical questions for a ${iv.dept} student applying as ${iv.role}, tied to the skills, projects, experience and certifications on the resume`;
    const prompt=`You are an AI interview assistant, a friendly but rigorous campus-placement interviewer. Read the candidate's resume and write exactly 10 interview questions: ${kind}.
Difficulty order: questions 1-3 Basic, 4-7 Average, 8-10 Hard. Cover the candidate's overall resume (experience, knowledge, projects, certifications, skills) where present. Each question must be answerable in speech in 1-2 minutes, in simple English.
For every question also give a SHORT hint (max 12 words each) telling the candidate what to cover, once in Marathi and once in Hindi (Devanagari script).
Reply with only a JSON array of 10 objects: {"q": "...", "hint_mr": "...", "hint_hi": "..."}.

RESUME:
${iv.resume.slice(0,6000)}`;
    try{
      const out=await sample.json(prompt,{modelTier:'default'});
      if(Array.isArray(out)&&out.length>=10&&out.slice(0,10).every(x=>x&&typeof x.q==='string')){return{qs:out.slice(0,10).map(x=>({q:x.q,hint_mr:String(x.hint_mr||''),hint_hi:String(x.hint_hi||'')})),ai:true}}
    }catch(e){aiFail(e)}
  }
  return{qs:fallbackQs(iv.type,iv.role,iv.dept,iv.resume),ai:false};
}
async function startIV(){
  const rtext=($('#rtext')||{}).value||'',role=($('#role')||{}).value||'';
  S.ctx.rtext=rtext;S.ctx.roleText=role;
  if(rtext.trim().length<40){toast('Add your resume first: build one or paste at least a few lines.');return}
  if(S.credits<COST){go('pricing');return}
  S.credits-=COST;save();
  S.iv={type:S.ctx.ivType,role:role||deptObj().role,dept:deptObj().id,resume:rtext,qs:[],i:0,res:[],phase:'loading',ai:false};
  go('iv');
  const g=await genQuestions(S.iv);
  if(S.view!=='iv'||!S.iv)return;
  S.iv.qs=g.qs;S.iv.ai=g.ai;S.iv.phase='ask';S.iv.i=0;render();
}
const GREET=n=>`Hi ${n}, it's great to meet you today. I hope you are feeling confident and ready.`;
const LINES={Basic:"Let's start with a warm-up question.",Average:"Good. Let's go a little deeper now.",Hard:"Final stretch. These are the tougher ones."};
const RING=251.3;
function ivLeft(stat){
  const iv=S.iv,lv=LEVELS[iv.i],line=iv.i===0?GREET(S.user.name):`Question ${iv.i+1} of 10. ${LINES[lv]}`;
  return `<aside class="card"><img class="photo" src="${ASST}" alt="AI interview assistant"><div class="bubble">${esc(line)}</div>
  <div class="statcard"><div class="row between"><span class="mute">Interview Status</span><b class="g" id="stat">${stat}</b></div><hr>
  <div class="timer big" id="tmw"><svg width="104" height="104" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--line)" stroke-width="8"/><circle id="ring" cx="50" cy="50" r="40" fill="none" stroke="var(--green)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${RING}" stroke-dashoffset="0"/></svg><span id="tm">${LIMIT[lv]}s</span></div><hr>
  <div class="row counts" style="justify-content:space-around"><div><b class="g">${iv.i+1}</b><span>Current Question</span></div><div><b class="g">10</b><span>Total Questions</span></div></div></div></aside>`;
}
function ivView(){
  const iv=S.iv;if(!iv)return setupView();
  if(iv.phase==='loading')return `<div class="card center" style="max-width:520px;margin:40px auto"><img class="photo" src="${ASST}" alt="AI interview assistant"><div class="spin" style="margin-top:22px"></div><h3>The AI assistant is reading your resume</h3><p class="mute" style="margin-top:8px">Preparing 10 questions for your ${iv.type==='hr'?'HR':iv.type==='nontech'?'non-technical':'technical'} interview. This can take up to a minute.</p></div>`;
  const q=iv.qs[iv.i],lv=LEVELS[iv.i];
  const hint=(q.hint_mr||q.hint_hi)?`<div class="hint" lang="mr">💡 ${esc(q.hint_mr)} / ${esc(q.hint_hi)}</div>`:'';
  const qb=(replay)=>`<div class="row" style="gap:10px;margin-bottom:10px"><span class="badge ${lv}">${lv}</span>${replay?'<button class="btn ghost sm" data-a="replay">Hear question again</button>':''}</div><div class="qbox">${esc(q.q)}</div>${hint}`;
  const top=`<div class="row between no-print" style="margin-bottom:16px"><span class="mute">${iv.type==='hr'?'HR':iv.type==='nontech'?'Non-technical':'Technical'} interview</span><button class="btn ghost sm" data-a="quitiv">End interview</button></div>`;
  let left,right;
  if(iv.phase==='ask'){
    left=ivLeft(window.speechSynthesis?'AI Speaking':'Your turn');
    right=`<h2 class="aih">AI Smart Interview</h2>${qb(true)}<textarea id="ans" class="bigta" placeholder="Type your answer here..."></textarea>
    <div class="row" style="flex-wrap:nowrap;margin-top:14px"><button class="mic dark" id="mic" data-a="mic" aria-label="Turn voice answer on or off" aria-pressed="false">${ICO.mic}</button><button class="submitbtn" data-a="submit">Submit Answer</button></div>
    <p class="note" id="micnote" role="status" style="margin-top:10px">Type, or press the microphone and speak. You have ${LIMIT[lv]} seconds.</p>`;
  }else if(iv.phase==='eval'){
    left=ivLeft('Reviewing');right=`<h2 class="aih">AI Smart Interview</h2><div class="center" style="padding:60px 0"><div class="spin"></div><h3>The AI assistant is reviewing your answer</h3></div>`;
  }else{
    const r=iv.res[iv.i];left=ivLeft('Report ready');
    right=`<h2 class="aih">Your answer report</h2>${qb(false)}<div style="margin-top:22px">${metricRows(r)}</div>
    <p style="margin-top:14px">${esc(r.feedback)}</p>
    ${r.better?`<p class="mute" style="margin-top:8px"><b>A stronger answer would include:</b> ${esc(r.better)}</p>`:''}
    ${r.est?`<p class="note" style="margin-top:8px">Quick estimate from your answer length, filler words and keywords. AI scoring was not available.</p>`:''}
    <button class="bigbtn" data-a="ivnext">${iv.i<9?'Next question':'See final report'}</button>`;
  }
  return `${top}<div class="iv-grid">${left}<section class="card">${right}</section></div>`;
}
function metricRows(r){
  return [['Confidence',r.confidence],['Communication',r.communication],['Correctness',r.correctness]].map(m=>`<div class="metric"><span>${m[0]}</span><span class="track"><i class="bg-${cls(m[1])}" style="width:${m[1]}%"></i></span><b class="${cls(m[1])}">${m[1]} · ${word(m[1])}</b></div>`).join('');
}
function setStat(t){const s=$('#stat');if(s)s.textContent=t}
function ivAfterRender(){
  const iv=S.iv;if(!iv)return;
  if(iv.phase==='report'||iv.phase==='eval'){const r=$('#ring'),m=$('#tm');if(m&&iv.limit){const left=iv.frozen!=null?iv.frozen:iv.limit;m.textContent=left+'s';r&&r.setAttribute('stroke-dashoffset',(RING*(1-left/iv.limit)).toFixed(1))}return}
  if(iv.phase!=='ask')return;
  speak((iv.i===0?GREET(S.user.name)+' ':'')+iv.qs[iv.i].q);
  const lim=LIMIT[LEVELS[iv.i]];iv.limit=lim;iv.t0=Date.now();
  const tick=()=>{
    const el=$('#tm');if(!el){clearInterval(T);return}
    const left=Math.max(0,Math.ceil(lim-(Date.now()-iv.t0)/1000));
    el.textContent=left+'s';$('#ring').setAttribute('stroke-dashoffset',(RING*(1-left/lim)).toFixed(1));
    $('#tmw').classList.toggle('low',left<=10);
    if(left<=0){clearInterval(T);submitAnswer(true)}
  };
  clearInterval(T);T=setInterval(tick,250);tick();
  const a=$('#ans');if(a)a.focus({preventScroll:true});
}
function speak(text){
  try{
    stopSpeech();const u=new SpeechSynthesisUtterance(text);u.lang='en-IN';u.rate=.98;u.pitch=1.1;
    const vs=speechSynthesis.getVoices();
    const f=vs.find(v=>/en[-_]IN/i.test(v.lang)&&/(female|heera|neerja|veena)/i.test(v.name))||vs.find(v=>/en/i.test(v.lang)&&/(female|zira|samantha|google uk english female|aria|jenny|heera|neerja)/i.test(v.name))||vs.find(v=>/en[-_]IN/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang));
    if(f)u.voice=f;
    let started=false;
    u.onstart=()=>{started=true;setStat('AI Speaking')};
    u.onend=u.onerror=()=>{if(!wantMic)setStat('Your turn')};
    speechSynthesis.speak(u);
    setTimeout(()=>{if(!started&&!wantMic)setStat('Your turn')},2500);
  }catch(e){setStat('Your turn')}
}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let wantMic=false;
function micNote(t){const n=$('#micnote');if(n)n.textContent=t}
function setMicUI(on){const m=$('#mic');if(m){m.classList.toggle('on',on);m.setAttribute('aria-pressed',on?'true':'false')}if(on)setStat('Listening')}
function stopMic(){wantMic=false;try{rec&&rec.stop()}catch(e){}rec=null;setMicUI(false)}
function micBlockedMsg(){
  let allowed=true;
  try{const pol=document.permissionsPolicy||document.featurePolicy;if(pol&&pol.allowsFeature)allowed=pol.allowsFeature('microphone')}catch(e){}
  return allowed?'Microphone access was denied. Click the lock icon in the address bar, allow Microphone, then press the microphone again.':'This embedded view does not allow microphone access. Open the app in its own browser tab in Chrome or Edge, or type your answer.';
}
async function toggleMic(){
  if(wantMic){stopMic();micNote('Microphone off. You can keep typing.');return}
  if(!SR){micNote('Voice input is not supported in this browser. Use Chrome or Edge, or type your answer.');return}
  stopSpeech();
  try{if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){const st=await navigator.mediaDevices.getUserMedia({audio:true});st.getTracks().forEach(t=>t.stop())}}
  catch(e){micNote(e&&e.name==='NotFoundError'?'No microphone was found on this device.':micBlockedMsg());return}
  const ta=$('#ans');if(!ta||!S.iv||S.iv.phase!=='ask')return;
  let base=ta.value;wantMic=true;
  const start=()=>{
    rec=new SR();rec.lang='en-IN';rec.continuous=true;rec.interimResults=true;
    rec.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript+' ';ta.value=(base+' '+t).replace(/\s+/g,' ').trim()};
    rec.onerror=e=>{
      if(e.error==='no-speech'||e.error==='aborted')return;
      wantMic=false;
      micNote(e.error==='not-allowed'||e.error==='service-not-allowed'?micBlockedMsg():e.error==='network'?'Speech recognition needs an internet connection. Please type your answer.':e.error==='audio-capture'?'No microphone was found on this device.':'Voice input stopped. You can keep typing.');
    };
    rec.onend=()=>{
      base=ta.value;rec=null;
      if(wantMic&&S.iv&&S.iv.phase==='ask'){setTimeout(()=>{if(wantMic){try{start()}catch(e){stopMic()}}},150)}
      else{setMicUI(false);if(S.iv&&S.iv.phase==='ask')setStat('Your turn')}
    };
    rec.start();
  };
  try{start();setMicUI(true);micNote('Listening… speak your answer. Press the microphone again to stop.')}
  catch(e){wantMic=false;rec=null;micNote('Could not start the microphone. Please type your answer.')}
}
function heuristic(q,a,resume){
  const w=a.trim().match(/\S+/g)||[],n=w.length;
  if(n<3)return{confidence:0,communication:0,correctness:0,feedback:'No answer was recorded. Even a short, structured answer earns marks next time.',better:'',est:true};
  const fill=(a.match(/\b(um+|uh+|erm|like|you know|basically|actually)\b/gi)||[]).length;
  const hedge=(a.match(/\b(maybe|i think|i guess|not sure|probably)\b/gi)||[]).length;
  const sent=(a.match(/[.!?]+/g)||[]).length||1;
  const qt=new Set(q.toLowerCase().match(/[a-z]{4,}/g)||[]),rt=(resume||'').toLowerCase();
  let hit=0;new Set(a.toLowerCase().match(/[a-z]{4,}/g)||[]).forEach(t=>{if(qt.has(t)||rt.includes(t))hit++});
  const comm=clamp(38+Math.min(n,90)*.55-fill*6+Math.min(sent,6)*2,5,98),conf=clamp(40+Math.min(n,70)*.5-fill*5-hedge*6,5,98),cor=clamp(25+Math.min(n,80)*.35+Math.min(hit,15)*2.5,5,95);
  const fb=n<25?'Your answer was short. Add one example, a number or a result to make it convincing.':fill>3?'Good content, but reduce filler words and pause instead of saying them.':hedge>2?'Sound surer: replace "I think" or "maybe" with direct statements.':'Good structure. Finish with a concrete example or result to make it memorable.';
  return{confidence:conf,communication:comm,correctness:cor,feedback:fb,better:'',est:true};
}
async function evaluate(q,lv,a,used,lim){
  const iv=S.iv;
  if(a.trim().split(/\s+/).filter(Boolean).length<3)return heuristic(q,a,iv.resume);
  const sample=await getSample();
  if(sample){
    const prompt=`You are scoring one answer in a ${iv.type==='hr'?'HR':iv.type==='nontech'?'non-technical ('+iv.role+')':'technical ('+iv.dept+')'} campus interview. Be fair but honest; this is a student.
Question (${lv}): ${q}
Candidate's answer (typed or transcribed from speech, used ${used}s of ${lim}s): ${a.slice(0,2500)}
Score 0-100 for: confidence (decisive, no hedging, fluent), communication (clarity, structure, grammar, filler words), correctness (accuracy and relevance to the question and the candidate's resume).
Reply with only JSON: {"confidence":n,"communication":n,"correctness":n,"feedback":"1-2 specific, encouraging sentences","better":"one line: what a stronger answer would include"}`;
    try{
      const o=await sample.json(prompt,{modelTier:'quick'});
      const f=v=>clamp(Number(v)||0);
      return{confidence:f(o.confidence),communication:f(o.communication),correctness:f(o.correctness),feedback:String(o.feedback||''),better:String(o.better||''),est:false};
    }catch(e){aiFail(e)}
  }
  return heuristic(q,a,iv.resume);
}
async function submitAnswer(auto){
  const iv=S.iv;if(!iv||iv.phase!=='ask')return;
  clearInterval(T);stopMic();stopSpeech();
  const a=($('#ans')||{}).value||'',used=Math.min(iv.limit,Math.round((Date.now()-iv.t0)/1000)),i=iv.i,q=iv.qs[i],lv=LEVELS[i];
  if(auto)toast('Time is up. Your answer was submitted.');
  iv.frozen=Math.max(0,iv.limit-used);iv.phase='eval';render();
  const r=await evaluate(q.q,lv,a,used,iv.limit);
  if(!S.iv||S.iv!==iv)return;
  iv.res[i]={q:q.q,level:lv,hint:[q.hint_mr,q.hint_hi].filter(Boolean).join(' / '),a:a.trim(),used,...r};
  iv.phase='report';render();
}
async function finishIV(){
  const iv=S.iv;iv.phase='loading';
  app.innerHTML=header()+`<main class="wrap"><div class="card center" style="max-width:520px;margin:40px auto"><div class="spin"></div><h3>Preparing your overall report</h3></div></main>`;
  const avg=k=>Math.round(iv.res.reduce((s,r)=>s+r[k],0)/iv.res.length);
  const A={confidence:avg('confidence'),communication:avg('communication'),correctness:avg('correctness')};
  const overall=Math.round(A.correctness*.45+A.communication*.3+A.confidence*.25);
  let sum=null;
  const sample=await getSample();
  if(sample&&iv.res.some(r=>!r.est)){
    try{
      const o=await sample.json(`Summarise a student's mock interview (${iv.type}, role ${iv.role}). Scores per question (confidence/communication/correctness): ${iv.res.map((r,i)=>`Q${i+1} ${r.level}: ${r.confidence}/${r.communication}/${r.correctness}. Feedback: ${r.feedback}`).join(' | ')}
Reply with only JSON: {"summary":"2-3 encouraging, honest sentences","strengths":["...","..."],"improve":["...","...","..."]} with short, specific items.`,{modelTier:'quick'});
      if(o&&o.summary)sum={summary:String(o.summary),strengths:(o.strengths||[]).map(String).slice(0,4),improve:(o.improve||[]).map(String).slice(0,4)};
    }catch(e){aiFail(e)}
  }
  if(!sum){
    const names={confidence:'confidence',communication:'communication',correctness:'answer correctness'},ks=Object.keys(A).sort((x,y)=>A[y]-A[x]);
    const tips={confidence:'Speak in direct statements and avoid phrases like "I think" or "maybe".',communication:'Use a clear structure: point, example, result. Cut filler words.',correctness:'Revise core concepts from your resume and give specific, accurate examples.'};
    sum={summary:`You scored ${overall}/100 overall. Your strongest area was ${names[ks[0]]} and the area to improve most is ${names[ks[2]]}.`,strengths:A[ks[0]]>=40?['Good '+names[ks[0]]+' ('+A[ks[0]]+'/100)']:[],improve:[tips[ks[2]],tips[ks[1]]]};
  }
  const lab={technical:'Technical interview',hr:'HR interview',nontech:'Non-technical interview'}[iv.type];
  const rep={id:Date.now(),label:lab,date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),role:iv.role,dept:iv.dept,overall,avg:A,rows:iv.res,sum,ai:iv.ai};
  S.history.unshift(rep);S.history=S.history.slice(0,20);save();
  S.rep=rep;S.iv=null;go('report');
}
function reportView(){
  const r=S.rep;if(!r)return historyView();
  return `<div class="no-print">${backBtn('go','history')}</div>
  <div class="row between" style="margin-bottom:20px"><div><span class="chip">${esc(r.label)} · ${esc(r.role)}</span><h2 style="margin-top:12px">Your interview report</h2><p class="note" style="margin-top:6px">${esc(r.date)} · ${esc(r.dept)}${r.ai?'':' · built-in questions and estimated scoring'}</p></div><div class="row no-print"><button class="btn sm" data-a="dlreport">Download report</button><button class="btn ghost sm" data-a="print">Print / Save as PDF</button><button class="btn ghost sm" data-a="go" data-v="hub">Back to practice</button></div></div>
  <div class="two"><div class="card center"><p class="mute">Overall score</p><div class="score-big ${cls(r.overall)}" style="margin:10px 0">${r.overall}</div><b class="${cls(r.overall)}">${word(r.overall)}</b></div>
  <div class="card"><h3>Your skills</h3>${metricRows({confidence:r.avg.confidence,communication:r.avg.communication,correctness:r.avg.correctness})}</div></div>
  <div class="card" style="margin-top:22px"><h3>Summary</h3><p style="margin-top:10px">${esc(r.sum.summary)}</p>
   <div class="two" style="margin-top:16px"><div><b class="g">Strengths</b><ul>${(r.sum.strengths.length?r.sum.strengths:['Keep practising to build strengths.']).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><b class="o">Work on</b><ul>${r.sum.improve.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></div>
  <div class="card" style="margin-top:22px;overflow-x:auto"><h3 style="margin-bottom:10px">Question by question</h3><table><tr><th>#</th><th>Question</th><th>Conf.</th><th>Comm.</th><th>Correct.</th></tr>
  ${r.rows.map((x,i)=>`<tr><td>${i+1}</td><td><b>${esc(x.q)}</b> <span class="badge ${x.level}">${x.level}</span><div class="note" style="margin-top:6px">${x.a?'Your answer: '+esc(x.a.slice(0,260))+(x.a.length>260?'…':''):'No answer given.'}</div><div class="note">${esc(x.feedback)}</div></td>${['confidence','communication','correctness'].map(k=>`<td><span class="dot bg-${cls(x[k])}">${x[k]}</span></td>`).join('')}</tr>`).join('')}</table></div>`;
}
function reportDoc(r){
  const col=v=>v>=70?'#12a150':v>=40?'#e8920c':'#e5484d';
  const dot=v=>`<span class="dot" style="background:${col(v)}">${v}</span>`;
  return docWrap('Interview report',`<h1>InterviewIQ.AI – Interview report</h1><div class="ct">${esc(r.label)} · ${esc(r.role)} · ${esc(r.dept)} · ${esc(r.date)}</div>
  <h2>Overall score: <span style="color:${col(r.overall)}">${r.overall}/100</span></h2>
  <p>Confidence ${dot(r.avg.confidence)} &nbsp; Communication ${dot(r.avg.communication)} &nbsp; Correctness ${dot(r.avg.correctness)}<br><small>Green 70+, orange 40–69, red below 40</small></p>
  <h4>SUMMARY</h4><p>${esc(r.sum.summary)}</p>
  <h4>STRENGTHS</h4><ul>${(r.sum.strengths.length?r.sum.strengths:['Keep practising to build strengths.']).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <h4>WORK ON</h4><ul>${r.sum.improve.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <h4>QUESTION BY QUESTION</h4><table><tr><th>#</th><th>Question and feedback</th><th>Conf.</th><th>Comm.</th><th>Correct.</th></tr>${r.rows.map((x,i)=>`<tr><td>${i+1}</td><td><b>${esc(x.q)}</b> (${x.level})<br>Answer: ${esc(x.a||'No answer given.')}<br><i>${esc(x.feedback)}</i></td><td>${dot(x.confidence)}</td><td>${dot(x.communication)}</td><td>${dot(x.correctness)}</td></tr>`).join('')}</table>`);
}

/* ---------- resume PDF upload ---------- */
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',PDFW='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('load '+src));document.head.appendChild(s)})}
let pdfReady=null;
function loadPdfJs(){
  if(!pdfReady)pdfReady=(async()=>{
    await loadScript(PDFJS);
    await loadScript(PDFW); /* defines pdfjsWorker so no separate Worker is needed */
    window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFW;
    return window.pdfjsLib;
  })().catch(e=>{pdfReady=null;throw e});
  return pdfReady;
}
async function pdfToText(file){
  const lib=await loadPdfJs();
  const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWorkerFetch:false}).promise;
  let out='';const pages=Math.min(doc.numPages,5);
  for(let p=1;p<=pages;p++){
    const tc=await (await doc.getPage(p)).getTextContent();
    let y=null,line='';
    for(const it of tc.items){
      const iy=it.transform?it.transform[5]:0;
      if(y!==null&&Math.abs(iy-y)>3){out+=line.trim()+'\n';line=''}
      line+=it.str+(it.hasEOL?'':' ');y=iy;
    }
    out+=line.trim()+'\n';
  }
  return{text:out.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim(),pages,total:doc.numPages};
}
async function handlePdf(file){
  const note=$('#pdfnote'),setNote=m=>{S.ctx.pdfNote=m;if(note)note.textContent=m};
  if(!file)return;
  if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){setNote('Please choose a PDF file.');return}
  if(file.size>8*1024*1024){setNote('This PDF is over 8 MB. Choose a smaller file or paste the text.');return}
  setNote('Reading '+file.name+'…');
  try{
    const r=await pdfToText(file);
    if(r.text.length<40){setNote('No text found in this PDF. It may be a scanned image. Paste your resume text below instead.');return}
    S.ctx.rtext=r.text;const ta=$('#rtext');if(ta)ta.value=r.text;runAnalysis(r.text);
    setNote('Loaded '+file.name+(r.total>r.pages?' (first '+r.pages+' of '+r.total+' pages)':'')+'. Check the text below and fix anything that looks off.');
  }catch(e){setNote('Could not read this PDF here. Paste your resume text below instead.')}
}

/* ---------- actions ---------- */
function modal(html,ok){
  const m=$('#modal');m.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="card">${html}<div class="row" style="justify-content:flex-end;margin-top:20px"><button class="btn ghost sm" id="mno">Cancel</button><button class="btn sm" id="myes">Confirm</button></div></div></div>`;
  $('#mno').onclick=()=>m.innerHTML='';$('#myes').onclick=()=>{m.innerHTML='';ok()};$('#myes').focus();
}
function act(a,b){
  const v=b.dataset.v;
  switch(a){
   case 'signup':{
     const n=$('#su-name').value.trim(),e=$('#su-mail').value.trim();
     if(!n){toast('Enter your full name.');return}
     if(!/^\S+@\S+\.\S+$/.test(e)){toast('Enter a valid email address.');return}
     S.user={name:n,email:e,college:$('#su-col').value.trim()};
     if(S.credits==null)S.credits=250;
     save();go(S.dept?'hub':'dept');break}
   case 'menu':{const m=$('#menu');m.hidden=!m.hidden;break}
   case 'home':go('dept');break;
   case 'dept':S.dept=v;save();go('hub');break;
   case 'go':if(S.view==='resume'&&v==='setup'){S.ctx.rtext=null;S.ctx.analysis=null;S.ctx.pdfNote=''}go(v);break;
   case 'apt':{const pool=APT[v];const pick=shuffle(pool,rng(hash(S.dept+v))).slice(0,5);S.ctx.last={t:APT_INFO[v][0]+' · '+S.dept,list:pick,back:'apt'};startQuiz(S.ctx.last.t,pick,'apt');break}
   case 'tech':{S.ctx.last={t:TOPICS[v][0],list:TECH[v],back:'tech'};startQuiz(TOPICS[v][0],TECH[v],'tech');break}
   case 'nt':{S.ctx.last={t:NONTECH[v][0],list:NT[v],back:'nt'};startQuiz(NONTECH[v][0],NT[v],'nt');break}
   case 'retry':{const l=S.ctx.last;startQuiz(l.t,shuffle(l.list),l.back);break}
   case 'opt':{const Q=S.quiz;if(Q.picked!=null)return;Q.picked=+v;if(+v===Q.items[Q.i].a)Q.score++;render();break}
   case 'qnext':{const Q=S.quiz;Q.i++;Q.picked=null;if(Q.i>=Q.items.length){Q.done=true;S.scores.unshift({title:Q.title,score:Q.score,total:Q.items.length,pct:Math.round(Q.score/Q.items.length*100),date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short'})});S.scores=S.scores.slice(0,30);save()}render();break}
   case 'add':{const tpl={edu:{school:'',degree:'',year:'',score:''},proj:{title:'',desc:''},exp:{role:'',org:'',period:'',desc:''}};S.resume[v].push(tpl[v]);store.set('resume',S.resume);render();break}
   case 'del':{const[k,i]=v.split(':');S.resume[k].splice(+i,1);if(!S.resume[k].length)S.resume[k].push({edu:{school:'',degree:'',year:'',score:''},proj:{title:'',desc:''},exp:{role:'',org:'',period:'',desc:''}}[k]);store.set('resume',S.resume);render();break}
   case 'dlresume':saveFile('resume.html',docWrap('Resume',rpInner(S.resume)));break;
   case 'dlreport':saveFile('interview-report.html',reportDoc(S.rep));break;
   case 'print':window.print();break;
   case 'pricing':go('pricing');break;
   case 'plan':{const p=PLANS.find(x=>x.name===v);modal(`<h3>${p.name} · ₹${p.price}</h3><p class="mute" style="margin-top:8px">This prototype does not take real payments. Confirming adds ${p.credits} credits to your account for testing. A payment gateway such as Razorpay or Stripe would be connected here.</p>`,()=>{S.credits+=p.credits;S.plan=p.name;save();toast(p.credits+' credits added');render()});break}
   case 'history':go('history');break;
   case 'hv':S.rep=S.history[+v];go('report');break;
   case 'ivtype':S.ctx.ivType=v;S.ctx.rtext=($('#rtext')||{}).value;S.ctx.roleText=($('#role')||{}).value;render();break;
   case 'browse':{const f=$('#rpdf');if(f)f.click();break}
   case 'analyze':{const t=($('#rtext')||{}).value||'';S.ctx.rtext=t;if(t.trim().length<40){toast('Add your resume text or upload a PDF first.');return}runAnalysis(t);break}
   case 'startiv':startIV();break;
   case 'mic':toggleMic();break;
   case 'replay':speak(S.iv.qs[S.iv.i].q);break;
   case 'submit':submitAnswer(false);break;
   case 'ivnext':{const iv=S.iv;if(iv.i<9){iv.i++;iv.phase='ask';render()}else finishIV();break}
   case 'quitiv':modal('<h3>End this interview?</h3><p class="mute" style="margin-top:8px">Your credits for this interview are already used and no report will be saved.</p>',()=>{S.iv=null;go('hub')});break;
   case 'logout':S.user=null;save();render();break;
   case 'reset':modal('<h3>Reset demo data?</h3><p class="mute" style="margin-top:8px">This clears your account, credits, resume and history in this browser.</p>',()=>{['user','credits','dept','resume','history','scores','plan'].forEach(k=>store.set(k,null));S={user:null,credits:null,dept:null,resume:null,history:[],scores:[],plan:'Free',view:'',ctx:{ivType:'technical',role:'mkt'},quiz:null,iv:null,rep:null};render()});break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');
  if(!b){const m=$('#menu');if(m&&!e.target.closest('.bar'))m.hidden=true;return}
  if(b.tagName==='A')e.preventDefault();
  if(b.closest('#menu')&&b.dataset.a!=='menu'){const m=$('#menu');if(m)m.hidden=true}
  act(b.dataset.a,b);
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.k){S.resume[t.dataset.k]=t.value}
  else if(t.dataset.l){S.resume[t.dataset.l][+t.dataset.i][t.dataset.f]=t.value}
  else return;
  store.set('resume',S.resume);const p=$('#rp');if(p)p.innerHTML=rpInner(S.resume);
});
document.addEventListener('change',e=>{if(e.target.id==='rpdf'){handlePdf(e.target.files&&e.target.files[0]);e.target.value='';return}if(e.target.id==='role'&&S.view==='setup'&&S.ctx.ivType==='nontech'){const k=Object.entries(NONTECH).find(x=>x[1][0]===e.target.value);if(k)S.ctx.role=k[0]}});
try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}

S.view=S.user?(S.dept?'hub':'dept'):'';
render();
