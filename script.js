const $ = (id) => document.getElementById(id);
const input = $("input"), output = $("output"), status = $("status");
let currentTool = "json";
const samples = {
  json: '{ "name": "DevKit", "type": "Developer Toolbox", "free": true }',
  base64: "Hello, developer!",
  case: "hello from devkit",
  uuid: "",
  color: "",
  password: "",
  url: "https://example.com/search?q=hello world",
  passgen: "",
  timestamp: String(Math.floor(Date.now()/1000)),
  html: "<h1>Hello & welcome</h1>"
};
const config = {
  json: ["JSON Formatter","Make your JSON clean, readable and valid.","JSON INPUT","OUTPUT","Format JSON ↗"],
  base64: ["Base64 Converter","Encode text to Base64 or decode it back.","TEXT INPUT","CONVERTED OUTPUT","Encode to Base64 ↗"],
  case: ["Text Case Converter","Transform text into the format you need.","TEXT INPUT","CONVERTED TEXT","UPPERCASE ↗"],
  uuid: ["UUID Generator","Create unique identifiers for your projects.","OPTIONS","GENERATED UUID","Generate UUID ↗"],
  color: ["Color Picker","Choose a color and copy its HEX value.","COLOR","COLOR VALUE","Copy HEX ↗"],
  password: ["Password Strength Checker","Check password strength locally in your browser.","PASSWORD INPUT","STRENGTH RESULT","Check strength ↗"],
  url: ["URL Encoder","Encode URL components safely.","URL INPUT","ENCODED URL","Encode URL ↗"],
  passgen: ["Password Generator","Generate a random password locally.","OPTIONS","GENERATED PASSWORD","Generate password ↗"],
  timestamp: ["Unix Timestamp","Convert Unix seconds into a readable date.","UNIX TIMESTAMP","DATE & TIME","Convert timestamp ↗"],
  html: ["HTML Entity Tool","Escape special HTML characters.","HTML INPUT","ESCAPED HTML","Escape HTML ↗"]
};
function setStatus(message, error=false){status.textContent=message;status.classList.toggle("error",error)}
function setOutput(value){output.textContent=value}
function clearExtraControls(){document.querySelectorAll(".extra-control").forEach(el=>el.remove())}
function selectTool(tool){
  currentTool=tool;
  clearExtraControls();
  document.querySelectorAll(".tool-card").forEach(card=>card.classList.toggle("active",card.dataset.tool===tool));
  const c=config[tool];$("workspace-title").textContent=c[0];$("workspace-subtitle").textContent=c[1];$("editor-label").textContent=c[2];$("output-label").textContent=c[3];$("run-btn").textContent=c[4];
  input.value=samples[tool];input.type=tool==="password"?"password":"text";input.placeholder=tool==="password"?"Enter a password to check locally...":tool==="uuid"?"Optional prefix (leave blank for standard UUID)...":tool==="color"?"Enter a HEX color or use the picker below...":`Enter ${tool==="json"?"JSON": "your text"} here...`;
  input.style.minHeight=tool==="json"? "175px":"115px";
  if(tool==="color"){input.type="text";input.value="#8B7CFF";$("sample-btn").textContent="Use sample";ensureColorPicker()}
  else {removeColorPicker();$("sample-btn").textContent="Load sample"}
  if(tool==="base64"){
    const decodeBtn=document.createElement("button");decodeBtn.className="ghost-btn extra-control";decodeBtn.textContent="Decode Base64";
    decodeBtn.addEventListener("click",()=>{try{setOutput(decodeURIComponent(escape(atob(input.value.trim()))));setStatus("Base64 decoded successfully.")}catch(e){setOutput("Unable to decode this input.");setStatus("Invalid Base64 input.",true)}});
    $("actions").appendChild(decodeBtn);
  }
  if(tool==="case"){
    const select=document.createElement("select");select.className="ghost-btn extra-control";select.id="case-mode";
    select.innerHTML='<option value="upper">UPPERCASE</option><option value="lower">lowercase</option><option value="title">Title Case</option><option value="sentence">Sentence case</option>';
    $("actions").appendChild(select);
  }
  if(tool==="uuid")setOutput("Your UUID will appear here.");else setOutput("Your result will appear here.");
  setStatus("Ready when you are.");
}
function ensureColorPicker(){if(!$("color-picker")){const p=document.createElement("input");p.type="color";p.id="color-picker";p.value="#8B7CFF";p.style.cssText="width:42px;height:38px;border:0;background:transparent;cursor:pointer";$("actions").appendChild(p);p.addEventListener("input",()=>{input.value=p.value;setOutput(p.value);setStatus("Color selected.")})}}
function removeColorPicker(){const p=$("color-picker");if(p)p.remove()}
function run(){
 const value=input.value;
 try{
  if(currentTool==="json"){const parsed=JSON.parse(value);setOutput(JSON.stringify(parsed,null,2));setStatus("Valid JSON · Formatted successfully.")}
  else if(currentTool==="base64"){const decoded=atob(value);setOutput(decodeURIComponent(escape(decoded)));setStatus("Base64 decoded successfully.")}
  else if(currentTool==="case"){const mode=$("case-mode")?.value||"upper";let result=value;if(mode==="upper")result=value.toUpperCase();if(mode==="lower")result=value.toLowerCase();if(mode==="title")result=value.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());if(mode==="sentence")result=value.toLowerCase().replace(/(^\s*|[.!?]\s+)\w/g,c=>c.toUpperCase());setOutput(result);setStatus("Text case converted successfully.")}
  else if(currentTool==="uuid"){const id=crypto.randomUUID();setOutput(input.value.trim()?`${input.value.trim()}-${id}`:id);setStatus("New UUID generated.")}
  else if(currentTool==="color"){const hex=value.trim();if(!/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex))throw Error("Enter a valid 3- or 6-digit HEX color.");const normalized=hex.startsWith("#")?hex:"#"+hex;setOutput(normalized.toUpperCase());setStatus("Valid HEX color.")}
  else if(currentTool==="url"){setOutput(encodeURIComponent(value));setStatus("URL encoded successfully.")}
  else if(currentTool==="html"){const el=document.createElement("div");el.textContent=value;setOutput(el.innerHTML);setStatus("HTML escaped successfully.")}
  else if(currentTool==="timestamp"){const n=Number(value.trim());if(!Number.isFinite(n))throw Error("Enter a valid Unix timestamp.");const d=new Date(n*1000);if(Number.isNaN(d.getTime()))throw Error("Timestamp is outside the supported date range.");setOutput("UTC: "+d.toUTCString()+"\nLocal: "+d.toString()+"\nISO: "+d.toISOString());setStatus("Timestamp converted.")}
  else if(currentTool==="passgen"){const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?";const len=20;const random=new Uint32Array(len);crypto.getRandomValues(random);setOutput(Array.from(random,n=>chars[n%chars.length]).join(""));setStatus("Password generated locally.")}
  else if(currentTool==="password"){const p=value;let score=0;if(p.length>=8)score++;if(p.length>=12)score++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))score++;if(/[0-9]/.test(p))score++;if(/[^A-Za-z0-9]/.test(p))score++;const labels=["Very weak","Weak","Fair","Good","Strong","Very strong"];setOutput(`${labels[score]} (${score}/5)\nLength: ${p.length} characters\n${p.length<12?"Tip: use at least 12 characters.":"Good length."}`);setStatus("Checked locally. Your password is not uploaded.")}
 }catch(e){setOutput("Unable to process this input.");setStatus(e.message||"Something went wrong.",true)}
}
function encode(){try{setOutput(btoa(unescape(encodeURIComponent(input.value))));setStatus("Text encoded to Base64.")}catch(e){setStatus("Could not encode this text.",true)}}
$("run-btn").addEventListener("click",()=>{if(currentTool==="base64"){try{setOutput(btoa(unescape(encodeURIComponent(input.value))));setStatus("Text encoded to Base64.")}catch(e){setStatus("Could not encode this text.",true)}}else run()});
$("clear-btn").addEventListener("click",()=>{input.value="";setOutput("Your result will appear here.");setStatus("Cleared.")});
$("sample-btn").addEventListener("click",()=>{input.value=samples[currentTool];setStatus("Sample loaded.")});
$("copy-btn").addEventListener("click",async()=>{const text=output.textContent;if(!text||text==="Your result will appear here.")return setStatus("Nothing to copy.",true);try{await navigator.clipboard.writeText(text);setStatus("Copied to clipboard.")}catch(e){setStatus("Clipboard unavailable. Select and copy the output.",true)}});
document.querySelectorAll(".tool-card").forEach(card=>card.addEventListener("click",()=>selectTool(card.dataset.tool)));
$("year").textContent=new Date().getFullYear();
const search=$("tool-search");if(search){search.addEventListener("input",()=>{const q=search.value.toLowerCase().trim();document.querySelectorAll(".tool-card").forEach(card=>{card.hidden=!card.textContent.toLowerCase().includes(q)});});document.addEventListener("keydown",e=>{if(e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();search.focus();}})}
selectTool("json");