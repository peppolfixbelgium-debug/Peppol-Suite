import { nodeRequestToWebRequest } from "./usage.js";
import { getDb } from "./_lib/db.js";
import { getSessionUser, requireSameOrigin, securityEvent } from "./_lib/auth.js";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
type VercelRequest = { method?: string; url?: string; headers: Record<string, string | string[] | undefined>; body?: unknown; [key: string]: unknown };
type VercelResponse = { statusCode?: number; setHeader(name: string, value: string | string[]): VercelResponse; end(body?: string): void };
const stages = ["Research", "Qualified", "Contact approved", "Contacted", "Discovery", "Trial", "Paid", "Lost"];
const segments = ["Accountant", "Bookkeeper", "SME", "Freelancer", "Integration partner", "Other"];
const types = ["Note", "Call", "Email", "Meeting", "Reply"];
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function handle(request: Request): Promise<Response> {
 try {
  const user = await getSessionUser(request);
  if (!user) return json({ error: "Authentication required." }, 401);
  if (user.role !== "admin") { await securityEvent(request, "crm_access_denied", user.id, {}); return json({ error: "Administrator access required." }, 403); }
  const sql = getDb();
  if (request.method === "GET") {
   const [leads, activities, counts, overdue] = await Promise.all([
    sql<any[]>`SELECT id,company_name,contact_name,email,phone,website,segment,source,stage,notes,next_follow_up_at,created_at,updated_at FROM crm_leads ORDER BY updated_at DESC LIMIT 500`,
    sql<any[]>`SELECT a.id,a.lead_id,a.activity_type,a.body,a.created_at,l.company_name FROM crm_activities a JOIN crm_leads l ON l.id=a.lead_id ORDER BY a.created_at DESC LIMIT 200`,
    sql<any[]>`SELECT stage,count(*)::int AS count FROM crm_leads GROUP BY stage`,
    sql<any[]>`SELECT count(*)::int AS count FROM crm_leads WHERE next_follow_up_at<now() AND stage NOT IN ('Paid','Lost')`
   ]);
   return json({ leads, activities, counts: Object.fromEntries(counts.map((x:any)=>[x.stage,Number(x.count)])), overdue: Number(overdue[0]?.count ?? 0) });
  }
  if (!["POST","PATCH","DELETE"].includes(request.method ?? "")) return json({ error:"Method not allowed." },405);
  requireSameOrigin(request);
  const input = await request.json().catch(()=>null) as Record<string,unknown>|null;
  if (!input) return json({error:"Invalid JSON body."},400);
  if (request.method === "POST" && input.action === "activity") {
   const leadId=clean(input.lead_id,60), type=clean(input.activity_type,30), body=clean(input.body,5000);
   if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(leadId)||!types.includes(type)||!body) return json({error:"Valid lead, activity type and note are required."},400);
   const [lead]=await sql<any[]>`SELECT id FROM crm_leads WHERE id=${leadId}::uuid`;
   if(!lead)return json({error:"Lead not found."},404);
   const [activity]=await sql<any[]>`INSERT INTO crm_activities(lead_id,activity_type,body,created_by) VALUES(${leadId}::uuid,${type},${body},${user.id}) RETURNING *`;
   await sql`UPDATE crm_leads SET updated_at=now() WHERE id=${leadId}::uuid`;
   await securityEvent(request,"crm_activity_created",user.id,{leadId,type}); return json({activity},201);
  }
  if(request.method==="POST"){
   const company=clean(input.company_name,200), contact=clean(input.contact_name,160), email=clean(input.email,254).toLowerCase();
   const phone=clean(input.phone,80), website=clean(input.website,500), segment=clean(input.segment,40)||"SME";
   const source=clean(input.source,100)||"Manual", stage=clean(input.stage,40)||"Research", notes=clean(input.notes,10000), follow=clean(input.next_follow_up_at,80);
   if(!company||(email&&!emailPattern.test(email))||(website&&!/^https?:\/\//i.test(website))||!segments.includes(segment)||!stages.includes(stage))return json({error:"Check company, email, website, segment and stage."},400);
   const date=follow?new Date(follow):null;if(follow&&(!date||Number.isNaN(date.getTime())))return json({error:"Invalid follow-up date."},400);
   const [lead]=await sql<any[]>`INSERT INTO crm_leads(company_name,contact_name,email,phone,website,segment,source,stage,notes,next_follow_up_at,created_by) VALUES(${company},${contact},${email},${phone},${website},${segment},${source},${stage},${notes},${date?date.toISOString():null},${user.id}) RETURNING *`;
   await securityEvent(request,"crm_lead_created",user.id,{leadId:lead.id,stage});return json({lead},201);
  }
  const id=clean(input.id,60);if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return json({error:"Valid lead ID required."},400);
  const [existing]=await sql<any[]>`SELECT id,stage FROM crm_leads WHERE id=${id}::uuid`;if(!existing)return json({error:"Lead not found."},404);
  if(request.method==="DELETE"){await sql`DELETE FROM crm_leads WHERE id=${id}::uuid`;await securityEvent(request,"crm_lead_deleted",user.id,{leadId:id});return json({deleted:true});}
  const stage=clean(input.stage,40), notes=input.notes===undefined?null:clean(input.notes,10000), follow=input.next_follow_up_at===undefined?undefined:clean(input.next_follow_up_at,80);
  if(stage&&!stages.includes(stage))return json({error:"Invalid stage."},400);if(follow&&Number.isNaN(Date.parse(follow)))return json({error:"Invalid follow-up date."},400);
  const [lead]=await sql<any[]>`UPDATE crm_leads SET stage=COALESCE(NULLIF(${stage},''),stage),notes=COALESCE(${notes},notes),next_follow_up_at=CASE WHEN ${follow===undefined} THEN next_follow_up_at WHEN ${follow===""} THEN NULL ELSE ${follow??null}::timestamptz END,updated_at=now() WHERE id=${id}::uuid RETURNING *`;
  if(stage&&stage!==existing.stage)await sql`INSERT INTO crm_activities(lead_id,activity_type,body,created_by) VALUES(${id}::uuid,'Stage change',${existing.stage+" → "+stage},${user.id})`;
  await securityEvent(request,"crm_lead_updated",user.id,{leadId:id,stage});return json({lead});
 } catch(error){if(error instanceof Response)return error;console.error("crm api error",error);return json({error:"CRM service unavailable."},500);}
}
async function send(response:Response,res:VercelResponse){res.statusCode=response.status;response.headers.forEach((v,k)=>res.setHeader(k,v));res.end(await response.text());}
export default async function handler(req:VercelRequest,res:VercelResponse):Promise<void>{await send(await handle(await nodeRequestToWebRequest(req)),res);}
