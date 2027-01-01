export function compileSql(strings:TemplateStringsArray,values:readonly unknown[]):{text:string;values:unknown[]}{
  if(strings.length!==values.length+1)throw new Error("INVALID_SQL_TEMPLATE");
  let text=strings[0];
  for(let i=0;i<values.length;i++)text+="$"+(i+1)+strings[i+1];
  return{text,values:[...values]};
}
