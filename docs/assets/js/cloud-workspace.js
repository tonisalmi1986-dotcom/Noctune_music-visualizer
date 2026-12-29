(() => {
  const supabase = window.noctuneSupabase;
  if (!supabase) return;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const statusLabel = (s) => ({draft:"Draft",pending_review:"Under review",published:"Published",rejected:"Needs changes",archived:"Archived"}[s] || s);
  const categoryLabel = (s) => ({visualizer:"Music visualizer",artwork:"Artwork",template:"Template",tutorial:"Tutorial",experiment:"Experiment",other:"Other"}[s] || s);
  const event = async (userId, type, message) => { await supabase.from("workspace_activity").insert({owner_id:userId,event_type:type,message:message.slice(0,240)}); };
  async function boot() {
    const {data:{session}} = await supabase.auth.getSession();
    if (!session) return;
    const user = session.user;
    const load = async () => {
      const [p,t,a] = await Promise.all([
        supabase.from("projects").select("id,title,category,status,updated_at,created_at").eq("owner_id",user.id).order("updated_at",{ascending:false}),
        supabase.from("workspace_tasks").select("id,title,project_id,is_done,created_at,updated_at").eq("owner_id",user.id).order("created_at",{ascending:false}),
        supabase.from("workspace_activity").select("id,event_type,message,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(40)
      ]);
      if (p.error || t.error || a.error) throw p.error || t.error || a.error;
      return {projects:p.data||[],tasks:t.data||[],activity:a.data||[]};
    };
    let data;
    try { data=await load(); }
    catch(error) { console.error("NOCTUNE cloud workspace:",error); return; }
    const date = (v) => v ? new Date(v).toLocaleDateString([], {month:"short",day:"numeric"}) : "—";
    const projectName = (id) => data.projects.find(p=>p.id===id)?.title || "General";
    const activityHTML = (items) => items.map(x=>'<div class="cc-activity">'+esc(x.message)+' <small>'+esc(date(x.created_at))+'</small></div>').join("") || '<div class="cc-empty">No activity yet.</div>';
    const render = () => {
      const done=data.tasks.filter(x=>x.is_done).length, open=data.tasks.length-done, pct=data.tasks.length?Math.round(done/data.tasks.length*100):0;
      $("#ccProjectCount").textContent=String(data.projects.length).padStart(2,"0");
      $("#ccOpenCount").textContent=String(open).padStart(2,"0");
      $("#ccDoneCount").textContent=String(done).padStart(2,"0");
      $("#ccProgressText").textContent=pct+"% COMPLETE"; $("#ccProgress").style.width=pct+"%";
      const projectHTML=data.projects.map((p,i)=>'<div class="cc-row"><div class="cc-icon">'+["◈","◫","✳","⌁"][i%4]+'</div><div><b>'+esc(p.title)+'</b><small>'+esc(categoryLabel(p.category))+' · '+esc(date(p.updated_at))+'</small></div><span class="cc-tag">'+esc(statusLabel(p.status))+'</span></div>').join("") || '<div class="cc-empty">No cloud projects yet. Create your first one.</div>';
      $("#ccOverviewProjects").innerHTML=projectHTML;
      $("#ccProjectTable").innerHTML=data.projects.map(p=>'<tr><td><strong>'+esc(p.title)+'</strong></td><td>'+esc(categoryLabel(p.category))+'</td><td>'+esc(statusLabel(p.status))+'</td><td>'+esc(date(p.updated_at))+'</td><td><button class="cc-btn" data-cloud-delete="'+p.id+'">Delete</button></td></tr>').join("") || '<tr><td colspan="5" class="cc-empty">No projects yet.</td></tr>';
      $("#ccOverviewActivity").innerHTML=activityHTML(data.activity.slice(0,5)); $("#ccFullActivity").innerHTML=activityHTML(data.activity);
      $("#ccTaskList").innerHTML=data.tasks.map(t=>'<label class="cc-task '+(t.is_done?"done":"")+'"><input type="checkbox" data-cloud-task="'+t.id+'" '+(t.is_done?"checked":"")+'><span>'+esc(t.title)+'</span><small>'+esc(projectName(t.project_id))+'</small></label>').join("") || '<div class="cc-empty">No tasks yet.</div>';
      $("#ccTaskCount").textContent=open+" OPEN / "+data.tasks.length+" TOTAL";
      $("#ccTaskProject").innerHTML='<option value="">General</option>'+data.projects.map(p=>'<option value="'+p.id+'">'+esc(p.title)+'</option>').join("");
      const localBadge=document.querySelector(".cc-local"); if(localBadge) localBadge.innerHTML='<span style="color:#65e6b4">● CLOUD WORKSPACE</span><br>Projects, tasks and activity are synced to your NOCTUNE account.';
      const demo=document.querySelector(".cc-demo"); if(demo) demo.textContent="● CLOUD SYNCED";
    };
    const refresh=async()=>{data=await load();render()};
    $("#ccProjectForm").onsubmit=async e=>{
      e.preventDefault(); const title=$("#ccProjectName").value.trim(); if(!title)return;
      const slug=title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)+"-"+crypto.randomUUID().slice(0,8);
      const type=$("#ccProjectType").value;
      const category=type==="Artwork"?"artwork":type==="Music visualizer"?"visualizer":"other";
      const status=$("#ccProjectStatus").value==="Review"?"pending_review":"draft";
      const {error}=await supabase.from("projects").insert({owner_id:user.id,title,slug,summary:"Creator workspace project",category,visibility:"private",status});
      if(error){alert("Could not save project: "+error.message);return}
      await event(user.id,"project_created","Created project: "+title); $("#ccProjectModal").close(); e.target.reset(); await refresh();
    };
    $("#ccTaskForm").onsubmit=async e=>{
      e.preventDefault(); const title=$("#ccTaskName").value.trim(); if(!title)return;
      const projectId=$("#ccTaskProject").value||null;
      const {error}=await supabase.from("workspace_tasks").insert({owner_id:user.id,title,project_id:projectId});
      if(error){alert("Could not save task: "+error.message);return}
      await event(user.id,"task_created","Added task: "+title); $("#ccTaskModal").close(); e.target.reset(); await refresh();
    };
    $("#ccTaskList").onchange=async e=>{
      const id=e.target.dataset.cloudTask; if(!id)return;
      const {error}=await supabase.from("workspace_tasks").update({is_done:e.target.checked,updated_at:new Date().toISOString()}).eq("id",id).eq("owner_id",user.id);
      if(error){alert("Could not update task: "+error.message);await refresh();return}
      const task=data.tasks.find(x=>x.id===id); if(task) await event(user.id,e.target.checked?"task_completed":"task_reopened",(e.target.checked?"Completed task: ":"Reopened task: ")+(task.title||"Task")); await refresh();
    };
    $("#ccProjectTable").onclick=async e=>{
      const id=e.target.dataset.cloudDelete; if(!id)return;
      const project=data.projects.find(x=>x.id===id); if(!project||!confirm('Delete "'+project.title+'"? Linked tasks will be kept without a project.'))return;
      const {error}=await supabase.from("projects").delete().eq("id",id).eq("owner_id",user.id);
      if(error){alert("Could not delete project: "+error.message);return}
      await event(user.id,"project_deleted","Deleted project: "+project.title); await refresh();
    };
    const signout=$("#ccSignOut"); if(signout) signout.onclick=async()=>{await supabase.auth.signOut();location.href="login.html"};
    await refresh();
  }
  boot().catch(error=>console.error("NOCTUNE cloud workspace failed:",error));
})();