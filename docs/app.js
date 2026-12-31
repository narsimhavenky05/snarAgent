import { tools, planGoal, validateWorkflow, runWorkflow, LIMIT, MAX_STEPS } from "./core.js";
const $ = id => document.getElementById(id);
const catalog = new Map(tools().map(t => [t.id,t]));
let plan = [], result = null;
const message = (text, error=false) => { $("message").textContent = text; $("message").classList.toggle("error",error); };
function invalidate() { $("approve").checked = false; $("run").disabled = true; result = null; $("download").disabled = true; $("export").disabled = true; $("output").textContent = "Run the reviewed workflow to see results."; $("activity").replaceChildren(); $("status").textContent = "Ready"; $("status").classList.remove("error"); }
function render() {
  $("steps").replaceChildren();
  plan.forEach((id,i) => {
    const li = document.createElement("li"), num = document.createElement("span"), name=document.createElement("span"), remove=document.createElement("button");
    num.className="step-num"; num.textContent=String(i+1).padStart(2,"0"); name.textContent=catalog.get(id).name;
    remove.textContent="Remove"; remove.type="button"; remove.setAttribute("aria-label","Remove step "+(i+1)); remove.onclick=()=>{plan.splice(i,1);invalidate();render();};
    li.append(num,name,remove); $("steps").append(li);
  });
  $("step-count").textContent=plan.length+" / "+MAX_STEPS+" steps";
  $("input-count").textContent=$("input").value.length.toLocaleString()+" characters";
  $("run").disabled=!plan.length||!$("approve").checked;
}
for(const tool of catalog.values()){
  const b=document.createElement("button"), title=document.createElement("strong"), desc=document.createElement("small");
  b.type="button"; title.textContent=tool.name;desc.textContent=tool.description;b.append(title,desc);
  b.onclick=()=>{if(plan.length>=MAX_STEPS){message("Maximum eight steps.",true);return;}plan.push(tool.id);invalidate();render();message("Tool added. Review the plan before running.");};
  $("tools").append(b);
}
$("plan").onclick=()=>{invalidate();try{plan=[...planGoal($("goal").value)];message("Plan ready. Review and approve it.");}catch(e){plan=[];message(e.message,true);}render();};
$("goal").addEventListener("input",()=>{plan=[];invalidate();render();message("Generate a new plan or choose tools.");});
$("input").addEventListener("input",()=>{invalidate();render();});
$("approve").onchange=render;
$("reset").onclick=()=>{plan=[];$("goal").value="";$("input").value="";$("file").value="";invalidate();render();message("Workspace cleared.");};
$("file").onchange=async()=>{const file=$("file").files[0];if(!file)return;try{if(file.size>LIMIT*4)throw Error();const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());if(text.length>LIMIT)throw Error();$("input").value=text;invalidate();render();message("File read locally.");}catch{message("Use a UTF-8 file with at most 100,000 characters.",true);}};
$("run").onclick=()=>{try{result=runWorkflow(validateWorkflow(plan),$("input").value,{approved:$("approve").checked});$("approve").checked=false;render();$("status").textContent=result.status==="success"?"Completed":"Failed";$("status").classList.toggle("error",result.status!=="success");$("output").textContent=result.output??result.error;$("activity").replaceChildren();for(const event of result.events){const li=document.createElement("li");li.textContent=event.step+". "+catalog.get(event.tool).name+" · "+event.status+" · "+event.durationMs+" ms";$("activity").append(li);} $("download").disabled=result.status!=="success";$("export").disabled=false;message(result.status==="success"?"Workflow completed locally.":"Workflow stopped; check the input.",result.status!=="success");}catch(e){message(e.message,true);}};
function download(content,name,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
$("download").onclick=()=>{if(result?.status==="success")download(result.output,"snaragent-result.txt","text/plain");};
$("export").onclick=()=>{if(result)download(JSON.stringify({version:result.version,status:result.status,events:result.events},null,2),"snaragent-audit.json","application/json");};
$("plan").click();
