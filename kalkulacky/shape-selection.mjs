import {measure,calculate} from "./core.mjs?v=0.0.030tst";
// Selection is UI-only; never mutates the calculation or reorders its rows.
export function locateShape(state,selected){
 if(selected===state.main)return {kind:"main",index:null,row:state.main};
 for(const kind of ["additions","deductions"]){const index=state[kind].indexOf(selected);if(index>=0)return {kind,index,row:selected}}
 return {kind:"main",index:null,row:state.main};
}
export function shapeCards(state){
 return [{kind:"main",index:null,row:state.main},...["additions","deductions"].flatMap(kind=>state[kind].map((row,index)=>({kind,index,row})))];
}

// The large viewport owns the selected row. Only the other rows appear as cards.
export function otherShapeCards(state,selected){
 const current=locateShape(state,selected).row;
 return shapeCards(state).filter(x=>x.row!==current);
}

export function shapeDisplayName(kind,index,row){
 if(kind==="main")return "Hlavní tvar";
 return row.name?.trim()||row.defaultName||((kind==="additions"?"Přípočet ":"Odečet ")+(index+1));
}
export function nextShapeName(kind,rows){
 const prefix=kind==="additions"?"Přípočet ":"Odečet ";
 const used=new Set(rows.flatMap(r=>[r.defaultName,r.name]));
 let i=1;while(used.has(prefix+i))i++;
 return prefix+i;
}

// Same calculation as the final result, but without global reserve. Deduction rows have no local reserve.
export function shapeItemTotal(kind,row,mode){
 return kind==="deductions"?measure(row,mode,{allowZero:true}).total:calculate(row,[],mode,"0",[]).total;
}

// The main shape stays outside the operation groups and does not change the active tab.
export function shapeGroupForSelection(current,kind){return kind==="additions"||kind==="deductions"?kind:current==="deductions"?"deductions":"additions";}
