const $ = (id) => document.getElementById(id);
const input = $("input"), output = $("output"), status = $("status"), actions = $("actions");
let currentTool = "json";
const samples = {json:'{ "name": "DevKit", "version": 2, "features": ["format", "validate"], "free": true }',base64:"Hello, developer!",case:"hello from devkit",uuid:"",color:"#8B7CFF",password:"DevKit!2026",url:"https://example.com/search?q=hello world&lang=en",passgen:"",timestamp:String(Math.floor(Date.now()/1000)),html:'<section class="hero">Hello & welcome</section>'};
const config = {
json:["JSON Formatter","Format, validate, minify and sort JSON keys.","JSON INPUT","JSON OUTPUT","Format JSON ↗"],
base64:["Base64 Converter","Encode plain text or decode Base64 strings.","TEXT INPUT","CONVERTED OUTPUT","Encode to Base64 ↗"],
case:["Text Case Converter","Transform text into the format you need.","TEXT INPUT","CONVERTED TEXT","Convert text ↗"],
uuid:["UUID Generator","Create one or multiple unique UUID v4 identifiers.","OPTIONS","GENERATED UUIDS","Generate UUID ↗"],
color:["Color Studio","Pick a color and convert HEX, RGB and HSL values.","COLOR INPUT","COLOR DETAILS","Convert color ↗"],
password:["Password Strength Checker","Review password strength locally in your browser.","PASSWORD INPUT","STRENGTH ANALYSIS","Check strength ↗"],
url:["URL Encoder / Decoder","Encode or decode URL components safely.","URL INPUT","CONVERTED URL","Encode URL ↗"],
passgen:["Password Generator","Generate a strong random password with custom options.","OPTIONS","GENERATED PASSWORD","Generate password ↗"],
timestamp:["Unix Timestamp","Convert Unix seconds or milliseconds into readable dates.","UNIX TIMESTAMP","DATE & TIME","Convert timestamp ↗"],
html:["HTML Entity Tool","Escape or decode HTML entities safely.","HTML INPUT","CONVERTED HTML","Escape HTML ↗"]};
function setStatus(message,error=false){status.textContent=message;status.classList.toggle("error",error)}
function setOutput(value){output.textContent=value}
function escapeHTML(value){return value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function setJsonOutput(value){
  const token=/("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(true|false|null)/g;
  let result="",last=0,match;
  while((match=token.exec(value))!==null){
    result+=escapeHTML(value.slice(last,match.index));
    const raw=match[0],type=match[1]?"json-key":match[2]?"json-string":match[3]?"json-number":"json-literal";
    result+='<span class="'+type+'">'+escapeHTML(raw)+'</span>';
    last=token.lastIndex;
  }
  result+=escapeHTML(value.slice(last));output.innerHTML=result;
}
function setPasswordMeter(score){
  const meter=$("password-meter"),fill=$("password-meter-fill");
  meter.hidden=currentTool!=="password";
  fill.style.width=(score/5*100)+"%";
  fill.dataset.level=["very-weak","weak","fair","good","strong","very-strong"][score];
}
function addSelect(id,label,items){const wrap=document.createElement("label");wrap.className="extra-control";wrap.textContent=label+" ";const el=document.createElement("select");el.id=id;items.forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;el.appendChild(o)});wrap.appendChild(el);actions.appendChild(wrap)}
function addNumber(id,label,value,min,max){const wrap=document.createElement("label");wrap.className="extra-control";wrap.textContent=label+" ";const el=document.createElement("input");el.type="number";el.id=id;el.value=value;el.min=min;el.max=max;el.className="ghost-btn";el.style.width="76px";wrap.appendChild(el);actions.appendChild(wrap)}
function addCheck(id,label,checked=true){const wrap=document.createElement("label");wrap.className="extra-control check-control";const el=document.createElement("input");el.type="checkbox";el.id=id;el.checked=checked;wrap.append(el," "+label);actions.appendChild(wrap)}
function clearControls(){actions.querySelectorAll(".extra-control,#color-picker").forEach(el=>el.remove())}
function selectTool(tool){if(!config[tool])return;currentTool=tool;$("password-meter").hidden=tool!=="password";clearControls();document.querySelectorAll(".tool-card").forEach(card=>card.classList.toggle("active",card.dataset.tool===tool));const c=config[tool];$("workspace-title").textContent=c[0];$("workspace-subtitle").textContent=c[1];$("editor-label").textContent=c[2];$("output-label").textContent=c[3];$("run-btn").textContent=c[4];input.value=samples[tool];input.type=tool==="password"?"password":"text";input.placeholder=tool==="password"?"Enter a password to analyze locally...":tool==="uuid"?"Optional prefix (leave blank for standard UUID)...":tool==="color"?"Enter a HEX color, e.g. #8B7CFF...":"Enter "+(tool==="json"?"JSON":tool==="timestamp"?"Unix timestamp":"your text")+" here...";input.style.minHeight=tool==="json"||tool==="html"?"175px":"115px";
if(tool==="json"){addSelect("json-mode","Output:",[["pretty","Pretty print"],["minify","Minify"]]);addCheck("sort-keys","Sort object keys",false)}
if(tool==="base64")addSelect("base-mode","Action:",[["encode","Encode"],["decode","Decode"]]);
if(tool==="url")addSelect("url-mode","Action:",[["encode","Encode component"],["decode","Decode component"],["full-encode","Encode full URL"]]);
if(tool==="html")addSelect("html-mode","Action:",[["escape","Escape HTML"],["decode","Decode entities"]]);
if(tool==="case")addSelect("case-mode","Case:",[["upper","UPPERCASE"],["lower","lowercase"],["title","Title Case"],["sentence","Sentence case"],["alternating","aLtErNaTiNg"]]);
if(tool==="uuid")addNumber("uuid-count","Quantity",5,1,50);
if(tool==="timestamp")addSelect("timestamp-unit","Input:",[["seconds","Seconds"],["milliseconds","Milliseconds"]]);
if(tool==="passgen"){addNumber("pass-length","Length",20,8,64);addCheck("pass-upper","Uppercase");addCheck("pass-lower","Lowercase");addCheck("pass-number","Numbers");addCheck("pass-symbol","Symbols")}
if(tool==="color"){const p=document.createElement("input");p.type="color";p.id="color-picker";p.value="#8B7CFF";p.title="Choose a color";p.className="native-color-picker";const choose=document.createElement("button");choose.type="button";choose.id="color-trigger";choose.className="ghost-btn color-trigger";choose.textContent="🎨 Customize color";choose.addEventListener("click",()=>p.click());actions.append(p,choose);p.addEventListener("input",()=>{input.value=p.value;run()})}
setOutput("Your result will appear here.");setStatus("Ready when you are.")}
function sortObject(value){if(Array.isArray(value))return value.map(sortObject);if(value&&typeof value==="object")return Object.keys(value).sort().reduce((acc,key)=>(acc[key]=sortObject(value[key]),acc),{});return value}
function randomIndex(max){const limit=Math.floor(4294967296/max)*max;const buf=new Uint32Array(1);do{crypto.getRandomValues(buf)}while(buf[0]>=limit);return buf[0]%max}
function toHsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0,s=0,l=(max+min)/2;if(d){s=d/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/d)%6;break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4}h*=60;if(h<0)h+=360}return [Math.round(h),Math.round(s*100),Math.round(l*100)]}
function run(){const value=input.value;try{
if(currentTool==="json"){let parsed=JSON.parse(value);if($("sort-keys").checked)parsed=sortObject(parsed);setJsonOutput($("json-mode").value==="minify"?JSON.stringify(parsed):JSON.stringify(parsed,null,2));setStatus("Valid JSON · "+($("json-mode").value==="minify"?"Minified successfully.":"Formatted successfully."))}
else if(currentTool==="base64"){const mode=$("base-mode").value;if(mode==="encode")setOutput(btoa(unescape(encodeURIComponent(value))));else{const clean=value.replace(/\s/g,"");if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(clean))throw Error("This is not valid Base64.");setOutput(decodeURIComponent(escape(atob(clean))))}setStatus("Base64 conversion complete.")}
else if(currentTool==="url"){const mode=$("url-mode").value;setOutput(mode==="decode"?decodeURIComponent(value.replace(/\+/g,"%20")):mode==="full-encode"?encodeURI(value):encodeURIComponent(value));setStatus("URL conversion complete.")}
else if(currentTool==="html"){if($("html-mode").value==="escape"){const el=document.createElement("div");el.textContent=value;setOutput(el.innerHTML)}else{const el=document.createElement("textarea");el.innerHTML=value;setOutput(el.value)}setStatus("HTML conversion complete.")}
else if(currentTool==="case"){const mode=$("case-mode").value;let result=value;if(mode==="upper")result=value.toUpperCase();if(mode==="lower")result=value.toLowerCase();if(mode==="title")result=value.toLowerCase().replace(/\b[\p{L}]/gu,c=>c.toUpperCase());if(mode==="sentence")result=value.toLowerCase().replace(/(^\s*|[.!?]\s+)[\p{L}]/gu,c=>c.toUpperCase());if(mode==="alternating")result=[...value].map((c,i)=>i%2?c.toLowerCase():c.toUpperCase()).join("");setOutput(result);setStatus("Text transformed successfully.")}
else if(currentTool==="uuid"){const count=Math.min(50,Math.max(1,Number($("uuid-count").value)||1));if(!crypto.randomUUID)throw Error("UUID generation is not supported in this browser.");const prefix=value.trim();setOutput(Array.from({length:count},()=>{const id=crypto.randomUUID();return prefix?prefix+"-"+id:id}).join("\n"));setStatus(count+" UUID"+(count===1?"":"s")+" generated.")}
else if(currentTool==="color"){let hex=value.trim().replace(/^#/,"");if(!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex))throw Error("Enter a valid 3- or 6-digit HEX color.");if(hex.length===3)hex=[...hex].map(c=>c+c).join("");hex=hex.toUpperCase();const r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16),hsl=toHsl(r,g,b);setOutput("#"+hex+"\nRGB: "+r+", "+g+", "+b+"\nHSL: "+hsl[0]+"°, "+hsl[1]+"%, "+hsl[2]+"%\nCSS: rgb("+r+" "+g+" "+b+")");setStatus("Color validated and converted.")}
else if(currentTool==="timestamp"){if(!value.trim())throw Error("Enter a Unix timestamp.");const n=Number(value.trim());if(!Number.isFinite(n))throw Error("Enter a valid number.");const date=new Date($("timestamp-unit").value==="seconds"?n*1000:n);if(Number.isNaN(date.getTime()))throw Error("Timestamp is outside the supported date range.");setOutput("UTC: "+date.toUTCString()+"\nLocal: "+date.toString()+"\nISO 8601: "+date.toISOString());setStatus("Timestamp converted successfully.")}
else if(currentTool==="passgen"){let chars="";if($("pass-upper").checked)chars+="ABCDEFGHJKLMNPQRSTUVWXYZ";if($("pass-lower").checked)chars+="abcdefghijkmnopqrstuvwxyz";if($("pass-number").checked)chars+="23456789";if($("pass-symbol").checked)chars+="!@#$%^&*()-_=+[]{}?";if(!chars)throw Error("Select at least one character set.");const len=Math.min(64,Math.max(8,Number($("pass-length").value)||20));let result="";for(let i=0;i<len;i++)result+=chars[randomIndex(chars.length)];setOutput(result);setStatus("Strong random password generated locally.")}
else if(currentTool==="password"){const p=value;const checks=[p.length>=12,/[a-z]/.test(p),/[A-Z]/.test(p),/[0-9]/.test(p),/[^A-Za-z0-9]/.test(p)];const score=checks.filter(Boolean).length,labels=["Very weak","Weak","Fair","Good","Strong","Very strong"];setOutput("Strength: "+labels[score]+" ("+score+"/5)\nLength: "+p.length+" characters\n"+checks.map((v,i)=>(v?"✓ ":"○ ")+["At least 12 characters","Lowercase letters","Uppercase letters","Numbers","Symbols"][i]).join("\n")+"\n\nTip: use a long, unique password and avoid reusing it.");setPasswordMeter(score);setStatus("Analyzed locally. Password was not uploaded.")}
}catch(e){setOutput("Unable to process this input.");setStatus(e.message||"Something went wrong.",true)}}
$("run-btn").addEventListener("click",run);
$("clear-btn").addEventListener("click",()=>{input.value="";setOutput("Your result will appear here.");setStatus("Input cleared.")});
$("sample-btn").addEventListener("click",()=>{input.value=samples[currentTool];if(currentTool==="color"&&$("color-picker"))$("color-picker").value=samples.color;setStatus("Sample loaded.")});
$("download-btn").addEventListener("click",()=>{const text=output.textContent;if(!text||text==="Your result will appear here.")return setStatus("Nothing to download.",true);const blob=new Blob([text],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=currentTool+"-output.txt";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);setStatus("Output download started.")});
$("copy-btn").addEventListener("click",async()=>{const text=output.textContent;if(!text||text==="Your result will appear here.")return setStatus("Nothing to copy.",true);try{await navigator.clipboard.writeText(text);setStatus("Copied to clipboard.")}catch(e){setStatus("Clipboard unavailable. Select and copy the result.",true)}});
document.querySelectorAll(".tool-card").forEach(card=>card.addEventListener("click",()=>{selectTool(card.dataset.tool);if(innerWidth<700)$("workspace").scrollIntoView({behavior:"smooth",block:"start"})}));
const search=$("tool-search");if(search){search.addEventListener("input",()=>{const q=search.value.toLowerCase().trim();document.querySelectorAll(".tool-card").forEach(card=>{card.hidden=!card.textContent.toLowerCase().includes(q)});});document.addEventListener("keydown",e=>{if(e.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)){e.preventDefault();search.focus()}if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run()}})}
$("year").textContent=new Date().getFullYear();selectTool("json");