import { readFileSync, writeFileSync } from "node:fs";
import { agamanMeta as meta } from "../src/features/agaman/metadata.js";
const escape = s => s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
let html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
html = html.replace(/<title>[^<]*<\/title>/i, "<title>"+escape(meta.title)+"</title>");
const pairs = [
  ["name","description",meta.description], ["property","og:title",meta.title],["property","og:description",meta.description],
  ["property","og:url",meta.url],["property","og:image",meta.image],["property","og:image:alt",meta.imageAlt],
  ["name","twitter:title",meta.title],["name","twitter:description",meta.description],["name","twitter:image",meta.image]
];
for(const [attr,key,value] of pairs){
  const tag = '<meta '+attr+'="'+key+'" content="'+escape(value)+'" />';
  const re = new RegExp('<meta\\b[^>]*'+attr+'=["\']'+key+'["\'][^>]*>',"i");
  if(re.test(html)) html=html.replace(re,tag); else html=html.replace("</head>",tag+"\n</head>");
}
html=html.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,"");
html=html.replace("</head>",'<link rel="canonical" href="'+meta.url+'"/>\n</head>');
// Preserve Zavion business schema in the homepage, but do not present workspace services as Agaman.
html=html.replace(/<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,"");
const structured={"@context":"https://schema.org","@type":"Product","name":"Agaman AI Receptionist","description":meta.description,"brand":{"@type":"Brand","name":"Agaman by Zavion"},"image":meta.image,"url":meta.url};
html=html.replace("</head>",'<script type="application/ld+json" data-agaman-schema>'+JSON.stringify(structured)+'</script>\n</head>');
writeFileSync(new URL("../dist/agaman.html",import.meta.url),html);
console.log("Agaman marketing metadata generated: dist/agaman.html");
