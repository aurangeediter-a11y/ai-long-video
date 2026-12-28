// What people do while the words are spoken. "You lie down to sleep" puts that character to bed at that very word.
// Four languages. The result is plain data: {j line, i actor, act, k word, n words, end: start after the line}.
const B='(?<![\\p{L}-])(?:',E=')(?![\\p{L}])',L='\\p{L}*';
const T=[
 ['wake',"(?:wakes?|waking|woke)(?: \\p{L}+)? up|woke|(?:gets?|got|getting) out of bed|réveill"+L+"|te lèves|se lève|lève-toi|levez-vous|جاگ"+L+"|آنکھ کھل"+L+"|اٹھ (?:جاؤ|جا|گیا|گئی|گئے|جاتا|جاتی|جاتے|جائیں|بیٹھ"+L+")|اٹھو|اٹھیں|اٹھتے|اٹھتا|اٹھتی|راویښ"+L+"|ویښ"+L+"|پاڅ"+L],
 ['stand',"(?:stands?|stood|gets?|got) up|(?:se|te) relève|debout|کھڑے? ہو"+L+"|کھڑی ہو"+L+"|ودرېږ"+L+"|جګ شه"],
 ['sleep',"(?:falls?|fell|falling) asleep|asleep|(?:go(?:es|ing)?|went) (?:back )?to (?:sleep|bed)|sleeps?|sleeping|slept|lies? down|lay down|lying down|takes? a nap|get some sleep|dor(?:s|t|mez|mir|mait|mais)|endor(?:s|t|mez|mir|mi)|(?:te|se|me) couches?|couche-toi|(?:te|se|me) coucher|au lit|سو (?:جاؤ|جا|جائیں|گیا|گئی|گئے|جاتا|جاتی|جاتے|رہا|رہی|رہے|جاتا ہوں)|سوتا|سوتی|سوتے|سوؤ|سونے (?:لگ|جا|کی کوشش|چل|کے لیے)"+L+"|لیٹ"+L+"|گہری نیند|ویده (?:شه|شو|شوه|شوې|کېږ"+L+"|کیږ"+L+"|دے|دی|ده|یم|ئې|یې)|اوده"+L+"|څمل"+L+"|ملاست"+L],
 ['pray',"prays?|praying|prayed|prie|pries|priez|prier|دعا (?:کر|مانگ)"+L+"|نماز پڑھ"+L+"|دعا (?:کو|وک|اوک)"+L+"|لمونځ (?:کو|وک|اوک)"+L],
 ['eat',"eats?|eating|ate|(?:has|have|having) (?:breakfast|lunch|dinner)|takes? a bite|mang(?:e|es|ez|er|eait)|(?<!قسم )(?<!دھوکہ )(?<!دھوکا )(?<!رحم )(?<!ترس )(?<!دھکا )(?<!غم )کھا(?:ؤ|تا|تی|تے|یا|ئی|ئے|ئیں|یں| رہا| رہی| رہے| لو| لیں| لیا| لی| لیتا| لیتی| لیتے|نے لگ"+L+")|(?:ډوډۍ|خواړه) (?:خور|وخور|اوخور|خوړ)"+L+"|وخوره|اوخوره"],
 ['drink',"drinks?|drinking|drank|sips?|(?<!dans les )(?<!le )(?<!du )(?<!en )bois|boit|buvez|پی(?: لو| لیں| لیا| لی| لیتا| لیتی| رہا| رہی| رہے|تا|تی|تے|و|ئیں)|څښ"+L+"|وڅښ"+L+"|اوڅښ"+L],
 ['call',"(?:answers?|picks? up|answered|picked up) (?:the |your |his |her )?(?:phone|call)|makes? a (?:phone )?call|on the phone|calls? (?:your |his |her |my |the )?(?:mum|mom|dad|mother|father|friend|police|doctor|boss)|dials?|dialing|téléphon(?:es|er)|décroch(?:e|es|er|ez)|appell(?:e|es) (?:ta|ton|la|son|sa|ma|mon) (?:mère|père|maman|police|ami|amie)|فون (?:کر|اٹھا|ملا|سن)"+L+"|کال (?:کر|اٹھا|ملا|سن)"+L+"|نمبر ملا"+L+"|(?:ټیلیفون|ټېلېفون|فون|زنګ) (?:کو|وک|اوک|اخل|واخ)"+L],
 ['write',"writes?|writing|wrote|écri(?:s|t|vez|re)|لکھ"+L+"|لیک(?:ي|م|ې)|ولیک"+L+"|اولیک"+L],
 ['read',"reads?|reading|(?<=(?:tu|je) )lis|(?<=(?:il|elle) )lit|lisez|پڑھ(?:و|تا|تی|تے|یں|یے|تے| رہا| رہی| رہے| لو| کر)|(?:کتاب|لیک|خط) (?:لول|ولول|اولول)"+L+"|ولوله|اولوله"],
 ['weep',"cries|cried|crying|weeps?|weeping|sobs?|sobbing|bursts? into tears|pleur(?:e|es|ez|er|ait|ais)|en larmes|رو (?:رہا|رہی|رہے|پڑ"+L+"|دیا|دی)|رونے لگ"+L+"|روتا|روتی|روتے|ژاړ"+L+"|وژړ"+L+"|اوژړ"+L],
 ['laugh',"laughs?|laughing|laughed|giggles?|rigol(?:e|es|ez|er)|éclat"+L+" de rire|(?<=(?:tu|il|elle) )ri[st]|ہنس(?:و|تا|تی|تے|ا|ی|ے| رہا| رہی| رہے| پڑ"+L+"| کر|نے لگ"+L+")|خاند"+L+"|وخند"+L+"|اوخند"+L],
 ['dance',"danc(?:e|es|ed|ing)|danse(?:s|r|z)?|ناچ"+L+"|رقص کر"+L+"|نڅ"+L+"|ګډېږ"+L],
 ['jump',"jump(?:s|ed|ing)?|leaps?|saut(?:e|es|er|ez)|چھلانگ|کود(?:و|ا|ی|تا|تی|تے)|اچھل"+L+"|ټوپ (?:وه|کړ|واچ)"+L+"|ټوپونه"],
 ['clap',"claps?|clapping|applauds?|applaudi(?:s|t|ssez|r)|تالیاں|تالی بجا"+L+"|لاسونه پړک"+L+"|چکچک"+L],
 ['knock',"knock(?:s|ed|ing)?|frapp(?:e|es|er|ez) à la porte|toqu(?:e|es|er|ez)|دستک|دروازہ کھٹکھٹا"+L+"|(?:دروازه|ور) (?:ټک|وټک|اوټک)"+L],
 ['fight',"punch(?:es|ed|ing)?|fights?|fighting|fought|(?:se|te|me) bat(?:s|tre)?|bats-toi|cogn(?:e|es)|مکا|مکے|لڑ(?:و|تا|تی|تے|ا|ی|ے| رہا| رہی| رہے)|سوک"+L+"|جنګېږ"+L+"|جنګیږ"+L],
 ['hide',"hid(?:e|es|ing)|ducks?|crouch(?:es|ed|ing)?|(?:te|se|me) cach(?:e|es|er)|cache-toi|cachez-vous|چھپ(?:و|تا|تی|تے| جا"+L+"| گ"+L+"| کر)|پټ (?:شه|شو|شوه|شئ|شې)|پټېږ"+L],
 ['faint',"faint(?:s|ed|ing)?|collaps(?:e|es|ed)|pass(?:es|ed)? out|(?:t'|s'|m')(?:évanoui|effondr)"+L+"|بے ہوش|بیہوش|بې ?هوشه?"],
 ['drop',"(?:falls?|fell) (?:down|over|to the (?:ground|floor))|trips over|tomb(?:e|es) (?:par terre|au sol)|گر (?:گیا|گئی|گئے|پڑ"+L+"|جاتا|جاتی|جاتے)|(?:و|را)?پرېوت"+L+"|ولوېد"+L+"|اولوېد"+L],
 ['hug',"hugs?|hugging|hugged|embraces?|serr(?:e|es) dans (?:tes|ses|mes) bras|enlac(?:e|es|er)|گلے (?:لگ|مل)"+L+"|غېږ "+L+"|غیږ "+L],
 ['yawn',"yawn(?:s|ed|ing)?|stretch(?:es|ed|ing)?|so (?:sleepy|tired)|bâill(?:e|es|er)|(?:t'|s')étir(?:e|es)|جمائی"+L+"|جماہی|انگڑائی|نیند آ رہی|خوب راځي|اوږي"+L],
 ['search',"search(?:es|ed|ing)?|look(?:s|ed|ing)? (?:for|around)|cherch(?:e|es|er|ez)|ڈھونڈ"+L+"|تلاش کر"+L+"|ادھر ادھر دیکھ"+L+"|لټو"+L+"|ولټو"+L],
 ['listen',"listen(?:s|ing|ed)? (?:carefully|closely|at the door)|hears?|heard|overhears?|(?<=(?:tu|il|elle) )entends?|کان لگا"+L+"|سنائی د"+L+"|غوږ (?:نیس|کېښ|ږد|نیول)"+L],
 ['shiver',"shiver(?:s|ing|ed)?|trembl(?:e|es|ing|ed|er)|freezing|grelott(?:e|es)|کانپ"+L+"|سردی لگ"+L+"|رپېږ"+L+"|رېږد"+L+"|لړزېږ"+L],
 ['cook',"cook(?:s|ing|ed)|stirs?|cuisin(?:es|er)|پکا (?:رہا|رہی|رہے)|پکا(?:تا|تی|تے|ؤ)|پخو(?:ي|م|ې|ه|له)|پخلی کو"+L],
 ['pick',"picks? (?:it|them|up)(?: up)?|bends? down|ramass(?:e|es|er|ez)|زمین سے اٹھا"+L+"|جھک"+L+"|ټیټ (?:شه|شو|شوه)"],
 ['sit',"sits?|sat|sitting|takes? a seat|assi(?:s|se|ed|eds|eyez|ds)(?:-(?:toi|vous))?|asseoir|بیٹھ(?:و|یں|یے|ا|ی|ے|تا|تی|تے| جا"+L+"| گ"+L+"| کر)?|(?:کېن|کښېن|کښین|کیناست|کښېناست|کېناست)"+L],
 ['reach',"opens? (?:the |your |his |her )?(?:door|window|fridge|drawer|box)|ouvr(?:e|es|ez|ir) (?:la|ta|le|ton) (?:porte|fenêtre|frigo|boîte)|دروازہ کھول"+L+"|(?:دروازه|ور) (?:خلاص|پرانیز|پرانیست)"+L],
 ['think',"thinks?|thinking|wonders?|wondering|réfléchi(?:s|t|r)|سوچ(?:تا|تی|تے| رہا| رہی| رہے| میں)|سوچ (?:کو|وک)"+L+"|فکر کو"+L],
 ['leave',"(?:walks?|goes|go|storms?) (?:out|away|home)|leaves? (?:the|your|his|her) (?:room|house|home|office|school|shop|party)|leaving|i have to go|get out|leave me alone|sors|sortez|(?<=je )pars|va-t'en|partez|quitt(?:e|es) (?:la|le|ta|ton)|باہر (?:چلا|چلی|چلے|نکل|جا)"+L+"|چلا (?:جا"+L+"|گیا)|چلی (?:جا"+L+"|گئی)|نکل جا"+L+"|دفع ہو"+L+"|ووځ"+L+"|اوځه|لاړ شه|(?<=زه )ځم"],
 ['enter',"enters?|entered|(?:comes?|walks?|came|walked) in|arrives?|arrived|entre|entres|arrive|arrives|اندر آ"+L+"|داخل ہو"+L+"|آ جا(?:تا|تی|تے)|ننوځ"+L+"|ننوت"+L+"|راننوت"+L],
 ['run',"runs?|running|ran|escapes?|flees?|cour(?:s|t|ez|ir)|(?:t'|s')enfui"+L+"|بھاگ"+L+"|دوڑ"+L+"|منډ"+L+"|وتښت"+L+"|اوتښت"+L+"|تښت"+L],
 ['walk',"walks?|walking|walked|march(?:es|ez|er)|چل(?:تا|تی|تے| رہا| رہی| رہے)|ګرځ"+L+"|روان (?:دے|دی|یم|ئې|یې)"]
].map(([k,v])=>[k,new RegExp(B+v+E,'giu')]);
const NOT=/(?<!\p{L})(?:no|not|never|nobody|don't|can't|cannot|won't|didn't|doesn't|couldn't|wasn't|isn't|aren't|wouldn't|without|stop|stops|ne|n'|pas|jamais|sans|personne|نہیں|نہ|مت|کبھی نہیں|بغیر|نه|نۀ|مه|مۀ|نشم|نشي|پرته)(?!\p{L})|(?<!\p{L})n'/iu;
const VEH=/(?<!\p{L})(?:bus|car|truck|train|taxi|voiture|camion|بس|گاڑی|ٹرک|ٹرین|موٹر|موټر|ګاډي|ګاډی)(?!\p{L})/iu;
const ME=/(?<!\p{L})(?:i|i'm|i'll|i've|je|j'|میں|زه|زۀ)(?!\p{L})|(?<!\p{L})j'/giu,YOU=/(?<!\p{L})(?:you|you're|you'll|tu|toi|vous|t'|تم|تمہیں|آپ|تو|ته|تۀ|تاسو)(?!\p{L})|(?<!\p{L})t'/giu,THEY=/(?<!\p{L})(?:he|she|il|elle|وہ|هغه|هغې|هغۀ)(?!\p{L})/giu;
// Urdu and Pashto orders: the verb itself shows that somebody is told to do it
const ORDER_RTL=/(?:و|ؤ|جاؤ|جائیں|جائیے|لو|لیں|ئیں|یں|یے|ه|شه|شئ|کړه|ئ)$/u;
const ORDER_FR=/^(?:dors|mange|bois|cours|lis|danse|saute|sors|cache|couche|assieds|asseyez|lève|levez|réveille|mangez|buvez|courez|dormez|sortez|va|écris|ouvre|cherche|viens|tiens|prends)/iu;
const last=(re,s)=>{let m,r=-1;re.lastIndex=0;while(m=re.exec(s)){r=m.index;if(!m[0])re.lastIndex++}return r};
// a name followed by one of these is not the one who acts: "to your friend", "mum's"
const OBJ=/^(?:'s|\s+(?:کو|سے|کی|کے|کا|پر|میں|ته|سره|نه|لپاره|دپاره)(?!\p{L}))/u;
const isWord=w=>/[\p{L}\p{N}]/u.test(w);
// WHO: [name, pattern] pairs for people named in a text. Lasting acts go on until the next one.
export const LASTING=['sleep','sit','weep','faint','drop','hide','hug','pray','read','write','call','eat','dance','cook','search','shiver','listen','think'];
export function doing(d,WHO,lang){const out=[],A=d.actors;if(!A.length)return out;const rtl=lang==='ur'||lang==='ps',lead=Math.max(0,A.findIndex(a=>a.who==='hero'||a.who==='heroine'));let subj=A.length===1?0:null,prev=null;
 d.lines.forEach((l,j)=>{const W=l.text.replace(/’/g,"'").replace(/\s+([?!:;؟])/g,'$1').split(/\s+/).filter(isWord),n=W.length;if(!n)return;const me=l.who?A.findIndex(a=>a.who===l.who):-1;
  // clauses: [first word, last word, end mark]
  const C=[];let a=0;W.forEach((w,i)=>{const e=/[.?!…,;:۔،؟؛]["»”']?$/.test(w),nx=W[i+1];if(e||i===n-1||nx&&/^(?:and|but|then|et|mais|puis|اور|مگر|لیکن|پھر|او|خو|بیا)$/iu.test(nx)&&i>a){C.push([a,i,/[?؟]["»”']?$/.test(w)?'?':'']);a=i+1}});
  for(let q=C.length-2;q>=0;q--)if(C[q+1][2]==='?'&&!/[.!۔]["»”']?$/.test(W[C[q][1]]))C[q][2]='?';
  for(const[p,e,mark]of C){const fresh=p===0||/[.?!…۔؟]["»”']?$/.test(W[p-1]);const s=W.slice(p,e+1).join(' ').replace(/[.?!…,;:۔،؟؛"«»“”]/g,' ').replace(/ +/g,' ').trim(),low=s.toLowerCase();if(!s)continue;
   let hit=null;for(const[act,re]of T){re.lastIndex=0;const m=re.exec(low);if(m&&(!hit||m.index<hit.at-(rtl?0:1)))hit={act,at:m.index,len:m[0].length,m:m[0]}}
   const pre=hit?low.slice(0,hit.at):low;
   // who does it
   let who=null,said=false;const iMe=last(ME,pre),iYou=last(YOU,pre),iThey=last(THEY,pre);let named=-1,ni=-1,absent=false;for(const[name,re]of WHO){const g=new RegExp(re.source,'giu');let m;while(m=g.exec(pre)){if(!OBJ.test(pre.slice(m.index+m[0].length))&&m.index>=ni){const x=A.findIndex(b=>b.who===name);if(m.index>ni||x>=0){named=x;ni=m.index;absent=x<0}}if(!m[0])g.lastIndex++}}
   A.forEach((b,x)=>{const i=pre.lastIndexOf(b.who);if(i>=0&&OBJ.test(pre.slice(i+b.who.length)))return;if(i>=ni&&i>=0&&b.who.length>2){named=x;ni=i;absent=false}});
   // "your mum": the person named wins over "you"
   const top=Math.max(iMe,iYou,iThey,ni);
   if(l.who){if(me<0)continue;if(top>=0&&top===ni){who=named;said=true;if(absent)who=null}else if(top>=0&&top===iMe){who=me;said=true}else if(top>=0&&top===iYou){who=A.length>1?(prev!=null&&prev!==me?prev:me?0:1):null;said=true}else if(top<0&&hit){const vocative=low.split(' ').length,early=pre.trim().split(' ').filter(Boolean).length<=2;const order=rtl?ORDER_RTL.test(hit.m.trim()):lang==='fr'?ORDER_FR.test(hit.m):!/(?:ing|ed|s)$/.test(hit.m.split(' ')[0]);if(order&&early||order&&rtl)who=A.length>1?(prev!=null&&prev!==me?prev:me?0:1):null;else if(rtl&&/(?:ہوں|یم|م)$/u.test(low))who=me}}
   else{if(top<0)who=fresh&&pre.trim().split(' ').filter(Boolean).length>1?null:subj;else if(top===ni){who=absent?null:named;said=!absent}else if(top===iThey){who=A.length===1?0:subj!=null&&subj!==lead?subj:A.length===2?1-lead:null;said=who!=null}else{who=A[lead].who==='hero'||A[lead].who==='heroine'||A.length===1?lead:null;said=who!=null}if(top>=0)subj=who}
   if(!hit||who==null||who<0)continue;if(NOT.test(low)||A[who].still||d.frozen)continue;if(mark==='?'&&(l.who||!/(?<!\p{L})(?:if|si|اگر|که)(?!\p{L})/iu.test(l.text)))continue;
   if(hit.act==='sit'&&VEH.test(low))continue;if(['drop','leave','enter','run','walk','reach'].includes(hit.act)&&!said&&!l.who)continue;
   // the word in the whole line, counted from the start
   const k=Math.min(n-1,p+pre.trim().split(' ').filter(Boolean).length),told=l.who&&who!==me&&(top<0||(rtl?ORDER_RTL.test(hit.m.trim()):/(?<!\p{L})(?:must|should|can|have to|need to|dois|devez|peux|faut)(?!\p{L})/iu.test(low)));
   out.push({j,i:who,act:hit.act,k,n,now:hit.act==='sleep'&&!l.who&&!/fall|fell/.test(low)&&/^(?:asleep|sleeping|dors|dort|dormez|گہری نیند|سو رہ.*|ویده (?:دے|دی|ده|یم|ئې|یې))$/iu.test(hit.m)?1:0,end:!!(told||l.who&&who===me&&['sleep','eat','drink','sit','leave','hug','faint'].includes(hit.act))})}
  if(l.who)prev=me});
 return out}
