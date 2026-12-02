(function(){
  var jobs=[], seq=0, paused=false, maxRun=2, MAX_RETRY=2, FAIL_RATE=0.15;
  var $=function(id){return document.getElementById(id)};
  var PRIO={1:"High",2:"Normal",3:"Low"};

  function log(msg,cls){
    var d=document.createElement("div");
    if(cls)d.className=cls;
    d.textContent=new Date().toLocaleTimeString()+"  "+msg;
    var L=$("log");L.appendChild(d);L.scrollTop=L.scrollHeight;
  }

  function addJob(name,steps,prio){
    jobs.push({id:++seq,name:name,prio:prio,status:"queued",
      steps:steps.map(function(s){return {name:s,state:"wait",tries:0}}),cur:0});
    log("Queued #"+seq+" "+name);
    render();schedule();
  }

  function schedule(){
    if(paused)return;
    var running=jobs.filter(function(j){return j.status==="running"}).length;
    var q=jobs.filter(function(j){return j.status==="queued"})
      .sort(function(a,b){return a.prio-b.prio||a.id-b.id});
    while(running<maxRun&&q.length){start(q.shift());running++}
  }

  function start(j){
    j.status="running";log("Started #"+j.id+" "+j.name);
    render();runStep(j);
  }

  function runStep(j){
    if(j.cur>=j.steps.length){
      j.status="done";log("Completed #"+j.id+" "+j.name,"o");render();schedule();return;
    }
    var s=j.steps[j.cur];s.state="run";s.tries++;render();
    var t=500+Math.random()*1200;
    setTimeout(function(){
      if(Math.random()<FAIL_RATE){
        if(s.tries<=MAX_RETRY){
          log("Step "+s.name+" failed on #"+j.id+", retrying ("+s.tries+"/"+MAX_RETRY+")","e");
          s.state="retry";render();
          setTimeout(function(){runStep(j)},400);
        }else{
          s.state="fail";j.status="failed";
          log("Job #"+j.id+" stopped at "+s.name+" after "+s.tries+" attempts","e");
          render();schedule();
        }
        return;
      }
      s.state="ok";log("#"+j.id+" "+s.name+" finished");
      j.cur++;render();runStep(j);
    },t);
  }

  function render(){
    var c={queued:0,running:0,done:0,failed:0};
    jobs.forEach(function(j){c[j.status]++});
    $("sQ").textContent=c.queued;$("sR").textContent=c.running;
    $("sD").textContent=c.done;$("sF").textContent=c.failed;
    var box=$("jobs");box.textContent="";
    if(!jobs.length){
      var e=document.createElement("div");e.className="empty";
      e.textContent="No jobs yet. Add one on the left, or add 3 samples to see the queue run.";
      box.appendChild(e);return;
    }
    jobs.slice().reverse().forEach(function(j){
      var d=document.createElement("div");d.className="job";
      var h=document.createElement("div");h.className="jh";
      var n=document.createElement("span");n.className="jn";n.textContent="#"+j.id+" "+j.name;
      var t=document.createElement("span");t.className="tag "+j.status;t.textContent=j.status;
      h.appendChild(n);h.appendChild(t);d.appendChild(h);
      var st=document.createElement("div");st.className="steps";
      j.steps.forEach(function(s){
        var x=document.createElement("div");
        x.className="s "+({run:"running",ok:"done",fail:"failed",retry:"retry"}[s.state]||"");
        x.title=s.name+(s.tries?" ("+s.tries+" tries)":"");
        st.appendChild(x);
      });
      d.appendChild(st);
      var m=document.createElement("div");m.className="meta";
      m.textContent=PRIO[j.prio]+" priority: "+j.steps.map(function(s){return s.name}).join(", ");
      d.appendChild(m);
      if(j.status==="failed"){
        var b=document.createElement("button");b.className="ghost";b.textContent="Retry job";
        b.style.marginTop="8px";
        b.onclick=function(){
          j.steps.forEach(function(s,i){if(i>=j.cur){s.state="wait";s.tries=0}});
          j.status="queued";log("Re-queued #"+j.id);render();schedule();
        };
        d.appendChild(b);
      }
      box.appendChild(d);
    });
  }

  $("add").onclick=function(){
    var name=$("name").value.trim();
    var steps=$("steps").value.split(",").map(function(s){return s.trim()}).filter(Boolean);
    if(!name){$("name").focus();log("Enter a job name to add it","e");return}
    if(!steps.length){$("steps").focus();log("Add at least one step","e");return}
    addJob(name,steps,+$("prio").value);$("name").value="";
  };
  $("demo").onclick=function(){
    addJob("Nightly data sync",["Fetch","Validate","Transform","Publish"],2);
    addJob("Invoice batch",["Collect","Calculate","Send"],1);
    addJob("Backup archive",["Snapshot","Compress","Upload","Verify"],3);
  };
  $("conc").oninput=function(){maxRun=+this.value;$("concv").textContent=this.value;schedule()};
  $("toggle").onclick=function(){
    paused=!paused;this.textContent=paused?"Resume queue":"Pause queue";
    log(paused?"Queue paused. Running jobs will finish.":"Queue resumed");schedule();
  };
  $("clear").onclick=function(){
    jobs=jobs.filter(function(j){return j.status==="queued"||j.status==="running"});render();
  };
  render();
})();
