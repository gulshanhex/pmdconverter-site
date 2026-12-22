import { absolute, type StructuredData } from '../config/site';
export function howToSchema(path: string, name: string, steps: { title: string; text: string }[], language = 'en'): StructuredData {
  return {'@context':'https://schema.org','@type':'HowTo','@id':absolute(path)+'#howto',name,inLanguage:language,
    step:steps.map((step,i)=>({'@type':'HowToStep',position:i+1,name:step.title,text:step.text}))};
}
