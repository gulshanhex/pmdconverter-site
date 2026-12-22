const samples={
  pdf:["sample.pdf","application/pdf"],
  word:["sample.docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  image:["sample.png","image/png"],
};
export function bindSampleFile(kind, load, busy, onError){
  const button=document.querySelector("[data-try-sample]");
  if(!button || !samples[kind])return;
  button.addEventListener("click",async()=>{
    if(button.disabled||busy())return;
    button.disabled=true;
    try{
      const [name,type]=samples[kind];
      const response=await fetch("/media/samples/"+name);
      if(!response.ok)throw Error("Sample file could not be loaded. Try again.");
      if(!busy())await load([new File([await response.blob()],name,{type})]);
    }catch(error){onError(error.message||"Sample file could not be opened.","error");}
    finally{button.disabled=false;}
  });
}
