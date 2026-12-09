import type{APIRoute}from'astro';import{siteGuide}from'../seo/discovery';
export const GET:APIRoute=async()=>new Response(await siteGuide(true),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
