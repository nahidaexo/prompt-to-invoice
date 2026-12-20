import express from "express";
import cors from "cors";
import "dotenv/config";
import authRouter from "./routes/authRouter.js";
import invoiceRouter from "./routes/invoiceRouter.js";
import businessProfileRouter from "./routes/businessProfileRouter.js";
import aiInvoiceRouter from "./routes/aiInvoiceRouter.js";
import subscriptionRouter from "./routes/subscriptionRouter.js";
import teamRouter from "./routes/teamRouter.js";
import reportRouter from "./routes/reportRouter.js";

const app=express();
app.set("trust proxy",true);
const trimSlash=value=>value.endsWith("/")?value.slice(0,-1):value;
const configuredOrigins=String(process.env.CORS_ORIGINS||"").split(",").map(v=>trimSlash(v.trim())).filter(Boolean);
const isAllowedOrigin=origin=>{
 if(!origin)return true;
 const value=trimSlash(origin);
 if(configuredOrigins.includes(value))return true;
 try{const u=new URL(value);return u.protocol==="https:"&&u.hostname.endsWith(".vercel.app")||((u.hostname==="localhost"||u.hostname==="127.0.0.1")&&(u.protocol==="http:"||u.protocol==="https:"));}catch{return false;}
};
app.use(cors({origin:(origin,cb)=>cb(null,isAllowedOrigin(origin)),credentials:true}));
app.use(express.json({limit:"20mb"}));
app.use(express.urlencoded({limit:"20mb",extended:true}));
app.use("/api/auth",authRouter);
app.use("/api/invoices",invoiceRouter);
app.use("/api/businessProfile",businessProfileRouter);
app.use("/api/ai",aiInvoiceRouter);
app.use("/api/subscription",subscriptionRouter);
app.use("/api/team",teamRouter);
app.use("/api/reports",reportRouter);
app.get("/",(_req,res)=>res.status(200).send("API WORKING - Supabase"));
app.get("/api/health",(_req,res)=>res.status(200).json({ok:true,database:"supabase"}));
if(!process.env.VERCEL){const port=Number(process.env.PORT)||4000;app.listen(port,()=>console.log("API listening on http://localhost:"+port));}
export default app;
