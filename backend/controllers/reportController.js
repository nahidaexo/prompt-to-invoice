import {getSupabaseAdmin} from "../config/supabase.js";
import {assertPlanFeature,PlanError} from "../services/subscriptionService.js";
const db=()=>getSupabaseAdmin();
function monthKey(v){const d=v?new Date(v):new Date();if(Number.isNaN(d.getTime()))return null;return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;}
const empty=()=>({paid:0,outstanding:0,draft:0,taxCollected:0,total:0,count:0});
export async function getReportSummary(req,res){
 try{
  const{data:user,error:userErr}=await db().from("profiles").select("plan").eq("id",req.userId).maybeSingle();if(userErr)throw userErr;if(!user)return res.status(404).json({success:false,message:"User not found"});
  try{assertPlanFeature(user,"advancedReporting","Advanced reporting is available on the Business and Enterprise plans.");}catch(e){if(e instanceof PlanError)return res.status(e.status).json({success:false,message:e.message,upgrade:true});throw e;}
  const{data:invoices,error}=await db().from("invoices").select("*").eq("owner",req.userId);if(error)throw error;
  const statusCount={draft:0,unpaid:0,paid:0,overdue:0},byCurrency={},clients={};let paid=0,outstanding=0,draft=0,taxCollected=0,grandTotal=0;
  const now=new Date(),months=[];for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push({key:monthKey(d),label:d.toLocaleString("en-US",{month:"short",year:"2-digit"}),revenue:0,count:0,byCurrency:{}});}const monthIndex=Object.fromEntries(months.map((m,i)=>[m.key,i]));
  for(const inv of invoices){const status=String(inv.status||"draft").toLowerCase();if(statusCount[status]!==undefined)statusCount[status]++;const total=Number(inv.total||0),tax=Number(inv.tax||0),currency=(inv.currency||"USD").toUpperCase();grandTotal+=total;if(!byCurrency[currency])byCurrency[currency]=empty();const bucket=byCurrency[currency];bucket.total+=total;bucket.count++;if(status==="paid"){paid+=total;taxCollected+=tax;bucket.paid+=total;bucket.taxCollected+=tax;}else if(status==="unpaid"||status==="overdue"){outstanding+=total;bucket.outstanding+=total;}else{draft+=total;bucket.draft+=total;}
   const name=inv.client?.name?.trim()||"Unknown";if(!clients[name])clients[name]={total:0,byCurrency:{}};clients[name].total+=total;clients[name].byCurrency[currency]=(clients[name].byCurrency[currency]||0)+total;
   const key=monthKey(inv.issue_date||inv.created_at);if(monthIndex[key]!==undefined){const m=months[monthIndex[key]];m.count++;if(status==="paid"){m.revenue+=total;m.byCurrency[currency]=(m.byCurrency[currency]||0)+total;}}
  }
  const round=n=>Math.round(Number(n||0)*100)/100;const revenueByCurrency=Object.entries(byCurrency).map(([currency,v])=>({currency,paid:round(v.paid),outstanding:round(v.outstanding),draft:round(v.draft),taxCollected:round(v.taxCollected),total:round(v.total),count:v.count,avgInvoice:v.count?round(v.total/v.count):0})).sort((a,b)=>b.total-a.total);
  const topClients=Object.entries(clients).map(([name,v])=>({name,amount:round(v.total),byCurrency:v.byCurrency})).sort((a,b)=>b.amount-a.amount).slice(0,5);const count=invoices.length;
  return res.json({success:true,data:{count,currencies:revenueByCurrency.map(x=>x.currency),statusCount,revenue:{paid,outstanding,draft,grandTotal,taxCollected,avgInvoice:count?grandTotal/count:0},revenueByCurrency,revenueByMonth:months,topClients,currencyBreakdown:revenueByCurrency.map(x=>({currency:x.currency,amount:x.total}))}});
 }catch(e){console.error("getReportSummary",e);return res.status(500).json({success:false,message:"Server error"});}
}
