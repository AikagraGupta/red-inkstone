export default function health(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.json({ ready:Boolean(process.env.GEMINI_API_KEY && process.env.APP_PASSWORD),
    model:'Gemini',modelId:'gemini-3.1-flash-lite',locked:true });
}
