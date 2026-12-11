// Selection is UI-only; never mutates the calculation or reorders its rows.
export function locateShape(state,selected){
 if(selected===state.main)return {kind:"main",index:null,row:state.main};
 for(const kind of ["additions","deductions"]){const index=state[kind].indexOf(selected);if(index>=0)return {kind,index,row:selected}}
 return {kind:"main",index:null,row:state.main};
}
export function shapeCards(state){
 return [{kind:"main",index:null,row:state.main},...["additions","deductions"].flatMap(kind=>state[kind].map((row,index)=>({kind,index,row})))];
}
